package setting

// NOWPayments hosted-invoice configuration. The gateway is enabled once
// ApiKey + IpnSecret are populated (presence-of-credentials, matching
// Stripe / Creem / Waffo Pancake).
//
// The dashboard also shows a "Public Key"; it is not the API key and is not
// used by this integration.
var (
	NowPaymentsApiKey    string
	NowPaymentsIpnSecret string
	NowPaymentsReturnURL string
	NowPaymentsUnitPrice float64 = 1.0
	NowPaymentsMinTopUp  int     = 1
	NowPaymentsSandbox   bool
)
