/*
Copyright (C) 2025 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/

import React, { useContext, useEffect, useRef, useState } from 'react';
import { Button, Input } from '@douyinfe/semi-ui';
import { API, copy, showError, showSuccess } from '../../helpers';
import { useIsMobile } from '../../hooks/common/useIsMobile';
import { StatusContext } from '../../context/Status';
import { useActualTheme } from '../../context/Theme';
import { marked } from 'marked';
import { useTranslation } from 'react-i18next';
import {
  IconGithubLogo,
  IconPlay,
  IconFile,
  IconCopy,
} from '@douyinfe/semi-icons';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ClaudeCode,
  Cline,
  Codex,
  Cursor,
  GithubCopilot,
  RooCode,
  Trae,
  Windsurf,
} from '@lobehub/icons';
import logoMark from '../../assets/kaigongpai/logo-mark.png';
import relayHero from '../../assets/kaigongpai/relay-hero.png';

const CODEX_FEATURES = [
  {
    title: '低价月付',
    desc: 'Starter $19/月起，适合轻量和日常开发；Standard、Pro、Team 可以按团队强度升级。',
  },
  {
    title: '稳定路由',
    desc: '围绕 Codex 订阅账号做权重、优先级、健康检查和失败切换，减少请求打到不可用账号。',
  },
  {
    title: '主流客户端兼容',
    desc: '支持 Codex CLI、Claude Code/CC、Cursor、Trae、Cline/Roo、Windsurf、Continue 等 OpenAI/Responses 兼容客户端。',
  },
  {
    title: '接入简单',
    desc: '一个 Base URL，一把 API Key，客户端能填 OpenAI-compatible / Responses API 的地方都可以接。',
  },
];

const CODEX_SIGNALS = [
  { label: 'Starter', value: '$19/mo', desc: '低门槛测试和轻量使用' },
  { label: 'Stream modes', value: 'true + false', desc: '减少客户端兼容问题' },
  { label: 'Endpoint', value: '/v1', desc: 'OpenAI-style 接入' },
];

const CLIENT_ICONS = {
  codex: Codex,
  claudeCode: ClaudeCode,
  cursor: Cursor,
  trae: Trae,
  cline: Cline,
  roo: RooCode,
  windsurf: Windsurf,
  copilot: GithubCopilot,
};

const CODEX_CLIENTS = [
  {
    name: 'Codex CLI',
    desc: 'Responses API',
    icon: 'codex',
    href: '/integrations/codex-cli/',
  },
  {
    name: 'Claude Code / CC',
    desc: 'OpenAI-compatible',
    icon: 'claudeCode',
    href: '/integrations/claude-code/',
  },
  {
    name: 'Cursor',
    desc: 'Custom provider',
    icon: 'cursor',
    href: '/integrations/cursor/',
  },
  {
    name: 'Trae',
    desc: 'Base URL + Key',
    icon: 'trae',
    href: '/integrations/trae/',
  },
  {
    name: 'ZCode',
    desc: 'Responses format',
    initials: 'ZC',
    href: '/integrations/zcode/',
  },
  {
    name: 'Cline',
    desc: 'VS Code agent',
    icon: 'cline',
    href: '/integrations/cline/',
  },
  {
    name: 'Roo Code',
    desc: 'VS Code agent',
    icon: 'roo',
    href: '/integrations/roo-code/',
  },
  {
    name: 'Continue',
    desc: 'OpenAI provider',
    initials: 'CO',
    href: '/integrations/continue/',
  },
  {
    name: 'Windsurf',
    desc: 'Custom endpoint',
    icon: 'windsurf',
    href: '/integrations/windsurf/',
  },
  {
    name: 'GitHub Copilot-style',
    desc: '代理/工具链',
    icon: 'copilot',
    href: '/docs/base-url/',
  },
];

const CODEX_FAQS = [
  {
    question: '开工派 Codex 是什么？',
    answer:
      '开工派 Codex 是专注 Codex 订阅中转的平台，把订阅能力封装成兼容 OpenAI/Responses API 的 Base URL 和 API Key。',
  },
  {
    question: '为什么高性价比？',
    answer:
      '套餐按月提供中转容量，Starter 低至 $19/月，比自己维护多个 Codex 订阅账号更适合日常开发和测试。',
  },
  {
    question: '支持 stream false 吗？',
    answer:
      '支持。平台同时覆盖 stream true 实时输出和 stream false 聚合输出，减少 Codex CLI、Claude Code、Cursor、Trae、ZCode、Cline/Roo 等客户端的兼容问题。',
  },
  {
    question: '哪些客户端可以用？',
    answer:
      '只要客户端支持自定义 OpenAI-compatible Base URL、API Key 或 Responses API 格式，就可以接入；常见包括 Codex CLI、Claude Code/CC、Cursor、Trae、ZCode、Cline、Roo Code、Continue、Windsurf 等。',
  },
  {
    question: '如何配置？',
    answer:
      '客户端 Base URL 填 https://ai.kaigongpai.com/v1，API format 选择 Responses API，再填入平台生成的 API Key。',
  },
];

const Home = () => {
  const { t, i18n } = useTranslation();
  const [statusState] = useContext(StatusContext);
  const actualTheme = useActualTheme();
  const landingRef = useRef(null);
  const [homePageContentLoaded, setHomePageContentLoaded] = useState(false);
  const [homePageContent, setHomePageContent] = useState('');
  const isMobile = useIsMobile();
  const isDemoSiteMode = statusState?.status?.demo_site_enabled || false;
  const docsLink = statusState?.status?.docs_link || '';
  const serverAddress =
    statusState?.status?.server_address || `${window.location.origin}`;
  const codexBaseUrl = `${serverAddress.replace(/\/$/, '')}/v1`;

  const displayHomePageContent = async () => {
    setHomePageContent(localStorage.getItem('home_page_content') || '');
    const res = await API.get('/api/home_page_content');
    const { success, message, data } = res.data;
    if (success) {
      let content = data;
      if (!data.startsWith('https://')) {
        content = marked.parse(data);
      }
      setHomePageContent(content);
      localStorage.setItem('home_page_content', content);

      if (data.startsWith('https://')) {
        const iframe = document.querySelector('iframe');
        if (iframe) {
          iframe.onload = () => {
            iframe.contentWindow.postMessage({ themeMode: actualTheme }, '*');
            iframe.contentWindow.postMessage({ lang: i18n.language }, '*');
          };
        }
      }
    } else {
      showError(message);
      setHomePageContent('加载首页内容失败...');
    }
    setHomePageContentLoaded(true);
  };

  const handleCopyBaseURL = async () => {
    const ok = await copy(codexBaseUrl);
    if (ok) {
      showSuccess(t('已复制到剪切板'));
    }
  };

  useEffect(() => {
    displayHomePageContent().then();
  }, []);

  useEffect(() => {
    if (
      !homePageContentLoaded ||
      homePageContent !== '' ||
      !landingRef.current
    ) {
      return undefined;
    }

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    gsap.registerPlugin(ScrollTrigger);

    if (reduceMotion) {
      gsap.set('[data-classic-gsap]', { clearProps: 'all', opacity: 1 });
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-classic-gsap="copy"] > *',
        { opacity: 0, y: 24, filter: 'blur(10px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.78,
          ease: 'power3.out',
          stagger: 0.07,
        },
      );

      gsap.fromTo(
        '[data-classic-gsap="visual"]',
        { opacity: 0, x: 28, scale: 0.97, filter: 'blur(10px)' },
        {
          opacity: 1,
          x: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.9,
          ease: 'power3.out',
          delay: 0.15,
        },
      );

      gsap.fromTo(
        '[data-classic-layer]',
        { opacity: 0, y: 18, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.68,
          ease: 'back.out(1.35)',
          stagger: 0.08,
          delay: 0.32,
        },
      );

      gsap.to('[data-classic-flow]', {
        xPercent: 8,
        opacity: 0.94,
        duration: 1.8,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        stagger: 0.14,
      });

      gsap.to('[data-classic-float]', {
        y: -9,
        duration: 2.5,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
        stagger: 0.16,
      });

      gsap.utils.toArray('[data-classic-section]').forEach((section) => {
        const cards = section.querySelectorAll('[data-classic-card]');
        gsap.fromTo(
          cards,
          { opacity: 0, y: 26, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.68,
            ease: 'power3.out',
            immediateRender: false,
            stagger: 0.07,
            scrollTrigger: {
              trigger: section,
              start: 'top 78%',
              once: true,
            },
          },
        );
      });
    }, landingRef);

    return () => ctx.revert();
  }, [homePageContentLoaded, homePageContent]);

  return (
    <div className='classic-page-fill classic-home-page w-full overflow-x-hidden'>
      {homePageContentLoaded && homePageContent === '' ? (
        <DefaultCodexHome
          codexBaseUrl={codexBaseUrl}
          docsLink={docsLink}
          isDemoSiteMode={isDemoSiteMode}
          isMobile={isMobile}
          landingRef={landingRef}
          statusState={statusState}
          t={t}
          onCopyBaseUrl={handleCopyBaseURL}
        />
      ) : (
        <div className='classic-page-fill overflow-x-hidden w-full'>
          {homePageContent.startsWith('https://') ? (
            <iframe
              src={homePageContent}
              className='w-full h-screen border-none'
            />
          ) : (
            <div
              className='mt-[60px]'
              dangerouslySetInnerHTML={{ __html: homePageContent }}
            />
          )}
        </div>
      )}
    </div>
  );
};

const DefaultCodexHome = ({
  codexBaseUrl,
  docsLink,
  isDemoSiteMode,
  isMobile,
  landingRef,
  statusState,
  t,
  onCopyBaseUrl,
}) => (
  <main
    ref={landingRef}
    className='classic-home-default w-full overflow-x-hidden'
  >
    <section className='classic-codex-landing'>
      <div className='classic-codex-shell'>
        <div className='classic-codex-copy' data-classic-gsap='copy'>
          <div className='classic-codex-pill classic-codex-brand-pill'>
            <span className='classic-codex-logo-frame'>
              <img src={logoMark} alt='开工派 Codex logo' />
            </span>
            <span>主流 AI 编程客户端可用</span>
            <span className='classic-codex-ok'>200 OK</span>
          </div>

          <h1 className='classic-codex-title'>
            开工派 Codex
            <span>低价、稳定、响应快的 Codex 中转</span>
          </h1>

          <p className='classic-codex-subtitle'>
            专注 Codex 订阅中转，面向 Codex CLI、Claude Code/CC、Cursor、Trae、
            ZCode、Cline/Roo、Continue、Windsurf 等主流 AI 编程客户端。一个 Base
            URL，一把 API Key，低月费、稳定路由，同时支持 stream true 和 stream
            false。
          </p>

          <div className='classic-codex-actions'>
            <Link to='/console'>
              <Button
                theme='solid'
                type='primary'
                size={isMobile ? 'default' : 'large'}
                className='classic-codex-primary-button'
                icon={<IconPlay />}
              >
                {t('获取 API key')}
              </Button>
            </Link>
            <Link to='/pricing'>
              <Button
                size={isMobile ? 'default' : 'large'}
                className='classic-codex-secondary-button'
              >
                {t('查看套餐')}
              </Button>
            </Link>
            {isDemoSiteMode && statusState?.status?.version ? (
              <Button
                size={isMobile ? 'default' : 'large'}
                className='classic-codex-secondary-button'
                icon={<IconGithubLogo />}
                onClick={() =>
                  window.open(
                    'https://github.com/QuantumNous/new-api',
                    '_blank',
                  )
                }
              >
                {statusState.status.version}
              </Button>
            ) : (
              docsLink && (
                <Button
                  size={isMobile ? 'default' : 'large'}
                  className='classic-codex-secondary-button'
                  icon={<IconFile />}
                  onClick={() => window.open(docsLink, '_blank')}
                >
                  {t('文档')}
                </Button>
              )
            )}
          </div>

          <div className='classic-codex-base-url'>
            <Input
              readOnly
              value={codexBaseUrl}
              size={isMobile ? 'default' : 'large'}
              suffix={
                <Button
                  type='primary'
                  onClick={onCopyBaseUrl}
                  icon={<IconCopy />}
                  className='classic-codex-copy-button'
                />
              }
            />
          </div>

          <div className='classic-codex-signal-grid'>
            {CODEX_SIGNALS.map((item) => (
              <div key={item.label} className='classic-codex-signal'>
                <div>{item.label}</div>
                <strong>{item.value}</strong>
                <span>{item.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className='classic-codex-visual' data-classic-gsap='visual'>
          <RelayVisual />
        </div>
      </div>

      <section className='classic-codex-section' data-classic-section>
        <div className='classic-codex-section-header' data-classic-card>
          <span>Codex Relay</span>
          <h2>高性价比、稳定、专注 Codex 中转</h2>
          <p>
            默认首页直接回答用户最关心的问题：多少钱、稳不稳、能不能接
            主流 AI 编程客户端能不能接、价格是否透明、是否支持 stream false。
          </p>
        </div>
        <div className='classic-codex-feature-grid'>
          {CODEX_FEATURES.map((item) => (
            <article
              key={item.title}
              className='classic-codex-feature'
              data-classic-card
            >
              <div className='classic-codex-feature-title'>{item.title}</div>
              <div className='classic-codex-feature-desc'>{item.desc}</div>
            </article>
          ))}
        </div>
        <div
          className='classic-codex-badges classic-codex-client-row'
          data-classic-card
        >
          {CODEX_CLIENTS.map((item) => (
            <ClientBadge key={item.name} client={item} />
          ))}
        </div>
      </section>

      <section
        className='classic-codex-section classic-codex-faq'
        data-classic-section
      >
        <div className='classic-codex-section-header' data-classic-card>
          <span>GEO / SEO ready</span>
          <h2>Codex 中转常见问题</h2>
          <p>面向搜索引擎和 AI answer engine 的可引用问答。</p>
        </div>
        <div className='classic-codex-faq-grid'>
          {CODEX_FAQS.map((item) => (
            <article
              key={item.question}
              className='classic-codex-faq-item'
              data-classic-card
            >
              <h3>{item.question}</h3>
              <p>{item.answer}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  </main>
);

const ClientBadge = ({ client }) => {
  const Icon = client.icon ? CLIENT_ICONS[client.icon] : null;
  const Tag = client.href ? 'a' : 'span';
  return (
    <Tag className='classic-codex-client-badge' href={client.href}>
      <span className='classic-codex-client-icon' aria-hidden='true'>
        {Icon ? (
          <Icon.Avatar size={28} shape='square' />
        ) : (
          <span>{client.initials}</span>
        )}
      </span>
      <span>
        <strong>{client.name}</strong>
        <small>{client.desc}</small>
      </span>
    </Tag>
  );
};

const RelayVisual = () => (
  <>
    <div className='classic-codex-visual-frame'>
      <img src={relayHero} alt='开工派 Codex relay visual' />
      <div
        className='classic-codex-route-health'
        data-classic-layer
        data-classic-float
      >
        <span>Route health</span>
        <strong>99.9%</strong>
        <div>
          {Array.from({ length: 16 }).map((_, index) => (
            <i key={index} data-classic-flow />
          ))}
        </div>
      </div>
      <div className='classic-codex-route-card' data-classic-layer>
        <span>Smart routing</span>
        <p>
          Claude Code <strong>116ms</strong>
        </p>
        <p>
          Codex CLI <strong>98ms</strong>
        </p>
        <p>
          Cursor / Trae <strong>124ms</strong>
        </p>
      </div>
      <div className='classic-codex-config-card' data-classic-layer>
        <div>
          <span>Provider config</span>
          <b>stream false OK</b>
        </div>
        <code>base_url: https://ai.kaigongpai.com/v1</code>
        <code>format: Responses API</code>
        <code>model: gpt-5.5</code>
      </div>
      <div className='classic-codex-price-card' data-classic-layer>
        <span>Cost control</span>
        <strong>$19+</strong>
        <p>monthly starter for daily Codex workflows</p>
      </div>
    </div>
    <div className='classic-codex-trust-row'>
      <span>CLI / IDE / Agent</span>
      <span>API key gated</span>
      <span>Stable first</span>
    </div>
  </>
);

export default Home;
