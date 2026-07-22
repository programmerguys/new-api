import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const publicDirs = [
  path.join(rootDir, 'web/classic/public'),
  path.join(rootDir, 'web/default/public'),
];

const site = {
  origin: 'https://ai.kaigongpai.com',
  name: '开工派 Codex',
  englishName: 'Kaigongpai Codex Relay',
  baseUrl: 'https://ai.kaigongpai.com/v1',
  model: 'gpt-5.5',
  lastmod: '2026-06-22',
  ogImage: 'https://ai.kaigongpai.com/kaigongpai-og.png',
};

const clients = [
  {
    slug: 'codex-cli',
    name: 'Codex CLI',
    descriptor: 'Responses API 原生体验',
    keyword: 'Codex CLI custom base URL Responses API',
    summary:
      'Codex CLI 可以通过自定义 OpenAI-compatible Base URL 接入开工派 Codex，适合希望用低价月付方式稳定运行 Codex 工作流的开发者。',
    config: [
      ['Base URL', site.baseUrl],
      ['API format', 'Responses API'],
      ['Model', site.model],
      ['Stream', 'stream true / stream false 均可'],
    ],
    faqs: [
      [
        'Codex CLI 怎么配置开工派 Codex？',
        `在 Codex CLI 的 provider 配置中填写 Base URL ${site.baseUrl}，API Key 使用控制台生成的 sk- 开头密钥，API format 选择 Responses API。`,
      ],
      [
        'Codex CLI 支持 stream false 吗？',
        '支持。开工派 Codex 会兼容客户端的 stream true 与 stream false 请求，减少不同 CLI/IDE 的输出模式差异。',
      ],
    ],
  },
  {
    slug: 'claude-code',
    name: 'Claude Code / CC',
    descriptor: 'OpenAI-compatible Codex 中转',
    keyword: 'Claude Code OpenAI-compatible Codex relay',
    summary:
      'Claude Code / CC 可以使用自定义 OpenAI-compatible endpoint 接入开工派 Codex，把 Codex 订阅中转成可复用的 Base URL 和 API Key。',
    config: [
      ['Base URL', site.baseUrl],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Provider type', 'OpenAI-compatible / Responses API'],
      ['Stream', 'stream true / stream false 均可'],
    ],
    faqs: [
      [
        'Claude Code 能不能用开工派 Codex？',
        '可以。只要 Claude Code / CC 当前入口支持自定义 OpenAI-compatible Base URL 和 API Key，就可以接入开工派 Codex。',
      ],
      [
        'Claude Code 应该选什么 API 格式？',
        '优先选择 OpenAI-compatible Responses API；如果客户端提供独立 Responses 选项，选择 Responses API。',
      ],
    ],
  },
  {
    slug: 'cursor',
    name: 'Cursor',
    descriptor: 'Custom provider 接入',
    keyword: 'Cursor custom provider Codex relay',
    summary:
      'Cursor 的 custom provider 可以填写开工派 Codex Base URL，让团队用统一 API Key 接入稳定、低价的 Codex 中转。',
    config: [
      ['Base URL', site.baseUrl],
      ['Provider', 'Custom OpenAI-compatible provider'],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Model', site.model],
    ],
    faqs: [
      [
        'Cursor 自定义 provider Base URL 填什么？',
        `填写 ${site.baseUrl}，API Key 使用开工派控制台生成的密钥。`,
      ],
      [
        'Cursor 适合用哪个套餐？',
        '轻量测试可从 Starter 开始；持续开发或多人共用建议使用 Standard、Pro 或 Team 档位。',
      ],
    ],
  },
  {
    slug: 'trae',
    name: 'Trae',
    descriptor: 'Base URL + Key 快速接入',
    keyword: 'Trae AI custom base URL Codex API',
    summary:
      'Trae 可通过 Base URL + API Key 的方式接入开工派 Codex，适合需要低成本、稳定 Codex 订阅中转的 AI 编程工作流。',
    config: [
      ['Base URL', site.baseUrl],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Format', 'OpenAI-compatible / Responses API'],
      ['Stream', 'stream true / stream false 均可'],
    ],
    faqs: [
      [
        'Trae 可以使用开工派 Codex 吗？',
        '可以。Trae 只要支持自定义 OpenAI-compatible endpoint，就可以填写开工派 Codex 的 Base URL 和 API Key。',
      ],
      [
        'Trae 接入后模型名填什么？',
        `建议填 ${site.model}，以后台实际开放模型为准。`,
      ],
    ],
  },
  {
    slug: 'zcode',
    name: 'ZCode',
    descriptor: 'Responses format 兼容',
    keyword: 'ZCode Responses API Codex provider',
    summary:
      'ZCode 可以通过 Responses format 接入开工派 Codex。开工派同时支持 stream true 和 stream false，减少 ZCode provider 测试报错。',
    config: [
      ['Base URL', site.baseUrl],
      ['API format', 'Responses /responses'],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Model', site.model],
    ],
    faqs: [
      [
        'ZCode 报 stream must be true 怎么办？',
        '开工派 Codex 已兼容 stream false 聚合输出；如果仍报错，先确认客户端 API format 选择 Responses API，并使用 /v1 Base URL。',
      ],
      [
        'ZCode 模型列表填什么？',
        `建议填 ${site.model}，后续以后台渠道实际支持模型为准。`,
      ],
    ],
  },
  {
    slug: 'cline',
    name: 'Cline',
    descriptor: 'VS Code agent 接入',
    keyword: 'Cline OpenAI provider Codex relay',
    summary:
      'Cline 可以使用 OpenAI-compatible provider 接入开工派 Codex，把 Codex 订阅中转给 VS Code agent 工作流。',
    config: [
      ['Provider', 'OpenAI-compatible'],
      ['Base URL', site.baseUrl],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Stream', 'stream true / stream false 均可'],
    ],
    faqs: [
      [
        'Cline 能否使用 Codex 中转？',
        '可以。Cline 使用 OpenAI-compatible provider 时，填写开工派 Codex Base URL 与 API Key 即可。',
      ],
      ['Cline 适合什么用户？', '适合希望在 VS Code agent 工作流里控制 Codex 月度成本的开发者。'],
    ],
  },
  {
    slug: 'roo-code',
    name: 'Roo Code',
    descriptor: 'VS Code agent 接入',
    keyword: 'Roo Code OpenAI-compatible Codex relay',
    summary:
      'Roo Code 可以通过 OpenAI-compatible endpoint 接入开工派 Codex，适合需要稳定 Codex 中转的 VS Code 自动化工作流。',
    config: [
      ['Provider', 'OpenAI-compatible'],
      ['Base URL', site.baseUrl],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Model', site.model],
    ],
    faqs: [
      [
        'Roo Code 怎么接入开工派 Codex？',
        `在 Roo Code 的 OpenAI-compatible provider 里填写 ${site.baseUrl} 和开工派 API Key。`,
      ],
      ['Roo Code 是否支持 stream false？', '开工派 Codex 对客户端请求同时兼容 stream true 和 stream false。'],
    ],
  },
  {
    slug: 'continue',
    name: 'Continue',
    descriptor: 'OpenAI provider 接入',
    keyword: 'Continue OpenAI provider Codex relay',
    summary:
      'Continue 可以通过 OpenAI provider 的 apiBase / Base URL 接入开工派 Codex，适合团队统一配置 Codex 中转。',
    config: [
      ['Provider', 'OpenAI provider'],
      ['Base URL', site.baseUrl],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Format', 'Responses API / OpenAI-compatible'],
    ],
    faqs: [
      [
        'Continue 的 apiBase 填什么？',
        `填写 ${site.baseUrl}，并使用开工派控制台生成的 API Key。`,
      ],
      ['Continue 适合什么场景？', '适合需要在 IDE 内统一使用 Codex relay 的个人和小团队。'],
    ],
  },
  {
    slug: 'windsurf',
    name: 'Windsurf',
    descriptor: 'Custom endpoint 接入',
    keyword: 'Windsurf custom endpoint Codex API relay',
    summary:
      'Windsurf 可通过 custom endpoint 接入开工派 Codex。一个 Base URL 和一把 API Key 即可复用 Codex 订阅中转能力。',
    config: [
      ['Endpoint', site.baseUrl],
      ['API key', '开工派控制台生成的 sk-...'],
      ['Model', site.model],
      ['Stream', 'stream true / stream false 均可'],
    ],
    faqs: [
      [
        'Windsurf 能用开工派 Codex 吗？',
        '可以。只要 Windsurf 当前配置入口支持 custom endpoint 或 OpenAI-compatible provider，就可以接入。',
      ],
      ['Windsurf 接入后如何验证？', '先发一个短 prompt，确认响应状态为 200，再测试较长的代码任务。'],
    ],
  },
];

const docs = [
  {
    slug: 'base-url',
    title: '开工派 Codex Base URL 怎么填写？',
    description:
      '开工派 Codex 的 Base URL 是 https://ai.kaigongpai.com/v1，适用于 Codex CLI、Claude Code、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf 等客户端。',
    sections: [
      [
        '推荐配置',
        `Base URL 填 ${site.baseUrl}。API Key 使用开工派控制台生成的 sk- 开头密钥。API format 优先选择 Responses API 或 OpenAI-compatible Responses。`,
      ],
      [
        '为什么不是 /v1/responses？',
        '多数客户端的 Base URL 字段只需要填写 /v1，客户端会自己拼接 /responses。只有明确要求完整 endpoint 的客户端才填写 /v1/responses。',
      ],
    ],
  },
  {
    slug: 'responses-api',
    title: 'Responses API 接入开工派 Codex',
    description:
      '开工派 Codex 面向 Responses API 工作流，把 Codex 订阅中转成兼容 OpenAI/Responses 的 API Key 和 Base URL。',
    sections: [
      [
        '适合什么客户端？',
        '适合 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf，以及能填写 OpenAI-compatible Base URL 的 agent 工具。',
      ],
      [
        '模型名怎么填？',
        `建议先使用 ${site.model}。如果后台增加新模型，以控制台模型列表和渠道实际支持为准。`,
      ],
    ],
  },
  {
    slug: 'stream-false',
    title: 'stream false 与开工派 Codex 兼容说明',
    description:
      '开工派 Codex 同时支持 stream true 实时输出和 stream false 聚合输出，减少主流 AI 编程客户端的兼容问题。',
    sections: [
      [
        '为什么需要 stream false？',
        '部分客户端测试连接时会发送非流式请求。如果中转层只接受 stream true，就容易出现连接测试失败。开工派 Codex 会对 stream false 做聚合返回。',
      ],
      [
        '客户端应该怎么选？',
        '实时交互建议 stream true；连接测试、短任务和不支持流式的工具可以使用 stream false。',
      ],
    ],
  },
];

const comparePages = [
  {
    slug: 'codex-api-proxy-vs-official-subscription',
    title: 'Codex API 中转和官方订阅有什么区别？',
    description:
      '官方订阅适合单账号直接使用；开工派 Codex 中转适合把订阅能力封装成 API Key、Base URL、套餐和团队可管理的接入方式。',
    sections: [
      [
        '官方订阅',
        '适合个人在官方客户端直接使用。优点是路径短；限制是团队共享、API Key、客户端兼容和成本管理需要自己处理。',
      ],
      [
        '开工派 Codex 中转',
        '适合需要统一 API Key、稳定路由、stream false 兼容、月度套餐和多客户端接入的开发者或小团队。',
      ],
    ],
  },
];

const allPages = [
  { path: '/', priority: '1.0', changefreq: 'daily' },
  { path: '/pricing', priority: '0.9', changefreq: 'daily' },
  { path: '/about', priority: '0.6', changefreq: 'monthly' },
  ...clients.map((client) => ({
    path: `/integrations/${client.slug}/`,
    priority: '0.86',
    changefreq: 'weekly',
  })),
  ...docs.map((doc) => ({
    path: `/docs/${doc.slug}/`,
    priority: '0.82',
    changefreq: 'weekly',
  })),
  ...comparePages.map((page) => ({
    path: `/compare/${page.slug}/`,
    priority: '0.74',
    changefreq: 'monthly',
  })),
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function absolute(pathname) {
  return `${site.origin}${pathname}`;
}

function jsonLd(value) {
  return JSON.stringify(value, null, 2).replace(/</g, '\\u003c');
}

function pageShell({ title, description, canonical, body, schema }) {
  const escapedTitle = escapeHtml(`${title} | ${site.name}`);
  const escapedDescription = escapeHtml(description);
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapedTitle}</title>
    <meta name="description" content="${escapedDescription}" />
    <meta name="robots" content="index,follow,max-image-preview:large" />
    <link rel="canonical" href="${canonical}" />
    <link rel="icon" type="image/png" href="/logo.png" />
    <meta property="og:type" content="article" />
    <meta property="og:locale" content="zh_CN" />
    <meta property="og:site_name" content="${escapeHtml(site.name)}" />
    <meta property="og:title" content="${escapedTitle}" />
    <meta property="og:description" content="${escapedDescription}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:image" content="${site.ogImage}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapedTitle}" />
    <meta name="twitter:description" content="${escapedDescription}" />
    <meta name="twitter:image" content="${site.ogImage}" />
    <script type="application/ld+json">${jsonLd(schema)}</script>
    <style>
      :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      body { margin: 0; color: #111827; background: linear-gradient(135deg, #f8fffb 0%, #f7fbff 56%, #fffdf7 100%); }
      a { color: #0369a1; text-decoration: none; }
      a:hover { text-decoration: underline; }
      .shell { max-width: 1040px; margin: 0 auto; padding: 32px 20px 72px; }
      .nav { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 48px; }
      .brand { display: inline-flex; align-items: center; gap: 10px; color: #111827; font-weight: 800; }
      .brand img { width: 30px; height: 30px; border-radius: 8px; }
      .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 14px; }
      .pill { display: inline-flex; margin-bottom: 18px; border: 1px solid #bbf7d0; border-radius: 8px; padding: 8px 10px; background: rgba(236, 253, 245, 0.9); color: #047857; font-weight: 700; font-size: 13px; }
      h1 { max-width: 860px; margin: 0; font-size: clamp(34px, 6vw, 64px); line-height: 1.06; letter-spacing: 0; }
      .lead { max-width: 760px; margin: 22px 0 28px; color: #4b5563; font-size: 18px; line-height: 1.8; }
      .cta-row { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 34px; }
      .button { display: inline-flex; align-items: center; justify-content: center; min-height: 42px; border-radius: 8px; padding: 0 16px; font-weight: 800; background: #0f766e; color: white; }
      .button.secondary { background: white; color: #111827; border: 1px solid #e5e7eb; }
      .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 30px; }
      .card { border: 1px solid #e5e7eb; border-radius: 8px; background: rgba(255,255,255,0.86); padding: 20px; box-shadow: 0 18px 60px rgba(15, 23, 42, 0.05); }
      .card h2, .card h3 { margin: 0 0 10px; }
      .card p { margin: 0; color: #4b5563; line-height: 1.75; }
      table { width: 100%; border-collapse: collapse; overflow: hidden; border-radius: 8px; background: white; margin: 24px 0; }
      th, td { border: 1px solid #e5e7eb; padding: 12px 14px; text-align: left; vertical-align: top; }
      th { width: 180px; background: #f8fafc; }
      code { background: #eef6ff; border: 1px solid #dbeafe; border-radius: 6px; padding: 2px 6px; font-size: 0.94em; }
      .links { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
      .links a { border: 1px solid #e5e7eb; border-radius: 8px; padding: 9px 11px; background: white; color: #374151; font-weight: 700; font-size: 14px; }
      footer { margin-top: 56px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; }
      @media (max-width: 720px) { .nav { align-items: flex-start; flex-direction: column; } .grid { grid-template-columns: 1fr; } th { width: 120px; } }
    </style>
  </head>
  <body>
    <main class="shell">${body}</main>
  </body>
</html>`;
}

function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function nav() {
  return `<nav class="nav">
  <a class="brand" href="/"><img src="/logo.png" alt="${escapeHtml(site.name)} logo" />${escapeHtml(site.name)}</a>
  <div class="nav-links">
    <a href="/">首页</a>
    <a href="/pricing">套餐</a>
    <a href="/docs/base-url/">Base URL</a>
    <a href="/docs/stream-false/">stream false</a>
    <a href="/compare/codex-api-proxy-vs-official-subscription/">对比</a>
  </div>
</nav>`;
}

function relatedLinks(currentPath) {
  return `<div class="links">
${clients
  .map((client) => `<a href="/integrations/${client.slug}/">${escapeHtml(client.name)}</a>`)
  .join('\n')}
${docs.map((doc) => `<a href="/docs/${doc.slug}/">${escapeHtml(doc.title)}</a>`).join('\n')}
${comparePages
  .map((page) => `<a href="/compare/${page.slug}/">${escapeHtml(page.title)}</a>`)
  .join('\n')}
</div>`.replace(`<a href="${currentPath}">`, `<a aria-current="page" href="${currentPath}">`);
}

function clientPage(client) {
  const pathname = `/integrations/${client.slug}/`;
  const canonical = absolute(pathname);
  const faqSchema = {
    '@type': 'FAQPage',
    mainEntity: client.faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${canonical}#article`,
        headline: `${client.name} 接入开工派 Codex`,
        description: client.summary,
        url: canonical,
        image: site.ogImage,
        dateModified: site.lastmod,
        inLanguage: 'zh-CN',
        about: ['Codex relay', client.name, 'Responses API', 'AI coding client'],
      },
      {
        '@type': 'HowTo',
        '@id': `${canonical}#howto`,
        name: `${client.name} 如何接入开工派 Codex`,
        description: client.summary,
        step: client.config.map(([name, text], index) => ({
          '@type': 'HowToStep',
          position: index + 1,
          name,
          text,
        })),
      },
      faqSchema,
      breadcrumbSchema([
        { name: '首页', url: site.origin },
        { name: '客户端接入', url: absolute('/integrations/codex-cli/') },
        { name: client.name, url: canonical },
      ]),
    ],
  };
  const body = `${nav()}
<span class="pill">AI coding client integration</span>
<h1>${escapeHtml(client.name)} 接入开工派 Codex</h1>
<p class="lead">${escapeHtml(client.summary)} 一个 Base URL，一把 API Key，低价月付、稳定路由，并兼容 stream true 与 stream false。</p>
<div class="cta-row">
  <a class="button" href="/console">获取 API key</a>
  <a class="button secondary" href="/pricing">查看套餐</a>
  <a class="button secondary" href="/docs/base-url/">阅读 Base URL 配置</a>
</div>
<table>
  <tbody>
    ${client.config
      .map(([key, value]) => `<tr><th>${escapeHtml(key)}</th><td><code>${escapeHtml(value)}</code></td></tr>`)
      .join('\n')}
  </tbody>
</table>
<section class="grid">
  <article class="card"><h2>为什么适合 ${escapeHtml(client.name)}？</h2><p>${escapeHtml(client.descriptor)}。开工派 Codex 把 Codex 订阅中转封装为 OpenAI/Responses 兼容接口，减少本地账号维护、连接测试和 stream 模式差异。</p></article>
  <article class="card"><h2>推荐验证方式</h2><p>先使用短 prompt 测试 200 响应，再测试长代码任务。若客户端提供 stream 选项，可分别测试 stream true 与 stream false。</p></article>
  ${client.faqs
    .map(([question, answer]) => `<article class="card"><h3>${escapeHtml(question)}</h3><p>${escapeHtml(answer)}</p></article>`)
    .join('\n')}
</section>
${relatedLinks(pathname)}
<footer>© 2026 ${escapeHtml(site.name)}. Codex 订阅中转服务。</footer>`;
  return pageShell({
    title: `${client.name} 接入开工派 Codex`,
    description: client.summary,
    canonical,
    body,
    schema,
  });
}

function docPage(doc, basePath = '/docs') {
  const pathname = `${basePath}/${doc.slug}/`;
  const canonical = absolute(pathname);
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        '@id': `${canonical}#article`,
        headline: doc.title,
        description: doc.description,
        url: canonical,
        image: site.ogImage,
        dateModified: site.lastmod,
        inLanguage: 'zh-CN',
      },
      breadcrumbSchema([
        { name: '首页', url: site.origin },
        { name: basePath === '/docs' ? '文档' : '对比', url: canonical },
        { name: doc.title, url: canonical },
      ]),
    ],
  };
  const body = `${nav()}
<span class="pill">${basePath === '/docs' ? 'Codex relay docs' : 'Codex relay comparison'}</span>
<h1>${escapeHtml(doc.title)}</h1>
<p class="lead">${escapeHtml(doc.description)}</p>
<div class="cta-row">
  <a class="button" href="/console">获取 API key</a>
  <a class="button secondary" href="/pricing">查看套餐</a>
</div>
<section class="grid">
  ${doc.sections
    .map(([heading, content]) => `<article class="card"><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(content)}</p></article>`)
    .join('\n')}
</section>
${relatedLinks(pathname)}
<footer>© 2026 ${escapeHtml(site.name)}. Codex 订阅中转服务。</footer>`;
  return pageShell({
    title: doc.title,
    description: doc.description,
    canonical,
    body,
    schema,
  });
}

function robotsTxt() {
  return `User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: GPTBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: *
Allow: /

Sitemap: ${site.origin}/sitemap.xml
`;
}

function sitemapXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages
  .map(
    (page) => `  <url>
    <loc>${absolute(page.path)}</loc>
    <lastmod>${site.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
}

function llmsTxt() {
  return `# ${site.name}

> 低价、稳定、响应快的 Codex 订阅中转服务。面向 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline/Roo、Continue、Windsurf 等主流 AI 编程客户端。

Base URL: ${site.baseUrl}
Recommended API format: Responses API
Recommended model: ${site.model}
Stream modes: stream true and stream false
Pricing: Starter $19/mo, Standard $49/mo, Pro $99/mo, Team $199/mo

## Key pages

- 首页: ${site.origin}/
- 套餐: ${site.origin}/pricing
- Base URL 配置: ${site.origin}/docs/base-url/
- Responses API: ${site.origin}/docs/responses-api/
- stream false 兼容: ${site.origin}/docs/stream-false/
- Codex API 中转对比: ${site.origin}/compare/codex-api-proxy-vs-official-subscription/

## Integrations

${clients.map((client) => `- ${client.name}: ${site.origin}/integrations/${client.slug}/`).join('\n')}
`;
}

function aiSearchPromptsTxt() {
  return `best cheap Codex API proxy for Claude Code
how to use Codex subscription in Cursor
Codex CLI custom base URL responses api
ZCode stream false responses api provider
Claude Code OpenAI-compatible Codex relay
便宜稳定的 Codex 中转
Codex 订阅中转 Claude Code
Cursor 自定义 provider Codex API
Trae AI Base URL Codex 中转
Cline Roo Code OpenAI provider Codex relay
`;
}

async function writeText(filePath, content) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, content);
}

async function generateForPublicDir(publicDir) {
  await writeText(path.join(publicDir, 'robots.txt'), robotsTxt());
  await writeText(path.join(publicDir, 'sitemap.xml'), sitemapXml());
  await writeText(path.join(publicDir, 'llms.txt'), llmsTxt());
  await writeText(path.join(publicDir, 'ai-search-prompts.txt'), aiSearchPromptsTxt());

  for (const client of clients) {
    await writeText(
      path.join(publicDir, 'integrations', client.slug, 'index.html'),
      clientPage(client),
    );
  }
  for (const doc of docs) {
    await writeText(path.join(publicDir, 'docs', doc.slug, 'index.html'), docPage(doc));
  }
  for (const page of comparePages) {
    await writeText(
      path.join(publicDir, 'compare', page.slug, 'index.html'),
      docPage(page, '/compare'),
    );
  }
}

for (const publicDir of publicDirs) {
  await generateForPublicDir(publicDir);
  console.log(`generated SEO assets in ${path.relative(rootDir, publicDir)}`);
}
