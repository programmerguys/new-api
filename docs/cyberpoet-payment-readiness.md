# CyberPoet Codex Payment Readiness

本文档记录 CyberPoet Codex 订阅套餐支付闭环的只读 readiness 口径。敏感配置只记录字段状态，不记录 secret、token、API key、银行卡或 webhook secret 原值。

## 订阅套餐链路

公开套餐入口：

- `GET /api/subscription/public/plans`：只返回启用套餐的公开字段，不返回支付 product id。
- `GET /api/subscription/plans`：登录用户套餐列表。
- `POST /api/subscription/{provider}/pay`：创建支付订单或 checkout session。
- 支付回调：外部支付成功后进入对应 webhook，再调用 `model.CompleteSubscriptionOrder` 创建 `user_subscriptions`。
- 余额支付：`POST /api/subscription/balance/pay` 直接扣用户余额并创建订阅，不触发外部付款。

所有支付入口先受 `payment_setting.compliance_confirmed=true` 与 `payment_setting.compliance_terms_version=v1` 保护；合规未确认时公开套餐返回空数组，支付入口拒绝继续。

## 渠道依赖字段

| 渠道 | 套餐字段 | 全局配置 | 回调/完成路径 | 当前用途 |
| --- | --- | --- | --- | --- |
| Stripe | `subscription_plans.stripe_price_id` | `StripeApiSecret`, `StripeWebhookSecret`; 额度充值另需 `StripePriceId` | `/api/stripe/webhook` -> `CompleteSubscriptionOrder` 或 `Recharge` | 订阅套餐 + 额度充值 |
| Creem | `subscription_plans.creem_product_id` | `CreemApiKey`, `CreemProducts`, `CreemWebhookSecret`; test mode 可跳过 webhook secret 验签 | `/api/creem/webhook` -> 订阅或充值分发 | 订阅套餐 + 额度充值 |
| Waffo Pancake | `subscription_plans.waffo_pancake_product_id` | 订阅需 `WaffoPancakeMerchantID`, `WaffoPancakePrivateKey`; 额度充值另需 `WaffoPancakeProductID` | `/api/waffo-pancake/webhook/:env` -> 订阅或充值分发 | 订阅套餐 + 额度充值 |
| EPay | 无 per-plan product id，使用套餐金额 | `PayAddress`, `EpayId`, `EpayKey`, `PayMethods` | `/api/subscription/epay/notify` / `return` -> `CompleteSubscriptionOrder` | 订阅套餐；额度充值复用 EPay |
| 余额支付 | `allow_balance_pay` | 用户余额、`QuotaPerUnit`、套餐价格 | 直接 DB transaction 创建订阅订单和用户订阅 | 无外部付款的真实功能测试 |

## Readiness 脚本

运行：

```bash
scripts/check_cyberpoet_payment_readiness.sh
```

可选环境变量：

- `PUBLIC_BASE_URL`：默认 `https://ai.kaigongpai.com`。
- `DB_CONTAINER`：默认 `codex-relay-postgres`。
- `DB_NAME`：默认 `new-api`。
- `DB_USER`：默认 `root`。

检查内容：

- 公网 `/api/status` 是否成功。
- 公网 `/api/subscription/public/plans` 是否成功且有公开套餐。
- DB 容器是否可只读访问。
- `subscription_plans` 中启用套餐、余额支付开关和各外部 product id 是否齐全。
- 已启用或部分配置的支付渠道是否缺关键配置。

脚本只输出 `enabled`、`disabled`、`set`、`empty`、`missing`、套餐标题和数量，不输出任何 secret 原值。

## 当前确认门

- Stripe 订阅套餐：全局 Stripe 配置已可检测，但每个套餐仍必须绑定对应 `stripe_price_id` 后才能进入真实 checkout 测试。
- Creem：需要配置 API key、产品列表和 webhook secret，并给套餐绑定 `creem_product_id` 后才能真实测试。
- Waffo Pancake：需要配置 merchant/private key，并给套餐绑定 `waffo_pancake_product_id`；若要测额度充值，还需全局 `WaffoPancakeProductID`。
- EPay：需要配置 `PayAddress`、`EpayId`、`EpayKey` 和 `PayMethods` 后才能真实测试。
- 余额支付：当前可作为无外部扣款的闭环测试路径；它会扣用户站内余额，不触发银行卡、订阅、3DS 或外部出账。
- 任何真实银行卡付款、订阅确认、3DS 最终确认或其它实际出账动作，仍是人工确认门。
