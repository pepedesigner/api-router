package controller

import (
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/logger"
	"github.com/QuantumNous/new-api/model"
	"github.com/QuantumNous/new-api/service"
	"github.com/QuantumNous/new-api/setting"
	"github.com/QuantumNous/new-api/setting/operation_setting"

	"github.com/gin-gonic/gin"
	"github.com/shopspring/decimal"
	"github.com/thanhpk/randstr"
)

type NowPaymentsPayRequest struct {
	Amount int64 `json:"amount"`
}

func RequestNowPaymentsAmount(c *gin.Context) {
	var req NowPaymentsPayRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		paymentError(c, common.NewMessage("Invalid parameters"))
		return
	}

	minTopUp := getNowPaymentsMinTopUp()
	if req.Amount < minTopUp {
		paymentError(c, common.NewMessage("Top-up amount cannot be less than {{min}}", map[string]any{"min": minTopUp}))
		return
	}
	id := c.GetInt("id")
	if rejectInvalidTopUpQuota(c, id, req.Amount) {
		return
	}

	group, err := model.GetUserGroup(id, true)
	if err != nil {
		paymentError(c, common.NewMessage("Failed to get the user group"))
		return
	}

	payMoney := getNowPaymentsPayMoney(req.Amount, group)
	if payMoney < 0.01 {
		paymentError(c, common.NewMessage("Payment amount is too low"))
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "success", "data": fmt.Sprintf("%.2f", payMoney)})
}

func getNowPaymentsMinTopUp() int64 {
	minTopUp := setting.NowPaymentsMinTopUp
	if operation_setting.GetQuotaDisplayType() == operation_setting.QuotaDisplayTypeTokens {
		dMinTopUp := decimal.NewFromInt(int64(minTopUp))
		dQuotaPerUnit := decimal.NewFromFloat(common.QuotaPerUnit)
		quota, err := common.WalletQuotaFromDecimalStrict(dMinTopUp.Mul(dQuotaPerUnit))
		if err != nil {
			return common.MaxWalletQuota
		}
		return int64(quota)
	}
	return int64(minTopUp)
}

func getNowPaymentsPayMoney(amount int64, group string) float64 {
	dAmount := decimal.NewFromInt(normalizeNowPaymentsTopUpAmount(amount))

	topupGroupRatio := common.GetTopupGroupRatio(group)
	if topupGroupRatio == 0 {
		topupGroupRatio = 1
	}

	discount := 1.0
	if ds, ok := operation_setting.GetPaymentSetting().AmountDiscount[int(amount)]; ok && ds > 0 {
		discount = ds
	}

	return dAmount.
		Mul(decimal.NewFromFloat(setting.NowPaymentsUnitPrice)).
		Mul(decimal.NewFromFloat(topupGroupRatio)).
		Mul(decimal.NewFromFloat(discount)).
		InexactFloat64()
}

func normalizeNowPaymentsTopUpAmount(amount int64) int64 {
	if operation_setting.GetQuotaDisplayType() != operation_setting.QuotaDisplayTypeTokens {
		return amount
	}

	normalized := decimal.NewFromInt(amount).
		Div(decimal.NewFromFloat(common.QuotaPerUnit)).
		IntPart()
	if normalized < 1 {
		return 1
	}
	return normalized
}

func RequestNowPaymentsPay(c *gin.Context) {
	if !isNowPaymentsTopUpEnabled() {
		paymentError(c, common.NewMessage("NOWPayments configuration is incomplete"))
		return
	}

	var req NowPaymentsPayRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		paymentError(c, common.NewMessage("Invalid parameters"))
		return
	}
	minTopUp := getNowPaymentsMinTopUp()
	if req.Amount < minTopUp {
		paymentError(c, common.NewMessage("Top-up amount cannot be less than {{min}}", map[string]any{"min": minTopUp}))
		return
	}
	id := c.GetInt("id")
	if rejectInvalidTopUpQuota(c, id, req.Amount) {
		return
	}

	user, err := model.GetUserById(id, false)
	if err != nil || user == nil {
		paymentError(c, common.NewMessage("User does not exist"))
		return
	}

	group, err := model.GetUserGroup(id, true)
	if err != nil {
		paymentError(c, common.NewMessage("Failed to get the user group"))
		return
	}

	payMoney := getNowPaymentsPayMoney(req.Amount, group)
	if payMoney < 0.01 {
		paymentError(c, common.NewMessage("Payment amount is too low"))
		return
	}

	callbackBase := strings.TrimRight(strings.TrimSpace(service.GetCallbackAddress()), "/")
	if callbackBase == "" {
		paymentError(c, common.NewMessage("Payment callback address is not configured"))
		return
	}
	returnURL := strings.TrimSpace(setting.NowPaymentsReturnURL)
	if parsed, parseErr := url.Parse(returnURL); parseErr != nil || parsed.Host == "" || (parsed.Scheme != "http" && parsed.Scheme != "https") {
		// A relative or malformed admin value would make NOWPayments reject the
		// invoice; fall back to the gateway's own wallet page.
		returnURL = callbackBase + "/wallet"
	}

	priceAmount := decimal.NewFromFloat(payMoney).Round(2)
	invoiceMoney := priceAmount.InexactFloat64()

	tradeNo := fmt.Sprintf("NOWPAYMENTS-%d-%d-%s", id, time.Now().UnixMilli(), randstr.String(6))
	topUp := &model.TopUp{
		UserId:          id,
		Amount:          normalizeNowPaymentsTopUpAmount(req.Amount),
		Money:           invoiceMoney,
		TradeNo:         tradeNo,
		PaymentMethod:   model.PaymentMethodNowPayments,
		PaymentProvider: model.PaymentProviderNowPayments,
		CreateTime:      time.Now().Unix(),
		Status:          common.TopUpStatusPending,
	}
	if err := topUp.Insert(); err != nil {
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments failed to create top-up order user_id=%d trade_no=%s amount=%d error=%q", id, tradeNo, req.Amount, err.Error()))
		paymentError(c, common.NewMessage("Failed to create order"))
		return
	}

	invoice, err := service.CreateNowPaymentsInvoice(c.Request.Context(), setting.NowPaymentsApiKey, setting.NowPaymentsSandbox, service.NowPaymentsInvoiceParams{
		PriceAmount:      invoiceMoney,
		PriceCurrency:    "usd",
		OrderID:          tradeNo,
		OrderDescription: "Wallet top-up",
		IPNCallbackURL:   callbackBase + "/api/nowpayments/webhook",
		SuccessURL:       returnURL,
		CancelURL:        returnURL,
	})
	if err != nil {
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments failed to create invoice user_id=%d trade_no=%s error=%q", id, tradeNo, err.Error()))
		topUp.Status = common.TopUpStatusFailed
		_ = topUp.Update()
		paymentError(c, common.NewMessage("Failed to start payment"))
		return
	}

	logger.LogInfo(c.Request.Context(), common.LogText("NOWPayments top-up order created user_id=%d trade_no=%s invoice_id=%v amount=%d money=%.2f", id, tradeNo, invoice.ID, req.Amount, payMoney))
	c.JSON(http.StatusOK, gin.H{
		"message": "success",
		"data": gin.H{
			"checkout_url": invoice.InvoiceURL,
			"invoice_id":   invoice.ID,
			"order_id":     tradeNo,
		},
	})
}

func NowPaymentsWebhook(c *gin.Context) {
	if !isNowPaymentsWebhookEnabled() {
		logger.LogWarn(c.Request.Context(), common.LogText("NOWPayments webhook rejected reason=webhook_disabled path=%q client_ip=%s", c.Request.RequestURI, c.ClientIP()))
		c.String(http.StatusForbidden, "webhook disabled")
		return
	}

	body, err := io.ReadAll(c.Request.Body)
	if err != nil {
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments webhook failed to read request body path=%q client_ip=%s error=%q", c.Request.RequestURI, c.ClientIP(), err.Error()))
		c.String(http.StatusBadRequest, "bad request")
		return
	}

	signature := c.GetHeader("x-nowpayments-sig")
	if !service.VerifyNowPaymentsIPNSignature(body, signature, setting.NowPaymentsIpnSecret) {
		logger.LogWarn(c.Request.Context(), common.LogText("NOWPayments webhook signature verification failed path=%q client_ip=%s signature_len=%d", c.Request.RequestURI, c.ClientIP(), len(signature)))
		c.String(http.StatusUnauthorized, "invalid signature")
		return
	}

	var event service.NowPaymentsIPNEvent
	if err := common.Unmarshal(body, &event); err != nil {
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments webhook failed to parse body path=%q client_ip=%s error=%q", c.Request.RequestURI, c.ClientIP(), err.Error()))
		c.String(http.StatusBadRequest, "bad request")
		return
	}

	tradeNo := strings.TrimSpace(event.OrderID)
	status := strings.ToLower(strings.TrimSpace(event.PaymentStatus))
	logger.LogInfo(c.Request.Context(), common.LogText("NOWPayments webhook received trade_no=%s payment_status=%s price_amount=%.2f price_currency=%s client_ip=%s", tradeNo, status, event.PriceAmount, event.PriceCurrency, c.ClientIP()))

	if tradeNo == "" {
		logger.LogWarn(c.Request.Context(), common.LogText("NOWPayments webhook missing order_id path=%q client_ip=%s", c.Request.RequestURI, c.ClientIP()))
		c.String(http.StatusOK, "OK")
		return
	}

	switch status {
	case "failed", "expired":
		target := common.TopUpStatusFailed
		if status == "expired" {
			target = common.TopUpStatusExpired
		}
		if err := model.UpdatePendingTopUpStatus(tradeNo, model.PaymentProviderNowPayments, target); err != nil {
			if errors.Is(err, model.ErrTopUpNotFound) || errors.Is(err, model.ErrPaymentMethodMismatch) || errors.Is(err, model.ErrTopUpStatusInvalid) {
				logger.LogWarn(c.Request.Context(), common.LogText("NOWPayments webhook ignored status update trade_no=%s status=%s reason=%q", tradeNo, status, err.Error()))
				c.String(http.StatusOK, "OK")
				return
			}
			logger.LogError(c.Request.Context(), common.LogText("NOWPayments webhook failed to mark order %s trade_no=%s error=%q", status, tradeNo, err.Error()))
			c.String(http.StatusInternalServerError, "retry")
			return
		}
		c.String(http.StatusOK, "OK")
		return
	case "finished":
		// Settle below.
	default:
		// waiting, confirming, confirmed, sending, partially_paid, refunded...
		c.String(http.StatusOK, "OK")
		return
	}

	topUp, err := model.GetTopUpByTradeNoWithError(tradeNo)
	if err != nil {
		if errors.Is(err, model.ErrTopUpNotFound) {
			logger.LogWarn(c.Request.Context(), common.LogText("NOWPayments webhook order not found trade_no=%s client_ip=%s", tradeNo, c.ClientIP()))
			c.String(http.StatusOK, "OK")
			return
		}
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments webhook failed to load order trade_no=%s client_ip=%s error=%q", tradeNo, c.ClientIP(), err.Error()))
		c.String(http.StatusInternalServerError, "retry")
		return
	}
	if topUp.PaymentProvider != model.PaymentProviderNowPayments {
		logger.LogWarn(c.Request.Context(), common.LogText("NOWPayments webhook order payment gateway mismatch trade_no=%s payment_provider=%s client_ip=%s", tradeNo, topUp.PaymentProvider, c.ClientIP()))
		c.String(http.StatusOK, "OK")
		return
	}
	if !strings.EqualFold(strings.TrimSpace(event.PriceCurrency), "usd") {
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments webhook price currency mismatch trade_no=%s price_currency=%s client_ip=%s", tradeNo, event.PriceCurrency, c.ClientIP()))
		c.String(http.StatusOK, "OK")
		return
	}
	paidAmount := decimal.NewFromFloat(event.PriceAmount)
	expectedAmount := decimal.NewFromFloat(topUp.Money)
	if !paidAmount.IsPositive() || paidAmount.Add(decimal.NewFromFloat(0.005)).LessThan(expectedAmount) {
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments webhook underpaid trade_no=%s price_amount=%.2f expected=%.2f client_ip=%s", tradeNo, event.PriceAmount, topUp.Money, c.ClientIP()))
		c.String(http.StatusOK, "OK")
		return
	}

	LockOrder(tradeNo)
	defer UnlockOrder(tradeNo)

	if err := model.RechargeNowPayments(tradeNo, c.ClientIP()); err != nil {
		if errors.Is(err, model.ErrTopUpNotFound) || errors.Is(err, model.ErrPaymentMethodMismatch) || errors.Is(err, model.ErrTopUpStatusInvalid) {
			logger.LogWarn(c.Request.Context(), common.LogText("NOWPayments webhook ignored unusable order trade_no=%s client_ip=%s reason=%q", tradeNo, c.ClientIP(), err.Error()))
			c.String(http.StatusOK, "OK")
			return
		}
		logger.LogError(c.Request.Context(), common.LogText("NOWPayments top-up processing failed trade_no=%s client_ip=%s error=%q", tradeNo, c.ClientIP(), err.Error()))
		c.String(http.StatusInternalServerError, "retry")
		return
	}

	logger.LogInfo(c.Request.Context(), common.LogText("NOWPayments top-up succeeded trade_no=%s price_amount=%.2f client_ip=%s", tradeNo, event.PriceAmount, c.ClientIP()))
	c.String(http.StatusOK, "OK")
}
