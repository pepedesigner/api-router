package service

import (
	"crypto/hmac"
	"crypto/sha512"
	"encoding/hex"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/QuantumNous/new-api/common"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func signNowPaymentsCanonical(t *testing.T, canonical, secret string) string {
	t.Helper()
	mac := hmac.New(sha512.New, []byte(secret))
	_, err := mac.Write([]byte(canonical))
	require.NoError(t, err)
	return hex.EncodeToString(mac.Sum(nil))
}

func TestVerifyNowPaymentsIPNSignature(t *testing.T) {
	const secret = "ipn-secret"
	body := `{"price_currency":"usd","price_amount":10,"payment_status":"finished","order_id":"NP-1"}`
	canonical := `{"order_id":"NP-1","payment_status":"finished","price_amount":10,"price_currency":"usd"}`
	signature := signNowPaymentsCanonical(t, canonical, secret)

	t.Run("accepts the signed payload regardless of key order and whitespace", func(t *testing.T) {
		reordered := "{\n  \"price_currency\": \"usd\",\n  \"price_amount\": 10,\n  \"payment_status\": \"finished\",\n  \"order_id\": \"NP-1\"\n}"
		assert.True(t, VerifyNowPaymentsIPNSignature([]byte(reordered), strings.ToUpper(signature), secret))
	})

	t.Run("rejects a tampered payload", func(t *testing.T) {
		tampered := strings.Replace(body, `"finished"`, `"failed"`, 1)
		assert.False(t, VerifyNowPaymentsIPNSignature([]byte(tampered), signature, secret))
	})

	t.Run("rejects a missing signature or secret", func(t *testing.T) {
		assert.False(t, VerifyNowPaymentsIPNSignature([]byte(body), "", secret))
		assert.False(t, VerifyNowPaymentsIPNSignature([]byte(body), signature, " "))
	})

	t.Run("recursively sorts nested objects and strips whitespace", func(t *testing.T) {
		nested := `{
			"order_id": "NP-2",
			"fee": { "serviceFee": 0.1, "currency": "btc", "depositFee": 0 },
			"items": [ { "b": 2, "a": 1 } ]
		}`
		expectedCanonical := `{"fee":{"currency":"btc","depositFee":0,"serviceFee":0.1},"items":[{"a":1,"b":2}],"order_id":"NP-2"}`
		nestedSig := signNowPaymentsCanonical(t, expectedCanonical, secret)
		assert.True(t, VerifyNowPaymentsIPNSignature([]byte(nested), nestedSig, secret))
	})
}

func TestCreateNowPaymentsInvoice(t *testing.T) {
	var gotKey string
	var gotBody map[string]any
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		gotKey = r.Header.Get("x-api-key")
		require.Equal(t, http.MethodPost, r.Method)
		require.Equal(t, "/v1/invoice", r.URL.Path)
		require.NoError(t, common.DecodeJson(r.Body, &gotBody))
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"id":"inv_1","invoice_url":"https://nowpayments.io/payment/?iid=inv_1"}`))
	}))
	t.Cleanup(server.Close)

	invoice, err := createNowPaymentsInvoice(t.Context(), server.URL+"/v1", "api-key", NowPaymentsInvoiceParams{
		PriceAmount:      10.25,
		PriceCurrency:    "usd",
		OrderID:          "NP-1",
		OrderDescription: "Wallet top-up",
		IPNCallbackURL:   "https://gateway.example/api/nowpayments/webhook",
		SuccessURL:       "https://gateway.example/wallet",
		CancelURL:        "https://gateway.example/wallet",
	})
	require.NoError(t, err)
	assert.Equal(t, "https://nowpayments.io/payment/?iid=inv_1", invoice.InvoiceURL)
	assert.Equal(t, "api-key", gotKey)
	assert.Equal(t, "NP-1", gotBody["order_id"])
	assert.Equal(t, "https://gateway.example/api/nowpayments/webhook", gotBody["ipn_callback_url"])
	assert.InDelta(t, 10.25, gotBody["price_amount"], 0.0001)
}

func TestCreateNowPaymentsInvoiceSurfacesAPIMessage(t *testing.T) {
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusForbidden)
		_, _ = w.Write([]byte(`{"status":false,"statusCode":403,"code":"INVALID_API_KEY","message":"Invalid api key"}`))
	}))
	t.Cleanup(server.Close)

	_, err := createNowPaymentsInvoice(t.Context(), server.URL, "bad-key", NowPaymentsInvoiceParams{
		PriceAmount:    1,
		PriceCurrency:  "usd",
		OrderID:        "NP-2",
		IPNCallbackURL: "https://gateway.example/api/nowpayments/webhook",
	})
	require.Error(t, err)
	assert.Contains(t, err.Error(), "Invalid api key")
}
