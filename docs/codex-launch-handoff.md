# 开工派 Codex 提交前审计

审计时间：2026-06-19 01:53 CST
审计角色：并发 worker 5，提交前整理 / secret hygiene / 变更审计
工作树前提：当前仓库存在其它并发修改者，本审计只记录本时间点观察，不代表最终提交状态。

## Git 状态快照

- 当前分支：`codex/reset-credits-ui`
- 暂存区：未发现已暂存变更。
- 已修改路径：`107` 个。
- 未跟踪入口：`11` 个；其中 `output/` 展开后包含 `13` 个 Playwright 验收文件。
- `git diff --stat`：`107 files changed, 1754 insertions(+), 831 deletions(-)`。
- `git diff --check`：通过，无输出。

收口时观察到并发 worker 继续新增文件，正式提交前应以最新 `git status --short --untracked-files=all` 为准。新增项包括：

- `docs/codex-api-smoke.md`
- `docs/kaigongpai-payment-readiness.md`
- `scripts/check_kaigongpai_payment_readiness.sh`
- `scripts/codex_responses_smoke.mjs`
- `scripts/codex_responses_smoke_test.mjs`
- `web/classic/src/components/dashboard/StabilityOpsPanel.jsx`

审计过程中曾短暂观察到 `.playwright-cli/*.log` 和 `.playwright-cli/*.yml` runtime 文件，随后收口状态中已不再出现；若正式提交前再次出现，应按本地运行产物忽略。

## 建议提交路径

### 品牌定位 / 文档入口

- `README.md`
- `README.en.md`
- `README.zh_CN.md`
- `README.zh_TW.md`
- `README.fr.md`
- `README.ja.md`
- `docs/installation/BT.md`
- `docs/kaigongpai-codex.md`
- `web/default/index.html`
- `web/classic/index.html`

注意：项目 `AGENTS.md` 明确保护 `new-api` 与 `QuantumNous` 相关标识。品牌定位提交前建议人工再看一遍这些 README、HTML title/meta 和 footer diff，确认没有删除或替换受保护项目身份。

### Responses API / Codex relay

- `common/constants.go`
- `router/api-router.go`
- `relay/channel/codex/adaptor.go`
- `relay/channel/codex/stream_to_response.go`
- `relay/channel/codex/adaptor_test.go`

这些路径适合独立提交，便于后续回看 Responses API 行为修复和测试覆盖。

### 套餐 / 支付 / 配置

- `controller/subscription.go`
- `controller/subscription_payment_creem.go`
- `controller/subscription_payment_epay.go`
- `controller/subscription_payment_stripe.go`
- `controller/subscription_payment_waffo_pancake.go`
- `controller/topup_creem.go`
- `controller/topup_stripe.go`
- `controller/topup_waffo.go`
- `controller/topup_waffo_pancake.go`
- `setting/console_setting/config.go`
- `scripts/seed_kaigongpai_codex_plans.sql`

需复核：`controller/codex_payment_copy.go` 是未跟踪 Go 源码，文件名带 `copy`。如果是正式生产逻辑，建议在提交前由 owner 判断是否改成职责明确的正式命名；如果只是临时参考文件，不应提交。

### 前端公开页 / 控制台文案

- `web/default/src/features/home/**`
- `web/default/src/features/pricing/**`
- `web/default/src/features/subscriptions/**`
- `web/default/src/features/wallet/**`
- `web/default/src/features/models/**`
- `web/default/src/features/rankings/**`
- `web/default/src/features/dashboard/**`
- `web/default/src/features/channels/**`
- `web/default/src/components/layout/**`
- `web/default/src/hooks/use-sidebar-data.ts`
- `web/default/src/hooks/use-top-nav-links.ts`
- `web/default/src/i18n/static-keys.ts`
- `web/default/src/lib/constants.ts`
- `web/default/src/lib/nav-modules.ts`
- `web/default/src/lib/codex-relay-copy.ts`
- `web/default/src/types/bun-test.d.ts`
- `web/classic/src/**`
- `web/classic/src/components/dashboard/StabilityOpsPanel.jsx`

需复核：`web/default/src/lib/codex-relay-copy.ts` 同样带 `copy`，建议确认是正式封装还是临时复制件。

### 验证文档 / 脚本

- `docs/codex-api-smoke.md`
- `docs/kaigongpai-payment-readiness.md`
- `scripts/check_kaigongpai_payment_readiness.sh`
- `scripts/codex_responses_smoke.mjs`
- `scripts/codex_responses_smoke_test.mjs`

这些更适合跟验证/运维交付一起提交；不要和核心 relay 行为修复混在同一个 commit 里。

## 建议忽略 / 不提交

`output/playwright/` 当前未被 `.gitignore` 忽略，包含以下本地验收产物：

- `output/playwright/*.png`
- `output/playwright/*.snapshot.txt`
- `.playwright-cli/*.log`
- `.playwright-cli/*.yml`

判断：不建议进入正式代码提交。它们适合作为本地验收证据，若要长期留存，建议移动到外部交付物或只在审计文档中记录文件名。后续可单独评估是否把 `output/` 加入 `.gitignore`，但本 worker 未修改 `.gitignore` 以避免冲突。

## Secret hygiene 结果

### 未发现

在当前已修改和未跟踪路径中，未发现以下应排除产物：

- `.env` / `.env.*`
- cookie / browser profile / storage state
- runtime DB / SQLite / db-journal
- OAuth JSON / private key / pem / p12
- log / cache / session dump
- 明文 OpenAI/GitHub/AWS/Google/Slack 等常见高风险 token 模式

### 疑似但当前看起来可解释

- `docs/kaigongpai-codex.md`：命中 API key、Authorization、Bearer、cookie 等词。抽查为文档示例和安全说明，未输出或确认任何密钥明文；提交前建议 owner 再做一次占位符检查。
- `docs/codex-api-smoke.md`：命中 Authorization / API_KEY / Bearer 等词。抽查为 smoke 文档、无 key 负向验证说明和脱敏约束；提交前建议确认所有命令仍使用占位符或环境变量名。
- `docs/kaigongpai-payment-readiness.md`：命中支付配置字段名。当前看起来是 readiness 说明，不是 secret 原文。
- `scripts/codex_responses_smoke.mjs`：命中 API key / Bearer / token 等词。抽查为参数读取和日志脱敏逻辑；提交前建议确认不会打印原始 header/key。
- `scripts/codex_responses_smoke_test.mjs`：命中 Bearer / API key / JWT 样式字符串。抽查为脱敏测试夹具；建议确认夹具均为 fake 值。
- `scripts/check_kaigongpai_payment_readiness.sh`：命中支付 key 字段名。抽查为只读检查配置项是否存在/为空，不应输出 secret 原文；提交前建议再确认脚本日志只输出状态。
- `controller/topup_waffo.go`：命中 `apiKey` / `privateKey` 字段名。抽查为从配置读取字段并传给 SDK，未发现硬编码密钥值。
- `web/classic/src/components/table/tokens/*`：路径命中 `tokens`，属于业务 token UI。
- `web/default/src/components/profile-dropdown.tsx`、`web/default/src/features/profile/components/profile-header.tsx`：路径命中 `profile`，属于用户资料 UI。
- `output/playwright/*`：路径和文件类型属于 runtime 验收产物，应忽略。

## 推荐 commit 拆分

1. 品牌定位与文档：README 多语言、安装文档、`docs/kaigongpai-codex.md`、HTML title/meta/footer 等。
2. Responses API 修复：Codex relay adaptor、stream-to-response 转换、路由常量、相关测试。
3. 套餐与支付：subscription/topup controllers、console setting、plan seed SQL。
4. 前端公开页：`web/default` home/pricing/rankings/dashboard/nav 等可见页面和文案。
5. classic 前端同步：`web/classic` 首页、pricing、充值、订阅、i18n 和 CSS。
6. 验证文档和脚本：API smoke、payment readiness、脚本测试、本审计 handoff。
7. 验证产物不提交：`output/playwright/*` 只作为本地证据，正式提交前保持未跟踪或加入忽略策略。

## 下一步建议

- 正式提交前再次运行 `git status --short --untracked-files=all`，确认并发 worker 没有新增 runtime 或 secret 产物。
- 对 `controller/codex_payment_copy.go` 和 `web/default/src/lib/codex-relay-copy.ts` 做命名/归属复核。
- 对 README/HTML/footer 的品牌改动做一次受保护标识复核。
- 提交时使用显式路径 `git add <paths>`，不要使用 `git add -A`。
