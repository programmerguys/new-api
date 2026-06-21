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

import React, { useMemo } from 'react';
import { Button, Card, Tag } from '@douyinfe/semi-ui';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Gauge,
  ListChecks,
  Route,
  ShieldCheck,
} from 'lucide-react';
import { renderQuota } from '../../helpers';

const getMonitorList = (uptimeData) =>
  (uptimeData || []).flatMap((group) => group?.monitors || []);

const formatPercent = (value) => {
  if (!Number.isFinite(value)) {
    return '-';
  }
  return `${(value * 100).toFixed(2)}%`;
};

const buildUptimeSummary = (uptimeData) => {
  const monitors = getMonitorList(uptimeData);
  const uptimeValues = monitors
    .map((monitor) => Number(monitor.uptime))
    .filter(Number.isFinite);

  return {
    total: monitors.length,
    up: monitors.filter((monitor) => monitor.status === 1).length,
    abnormal: monitors.filter((monitor) => monitor.status === 0).length,
    warning: monitors.filter((monitor) => [2, 3].includes(monitor.status))
      .length,
    avgUptime:
      uptimeValues.length > 0
        ? uptimeValues.reduce((sum, value) => sum + value, 0) /
          uptimeValues.length
        : NaN,
  };
};

const StabilityMetric = ({ icon, label, value, hint, tone = 'slate' }) => {
  const toneClassMap = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    slate: 'bg-slate-50 text-slate-700 border-slate-100',
  };

  return (
    <div
      className={`min-w-0 rounded-lg border p-3 ${toneClassMap[tone] || toneClassMap.slate}`}
    >
      <div className='flex items-center gap-2 text-xs font-medium'>
        {icon}
        <span className='truncate'>{label}</span>
      </div>
      <div className='mt-2 text-lg font-semibold leading-6 break-words'>
        {value}
      </div>
      <div className='mt-1 text-xs text-gray-500 leading-5 break-words'>
        {hint}
      </div>
    </div>
  );
};

const StabilityOpsPanel = ({
  apiInfoData,
  uptimeData,
  uptimeLoading,
  performanceMetrics,
  user,
  isAdminUser,
  CARD_PROPS,
  t,
}) => {
  const navigate = useNavigate();
  const uptimeSummary = useMemo(
    () => buildUptimeSummary(uptimeData),
    [uptimeData],
  );

  const quota = Number(user?.quota || 0);
  const quotaTone = quota > 0 ? 'green' : 'amber';
  const availabilityTone =
    uptimeSummary.total === 0
      ? 'amber'
      : uptimeSummary.abnormal > 0
        ? 'red'
        : uptimeSummary.warning > 0
          ? 'amber'
          : 'green';

  const metrics = [
    {
      icon: <ShieldCheck size={14} />,
      label: t('账号健康'),
      value: quota > 0 ? t('余额可用') : t('需要核对额度'),
      hint: `${t('当前余额')} ${renderQuota(quota)}`,
      tone: quotaTone,
    },
    {
      icon: <Route size={14} />,
      label: t('可用渠道'),
      value:
        uptimeSummary.total > 0
          ? `${uptimeSummary.up}/${uptimeSummary.total}`
          : t('未接入监控'),
      hint:
        uptimeSummary.total > 0
          ? `${t('24h 平均可用率')} ${formatPercent(uptimeSummary.avgUptime)}`
          : t('请在 Uptime Kuma 配置 Codex relay 监控'),
      tone: availabilityTone,
    },
    {
      icon: <Gauge size={14} />,
      label: t('响应压力'),
      value: `RPM ${performanceMetrics?.avgRPM || '0'}`,
      hint: `TPM ${performanceMetrics?.avgTPM || '0'} · ${t('响应时间请看渠道测试')}`,
      tone: 'blue',
    },
    {
      icon: <BarChart3 size={14} />,
      label: t('接入入口'),
      value: `${apiInfoData?.length || 0} ${t('个 Base URL')}`,
      hint: t('用于 ZCode、Codex CLI、Responses API 接入核对'),
      tone: apiInfoData?.length > 0 ? 'green' : 'amber',
    },
  ];

  const checklist = [
    {
      title: t('账号健康'),
      detail: t(
        '在渠道页打开 Codex 渠道用量，确认 OAuth 可刷新、账号未 401/403、reset credits 返回正常。',
      ),
      tag: t('渠道页'),
      path: '/console/channel',
      adminOnly: true,
    },
    {
      title: t('渠道权重'),
      detail: t('把健康账号保留高权重，异常账号先降权或禁用，避免单账号承压。'),
      tag: t('权重'),
      path: '/console/channel',
      adminOnly: true,
    },
    {
      title: t('额度耗尽规避'),
      detail: t(
        '余额低或 reset credits 临近耗尽时，优先调整权重，再处理订阅或充值。',
      ),
      tag: t('额度'),
      path: '/console/topup',
    },
    {
      title: t('响应时间'),
      detail: t(
        '首页 RPM/TPM 是压力信号；真实响应时间以渠道测试和用量日志为准。',
      ),
      tag: t('测速'),
      path: '/console/channel',
      adminOnly: true,
    },
    {
      title: t('失败率'),
      detail: t(
        '用量日志按 Codex 模型、渠道、状态码过滤，重点看 429、401、403、5xx。',
      ),
      tag: t('日志'),
      path: '/console/log',
      adminOnly: true,
    },
    {
      title: t('stream / non-stream'),
      detail: t(
        'Codex CLI、ZCode、Responses API 需要同时回放流式与非流式，渠道测试失败时要区分协议模式。',
      ),
      tag: t('兼容性'),
      path: '/console/playground',
    },
  ];

  const quickLinks = [
    { label: t('渠道健康'), path: '/console/channel', adminOnly: true },
    { label: t('用量日志'), path: '/console/log', adminOnly: true },
    { label: t('令牌管理'), path: '/console/token' },
    { label: t('订阅/充值'), path: '/console/topup' },
  ].filter((link) => !link.adminOnly || isAdminUser);

  return (
    <div className='mb-4'>
      <Card
        {...CARD_PROPS}
        className='bg-white border-0 !rounded-2xl shadow-sm'
        title={
          <div className='flex flex-col lg:flex-row lg:items-center lg:justify-between w-full gap-3'>
            <div className='flex items-center gap-2 min-w-0'>
              <ListChecks size={16} />
              <span className='font-medium truncate'>
                {t('Codex 稳定性运营')}
              </span>
              <Tag color={uptimeLoading ? 'blue' : 'white'} shape='circle'>
                {uptimeLoading ? t('刷新中') : t('观察入口')}
              </Tag>
            </div>
            <div className='flex flex-wrap gap-2'>
              {quickLinks.map((link) => (
                <Button
                  key={link.path}
                  size='small'
                  theme='borderless'
                  type='tertiary'
                  className='!rounded-full'
                  onClick={() => navigate(link.path)}
                >
                  {link.label}
                </Button>
              ))}
            </div>
          </div>
        }
      >
        <div className='space-y-4'>
          <div className='grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3'>
            {metrics.map((metric) => (
              <StabilityMetric key={metric.label} {...metric} />
            ))}
          </div>

          <div className='grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3'>
            {checklist.map((item) => {
              const disabled = item.adminOnly && !isAdminUser;
              return (
                <button
                  key={item.title}
                  type='button'
                  disabled={disabled}
                  onClick={() => navigate(item.path)}
                  className={`min-w-0 text-left rounded-lg border border-gray-100 p-3 transition-colors ${
                    disabled
                      ? 'cursor-not-allowed bg-gray-50 text-gray-400'
                      : 'bg-gray-50 hover:bg-white hover:border-blue-100'
                  }`}
                >
                  <div className='flex items-start justify-between gap-2'>
                    <div
                      className={`min-w-0 font-medium break-words ${
                        disabled ? 'text-gray-400' : 'text-gray-900'
                      }`}
                    >
                      {item.title}
                    </div>
                    <Tag
                      color={disabled ? 'grey' : 'blue'}
                      shape='circle'
                      size='small'
                      className='flex-shrink-0'
                    >
                      {disabled ? t('管理员') : item.tag}
                    </Tag>
                  </div>
                  <div className='mt-2 text-xs text-gray-500 leading-5 break-words'>
                    {item.detail}
                  </div>
                </button>
              );
            })}
          </div>

          <div className='flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-100 p-3 text-xs leading-5 text-amber-800'>
            <AlertTriangle size={14} className='mt-0.5 flex-shrink-0' />
            <span className='break-words'>
              {t(
                '本面板只汇总 dashboard 已接入的余额、Uptime、用量压力和 API 信息；失败率与响应时间未在此处伪造成实时精确数据，请到渠道页和用量日志做最终判断。',
              )}
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default StabilityOpsPanel;
