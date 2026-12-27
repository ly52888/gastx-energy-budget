# TRON Energy Budget

A small offline calculator for a single planned TRON smart-contract call, such as a TRC20 USDT transfer. It compares the estimated sender-side Energy shortfall when paying by burning TRX versus obtaining one standard GASTX rental pack. No external dependencies, network requests, account access, addresses, wallets, signing, or order submission.

This is an educational estimate, not a live quote. The GASTX direct-transfer pack snapshot (26 December 2026) is 65,000 Energy for 2 TRX or 131,000 Energy for 4 TRX, each for 60 minutes. Verify current pricing and payment instructions on the [GASTX pricing page](https://www.gastx.org/en/pricing) before any actual purchase. The calculator never outputs a payment address or asks you to pay.

**Quickstart:** [简体中文](docs/quickstart-zh-cn.md) · [Español](docs/quickstart-multilingual.md#español) · [Português do Brasil](docs/quickstart-multilingual.md#português-do-brasil) · [Tiếng Việt](docs/quickstart-multilingual.md#tiếng-việt)

**한국어:** [TRC20 USDT OUT_OF_ENERGY 오류 해결 가이드](docs/trc20-out-of-energy-ko.md)

## Run

Use Node.js 18+; no package installation required.

```sh
node energy-budget.mjs '{"requiredEnergy":131000,"availableEnergy":60000,"energyFeeSun":100}'
node --test energy-budget.test.mjs
```

The numbers in the example are illustrative, not a real wallet, live quote, or recorded transaction. The result models a 71,000-Energy shortfall. At the **supplied** 100 SUN/Energy rate, burning costs an estimated 7.100000 TRX. One delivered 65K pack leaves another 6,000 Energy shortfall, giving an estimated Energy-only subtotal of 2.600000 TRX; one 131K pack gives 4.000000 TRX. A wallet with sufficient existing Energy may need no rental. The calculator returns a signed difference so a rental that costs more is not disguised as savings.

## Three inputs

- `requiredEnergy`: estimated Energy attributable to the sender for the specific planned contract call. Use the full estimate for a call without deployer sharing; if sharing applies, verify the sender's expected share separately. Never turn an unsuccessful estimate into zero.
- `availableEnergy`: the target sender's current available Energy; `EnergyLimit` minus `EnergyUsed`, floored at zero, from the current account resource data. Account resources can change before the call.
- `energyFeeSun`: the current `getEnergyFee` chain parameter in SUN per Energy. This value is mandatory; there is no implicit default. 1 TRX = 1,000,000 SUN.

Supply positive integer requirements and fees, and nonnegative available Energy. Large integer inputs can be exact decimal strings. The outputs use decimal strings for exact SUN amounts and signed TRX formatting.

For a modeled shortfall `d`, a single pack of `p` Energy and its rental price `r` in SUN, the Energy-only estimated subtotal is `r + max(0, d - p) × currentEnergyFeeSun`. Without a rental, it is `d × currentEnergyFeeSun`. No simultaneous packs or transfer-count guarantee is modeled.

## Payment and delivery are different

The public direct-purchase route does not require an account or a web order. A user chooses a confirmed standard pack, checks the current service receiving address on the genuine website, and pays the exact TRX amount **from the wallet that needs Energy**. This payer is the Energy receiver, not necessarily the wallet that will receive USDT. Do not transfer USDT, give anyone your private key or recovery phrase, or pay from a third-party exchange withdrawal wallet. Actual delivery is checked in the sending wallet before the subsequent USDT transfer. A confirmed TRX payment is not proof of Energy delivery; keep the original TXID, verify the wallet state, and contact official support without repeating the payment when the result remains unclear.

## What it deliberately does not calculate

Energy varies with contract execution, account state and network parameters. The caller's `fee_limit` is not merely a burn-shortfall budget; consult the official rules. Bandwidth has separate consumption and charging rules, including the original TRX rental-payment transaction. The tool does not calculate bandwidth, account activation, other charges, multi-pack stacking, delivery, or the success of the real transaction. It does not generate an order or authorize any payment.

## Optional public price reference

The calculator stays offline. Developers who separately need current published GASTX direct-transfer terms can use the [read-only price feed reference](docs/public-energy-prices.md) and its [OpenAPI description](docs/public-energy-prices.openapi.json). Never treat the feed as payment, inventory, or delivery proof.

## Protocol references

- [TRON resource model](https://developers.tron.network/docs/resource-model)
- [Bandwidth and Energy](https://developers.tron.network/docs/bandwidth-and-energy)
- [EstimateEnergy](https://developers.tron.network/reference/estimateenergy)
- [GetAccountResource](https://developers.tron.network/reference/getaccountresource)
- [GetChainParameters](https://developers.tron.network/reference/wallet-getchainparameters)
- [FeeLimit & Energy cost](https://developers.tron.network/docs/set-feelimit)
- [Paying for resources and sharing](https://developers.tron.network/docs/paying-for-resources)

## License

Released as a standalone open-source educational tool under the [MIT License](LICENSE). No third-party source or private GASTX code is included.
