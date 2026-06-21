/*
Copyright (C) 2023-2026 QuantumNous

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
export const CODEX_RELAY_COPY = {
  metadata: {
    htmlTitle: 'CyberPoet Codex Relay | New API',
    metaTitle: 'CyberPoet Codex Relay | New API',
    description:
      'CyberPoet Codex is a focused Codex subscription relay for ZCode, Codex CLI, and Responses API clients, built on New API for low-cost stable access.',
  },
  product: {
    name: 'CyberPoet Codex',
    relayName: 'CyberPoet Codex Relay',
    docsUrl: 'https://ai.kaigongpai.com/about',
  },
  navigation: {
    publicPricing: 'Codex Relay Catalog',
    wallet: 'Codex Wallet',
    channels: 'Relay Channels',
    models: 'Relay Catalog',
    subscriptions: 'Codex Plans',
  },
  publicPricing: {
    title: 'Codex Relay Catalog',
    enabledCount:
      'CyberPoet Codex currently has {{count}} relay models enabled',
    description:
      'Compare Codex-compatible Responses API models, relay pricing, endpoint support, and routing groups for ZCode and Codex CLI.',
    searchPlaceholder: 'Search Codex model, provider, endpoint, or tag...',
    filterDescription:
      'Filter Codex relay models by provider, group, endpoint type, and tags.',
    sidebarDescription:
      'Refine Codex relay models by provider, group, type, and tags.',
    countSingular: 'relay model',
    countPlural: 'relay models',
    allModels: 'All Codex Models',
    standardPrice: 'Base cost',
    rechargePrice: 'Wallet top-up cost',
  },
  wallet: {
    title: 'Codex Wallet',
    plansTitle: 'Codex Relay Plans',
    plansDescription: 'Subscribe for stable ZCode and Codex CLI access',
    mySubscriptions: 'My Codex Plans',
    subscriptionLabel: 'Codex Plan',
    noActive: 'No Active Codex Plan',
    emptyDescription: 'Choose a Codex relay plan for stable model access',
    noPlans: 'No Codex relay plans available',
    subscribeButton: 'Start Codex plan',
    balanceLabel: 'Codex Balance',
    balanceDescription: 'Remaining Codex relay quota',
    usageLabel: 'Codex Usage',
    usageDescription: 'Total relay quota consumed',
    requestsLabel: 'Relay Requests',
    requestsDescription: 'Total Codex relay requests',
    planFirst: 'Codex Plan First',
    planOnly: 'Codex Plan Only',
  },
  admin: {
    subscriptionTitle: 'Codex Plan Management',
    createPlanButton: 'Create Codex Plan',
    createPlanTitle: 'Create Codex relay plan',
    updatePlanTitle: 'Update Codex relay plan',
    createPlanDescription:
      'Define pricing, quota, reset period, and payment mapping for a Codex relay plan.',
    updatePlanDescription:
      'Update pricing, quota, reset period, and payment mapping for this Codex relay plan.',
    planTitleLabel: 'Codex Plan Title',
    planTitlePlaceholder: 'e.g. Starter Codex Relay',
    planSubtitleLabel: 'Codex Plan Subtitle',
    planSubtitlePlaceholder: 'e.g. Low-cost monthly ZCode and Codex CLI access',
    planPriceLabel: 'Plan Price',
    relayQuotaLabel: 'Relay Quota',
    planColumn: 'Codex Plan',
    paymentColumn: 'Payment Rail',
    userPlanTitle: 'User Codex Plan Management',
    selectPlanPlaceholder: 'Select Codex plan',
    addPlanButton: 'Add Codex plan',
    headerPricingDescription: 'Public Codex relay catalog and pricing page.',
    requireCatalogLogin: 'Require login to view Codex catalog',
    requireCatalogLoginDescription:
      'Visitors must authenticate before accessing the Codex relay catalog.',
    rankingsTitle: 'Service Signals',
    rankingsDescription:
      'Optional internal availability and usage signals. Keep disabled for the public Codex relay storefront.',
    requireRankingsLogin: 'Require login to view service signals',
    requireRankingsLoginDescription:
      'Visitors must authenticate before accessing service signals.',
    sidebarPersonalDescription:
      'Codex wallet, relay quota, and personal preferences.',
    sidebarWalletDescription:
      'Top up relay balance and review billing history.',
    sidebarChannelsDescription:
      'Configure Codex relay upstream accounts and routing.',
    sidebarModelsDescription:
      'Manage Codex relay catalog visibility and pricing.',
    sidebarSubscriptionsDescription: 'Manage Codex relay plans and pricing.',
    modelSectionTitle: 'Relay Catalog',
    metadataTab: 'Relay Metadata',
    noPlansYet: 'No Codex relay plans yet',
    createFirstPlan:
      'Click "Create Codex Plan" to create your first relay plan',
  },
} as const
