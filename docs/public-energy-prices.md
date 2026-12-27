# Public TRON Energy price feed

GASTX publishes two standard direct-transfer Energy rental terms through an anonymous, read-only JSON endpoint. This reference is a companion to the offline MIT Energy Budget calculator, not part of its execution. The calculator makes no network requests.

**Endpoint:** `https://www.gastx.org/api/public/energy-prices`

- `GET`: read published terms. No account, API key, parameters or wallet address.
- `HEAD`: same availability status and headers, without a response body.
- `200`: validated published terms; `503`: current terms could not be verified. Don't substitute old prices when unavailable.
- `Cache-Control`: `private, no-store, max-age=0`.

Example request (read-only):

```sh
curl --fail-with-body --max-time 15 https://www.gastx.org/api/public/energy-prices
```

Illustrative v1 response format (example timestamps, not a live response):

```json
{
  "schemaVersion": 1,
  "status": "published_terms",
  "source": "public_website_pricing",
  "pricingUrl": "https://www.gastx.org/en/pricing",
  "network": "TRON",
  "resource": "ENERGY",
  "paymentMode": "direct_transfer_originating_wallet",
  "currency": "TRX",
  "amountUnit": "SUN",
  "durationMinutes": 60,
  "packs": [
    {"energy": 65000, "amountSun": 2000000},
    {"energy": 131000, "amountSun": 4000000}
  ],
  "configurationUpdatedAt": "2026-12-24T14:44:20.134Z",
  "observedAt": "2026-12-24T14:45:00.000Z"
}
```

The two amounts are package totals in SUN, not rates per Energy unit. 1 TRX is 1,000,000 SUN. Each pack is for 60 minutes. The supplied amounts reflect the published reference terms; verify the current response before displaying terms. The two UTC timestamps identify the settings update and the server's observation, not guaranteed delivery or future availability. Consumers should validate `schemaVersion`, `status`, pack IDs, positive integer amounts and the response shape. Do not present outdated prices as current.

Unavailable response:

```json
{"schemaVersion":1,"status":"unavailable","error":"PUBLIC_PRICING_UNAVAILABLE"}
```

This endpoint does **not** expose a payment address, personal or account data, order creation, inventory, supplier charges, on-chain transactions or fulfillment status. It neither creates an order nor proves payment or delivery. The published direct-transfer terms concern the TRX-originating wallet; see the [GASTX pricing page](https://www.gastx.org/en/pricing) for current customer-facing terms. For Energy and Bandwidth fundamentals, see [TRON's official Resource Model](https://developers.tron.network/docs/resource-model).

Use the [offline Energy Budget tool](../README.md) to compare one planned call using your own estimated resources and network fee. No wallet connection or private keys are required.
