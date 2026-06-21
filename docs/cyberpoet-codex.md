# CyberPoet Codex 配置指南

CyberPoet Codex 是专注 Codex 订阅中转的 New API 部署口径，面向 ZCode、Codex CLI 和 OpenAI Responses API 兼容客户端。用户侧只需要购买套餐、生成站内 API Key、配置统一 Base URL，就可以用更低月费获得稳定的 Codex 风格开发工作流；不需要接触上游账号、OAuth token、cookie 或其它敏感材料。

## 产品定位

| 维度 | 口径 |
|------|------|
| 产品名称 | CyberPoet Codex |
| 核心定位 | Codex Subscription Relay |
| 优先场景 | ZCode、Codex CLI、OpenAI Responses API 兼容客户端 |
| API Base URL | `https://ai.kaigongpai.com/v1` |
| 站内文档入口 | `https://ai.kaigongpai.com/about` |
| 主接口 | `POST /v1/responses` |
| 响应模式 | 支持 stream 与 non-stream |

CyberPoet Codex 的首要目标是让 Codex 风格的开发工作流更便宜、更稳定、更容易接入。公开文案应优先讲 Codex relay、Responses API、开发工具配置和套餐权益，不要把它包装成泛用模型市场或全模型供应商聚合站。

## 3 步接入

### 1. 购买套餐

登录 CyberPoet Codex 控制台，进入套餐或钱包页面，选择适合当前开发强度的 Codex relay 月度套餐。首次接入建议从 Starter 开始验证支付、Base URL、API Key 和客户端配置；日常或团队高频使用再切换到 Standard、Pro 或 Team。

套餐购买完成后，以控制台显示的订阅状态、剩余额度和可用模型为准；公开文档只给上手路径和默认口径。

### 2. 生成 API Key

在控制台进入 API Key / Tokens 页面，创建一个新的用户 API Key。建议为 ZCode、Codex CLI 或自动化任务分别创建独立 Key，方便后续查看用量、限制范围和轮换。

API Key 只应该放在本机环境变量、系统 secret manager、CI secret 或客户端的受控配置框里。不要把 API Key 粘贴到公开聊天、README、截图、日志、GitHub issue、工单或任何公开渠道。

### 3. 配置 ZCode / Codex CLI

客户端只需要三项核心信息：

| 字段 | 值 |
|------|----|
| Base URL | `https://ai.kaigongpai.com/v1` |
| Endpoint | `/v1/responses` |
| API Key | 控制台生成的 CyberPoet Codex 用户 API Key |

如果客户端要求填写完整接口地址，使用 `https://ai.kaigongpai.com/v1/responses`；如果客户端把 Base URL 和 path 分开填写，Base URL 只填 `https://ai.kaigongpai.com/v1`，不要重复拼成 `/v1/v1/responses`。

## 套餐与额度

上线默认套餐如下。后台套餐配置和支付后台始终是实时真相源，文档只描述当前产品口径。

| 套餐 | 价格 | 周期 | 默认额度 | 适用场景 |
|------|------|------|----------|----------|
| Starter | `$19` | 1 个月 | `$25` | 轻量个人 Codex relay |
| Standard | `$49` | 1 个月 | `$80` | 日常 ZCode / Codex CLI 工作 |
| Pro | `$99` | 1 个月 | `$190` | 更高额度和优先路由 |
| Team | `$199` | 1 个月 | `$420` | 小团队共享 Codex relay |

额度是平台内的用量余额口径，实际消耗取决于模型、请求长度、工具调用、流式响应和后台计费配置。对外说明时不要承诺无限量、固定吞吐或绕过上游限制。

## 客户端配置细节

### ZCode

在 ZCode 中新增 OpenAI / Responses API 兼容 provider。若 ZCode 同时提供 Chat Completions 和 Responses 选项，选择 Responses 或 `/responses` 路径。

| 字段 | 值 |
|------|----|
| Provider | Responses API compatible |
| Base URL | `https://ai.kaigongpai.com/v1` |
| API Key | CyberPoet Codex 控制台生成的用户 API Key |
| Endpoint | `/v1/responses` |
| Model | 使用控制台展示的 Codex 模型名 |

如果客户端同时支持 Chat Completions 和 Responses API，优先选择 Responses API。CyberPoet Codex 的 Codex relay 路径以 `/v1/responses` 为主，不以 `/v1/chat/completions` 作为核心入口。

### Codex CLI

Codex CLI 的 provider 配置应写在用户级 `~/.codex/config.toml`，不要写在项目级 `.codex/config.toml`。OpenAI 官方配置参考说明了 `model_providers.<id>.base_url`、`env_key` 和 `wire_api = "responses"` 的用法，并指出 provider 配置应放在用户级配置中。

```toml
model = "<console-codex-model-name>"
model_provider = "cyberpoet-codex"

[model_providers.cyberpoet-codex]
name = "CyberPoet Codex"
base_url = "https://ai.kaigongpai.com/v1"
env_key = "CYBERPOET_CODEX_API_KEY"
wire_api = "responses"
request_max_retries = 4
stream_max_retries = 5
stream_idle_timeout_ms = 300000
```

API Key 放到本机环境变量或系统 secret manager 中，不要写进 README、脚本、日志或 git：

```bash
export CYBERPOET_CODEX_API_KEY="<your-cyberpoet-codex-api-key>"
```

参考：OpenAI Codex 配置文档 `https://developers.openai.com/codex/config-reference#configtoml`。

### Responses API

任何兼容 OpenAI Responses API 的客户端都可以直接调用统一 Base URL：

```bash
curl https://ai.kaigongpai.com/v1/responses \
  -H "Authorization: Bearer <your-cyberpoet-codex-api-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<console-codex-model-name>",
    "input": "Say hello from CyberPoet Codex",
    "stream": false
  }'
```

流式响应：

```bash
curl https://ai.kaigongpai.com/v1/responses \
  -H "Authorization: Bearer <your-cyberpoet-codex-api-key>" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "<console-codex-model-name>",
    "input": "Stream a short coding plan",
    "stream": true
  }'
```

### stream 选择

`stream` 不是固定必须为 `true`。

| 场景 | 推荐值 | 说明 |
|------|--------|------|
| ZCode、Codex CLI 或其它支持 SSE 的交互式客户端 | `stream: true` | 适合边生成边显示、长任务进度和工具调用事件流。 |
| 普通 Responses API 调用、脚本、Webhook、后端聚合响应 | `stream: false` | 适合一次性拿完整 JSON 响应，便于解析、记录和重试。 |

如果客户端能稳定处理 Server-Sent Events，优先用 `stream=true` 获得更好的交互体验；如果客户端只需要聚合后的完整响应，或没有 SSE 解析能力，使用 `stream=false`。

## 稳定性口径

对外可以描述的稳定性能力：

- 优先渠道和账号权重：把 Codex 请求优先路由到健康、额度充足的渠道。
- 健康检查与失败重试：减少单个上游账号、网络连接或临时错误对用户请求的影响。
- 耗尽回避：账号额度接近耗尽或不可用时，尽量切换到可用渠道。
- 流式与非流式聚合：同一 Base URL 覆盖 ZCode、Codex CLI 和 Responses API 客户端的常见响应模式。
- 用量可视：用户可以在控制台查看请求成本、订阅额度和剩余用量。

不要承诺的内容：

- 不承诺 100% 在线、无限额度、固定并发或固定吞吐。
- 不承诺绕过上游平台限制、风控、账号限制或模型策略。
- 不在公开文档中展示上游账号材料、OAuth token、cookie、refresh token、session 或内部渠道 key。

## 故障排查

| 问题 | 检查项 | 处理方式 |
|------|--------|----------|
| ZCode 连接失败或返回接口不支持 | Provider 是否选成 Responses / `/responses` | 切到 Responses API compatible provider，不要走 Chat Completions 默认路径。 |
| 请求地址 404 或路径异常 | Base URL 是否重复带 `/v1` | Base URL 填 `https://ai.kaigongpai.com/v1`；完整接口才是 `https://ai.kaigongpai.com/v1/responses`。 |
| 模型不存在、无权限或路由不到渠道 | `model` 是否和控制台展示完全一致 | 从控制台复制可用 Codex 模型名，不要手写猜测模型名。 |
| Codex CLI 没有走 CyberPoet provider | `~/.codex/config.toml` 是否设置 `model_provider = "cyberpoet-codex"` 和 `wire_api = "responses"` | provider 配置放用户级 `~/.codex/config.toml`，不要只写项目级 `.codex/config.toml`。 |
| 鉴权失败 | 环境变量是否存在、API Key 是否完整 | 设置 `CYBERPOET_CODEX_API_KEY`，不要把 Key 写进仓库；必要时在控制台重新生成并轮换。 |
| 流式解析报错 | 客户端是否支持 SSE | 支持 SSE 用 `stream=true`；不支持时改为 `stream=false`。 |
| API Key 泄露风险 | 是否贴到公开渠道 | 立即删除公开内容，在控制台轮换 Key，并检查近期用量。 |

## 运营说明

- 用户文案统一使用 `CyberPoet Codex`、`Codex Subscription Relay`、`Responses API`、`ZCode`、`Codex CLI`。
- 公开 Base URL 只写 `https://ai.kaigongpai.com/v1`。
- 用户 API Key 只通过控制台或受控 secret 通道交付；示例中只使用占位符。
- 后台渠道里的上游 Codex 账号、OAuth JSON、代理配置和权重属于运营私密配置，不进入 README、docs、截图、日志或公开页面。
- 如果后续套餐、额度或默认模型改动，优先更新本文件，再从 README 链接到这里，避免多个文档分叉。
