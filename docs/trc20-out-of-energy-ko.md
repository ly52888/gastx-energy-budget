# TRON USDT(TRC20) 송금 실패: OUT_OF_ENERGY 오류를 확인하는 방법

USDT를 보내다가 `OUT_OF_ENERGY`가 표시되더라도 바로 다시 송금하거나 에너지를 추가로 대여할 필요는 없습니다. 먼저 기존 거래의 실행 결과와 자원을 확인하세요. 이 문서는 TRON의 자원 모델을 설명하는 교육용 가이드입니다. 실제 결제, 주문 또는 지갑 연결을 하지 않습니다.

## 1. 기존 거래 결과부터 확인하기

지갑의 거래 내역이나 신뢰할 수 있는 블록 탐색기에서 기존 거래의 TXID를 확인합니다. 개발자는 TRON의 [GetTransactionInfoById](https://developers.tron.network/reference/gettransactioninfobyid)로 실행 영수증의 상태, 실제 에너지 소비량, 수수료 정보를 조회할 수 있습니다.

- 거래가 이미 성공했다면 같은 송금을 반복하지 마세요.
- 결과가 불명확하다면 기존 거래의 확인 상태를 먼저 확인합니다.
- 거래가 실패해도 실행 과정에서 자원이 소비되거나 수수료가 발생할 수 있습니다.
- `REVERT`, `OUT_OF_TIME`과 같은 다른 오류는 원인이 다를 수 있습니다. 단순히 에너지가 부족하다고 단정하지 마세요.

## 2. USDT를 보내는 지갑의 자원 확인하기

TRC20 토큰 전송에는 스마트 계약 실행에 필요한 Energy(에너지)와 거래 데이터에 필요한 Bandwidth(대역폭)가 모두 필요합니다. **USDT를 보내는 지갑**의 자원을 확인해야 합니다. USDT를 받는 지갑의 잔액과 혼동하지 마세요.

[GetAccountResource](https://developers.tron.network/reference/getaccountresource)에서 확인할 수 있는 값 중, 이 저장소의 계산기는 다음과 같이 사용 가능한 에너지를 계산합니다.

```text
availableEnergy = max(0, EnergyLimit - EnergyUsed)
```

이미 충분한 자원이 있다면 추가 대여가 불필요할 수도 있습니다. 위임된 자원의 만료 여부, 사용한 에너지, 대역폭, 지갑의 TRX 잔액도 따로 확인하세요.

## 3. 같은 USDT 금액의 송금 수수료가 다른 이유

수신자가 토큰을 이미 보유하는 경우와 잔액이 0인 경우에는 계약이 기록하는 상태가 달라질 수 있습니다. 동적 에너지 모델, 계약의 구현, 계정 상태에 따라서도 실제 필요량이 달라집니다. 따라서 65,000 또는 131,000 Energy라는 수치만으로 모든 송금의 비용을 확정할 수 없습니다.

개발자는 송금하려는 정확한 계약 호출의 필요 에너지를 [EstimateEnergy](https://developers.tron.network/reference/estimateenergy-2) 등 지원되는 조회 방식으로 다시 추정할 수 있습니다. 추정이 실패했을 때 0으로 바꾸면 안 됩니다. 추정은 실행 결과를 보장하지 않습니다.

## 4. fee_limit도 확인하기

`fee_limit`은 스마트 계약 호출에서 발신자가 부담할 수 있는 에너지 예산의 상한이며 단위는 SUN입니다. 보유 에너지가 충분하더라도 설정된 상한이 너무 낮으면 `OUT_OF_ENERGY`가 발생할 수 있습니다. 반대로 상한을 높여도 실제 자원이나 잔액이 부족한 경우는 해결되지 않습니다.

무조건 높은 값으로 설정하지 말고 예상 계약 실행 비용과 지갑의 표시 내용을 확인하세요. 자세한 기준은 [FeeLimit & Energy cost](https://developers.tron.network/docs/set-feelimit)를 참고하세요. 에너지와 대역폭의 네트워크 비용은 서로 다른 항목입니다.

## 5. 부족한 에너지의 비용을 오프라인에서 계산하기

이 저장소는 Node.js 18 이상에서 동작하는 MIT 라이선스의 오프라인 계산기입니다. 지갑 주소, 개인 키, 복구 문구, 로그인 정보나 외부 네트워크 요청이 필요하지 않습니다.

```sh
node energy-budget.mjs '{"requiredEnergy":131000,"availableEnergy":60000,"energyFeeSun":100}'
```

입력값은 예시입니다. 실제 지갑이나 거래가 아닙니다. `energyFeeSun`은 최신 네트워크의 `getEnergyFee` 값으로 확인해 입력해야 하며 기본값이 없습니다. 1 TRX = 1,000,000 SUN입니다.

위 예시는 에너지가 71,000 부족한 경우입니다. 계산기에 **가정값 100 SUN/Energy**을 입력하면 다음 결과가 나옵니다.

| 가정한 방식 | 에너지 비용만 추정 |
|---|---:|
| 추가 대여 없이 부족분 소각 | 7.100000 TRX |
| 예시 65K 자원 패키지 + 남은 부족분 소각 | 2.600000 TRX |
| 예시 131K 자원 패키지 | 4.000000 TRX |

패키지 금액은 계산기의 2026-12-26 참고값을 사용한 추정입니다. 위 수치는 실시간 요금이나 현재 구매 견적이 아니며, 거래 성공이나 자원 지급을 보장하지 않습니다. 대역폭, 결제 거래 자체의 수수료, 계정 활성화 비용, 기타 비용은 계산에 포함되지 않습니다.

아래처럼 발신자 에너지 보유량이 요구량을 이미 충족한다면 모델의 추가 에너지 소각 비용은 0입니다. 실제 거래에 대역폭이나 별도 비용이 필요한지는 따로 확인해야 합니다.

```sh
node energy-budget.mjs '{"requiredEnergy":131000,"availableEnergy":131000,"energyFeeSun":100}'
```

실제 송금 전에는 기존 거래 상태, 발신 지갑, 두 자원, 계약 실행 추정치와 `fee_limit`을 다시 확인하세요. 정상 결제 여부와 에너지 사용 가능 여부는 별개의 사실입니다. 판단이 어려울 때는 지갑의 공식 도움말을 이용하고 개인 키나 복구 문구를 누구에게도 제공하지 마세요.

## 공식 TRON 자료와 소스 코드

- [Resource model](https://developers.tron.network/docs/resource-model)
- [Bandwidth and Energy](https://developers.tron.network/docs/bandwidth-and-energy)
- [Smart contract errors](https://developers.tron.network/docs/smart-contract-errors)
- [GetChainParameters](https://developers.tron.network/reference/wallet-getchainparameters)
- [영문 README 및 실행 방법](../README.md)
- [MIT 라이선스](../LICENSE)

이 가이드는 교육용입니다. 특정 지역의 금융 서비스 이용 가능성을 확인하거나, 실제 전송·구매·교환을 권유하지 않습니다.
