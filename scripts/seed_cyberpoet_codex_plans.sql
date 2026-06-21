begin;

insert into options ("key", value)
values
  ('SystemName', 'CyberPoet Codex'),
  ('ServerAddress', 'https://ai.kaigongpai.com'),
  ('general_setting.docs_link', '/about'),
  ('HeaderNavModules', '{"home":true,"console":true,"pricing":{"enabled":true,"requireAuth":false},"rankings":{"enabled":false,"requireAuth":true},"docs":true,"about":true}'),
  ('Notice', 'CyberPoet Codex focuses on stable Codex subscription relay for ZCode, Codex CLI, and Responses API clients.'),
  ('About', 'CyberPoet Codex provides cost-effective Codex subscription relay capacity with predictable monthly plans and stable routing.'),
  ('console_setting.api_info', '[{"url":"https://ai.kaigongpai.com/v1","route":"Codex subscription relay","description":"Stable, cost-effective Codex access for ZCode and Codex CLI clients.","color":"cyan"},{"url":"https://ai.kaigongpai.com/v1/responses","route":"Responses API","description":"Primary endpoint for Codex-compatible Responses API agent sessions.","color":"blue"}]'),
  ('console_setting.announcements', '[{"content":"CyberPoet Codex is focused on stable Codex subscription relay for ZCode, Codex CLI, and Responses API clients.","publishDate":"2026-06-19T00:00:00Z","type":"success","extra":"Use subscription plans for predictable monthly capacity."}]'),
  ('console_setting.faq', '[{"question":"CyberPoet Codex 适合什么客户端？","answer":"优先面向 ZCode、Codex CLI 以及直接调用 Responses API 的 Agent 工作流，目标是稳定、低延迟和高性价比。"},{"question":"套餐额度如何理解？","answer":"套餐额度用于 Codex 订阅中转请求，适合固定月度预算和持续开发场景；高频团队可选择更高档位获得更充足的月度容量。"},{"question":"是否支持非 Codex 模型？","answer":"当前默认定位是 CyberPoet Codex，主线是 Codex 订阅中转、Responses API 和开发工具接入；其它模型以管理员开放的渠道和价格为准。"}]')
on conflict ("key") do update
set value = excluded.value;

delete from options
where "key" = 'HomePageContent';

with desired_plans (
  title,
  subtitle,
  price_amount,
  currency,
  duration_unit,
  duration_value,
  custom_seconds,
  enabled,
  sort_order,
  allow_balance_pay,
  stripe_price_id,
  creem_product_id,
  waffo_pancake_product_id,
  max_purchase_per_user,
  upgrade_group,
  total_amount,
  quota_reset_period,
  quota_reset_custom_seconds
) as (
  values
  (
    'Starter',
    'Cost-effective monthly Codex subscription relay for light ZCode/Codex CLI use.',
    19.000000,
    'USD',
    'month',
    1,
    0,
    true,
    90,
    true,
    '',
    '',
    '',
    0,
    '',
    12500000,
    'monthly',
    0
  ),
  (
    'Standard',
    'Recommended for daily ZCode, Codex CLI, and Responses API work.',
    49.000000,
    'USD',
    'month',
    1,
    0,
    true,
    80,
    true,
    '',
    '',
    '',
    0,
    '',
    40000000,
    'monthly',
    0
  ),
  (
    'Pro',
    'Higher monthly Codex capacity with steadier routing for agent sessions.',
    99.000000,
    'USD',
    'month',
    1,
    0,
    true,
    70,
    true,
    '',
    '',
    '',
    0,
    '',
    95000000,
    'monthly',
    0
  ),
  (
    'Team',
    'Shared monthly Codex subscription relay capacity for a small team.',
    199.000000,
    'USD',
    'month',
    1,
    0,
    true,
    60,
    true,
    '',
    '',
    '',
    0,
    '',
    210000000,
    'monthly',
    0
  )
)
update subscription_plans as plan
set
  subtitle = desired.subtitle,
  price_amount = desired.price_amount,
  currency = desired.currency,
  duration_unit = desired.duration_unit,
  duration_value = desired.duration_value,
  custom_seconds = desired.custom_seconds,
  enabled = desired.enabled,
  sort_order = desired.sort_order,
  allow_balance_pay = desired.allow_balance_pay,
  stripe_price_id = desired.stripe_price_id,
  creem_product_id = desired.creem_product_id,
  waffo_pancake_product_id = desired.waffo_pancake_product_id,
  max_purchase_per_user = desired.max_purchase_per_user,
  upgrade_group = desired.upgrade_group,
  total_amount = desired.total_amount,
  quota_reset_period = desired.quota_reset_period,
  quota_reset_custom_seconds = desired.quota_reset_custom_seconds,
  updated_at = extract(epoch from now())::bigint
from desired_plans as desired
where plan.title = desired.title;

update subscription_plans
set
  enabled = false,
  updated_at = extract(epoch from now())::bigint
where title in ('Checkout Test', 'Checkout Real Charge Smoke');

with desired_plans (
  title,
  subtitle,
  price_amount,
  currency,
  duration_unit,
  duration_value,
  custom_seconds,
  enabled,
  sort_order,
  allow_balance_pay,
  stripe_price_id,
  creem_product_id,
  waffo_pancake_product_id,
  max_purchase_per_user,
  upgrade_group,
  total_amount,
  quota_reset_period,
  quota_reset_custom_seconds
) as (
  values
  (
    'Starter',
    'Cost-effective monthly Codex subscription relay for light ZCode/Codex CLI use.',
    19.000000,
    'USD',
    'month',
    1,
    0,
    true,
    90,
    true,
    '',
    '',
    '',
    0,
    '',
    12500000,
    'monthly',
    0
  ),
  (
    'Standard',
    'Recommended for daily ZCode, Codex CLI, and Responses API work.',
    49.000000,
    'USD',
    'month',
    1,
    0,
    true,
    80,
    true,
    '',
    '',
    '',
    0,
    '',
    40000000,
    'monthly',
    0
  ),
  (
    'Pro',
    'Higher monthly Codex capacity with steadier routing for agent sessions.',
    99.000000,
    'USD',
    'month',
    1,
    0,
    true,
    70,
    true,
    '',
    '',
    '',
    0,
    '',
    95000000,
    'monthly',
    0
  ),
  (
    'Team',
    'Shared monthly Codex subscription relay capacity for a small team.',
    199.000000,
    'USD',
    'month',
    1,
    0,
    true,
    60,
    true,
    '',
    '',
    '',
    0,
    '',
    210000000,
    'monthly',
    0
  )
)
insert into subscription_plans (
  title,
  subtitle,
  price_amount,
  currency,
  duration_unit,
  duration_value,
  custom_seconds,
  enabled,
  sort_order,
  allow_balance_pay,
  stripe_price_id,
  creem_product_id,
  waffo_pancake_product_id,
  max_purchase_per_user,
  upgrade_group,
  total_amount,
  quota_reset_period,
  quota_reset_custom_seconds,
  created_at,
  updated_at
)
select
  desired.title,
  desired.subtitle,
  desired.price_amount,
  desired.currency,
  desired.duration_unit,
  desired.duration_value,
  desired.custom_seconds,
  desired.enabled,
  desired.sort_order,
  desired.allow_balance_pay,
  desired.stripe_price_id,
  desired.creem_product_id,
  desired.waffo_pancake_product_id,
  desired.max_purchase_per_user,
  desired.upgrade_group,
  desired.total_amount,
  desired.quota_reset_period,
  desired.quota_reset_custom_seconds,
  extract(epoch from now())::bigint,
  extract(epoch from now())::bigint
from desired_plans as desired
where not exists (
  select 1
  from subscription_plans as plan
  where plan.title = desired.title
);

commit;
