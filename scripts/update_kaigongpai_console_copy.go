package main

import (
	"fmt"
	"log"
	"sort"

	"github.com/QuantumNous/new-api/model"
)

var kaigongpaiConsoleCopy = map[string]string{
	"console_setting.api_info": `[
  {
    "url": "https://ai.kaigongpai.com/v1",
    "route": "Codex subscription relay",
    "description": "稳定、高性价比的 Codex 接入，面向 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue 和 Windsurf。",
    "color": "cyan"
  },
  {
    "url": "https://ai.kaigongpai.com/v1/responses",
    "route": "Responses API",
    "description": "兼容主流 AI 编程客户端和 Agent 工作流的 Responses API 主入口。",
    "color": "blue"
  }
]`,
	"console_setting.announcements": `[
  {
    "content": "开工派 Codex 专注于稳定的 Codex 订阅中转，支持 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf 等主流 AI 编程客户端。",
    "publishDate": "2026-06-19T00:00:00Z",
    "type": "success",
    "extra": "使用订阅套餐获得可预测的月度容量。"
  }
]`,
	"console_setting.faq": `[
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
]`,
}

func main() {
	if err := model.InitDB(); err != nil {
		log.Fatalf("init database: %v", err)
	}

	keys := make([]string, 0, len(kaigongpaiConsoleCopy))
	for key := range kaigongpaiConsoleCopy {
		keys = append(keys, key)
	}
	sort.Strings(keys)

	for _, key := range keys {
		option := model.Option{Key: key}
		if err := model.DB.FirstOrCreate(&option, model.Option{Key: key}).Error; err != nil {
			log.Fatalf("create option %s: %v", key, err)
		}
		option.Value = kaigongpaiConsoleCopy[key]
		if err := model.DB.Save(&option).Error; err != nil {
			log.Fatalf("save option %s: %v", key, err)
		}
		fmt.Printf("updated %s\n", key)
	}
}
