package service

import (
	"bytes"
	"context"
	"crypto/hmac"
	"crypto/sha512"
	"encoding/hex"
	"fmt"
	"io"
	"maps"
	"net/http"
	"slices"
	"strings"
	"time"

	"github.com/QuantumNous/new-api/common"
)

const (
	nowPaymentsProductionBaseURL = "https://api.nowpayments.io/v1"
	nowPaymentsSandboxBaseURL    = "https://api-sandbox.nowpayments.io/v1"
)

var nowPaymentsHTTPClient = &http.Client{Timeout: 30 * time.Second}

// NowPaymentsInvoiceParams is the hosted-invoice request body.
type NowPaymentsInvoiceParams struct {
	PriceAmount      float64
	PriceCurrency    string
	OrderID          string
	OrderDescription string
	IPNCallbackURL   string
	SuccessURL       string
	CancelURL        string
}

// NowPaymentsInvoice is the subset of the invoice response we consume.
type NowPaymentsInvoice struct {
	ID         any    `json:"id"`
	InvoiceURL string `json:"invoice_url"`
}

// NowPaymentsIPNEvent is the flat callback payload NOWPayments signs.
type NowPaymentsIPNEvent struct {
	PaymentID        any     `json:"payment_id"`
	PaymentStatus    string  `json:"payment_status"`
	PriceAmount      float64 `json:"price_amount"`
	PriceCurrency    string  `json:"price_currency"`
	PayAmount        float64 `json:"pay_amount"`
	ActuallyPaid     float64 `json:"actually_paid"`
	PayCurrency      string  `json:"pay_currency"`
	OrderID          string  `json:"order_id"`
	OrderDescription string  `json:"order_description"`
	PurchaseID       string  `json:"purchase_id"`
	CreatedAt        string  `json:"created_at"`
	UpdatedAt        string  `json:"updated_at"`
}

func nowPaymentsBaseURL(sandbox bool) string {
	if sandbox {
		return nowPaymentsSandboxBaseURL
	}
	return nowPaymentsProductionBaseURL
}

// CreateNowPaymentsInvoice creates a hosted invoice and returns its URL.
func CreateNowPaymentsInvoice(ctx context.Context, apiKey string, sandbox bool, params NowPaymentsInvoiceParams) (*NowPaymentsInvoice, error) {
	return createNowPaymentsInvoice(ctx, nowPaymentsBaseURL(sandbox), apiKey, params)
}

func createNowPaymentsInvoice(ctx context.Context, baseURL string, apiKey string, params NowPaymentsInvoiceParams) (*NowPaymentsInvoice, error) {
	if strings.TrimSpace(apiKey) == "" {
		return nil, fmt.Errorf("NOWPayments API key is not configured")
	}
	if strings.TrimSpace(params.OrderID) == "" {
		return nil, fmt.Errorf("missing order id")
	}
	if strings.TrimSpace(params.IPNCallbackURL) == "" {
		return nil, fmt.Errorf("missing IPN callback URL")
	}

	body, err := common.Marshal(map[string]any{
		"price_amount":      params.PriceAmount,
		"price_currency":    params.PriceCurrency,
		"order_id":          params.OrderID,
		"order_description": params.OrderDescription,
		"ipn_callback_url":  params.IPNCallbackURL,
		"success_url":       params.SuccessURL,
		"cancel_url":        params.CancelURL,
	})
	if err != nil {
		return nil, fmt.Errorf("marshal invoice request: %w", err)
	}

	req, err := http.NewRequestWithContext(ctx, http.MethodPost, strings.TrimRight(baseURL, "/")+"/invoice", bytes.NewReader(body))
	if err != nil {
		return nil, fmt.Errorf("build invoice request: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-api-key", strings.TrimSpace(apiKey))

	resp, err := nowPaymentsHTTPClient.Do(req)
	if err != nil {
		return nil, fmt.Errorf("send invoice request: %w", err)
	}
	defer func() {
		_ = resp.Body.Close()
	}()

	respBody, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil {
		return nil, fmt.Errorf("read invoice response: %w", err)
	}
	if resp.StatusCode/100 != 2 {
		var apiError struct {
			Message string `json:"message"`
		}
		_ = common.Unmarshal(respBody, &apiError)
		if apiError.Message != "" {
			return nil, fmt.Errorf("NOWPayments API status %d: %s", resp.StatusCode, apiError.Message)
		}
		return nil, fmt.Errorf("NOWPayments API status %d", resp.StatusCode)
	}

	var invoice NowPaymentsInvoice
	if err := common.Unmarshal(respBody, &invoice); err != nil {
		return nil, fmt.Errorf("parse invoice response: %w", err)
	}
	if strings.TrimSpace(invoice.InvoiceURL) == "" {
		return nil, fmt.Errorf("NOWPayments returned an empty invoice URL")
	}
	return &invoice, nil
}

// VerifyNowPaymentsIPNSignature checks the x-nowpayments-sig header. The
// signature is the hex HMAC-SHA512 of the JSON body with its keys sorted and
// no whitespace, keyed by the IPN secret.
func VerifyNowPaymentsIPNSignature(body []byte, signature string, secret string) bool {
	signature = strings.ToLower(strings.TrimSpace(signature))
	secret = strings.TrimSpace(secret)
	if signature == "" || secret == "" {
		return false
	}

	canonical, err := canonicalNowPaymentsPayload(body)
	if err != nil {
		return false
	}

	mac := hmac.New(sha512.New, []byte(secret))
	_, _ = mac.Write(canonical)
	expected := hex.EncodeToString(mac.Sum(nil))
	return hmac.Equal([]byte(expected), []byte(signature))
}

// canonicalNowPaymentsPayload recursively serializes a JSON object with sorted
// keys and no whitespace while preserving scalar JSON tokens, so number
// formatting and string escaping match what NOWPayments signed.
func canonicalNowPaymentsPayload(body []byte) ([]byte, error) {
	trimmed := bytes.TrimSpace(body)
	if len(trimmed) == 0 || trimmed[0] != '{' {
		return nil, fmt.Errorf("IPN body is not a JSON object")
	}

	var builder strings.Builder
	if err := writeCanonicalNowPaymentsJSON(&builder, trimmed); err != nil {
		return nil, err
	}
	return []byte(builder.String()), nil
}

func writeCanonicalNowPaymentsJSON(builder *strings.Builder, raw []byte) error {
	trimmed := bytes.TrimSpace(raw)
	if len(trimmed) == 0 {
		return fmt.Errorf("empty JSON value")
	}

	switch trimmed[0] {
	case '{':
		var fields map[string]common.RawMessage
		if err := common.Unmarshal(trimmed, &fields); err != nil {
			return err
		}
		builder.WriteByte('{')
		for i, key := range slices.Sorted(maps.Keys(fields)) {
			if i > 0 {
				builder.WriteByte(',')
			}
			encodedKey, err := common.Marshal(key)
			if err != nil {
				return err
			}
			builder.Write(encodedKey)
			builder.WriteByte(':')
			if err := writeCanonicalNowPaymentsJSON(builder, fields[key]); err != nil {
				return err
			}
		}
		builder.WriteByte('}')
		return nil
	case '[':
		var items []common.RawMessage
		if err := common.Unmarshal(trimmed, &items); err != nil {
			return err
		}
		builder.WriteByte('[')
		for i, item := range items {
			if i > 0 {
				builder.WriteByte(',')
			}
			if err := writeCanonicalNowPaymentsJSON(builder, item); err != nil {
				return err
			}
		}
		builder.WriteByte(']')
		return nil
	default:
		builder.Write(trimmed)
		return nil
	}
}
