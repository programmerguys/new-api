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

import React from 'react';
import { Button, Layout, ImagePreview, Spin, Tag } from '@douyinfe/semi-ui';
import { Link } from 'react-router-dom';
import PricingSidebar from './PricingSidebar';
import PricingContent from './content/PricingContent';
import ModelDetailSideSheet from '../modal/ModelDetailSideSheet';
import { useModelPricingData } from '../../../../hooks/model-pricing/useModelPricingData';
import { useIsMobile } from '../../../../hooks/common/useIsMobile';
import { API, renderQuota } from '../../../../helpers';
import {
  formatSubscriptionDuration,
  formatSubscriptionResetPeriod,
} from '../../../../helpers/subscriptionFormat';

const FALLBACK_CODEX_PLANS = [
  {
    id: 'starter',
    title: 'Starter',
    subtitle: 'Cost-effective monthly Codex subscription relay for light ZCode/Codex CLI use.',
    price_amount: 19,
    currency: 'USD',
    duration_unit: 'month',
    duration_value: 1,
    custom_seconds: 0,
    total_amount: 12500000,
    quota_reset_period: 'monthly',
    quota_reset_custom_seconds: 0,
  },
  {
    id: 'standard',
    title: 'Standard',
    subtitle: 'Recommended for daily ZCode, Codex CLI, and Responses API work.',
    price_amount: 49,
    currency: 'USD',
    duration_unit: 'month',
    duration_value: 1,
    custom_seconds: 0,
    total_amount: 40000000,
    quota_reset_period: 'monthly',
    quota_reset_custom_seconds: 0,
  },
  {
    id: 'pro',
    title: 'Pro',
    subtitle: 'Higher monthly Codex capacity with steadier routing for agent sessions.',
    price_amount: 99,
    currency: 'USD',
    duration_unit: 'month',
    duration_value: 1,
    custom_seconds: 0,
    total_amount: 95000000,
    quota_reset_period: 'monthly',
    quota_reset_custom_seconds: 0,
  },
  {
    id: 'team',
    title: 'Team',
    subtitle: 'Shared monthly Codex subscription relay capacity for a small team.',
    price_amount: 199,
    currency: 'USD',
    duration_unit: 'month',
    duration_value: 1,
    custom_seconds: 0,
    total_amount: 210000000,
    quota_reset_period: 'monthly',
    quota_reset_custom_seconds: 0,
  },
];

const formatPlanPrice = (plan) => {
  const amount = Number(plan?.price_amount || 0);
  const currency = plan?.currency || 'USD';
  const displayAmount = amount < 1 ? amount.toFixed(2) : amount.toFixed(0);
  return currency === 'USD' ? `$${displayAmount}` : `${displayAmount} ${currency}`;
};

const getPlanTone = (plan) => {
  const title = String(plan?.title || '').toLowerCase();
  if (title.includes('standard')) return 'green';
  if (title.includes('team')) return 'violet';
  return 'blue';
};

const CodexPublicPlans = ({ t }) => {
  const [plans, setPlans] = React.useState(FALLBACK_CODEX_PLANS);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    let alive = true;
    setLoading(true);
    API.get('/api/subscription/public/plans')
      .then((res) => {
        const data = res?.data?.data;
        if (alive && Array.isArray(data) && data.length > 0) {
          setPlans(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (alive) {
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <section className='codex-public-plans'>
      <div className='codex-public-plans-header'>
        <div>
          <div className='classic-codex-pill'>{t('Codex 订阅套餐')}</div>
          <h1>{t('低价、稳定的 Codex 中转容量')}</h1>
          <p>
            {t(
              '从 Starter 开始，按月选择 Standard、Pro 或 Team 容量。',
            )}
          </p>
        </div>
        <Link to='/console/topup'>
          <Button theme='solid' type='primary' className='!rounded-3xl'>
            {t('登录后购买')}
          </Button>
        </Link>
      </div>

      <Spin spinning={loading}>
        <div className='codex-public-plan-grid'>
          {plans.map((plan, index) => {
            const key = plan?.id ?? `${plan?.title}-${index}`;
            const tone = getPlanTone(plan);
            const isRecommended =
              String(plan?.title || '').toLowerCase() === 'standard';
            return (
              <div className='codex-public-plan-card' key={key}>
                <div className='codex-public-plan-topline'>
                  <strong>{plan?.title}</strong>
                  <Tag color={isRecommended ? 'green' : tone}>
                    {isRecommended ? t('推荐') : formatSubscriptionDuration(plan, t)}
                  </Tag>
                </div>
                <div className='codex-public-plan-price'>
                  {formatPlanPrice(plan)}
                  <span> / {formatSubscriptionDuration(plan, t)}</span>
                </div>
                <p>{t(plan?.subtitle || '')}</p>
                <div className='codex-public-plan-meta'>
                  <span>{t('套餐额度')}</span>
                  <strong>{renderQuota(Number(plan?.total_amount || 0), 2)}</strong>
                </div>
                <div className='codex-public-plan-meta'>
                  <span>{t('重置周期')}</span>
                  <strong>{formatSubscriptionResetPeriod(plan, t)}</strong>
                </div>
                <Link to='/console/topup'>
                  <Button
                    theme={isRecommended ? 'solid' : 'light'}
                    type={isRecommended ? 'primary' : 'tertiary'}
                    block
                    className='!rounded-3xl mt-3'
                  >
                    {t('选择套餐')}
                  </Button>
                </Link>
              </div>
            );
          })}
        </div>
      </Spin>
    </section>
  );
};

const PricingPage = () => {
  const pricingData = useModelPricingData();
  const { Sider, Content } = Layout;
  const isMobile = useIsMobile();
  const [showRatio, setShowRatio] = React.useState(false);
  const [viewMode, setViewMode] = React.useState('card');
  const allProps = {
    ...pricingData,
    showRatio,
    setShowRatio,
    viewMode,
    setViewMode,
  };

  return (
    <div className='bg-white'>
      <Layout className='pricing-layout'>
        {!isMobile && (
          <Sider className='pricing-scroll-hide pricing-sidebar'>
            <PricingSidebar {...allProps} />
          </Sider>
        )}

        <Content className='pricing-scroll-hide pricing-content'>
          <CodexPublicPlans t={pricingData.t} />
          <PricingContent
            {...allProps}
            isMobile={isMobile}
            sidebarProps={allProps}
          />
        </Content>
      </Layout>

      <ImagePreview
        src={pricingData.modalImageUrl}
        visible={pricingData.isModalOpenurl}
        onVisibleChange={(visible) => pricingData.setIsModalOpenurl(visible)}
      />

      <ModelDetailSideSheet
        visible={pricingData.showModelDetail}
        onClose={pricingData.closeModelDetail}
        modelData={pricingData.selectedModel}
        groupRatio={pricingData.groupRatio}
        usableGroup={pricingData.usableGroup}
        currency={pricingData.currency}
        siteDisplayType={pricingData.siteDisplayType}
        tokenUnit={pricingData.tokenUnit}
        displayPrice={pricingData.displayPrice}
        showRatio={allProps.showRatio}
        vendorsMap={pricingData.vendorsMap}
        endpointMap={pricingData.endpointMap}
        autoGroups={pricingData.autoGroups}
        t={pricingData.t}
      />
    </div>
  );
};

export default PricingPage;
