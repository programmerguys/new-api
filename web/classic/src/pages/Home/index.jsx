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

import React, { useContext, useEffect, useState } from 'react';
import { Button, Typography, Input } from '@douyinfe/semi-ui';
import { API, showError, copy, showSuccess } from '../../helpers';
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

const { Text } = Typography;

const CODEX_FEATURES = [
  {
    title: '低价套餐',
    desc: 'Starter $19/月起，按月选择 Standard、Pro 或 Team 容量。',
  },
  {
    title: '稳定路由',
    desc: '面向 Codex 订阅账号做权重、优先级和健康状态管理。',
  },
  {
    title: 'Responses 兼容',
    desc: '支持 /v1/responses、工具调用、stream true 和 stream false。',
  },
  {
    title: 'ZCode 可用',
    desc: 'Base URL 和 API key 可直接填入 ZCode、Codex CLI 等客户端。',
  },
];

const CODEX_PLAN_BADGES = [
  '$19 Starter',
  '$49 Standard',
  '$99 Pro',
  '$199 Team',
];

const CODEX_CLIENT_BADGES = [
  'ZCode',
  'Codex CLI',
  'Responses API',
  'WebFetch',
  'stream false',
  'stream true',
];

const Home = () => {
  const { t, i18n } = useTranslation();
  const [statusState] = useContext(StatusContext);
  const actualTheme = useActualTheme();
  const [homePageContentLoaded, setHomePageContentLoaded] = useState(false);
  const [homePageContent, setHomePageContent] = useState('');
  const isMobile = useIsMobile();
  const isDemoSiteMode = statusState?.status?.demo_site_enabled || false;
  const docsLink = statusState?.status?.docs_link || '';
  const serverAddress =
    statusState?.status?.server_address || `${window.location.origin}`;
  const codexBaseUrl = `${serverAddress.replace(/\/$/, '')}/v1`;
  const isChinese = i18n.language.startsWith('zh');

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

      // 如果内容是 URL，则发送主题模式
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

  return (
    <div className='classic-page-fill classic-home-page w-full overflow-x-hidden'>
      {homePageContentLoaded && homePageContent === '' ? (
        <div className='classic-home-default w-full overflow-x-hidden'>
          <div className='classic-home-hero w-full border-b border-semi-color-border relative overflow-x-hidden'>
            <div className='flex items-center justify-center px-4 pt-24 pb-12'>
              <div className='flex flex-col items-center justify-center text-center max-w-5xl mx-auto'>
                <div className='flex flex-col items-center justify-center mb-6 md:mb-8'>
                  <div className='classic-codex-pill mb-5'>
                    {t('Codex 订阅中转')}
                  </div>
                  <h1
                    className={`text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-semi-color-text-0 leading-tight ${isChinese ? 'tracking-wide md:tracking-wider' : ''}`}
                  >
                    CyberPoet Codex
                    <br />
                    <span className='shine-text'>
                      {t('低价稳定的 Codex relay')}
                    </span>
                  </h1>
                  <p className='text-base md:text-lg lg:text-xl text-semi-color-text-1 mt-4 md:mt-6 max-w-2xl'>
                    {t(
                      '专注于 Codex 订阅中转，面向 ZCode、Codex CLI 和 Responses API 客户端，低价、稳定、响应快。',
                    )}
                  </p>
                  <div className='flex flex-col md:flex-row items-center justify-center gap-4 w-full mt-5 md:mt-7 max-w-xl'>
                    <Input
                      readonly
                      value={codexBaseUrl}
                      className='flex-1 !rounded-full'
                      size={isMobile ? 'default' : 'large'}
                      suffix={
                        <Button
                          type='primary'
                          onClick={handleCopyBaseURL}
                          icon={<IconCopy />}
                          className='!rounded-full'
                        />
                      }
                    />
                  </div>
                </div>

                <div className='flex flex-row flex-wrap gap-4 justify-center items-center'>
                  <Link to='/console'>
                    <Button
                      theme='solid'
                      type='primary'
                      size={isMobile ? 'default' : 'large'}
                      className='!rounded-3xl px-8 py-2'
                      icon={<IconPlay />}
                    >
                      {t('获取 API key')}
                    </Button>
                  </Link>
                  <Link to='/pricing'>
                    <Button
                      size={isMobile ? 'default' : 'large'}
                      className='flex items-center !rounded-3xl px-6 py-2'
                    >
                      {t('查看套餐')}
                    </Button>
                  </Link>
                  {isDemoSiteMode && statusState?.status?.version ? (
                    <Button
                      size={isMobile ? 'default' : 'large'}
                      className='flex items-center !rounded-3xl px-6 py-2'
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
                        className='flex items-center !rounded-3xl px-6 py-2'
                        icon={<IconFile />}
                        onClick={() => window.open(docsLink, '_blank')}
                      >
                        {t('文档')}
                      </Button>
                    )
                  )}
                </div>

                <div className='classic-codex-card mt-12 md:mt-16 w-full'>
                  <div className='flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
                    <Text
                      type='tertiary'
                      className='text-base md:text-lg font-medium'
                    >
                      {t('启动套餐')}
                    </Text>
                    <div className='classic-codex-badges'>
                      {CODEX_PLAN_BADGES.map((item) => (
                        <span key={item} className='classic-codex-badge'>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className='classic-codex-feature-grid'>
                    {CODEX_FEATURES.map((item) => (
                      <div key={item.title} className='classic-codex-feature'>
                        <div className='classic-codex-feature-title'>
                          {t(item.title)}
                        </div>
                        <div className='classic-codex-feature-desc'>
                          {t(item.desc)}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className='classic-codex-badges classic-codex-client-row'>
                    {CODEX_CLIENT_BADGES.map((item) => (
                      <span key={item} className='classic-codex-client-badge'>
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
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

export default Home;
