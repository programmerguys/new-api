package console_setting

import "github.com/QuantumNous/new-api/setting/config"

type ConsoleSetting struct {
	ApiInfo              string `json:"api_info"`              // 控制台 API 信息 (JSON 数组字符串)
	UptimeKumaGroups     string `json:"uptime_kuma_groups"`    // Uptime Kuma 分组配置 (JSON 数组字符串)
	Announcements        string `json:"announcements"`         // 系统公告 (JSON 数组字符串)
	FAQ                  string `json:"faq"`                   // 常见问题 (JSON 数组字符串)
	ApiInfoEnabled       bool   `json:"api_info_enabled"`      // 是否启用 API 信息面板
	UptimeKumaEnabled    bool   `json:"uptime_kuma_enabled"`   // 是否启用 Uptime Kuma 面板
	AnnouncementsEnabled bool   `json:"announcements_enabled"` // 是否启用系统公告面板
	FAQEnabled           bool   `json:"faq_enabled"`           // 是否启用常见问答面板
}

const defaultApiInfo = `[
  {
    "url": "https://ai.kaigongpai.com/v1",
    "route": "Codex subscription relay",
    "description": "稳定、高性价比的 Codex 接入，面向 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue 和 Windsurf。",
    "color": "cyan"
  },
  {
    "url": "https://ai.kaigongpai.com/v1/responses",
    "route": "Responses API",
    "description": "Codex 兼容 Responses API Agent 会话主入口。",
    "color": "blue"
  }
]`

const defaultAnnouncements = `[
  {
    "content": "开工派 Codex 专注于稳定的 Codex 订阅中转，支持 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf 等主流 AI 编程客户端。",
    "publishDate": "2026-06-19T00:00:00Z",
    "type": "success",
    "extra": "使用订阅套餐获得可预测的月度容量。"
  }
]`

const defaultFAQ = `[
  {
    "question": "开工派 Codex 适合什么客户端？",
    "answer": "支持 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf，以及兼容 OpenAI Responses API 的 Agent 工作流，目标是稳定、低延迟和高性价比。"
  },
  {
    "question": "套餐额度如何理解？",
    "answer": "套餐额度用于 Codex 订阅中转请求，适合固定月度预算和持续开发场景；高频团队可选择更高档位获得更充足的月度容量。"
  },
  {
    "question": "是否支持非 Codex 模型？",
    "answer": "当前默认定位是开工派 Codex，主线是 Codex 订阅中转、Responses API 和开发工具接入；其它模型以管理员开放的渠道和价格为准。"
  }
]`

// 默认配置
var defaultConsoleSetting = ConsoleSetting{
	ApiInfo:              defaultApiInfo,
	UptimeKumaGroups:     "",
	Announcements:        defaultAnnouncements,
	FAQ:                  defaultFAQ,
	ApiInfoEnabled:       true,
	UptimeKumaEnabled:    true,
	AnnouncementsEnabled: true,
	FAQEnabled:           true,
}

// 全局实例
var consoleSetting = defaultConsoleSetting

func init() {
	// 注册到全局配置管理器，键名为 console_setting
	config.GlobalConfig.Register("console_setting", &consoleSetting)
}

// GetConsoleSetting 获取 ConsoleSetting 配置实例
func GetConsoleSetting() *ConsoleSetting {
	return &consoleSetting
}
