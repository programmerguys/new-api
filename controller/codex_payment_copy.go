package controller

import "fmt"

const (
	codexPaymentUnsupportedMessage = "不支持的 Codex 支付渠道"
	codexPaymentConfigErrorMessage = "Codex 支付配置错误"

	codexCreditAmountTooLowMessage   = "Codex 额度金额过低"
	codexCreditOrderCreateMessage    = "创建 Codex 额度订单失败"
	codexCreditPaymentStartMessage   = "拉起 Codex 额度支付失败"
	codexCreditProductMissingMessage = "请选择 Codex 额度产品"
	codexCreditProductConfigMessage  = "Codex 额度产品配置错误"
	codexCreditProductNotFoundMsg    = "Codex 额度产品不存在"

	codexPlanDisabledMessage      = "Codex 套餐未启用"
	codexPlanAmountTooLowMessage  = "Codex 套餐金额过低"
	codexPlanLimitReachedMessage  = "已达到该 Codex 套餐购买上限"
	codexPlanOrderCreateMessage   = "创建 Codex 套餐订单失败"
	codexPlanPaymentStartMessage  = "拉起 Codex 套餐支付失败"
	codexPlanPaymentMissingMsg    = "Codex 套餐支付方式不存在"
	codexPlanCallbackErrorMessage = "Codex 套餐支付回调地址配置错误"
)

func codexCreditMinAmountMessage(minAmount int64) string {
	return fmt.Sprintf("Codex 额度数量不能小于 %d", minAmount)
}

func codexCreditMaxAmountMessage(maxAmount int64) string {
	return fmt.Sprintf("Codex 额度数量不能大于 %d", maxAmount)
}

func codexPlanProviderConfigMessage(field string) string {
	return "该 Codex 套餐未配置 " + field
}
