# TRON Energy Budget — guía rápida / início rápido / hướng dẫn nhanh

This guide covers the same offline MIT calculator as the [English README](../README.md). Choose your language: [Español](#español) · [Português do Brasil](#português-do-brasil) · [Tiếng Việt](#tiếng-việt).

## Español

Calcula el componente estimado de energía de una llamada de contrato inteligente en TRON, por ejemplo, una transferencia de USDT TRC20. Compara pagar el déficit quemando TRX con alquilar un paquete de energía. No necesita una cuenta, clave privada, dirección de cartera ni conexión a la red.

### Cómo usarlo

Descarga este repositorio y abre una terminal en su carpeta. Con Node.js 18 o posterior:

```sh
node energy-budget.mjs '{"requiredEnergy":131000,"availableEnergy":60000,"energyFeeSun":100}'
```

- `requiredEnergy`: energía estimada que le corresponde pagar a la cartera emisora en la llamada concreta.
- `availableEnergy`: energía disponible en esa cartera antes de enviar, es decir, `EnergyLimit - EnergyUsed` (como mínimo, 0).
- `energyFeeSun`: parámetro vigente `getEnergyFee`, expresado en SUN por unidad de energía. Es obligatorio; no hay valor por defecto. 1 TRX = 1 000 000 SUN.

En el ejemplo ilustrativo faltan 71 000 unidades de energía. Usando **100 SUN por unidad como supuesto de cálculo, no como tarifa vigente**, el componente estimado es:

| Modalidad | TRX (solo energía) |
| --- | ---: |
| Sin alquiler | 7,100000 |
| Un paquete de 65 000 + quema residual | 2,600000 |
| Un paquete de 131 000 | 4,000000 |

No siempre conviene alquilar: si ya dispones de suficiente energía, el déficit modelado es cero. La estimación no incluye ancho de banda, la transacción de pago del alquiler, activación de cuenta ni otros costes. No es una cotización, una orden ni una garantía de entrega. Los paquetes del ejemplo corresponden a la referencia de GASTX del 26/12/2026; consulta los términos actuales por separado.

## Português do Brasil

Calcule o componente estimado de energia de uma chamada de contrato inteligente na TRON, como uma transferência de USDT TRC20. Compare a queima de TRX para cobrir a energia que falta com o aluguel de um pacote. O cálculo funciona offline, sem conta, endereço de carteira, chave privada ou acesso à rede.

### Como usar

Baixe este repositório e abra um terminal na pasta do projeto. Use Node.js 18 ou superior:

```sh
node energy-budget.mjs '{"requiredEnergy":131000,"availableEnergy":60000,"energyFeeSun":100}'
```

- `requiredEnergy`: energia estimada que cabe à carteira remetente pagar na chamada específica.
- `availableEnergy`: energia disponível na carteira remetente antes do envio, isto é, `EnergyLimit - EnergyUsed` (mínimo 0).
- `energyFeeSun`: parâmetro vigente `getEnergyFee`, em SUN por unidade de energia. É obrigatório; não existe valor padrão. 1 TRX = 1.000.000 SUN.

Neste exemplo ilustrativo faltam 71.000 unidades de energia. Com **100 SUN por unidade como hipótese de cálculo, não como tarifa vigente**, o custo estimado é:

| Opção | TRX (somente energia) |
| --- | ---: |
| Sem aluguel | 7,100000 |
| Um pacote de 65.000 + queima residual | 2,600000 |
| Um pacote de 131.000 | 4,000000 |

Alugar nem sempre é necessário: se a carteira já tem energia suficiente, o déficit calculado é zero. A estimativa não inclui largura de banda (Bandwidth), a transação usada para pagar o aluguel, ativação de conta nem outras taxas. Não é cotação, ordem ou garantia de entrega. Os pacotes do exemplo são os valores de referência da GASTX de 26/12/2026; consulte os termos atuais separadamente.

## Tiếng Việt

Ước tính riêng phần chi phí năng lượng (Energy) cho một lần gọi hợp đồng thông minh trên TRON, chẳng hạn giao dịch chuyển USDT theo chuẩn TRC20. Công cụ so sánh chi phí đốt TRX để bù phần năng lượng thiếu với chi phí thuê một gói năng lượng. Chạy ngoại tuyến, không cần tài khoản, địa chỉ ví, khóa riêng tư hay kết nối mạng.

### Cách sử dụng

Tải kho mã nguồn này về, mở cửa sổ dòng lệnh tại thư mục dự án và sử dụng Node.js 18 trở lên:

```sh
node energy-budget.mjs '{"requiredEnergy":131000,"availableEnergy":60000,"energyFeeSun":100}'
```

- `requiredEnergy`: lượng Energy ước tính mà ví gửi phải chịu cho lần gọi hợp đồng cụ thể.
- `availableEnergy`: Energy có sẵn của ví gửi trước khi giao dịch, bằng `EnergyLimit - EnergyUsed` (không nhỏ hơn 0).
- `energyFeeSun`: tham số mạng hiện hành `getEnergyFee`, tính bằng SUN trên mỗi đơn vị Energy. Bắt buộc nhập; không có giá trị mặc định. 1 TRX = 1.000.000 SUN.

Ví dụ minh họa thiếu 71.000 đơn vị Energy. Với **giả định 100 SUN cho mỗi đơn vị Energy, không phải mức phí mạng hiện hành**, chi phí ước tính là:

| Phương án | TRX (chỉ tính Energy) |
| --- | ---: |
| Không thuê | 7,100000 |
| Một gói 65.000 + đốt TRX bù phần còn thiếu | 2,600000 |
| Một gói 131.000 | 4,000000 |

Nếu ví đã có đủ Energy thì phần thiếu theo mô hình bằng 0; không phải lúc nào cũng cần thuê. Kết quả chưa tính Bandwidth, giao dịch thanh toán tiền thuê, kích hoạt tài khoản và các loại phí khác. Đây không phải báo giá, đơn hàng hay cam kết giao Energy. Các gói trong ví dụ là mức tham chiếu của GASTX ngày 26/12/2026; hãy kiểm tra điều khoản hiện hành riêng.

## Technical references / Referencias / Referências / Tài liệu

- [TRON resource model](https://developers.tron.network/docs/resource-model)
- [EstimateEnergy](https://developers.tron.network/reference/estimateenergy)
- [GetAccountResource](https://developers.tron.network/reference/getaccountresource)
- [GetChainParameters](https://developers.tron.network/reference/wallet-getchainparameters)
- [Public read-only package terms](public-energy-prices.md)
- [MIT License](../LICENSE)
