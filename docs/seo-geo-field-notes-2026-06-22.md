# SEO / GEO 实干笔记（2026-06-22）

> 目标：给开工派 Codex 这类低价、稳定、Codex 订阅中转站点做可执行的 SEO + GEO（Generative Engine Optimization / AI Search Optimization）路线。资料来自官方文档、搜索引擎/AI 平台文档、行业数据研究和一线 SEO 实操笔记。

## 一句话结论

GEO 不是一套脱离 SEO 的玄学。2026 年最有效的做法是：把传统 SEO 的技术底座做到干净，再把内容改造成 **搜索引擎能索引、AI 能抽取、答案引擎愿意引用、用户能立刻照做** 的结构化事实资产。

对开工派 Codex 来说，优先级最高的不是继续堆动效，而是：

1. 让首页、套餐、文档、客户端接入页变成可抓取的静态/预渲染 HTML。
2. 做出一组“AI 编程客户端接入”专题页：Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf。
3. 每页都给出明确 Base URL、API format、模型名、stream true/false 兼容、常见错误和价格说明。
4. 加 sitemap、canonical、JSON-LD、FAQ/HowTo/Product/SoftwareApplication/Breadcrumb 等结构化数据。
5. 放开搜索型 AI 爬虫，别被 Cloudflare WAF/AI Crawl Control 一刀切挡掉。
6. 用 Google Search Console 生成式 AI 报告、Bing AI Performance、服务端日志和提示词抽样来监控 AI 引用。

## 最新高信号事实

### Google 官方口径

- Google 的 AI Overviews / AI Mode 仍然依赖 Search index 和核心质量系统；Google 官方明确说，生成式 AI 搜索优化本质上还是 SEO，不需要为了 “AEO/GEO” 另搞一套魔法。[Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- Google 专门更新了 AI features 文档，说明 AI Overviews 和 AI Mode 怎么纳入站长视角，以及如何用 snippet 控制内容展示。[AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- 2026-06 Google 发布 Search Console 生成式 AI performance reports，开始给站长单独看 AI Overviews / AI Mode / Discover 生成式 AI 可见性。[Search Generative AI performance reports](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports)
- Search Console Help 对 AI Mode 的点击、曝光、position 做了定义；AI Mode 会把用户问题拆成多个子主题并并行搜索。[Search Console clicks/impressions/position](https://support.google.com/webmasters/answer/7042828?hl=en)
- Google 对 JS 页面是“抓取 -> 渲染 -> 索引”的多阶段流程。Google 能渲染 JS，但渲染有队列成本；对 AI crawler 和小搜索引擎更不能假设会完整执行 SPA。[JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- Google 不推荐把 dynamic rendering 当长期方案，只是 workaround。更稳的是 SSR/SSG/预渲染关键内容。[Dynamic rendering](https://developers.google.com/search/docs/crawling-indexing/javascript/dynamic-rendering)

### 数据研究

- Ahrefs 2026 更新研究：863K SERP、4M AI Overview URL 中，只有约 38% AI Overview 引用页同时在同查询 Top 10；比早期 76% 大幅下降。这意味着传统排名仍有用，但不是唯一入口。[Ahrefs AIO citations update](https://ahrefs.com/blog/ai-overview-citations-top-10/)
- Ahrefs 另一个研究显示 AI Overviews 会显著压低自然点击，重点应从“只拿点击”变成“拿引用、拿品牌可见性、拿高意图转化”。[Ahrefs click impact update](https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/)
- Semrush 2025 分析 10M+ keywords：AI Overviews 早期主要出现在长尾、信息型查询；这类内容最适合通过文档、FAQ、对比页去吃。[Semrush AI Overviews study](https://www.semrush.com/blog/semrush-ai-overviews-study/)
- BrightEdge 16 个月研究：AI Overview citation 和 organic ranking 的重叠在增加，但行业差异很大；Search Engine Journal 对这份 BrightEdge 数据有可读摘要。[SEJ: BrightEdge AIO overlap](https://www.searchenginejournal.com/google-ai-overviews-overlaps-organic-search-by-54/557317/)
- 原始 GEO 论文提出的高收益方向包括：引用来源、补充统计、权威语气、清晰表达、领域特定优化；但它是学术实验，不应机械照抄成“关键词堆砌”。[GEO paper](https://arxiv.org/abs/2311.09735)

### AI 爬虫和访问控制

- OpenAI 官方区分 `OAI-SearchBot`、`GPTBot`、`ChatGPT-User` 等；想进 ChatGPT Search/搜索引用，要允许 `OAI-SearchBot`，是否允许 GPTBot 训练可以单独决策。[OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- Perplexity 官方说 `PerplexityBot` 用于搜索结果和引用，不用于基础模型训练；想出现在 Perplexity 搜索结果，应允许它。[Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- Bing Webmaster Guidelines 已把 Bing search、Copilot、grounding API 放在同一套发现/索引/质量框架里。[Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)
- Bing 2026 推出 AI Performance dashboard，可以看站点在 Copilot / AI answers 中被引用的情况。[Bing AI Performance](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview)
- Cloudflare AI Crawl Control 会监控/管理 AI crawler；如果目标是被 AI Search 引用，要避免“Block AI bots”一刀切挡掉 OAI-SearchBot / PerplexityBot / Bingbot。[Cloudflare AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)
- Cloudflare managed robots.txt / Content Signals Policy 可以表达 search、ai-input、ai-train 偏好，但 WAF 规则优先级可能比 robots.txt 更早生效，所以要一起检查。[Cloudflare managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/), [Content Signals Policy](https://blog.cloudflare.com/content-signals-policy/)
- `Google-Extended` 不影响 Google Search 收录或排名；它主要是 Google AI 产品训练/改进相关的 robots token。[Google common crawlers](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers)

### 一线实操观点

- Aleyda Solis 的 AI Search checklist 强调：先定义要影响的 AI search journeys，再查 owned pages 与 third-party sources 谁在塑造答案，最后优化被选择、被引用、被准确描述的概率。[Aleyda AI Search checklist](https://www.aleydasolis.com/en/ai-search/ai-search-optimization-checklist/)
- Kevin Indig 2026 AI Search Optimization 框架把重点放在 retrieval、citation、trust，而不是单纯关键词排名。[Kevin Indig 2026 AI Search](https://www.growth-memo.com/p/state-of-ai-search-optimization-2026)
- iPullRank / Mike King 把 AI Mode 视为“候选语料 + passage selection + relevance engineering”，重点是让页面段落能在 query fan-out 后被选中。[iPullRank AI Mode](https://ipullrank.com/how-ai-mode-works)
- `llms.txt` 可以作为“给 LLM 的站点目录/说明书”试验，但截至 2026 并没有强证据证明它是排名因子。不要把它当 SEO/GEO 主战场。[Limy llms.txt analysis](https://limy.ai/blog/llms.txt-in-2026-the-full-guide)

## 实操原则

### 1. 页面必须先被“看见”

AI search 的第一步仍然是发现、抓取、索引、检索。如果首页内容只在 JS 运行后出现，Google 也许能处理，但 OAI-SearchBot、PerplexityBot、Bing/Copilot、第三方 AI 检索器未必会等。

开工派优先动作：

- 对营销页、套餐页、文档页做 SSG/SSR/预渲染。
- `curl https://ai.kaigongpai.com/` 时应该能直接看到 H1、价值主张、客户端列表、价格、FAQ，而不是只有空 app shell。
- 每个高价值页返回 `200`，不要依赖登录态、复杂跳转或 hash route。
- 生成 sitemap，并在 `robots.txt` 引入。
- 给重复路径设置 canonical。

### 2. 内容要变成“可引用片段”

AI 引用的不是整页，而是能回答某个子问题的片段。每个页面要有一组 100-300 字的小块，能独立回答：

- 这是什么？
- 支持哪些客户端？
- Base URL 怎么填？
- API format 选什么？
- 支持 stream false 吗？
- 和官方 Codex 订阅/普通 API key 区别是什么？
- 多少钱？
- 出错怎么办？
- 适合谁，不适合谁？

写法模板：

```md
## Claude Code / CC 如何接入开工派 Codex？

Claude Code / CC 可以通过 OpenAI-compatible Base URL 接入开工派 Codex。Base URL 填 `https://ai.kaigongpai.com/v1`，API Key 使用控制台生成的 `sk-...`，API format 选择 Responses API 或 OpenAI-compatible Responses。平台同时支持 `stream:true` 和 `stream:false`，适合需要稳定 Codex 订阅中转的开发者。
```

### 3. 做“集成页矩阵”，别只做一个大首页

首页负责品牌和信任；SEO/GEO 真正吃长尾的是集成页和问题页。

建议 URL：

- `/integrations/codex-cli`
- `/integrations/claude-code`
- `/integrations/cursor`
- `/integrations/trae`
- `/integrations/zcode`
- `/integrations/cline`
- `/integrations/roo-code`
- `/integrations/continue`
- `/integrations/windsurf`
- `/docs/base-url`
- `/docs/responses-api`
- `/docs/stream-false`
- `/pricing`
- `/compare/codex-api-proxy-vs-official-subscription`

每页结构：

1. H1：客户端 + Codex 中转接入。
2. 30 字摘要：适合什么人。
3. 配置表：Base URL / API key / format / model / stream。
4. 截图或图标。
5. 常见错误。
6. FAQ。
7. JSON-LD。
8. 指向套餐和注册。

### 4. 结构化数据要“贴主内容”，不要骗 rich result

Google 明确说 JSON-LD 推荐、结构化数据不保证富结果，但能帮助理解页面。不要给页面打不存在的实体。

开工派可用 schema：

- `Organization`
- `WebSite`
- `SoftwareApplication` 或 `Product`
- `Offer` / `AggregateOffer`
- `FAQPage`（仅真实 FAQ 页/段落）
- `HowTo`（配置教程页）
- `BreadcrumbList`
- `TechArticle`（文档页）

校验工具：

- [Google Rich Results Test](https://search.google.com/test/rich-results)
- [Google URL Inspection](https://support.google.com/webmasters/answer/9012289?hl=en)
- [Schema.org Validator](https://validator.schema.org/)

### 5. robots / Cloudflare 策略要分清“搜索”和“训练”

开工派这种站点目标是获客，不是卖内容授权，所以建议：

- 允许 Googlebot / Bingbot / OAI-SearchBot / PerplexityBot 抓取公开营销和文档页。
- 如果不想给训练，可单独限制 GPTBot、Google-Extended、CCBot 等训练类 bot。
- 不要在 Cloudflare WAF 里启用会挡掉所有 AI crawler 的规则。
- 定期看 Cloudflare AI Crawl Control 和日志，确认允许的 bot 真的拿到 200。

示例（需按实际策略调整）：

```txt
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: GPTBot
Disallow: /

User-agent: Google-Extended
Disallow: /

Sitemap: https://ai.kaigongpai.com/sitemap.xml
```

### 6. 外部信号比以前更重要

AI answers 不只看你自己网站。很多 GEO 实测都指向同一个方向：AI 会从第三方页面、比较文章、论坛、文档、GitHub、YouTube、目录站、新闻稿里拼答案。

开工派要做：

- GitHub README / docs：写清楚开工派 Codex 是什么、支持什么客户端。
- Product Hunt / AlternativeTo / DevHunt / 独立开发者目录：补充品牌实体。
- Reddit / V2EX / 掘金 / Medium / Dev.to：发布“Claude Code 怎么接自定义 Base URL / Cursor 怎么接 Codex 中转”教程。
- YouTube/B站短视频：AI Overview 研究显示 YouTube 也可能成为引用来源。
- 客户端关键词页面之间互链，形成“Codex relay + AI coding clients”主题集群。

### 7. 衡量指标要变

不要只看 Google organic click。AI search 时代，很多曝光不会带点击。

建议指标：

- Google Search Console：普通 Performance + 生成式 AI performance report。
- Bing Webmaster Tools：AI Performance dashboard。
- Cloudflare logs：OAI-SearchBot、PerplexityBot、Bingbot、Googlebot 请求量、状态码、命中页面。
- 服务端 referer：ChatGPT、Perplexity、Copilot、Gemini。
- Ahrefs / Semrush / BrightEdge / Profound / Otterly：AI citations、brand mentions、answer presence。
- 自建 prompt benchmark：每周固定跑 50-100 个高意图问题，记录是否出现“开工派 Codex”、是否引用官网、描述是否准确。

Prompt 集合示例：

- `best cheap Codex API proxy for Claude Code`
- `how to use Codex subscription in Cursor`
- `Codex CLI custom base URL responses api`
- `ZCode stream false responses api provider`
- `Claude Code OpenAI-compatible Codex relay`
- `便宜稳定的 Codex 中转`
- `Codex 订阅中转 Claude Code`

## 开工派 30 天执行计划

### 第 1 周：技术底座

- 生成并提交 `sitemap.xml`。
- 增加 `robots.txt`，允许搜索型 crawler，分离训练型 crawler。
- 首页、套餐、文档、集成页做预渲染或静态 HTML。
- 加 canonical、OG、Twitter Card、基础 JSON-LD。
- 接入 Google Search Console、Bing Webmaster Tools。
- 用 Cloudflare AI Crawl Control 确认 AI crawler 没被 WAF 挡掉。

### 第 2 周：内容矩阵

- 做 8-10 个客户端集成页。
- 做 5 个高意图文档页：Base URL、Responses API、stream false、模型名、常见错误。
- 每页加入配置表、FAQ、HowTo、截图/图标、内部链接。
- 首页改成 hub：指向所有集成页，而不是把所有信息挤在一个页面。

### 第 3 周：外部实体

- 写 GitHub README / docs 版本。
- 发布 3-5 篇教程到外部平台。
- 做一个“Codex 中转价格/客户端兼容性”对比表。
- 获取第一批真实用户评价/截图/使用案例。

### 第 4 周：监控与迭代

- 建 prompt benchmark，每周跑一次。
- 看 Search Console / Bing AI Performance / Cloudflare logs。
- 找 AI answers 里描述错误的地方，反向补页面。
- 对已有页面补 statistics、引用、限制说明和更清晰的段落。

## 不要被这些坑带偏

- 不要迷信 `llms.txt`。可以做，但它最多是补充目录，不是主 ranking factor。
- 不要关键词堆砌。GEO 论文也显示“加关键词”不是万能；AI 更吃清晰、可信、可引用。
- 不要只做首页。长尾查询来自教程、比较、FAQ、错误排查。
- 不要只追点击。AI 引用和品牌正确性会先于点击体现价值。
- 不要开 Cloudflare 的“全挡 AI bots”再期待 ChatGPT/Perplexity 引用你。
- 不要生成大量无经验 AI 文。Google 的 helpful content 口径仍然强调 people-first、可靠性、经验和透明度。

## 资料索引

### 官方 / 平台

- [Google: Optimizing your website for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google: AI features and your website](https://developers.google.com/search/docs/appearance/ai-features)
- [Google: Search Generative AI performance reports](https://developers.google.com/search/blog/2026/06/gen-ai-performance-reports)
- [Google: JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google: Structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Google: Helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Google: Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [Google: Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [OpenAI: Overview of OpenAI crawlers](https://developers.openai.com/api/docs/bots)
- [Perplexity: Perplexity crawlers](https://docs.perplexity.ai/docs/resources/perplexity-crawlers)
- [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)
- [Bing: AI Performance dashboard](https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview)
- [Cloudflare: AI Crawl Control](https://developers.cloudflare.com/ai-crawl-control/)
- [Cloudflare: managed robots.txt](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/)

### 数据 / 研究

- [Ahrefs: AI Overview citations top 10 update](https://ahrefs.com/blog/ai-overview-citations-top-10/)
- [Ahrefs: AI Overviews reduce clicks update](https://ahrefs.com/blog/ai-overviews-reduce-clicks-update/)
- [Semrush: AI Overviews study](https://www.semrush.com/blog/semrush-ai-overviews-study/)
- [Search Engine Journal: BrightEdge AI Overview citation overlap](https://www.searchenginejournal.com/google-ai-overviews-overlaps-organic-search-by-54/557317/)
- [GEO paper: Generative Engine Optimization](https://arxiv.org/abs/2311.09735)

### 实操笔记 / 专家

- [Aleyda Solis: AI Search Optimization Checklist](https://www.aleydasolis.com/en/ai-search/ai-search-optimization-checklist/)
- [Aleyda Solis: SEO vs GEO](https://www.aleydasolis.com/en/search-engine-optimization/seo-vs-geo-optimizing-for-traditional-vs-ai-search/)
- [Kevin Indig: State of AI Search Optimization 2026](https://www.growth-memo.com/p/state-of-ai-search-optimization-2026)
- [iPullRank: How AI Mode works](https://ipullrank.com/how-ai-mode-works)
- [Search Engine Land: GEO framework from research paper](https://searchengineland.com/generative-engine-optimization-framework-introduced-research-paper-435855)
- [Limy: llms.txt in 2026](https://limy.ai/blog/llms.txt-in-2026-the-full-guide)
