# CyberPoet Codex API 冒烟测试

本文档记录 ZCode / Codex CLI / Responses API 接入前的最小线上冒烟方式。目标是可重复、隔离、低消耗，并且不在日志、报告或 git 中写入任何 API key、token、OAuth 材料或 Authorization 原文。

## API Key 与 Base URL 信源

### 用户 API Key 创建路径

- `router/api-router.go`：用户 token 路由集中在 `/api/token`。
- `POST /api/token/` -> `controller.AddToken`：登录用户创建站内 API token。
- `POST /api/token/:id/key` -> `controller.GetTokenKey`：受控取回完整 token key。该接口会返回完整 key，只能通过控制台或 secret manager 等受控通道使用，不要写入脚本、日志或文档。
- `GET /api/token/`、`GET /api/token/:id` -> 返回脱敏 token 信息。
- 前端 token 管理页会通过受控 API 取 key 并拼成客户端使用的 `sk-...` 形式；不要从前端源码、日志或截图中复制真实 key。

### Base URL 配置

- 公开 CyberPoet Codex base URL：`https://ai.kaigongpai.com/v1`。
- 文档信源：`docs/cyberpoet-codex.md`。
- 控制台默认 API 信息：`setting/console_setting/config.go` 的 `defaultApiInfo`。
- 初始化数据：`scripts/seed_cyberpoet_codex_plans.sql` 的 `console_setting.api_info`。
- 本机用户级 Codex 配置发现了 `wire_api = "responses"` 的 provider 配置，但当前 base URL 指向第三方 UniAPI，env key 为 `UNIAPI_API_KEY`。该 key 不属于 CyberPoet Codex 专用测试 key，本次未用于 CyberPoet 线上 Responses 请求。

## 脚本

脚本位置：

```bash
scripts/codex_responses_smoke.mjs
```

最小鉴权请求：

```bash
BASE_URL=https://ai.kaigongpai.com/v1 \
API_KEY="$CYBERPOET_CODEX_API_KEY" \
MODEL=gpt-5.5 \
node scripts/codex_responses_smoke.mjs
```

无 key 负向验证：

```bash
BASE_URL=https://ai.kaigongpai.com/v1 \
MODEL=gpt-5.5 \
node scripts/codex_responses_smoke.mjs --expect-auth-failure
```

脚本会执行：

- `GET /v1/models`：可选模型列表探针，成功时检查 `data` 是否为 list；401/403 可作为无 key 负向成功；404/405 按 optional endpoint 处理。
- `POST /v1/responses` with `stream: false`：检查 HTTP、JSON、top-level shape、`output` 是否为 list、`output_text` 和 `usage` 形态。若出现 ZCode 之前遇到的 “stream=false 返回非 list” 类问题，会明确打印 `output 不是 list` 诊断。
- `POST /v1/responses` with `stream: true`：检查是否返回 SSE，统计 SSE frame 数、event name、JSON event type、`[DONE]` 标记和解析错误。若不是 SSE，会明确打印 `stream=true 预期 text/event-stream`。

日志约束：

- 不打印 Authorization header。
- 不打印 API key 原文。
- 错误 body 会做 `Bearer`、`sk-...`、JWT、`api_key`、`token` 字段脱敏后再预览。
- 默认请求体只包含 `input: "Reply with exactly OK."` 与 `max_output_tokens: 8`，用于低消耗真实冒烟。

## 2026-06-19 负向线上结果

本机未发现 `CYBERPOET_CODEX_API_KEY` 或 `API_KEY` 中可确认归属为 CyberPoet Codex 的测试 key；为避免误用第三方 provider key 或消耗 ChatGPT/Codex 重置机会，本次只做无 key 负向验证。

命令：

```bash
BASE_URL=https://ai.kaigongpai.com/v1 \
MODEL=gpt-5.5 \
node scripts/codex_responses_smoke.mjs --expect-auth-failure
```

结果：

| 探针 | HTTP | 结论 |
|------|------|------|
| `GET /v1/models` | 401 | endpoint 可达，未放行无 key 请求 |
| `POST /v1/responses`, `stream=false` | 401 | endpoint 可达，鉴权门生效 |
| `POST /v1/responses`, `stream=true` | 401 | endpoint 可达，鉴权门生效 |

脚本退出码为 `0`，含义是负向鉴权验证符合预期；这不代表已完成 authenticated Responses API 成功冒烟。

## Authenticated 冒烟完成标准

拿到归属明确的 CyberPoet Codex 用户 API key 后，运行最小鉴权命令。成功标准：

- `/v1/models` 若启用，返回 JSON object 且 `data` 为 list，或明确 not-applicable。
- `stream=false` 返回 HTTP 2xx、JSON object、`output` 为 list。
- `stream=true` 返回 HTTP 2xx 且可解析 SSE frame。
- 脚本日志中只出现 `auth=set`，不出现 key/token/Authorization 原文。

若失败，优先根据脚本诊断判断是鉴权、路由、模型名、non-stream shape 还是 SSE shape 问题，不要只记录 failed。
