#!/usr/bin/env bash
set -Eeuo pipefail

PUBLIC_BASE_URL="${PUBLIC_BASE_URL:-https://ai.kaigongpai.com}"
DB_CONTAINER="${DB_CONTAINER:-codex-relay-postgres}"
DB_NAME="${DB_NAME:-new-api}"
DB_USER="${DB_USER:-root}"
HTTP_TIMEOUT_SECONDS="${HTTP_TIMEOUT_SECONDS:-10}"
CURRENT_COMPLIANCE_TERMS_VERSION="${CURRENT_COMPLIANCE_TERMS_VERSION:-v1}"

fail_count=0
warn_count=0

tmp_files=""

cleanup() {
  if [ -n "$tmp_files" ]; then
    # shellcheck disable=SC2086
    rm -f $tmp_files
  fi
}
trap cleanup EXIT

make_tmp() {
  local file
  file="$(mktemp)"
  tmp_files="${tmp_files} ${file}"
  printf '%s\n' "$file"
}

trim_trailing_slash() {
  printf '%s' "${1%/}"
}

record() {
  local level="$1"
  local item="$2"
  local detail="${3:-}"
  if [ -n "$detail" ]; then
    printf '[%s] %s - %s\n' "$level" "$item" "$detail"
  else
    printf '[%s] %s\n' "$level" "$item"
  fi
  case "$level" in
    FAIL) fail_count=$((fail_count + 1)) ;;
    WARN) warn_count=$((warn_count + 1)) ;;
  esac
}

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    record FAIL "依赖命令缺失" "$1"
    return 1
  fi
}

psql_read() {
  docker exec "$DB_CONTAINER" psql \
    -U "$DB_USER" \
    -d "$DB_NAME" \
    -v ON_ERROR_STOP=1 \
    -At \
    -F $'\t' \
    -c "$1"
}

option_status() {
  local key="$1"
  awk -F $'\t' -v key="$key" '
    $1 == key { print $2; found = 1 }
    END { if (!found) print "missing" }
  ' "$option_status_file"
}

option_bool() {
  local key="$1"
  awk -F $'\t' -v key="$key" '
    $1 == key { print $2; found = 1 }
    END { if (!found) print "false" }
  ' "$option_bool_file"
}

is_set() {
  [ "$(option_status "$1")" = "set" ]
}

is_true() {
  [ "$(option_bool "$1")" = "true" ]
}

channel_status_from_keys() {
  local channel="$1"
  shift
  local missing=""
  local configured=0
  local total=0
  local key
  for key in "$@"; do
    total=$((total + 1))
    if is_set "$key"; then
      configured=$((configured + 1))
    else
      if [ -n "$missing" ]; then
        missing="${missing},${key}=$(option_status "$key")"
      else
        missing="${key}=$(option_status "$key")"
      fi
    fi
  done
  if [ "$configured" -eq "$total" ]; then
    record OK "$channel" "enabled"
    return 0
  fi
  if [ "$configured" -gt 0 ]; then
    record FAIL "$channel" "partial; missing ${missing}"
    return 1
  fi
  record WARN "$channel" "disabled; ${missing}"
  return 1
}

check_public_status() {
  local base_url
  local status_file
  base_url="$(trim_trailing_slash "$PUBLIC_BASE_URL")"
  status_file="$(make_tmp)"

  if ! curl -fsS --max-time "$HTTP_TIMEOUT_SECONDS" "${base_url}/api/status" >"$status_file"; then
    record FAIL "公网 /api/status" "request failed: ${base_url}/api/status"
    return
  fi

  local detail
  if detail="$(node - "$status_file" <<'NODE'
const fs = require('fs');
const file = process.argv[2];
const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
if (payload.success !== true) {
  throw new Error('success flag is not true');
}
const data = payload.data || {};
const name = data.system_name || data.SystemName || 'unknown';
console.log(`success=true system=${name}`);
NODE
)"; then
    record OK "公网 /api/status" "$detail"
  else
    record FAIL "公网 /api/status" "JSON contract invalid"
  fi
}

check_public_plans() {
  local base_url
  local plans_file
  base_url="$(trim_trailing_slash "$PUBLIC_BASE_URL")"
  plans_file="$(make_tmp)"

  if ! curl -fsS --max-time "$HTTP_TIMEOUT_SECONDS" "${base_url}/api/subscription/public/plans" >"$plans_file"; then
    record FAIL "公网 /api/subscription/public/plans" "request failed: ${base_url}/api/subscription/public/plans"
    public_plan_count=""
    return
  fi

  local detail
  if detail="$(node - "$plans_file" <<'NODE'
const fs = require('fs');
const file = process.argv[2];
const payload = JSON.parse(fs.readFileSync(file, 'utf8'));
if (payload.success !== true) {
  throw new Error('success flag is not true');
}
if (!Array.isArray(payload.data)) {
  throw new Error('data is not an array');
}
const titles = payload.data.map((plan) => plan.title).filter(Boolean);
console.log(`count=${payload.data.length} titles=${titles.join(', ')}`);
NODE
)"; then
    public_plan_count="$(printf '%s\n' "$detail" | sed -n 's/^count=\([0-9][0-9]*\).*/\1/p')"
    if [ "${public_plan_count:-0}" -gt 0 ]; then
      record OK "公网 public plans" "$detail"
    else
      record FAIL "公网 public plans" "count=0"
    fi
  else
    public_plan_count=""
    record FAIL "公网 public plans" "JSON contract invalid"
  fi
}

read_db_state() {
  if ! docker inspect "$DB_CONTAINER" >/dev/null 2>&1; then
    record FAIL "DB 容器" "not found: ${DB_CONTAINER}"
    return 1
  fi
  if ! psql_read "select 1;" >/dev/null; then
    record FAIL "DB 连接" "psql read failed: container=${DB_CONTAINER} db=${DB_NAME}"
    return 1
  fi
  record OK "DB 连接" "container=${DB_CONTAINER} db=${DB_NAME}"

  plan_status_file="$(make_tmp)"
  option_status_file="$(make_tmp)"
  option_bool_file="$(make_tmp)"

  psql_read "
select
  id::text,
  title,
  case when enabled then 'enabled' else 'disabled' end,
  case when price_amount >= 0.01 then 'ok' else 'too_low' end,
  currency,
  duration_unit,
  duration_value::text,
  total_amount::text,
  case when coalesce(allow_balance_pay, true) then 'enabled' else 'disabled' end,
  case when btrim(coalesce(stripe_price_id, '')) = '' then 'empty' else 'set' end,
  case when btrim(coalesce(creem_product_id, '')) = '' then 'empty' else 'set' end,
  case when btrim(coalesce(waffo_pancake_product_id, '')) = '' then 'empty' else 'set' end
from subscription_plans
order by sort_order desc, id desc;
" >"$plan_status_file"

  psql_read "
with wanted(key) as (
  values
    ('ServerAddress'),
    ('CustomCallbackAddress'),
    ('StripeApiSecret'),
    ('StripeWebhookSecret'),
    ('StripePriceId'),
    ('CreemApiKey'),
    ('CreemProducts'),
    ('CreemWebhookSecret'),
    ('WaffoEnabled'),
    ('WaffoApiKey'),
    ('WaffoPrivateKey'),
    ('WaffoPublicCert'),
    ('WaffoSandboxApiKey'),
    ('WaffoSandboxPrivateKey'),
    ('WaffoSandboxPublicCert'),
    ('WaffoPancakeMerchantID'),
    ('WaffoPancakePrivateKey'),
    ('WaffoPancakeStoreID'),
    ('WaffoPancakeProductID'),
    ('PayAddress'),
    ('EpayId'),
    ('EpayKey'),
    ('PayMethods'),
    ('payment_setting.compliance_confirmed'),
    ('payment_setting.compliance_terms_version')
)
select
  wanted.key,
  case
    when options.key is null then 'missing'
    when btrim(coalesce(options.value, '')) = '' then 'empty'
    when btrim(coalesce(options.value, '')) = '[]' then 'empty'
    else 'set'
  end
from wanted
left join options on options.key = wanted.key
order by wanted.key;
" >"$option_status_file"

  psql_read "
with wanted(key, default_value) as (
  values
    ('CreemTestMode', 'false'),
    ('WaffoEnabled', 'false'),
    ('WaffoSandbox', 'false'),
    ('payment_setting.compliance_confirmed', 'false'),
    ('payment_setting.compliance_terms_version', '')
)
select
  wanted.key,
  coalesce(nullif(btrim(options.value), ''), wanted.default_value)
from wanted
left join options on options.key = wanted.key
order by wanted.key;
" >"$option_bool_file"
}

check_compliance() {
  local confirmed
  local terms_version
  confirmed="$(option_bool "payment_setting.compliance_confirmed")"
  terms_version="$(option_bool "payment_setting.compliance_terms_version")"

  if [ "$confirmed" = "true" ] && [ "$terms_version" = "$CURRENT_COMPLIANCE_TERMS_VERSION" ]; then
    payment_compliance_ready=1
    record OK "支付合规开关" "confirmed=true terms=${terms_version}"
    return
  fi

  payment_compliance_ready=0
  record FAIL "支付合规开关" "confirmed=${confirmed} terms=${terms_version:-empty}"
}

check_channel_config() {
  record INFO "支付渠道配置" "只输出 set/empty/missing，不输出 secret 原值"

  stripe_subscription_ready=0
  stripe_topup_ready=0
  creem_subscription_ready=0
  waffo_pancake_subscription_ready=0
  epay_subscription_ready=0

  if [ "$payment_compliance_ready" -ne 1 ]; then
    record FAIL "支付渠道总开关" "payment compliance is not confirmed"
    return
  fi

  if is_set "ServerAddress" && is_set "CustomCallbackAddress"; then
    record OK "回调地址" "ServerAddress=set CustomCallbackAddress=set"
  else
    record FAIL "回调地址" "ServerAddress=$(option_status "ServerAddress") CustomCallbackAddress=$(option_status "CustomCallbackAddress")"
  fi

  if is_set "StripeApiSecret" && is_set "StripeWebhookSecret"; then
    stripe_subscription_ready=1
    if is_set "StripePriceId"; then
      stripe_topup_ready=1
      record OK "Stripe" "subscription=enabled topup=enabled"
    else
      record FAIL "Stripe" "subscription=enabled topup=partial; StripePriceId=$(option_status "StripePriceId")"
    fi
  else
    channel_status_from_keys "Stripe" "StripeApiSecret" "StripeWebhookSecret" "StripePriceId" || true
  fi

  if is_set "CreemApiKey" && is_set "CreemProducts"; then
    if is_set "CreemWebhookSecret" || is_true "CreemTestMode"; then
      creem_subscription_ready=1
      record OK "Creem" "subscription=enabled topup=enabled webhook=$(option_status "CreemWebhookSecret") test_mode=$(option_bool "CreemTestMode")"
    else
      record FAIL "Creem" "missing CreemWebhookSecret outside test mode"
    fi
  else
    channel_status_from_keys "Creem" "CreemApiKey" "CreemProducts" "CreemWebhookSecret" || true
  fi

  if is_true "WaffoEnabled"; then
    if is_true "WaffoSandbox"; then
      channel_status_from_keys "Waffo" "WaffoSandboxApiKey" "WaffoSandboxPrivateKey" "WaffoSandboxPublicCert" || true
    else
      channel_status_from_keys "Waffo" "WaffoApiKey" "WaffoPrivateKey" "WaffoPublicCert" || true
    fi
  else
    record WARN "Waffo" "disabled; WaffoEnabled=$(option_bool "WaffoEnabled")"
  fi

  if is_set "WaffoPancakeMerchantID" && is_set "WaffoPancakePrivateKey"; then
    waffo_pancake_subscription_ready=1
    if is_set "WaffoPancakeProductID"; then
      record OK "Waffo Pancake" "subscription=enabled topup=enabled"
    else
      record FAIL "Waffo Pancake" "subscription=enabled topup=partial; WaffoPancakeProductID=$(option_status "WaffoPancakeProductID")"
    fi
  else
    channel_status_from_keys "Waffo Pancake" "WaffoPancakeMerchantID" "WaffoPancakePrivateKey" "WaffoPancakeProductID" || true
  fi

  if is_set "PayAddress" && is_set "EpayId" && is_set "EpayKey" && is_set "PayMethods"; then
    epay_subscription_ready=1
    record OK "EPay" "subscription=enabled topup=enabled"
  else
    channel_status_from_keys "EPay" "PayAddress" "EpayId" "EpayKey" "PayMethods" || true
  fi
}

check_plans() {
  local total_plans
  local enabled_plans
  total_plans="$(awk -F $'\t' 'END { print NR + 0 }' "$plan_status_file")"
  enabled_plans="$(awk -F $'\t' '$3 == "enabled" { count++ } END { print count + 0 }' "$plan_status_file")"

  if [ "$enabled_plans" -gt 0 ]; then
    record OK "DB subscription_plans" "total=${total_plans} enabled=${enabled_plans}"
  else
    record FAIL "DB subscription_plans" "total=${total_plans} enabled=0"
  fi

  if [ -n "${public_plan_count:-}" ] && [ "$enabled_plans" -ne "$public_plan_count" ]; then
    record WARN "公网/DB 套餐数量" "public=${public_plan_count} db_enabled=${enabled_plans}"
  fi

  while IFS=$'\t' read -r id title enabled price_status currency duration_unit duration_value total_amount balance_status stripe_status creem_status pancake_status; do
    [ -n "${id:-}" ] || continue
    if [ "$enabled" != "enabled" ]; then
      record WARN "套餐 ${id} ${title}" "disabled"
      continue
    fi

    if [ "$price_status" != "ok" ]; then
      record FAIL "套餐 ${id} ${title}" "price=${price_status}"
    fi

    if [ "$balance_status" = "enabled" ]; then
      record OK "套餐 ${id} ${title} 余额支付" "enabled"
    else
      record WARN "套餐 ${id} ${title} 余额支付" "disabled"
    fi

    if [ "$stripe_subscription_ready" -eq 1 ]; then
      if [ "$stripe_status" = "set" ]; then
        record OK "套餐 ${id} ${title} Stripe product" "set"
      else
        record FAIL "套餐 ${id} ${title} Stripe product" "missing stripe_price_id"
      fi
    fi

    if [ "$creem_subscription_ready" -eq 1 ]; then
      if [ "$creem_status" = "set" ]; then
        record OK "套餐 ${id} ${title} Creem product" "set"
      else
        record FAIL "套餐 ${id} ${title} Creem product" "missing creem_product_id"
      fi
    fi

    if [ "$waffo_pancake_subscription_ready" -eq 1 ]; then
      if [ "$pancake_status" = "set" ]; then
        record OK "套餐 ${id} ${title} Waffo Pancake product" "set"
      else
        record FAIL "套餐 ${id} ${title} Waffo Pancake product" "missing waffo_pancake_product_id"
      fi
    fi

    if [ "$stripe_subscription_ready" -eq 0 ] &&
      [ "$creem_subscription_ready" -eq 0 ] &&
      [ "$waffo_pancake_subscription_ready" -eq 0 ] &&
      [ "$epay_subscription_ready" -eq 0 ] &&
      [ "$balance_status" != "enabled" ]; then
      record FAIL "套餐 ${id} ${title} 可支付路径" "no enabled payment path"
    fi

    record INFO "套餐 ${id} ${title} 摘要" "currency=${currency} duration=${duration_value}${duration_unit} total_amount=${total_amount} stripe=${stripe_status} creem=${creem_status} waffo_pancake=${pancake_status}"
  done <"$plan_status_file"
}

main() {
  printf 'CyberPoet Codex payment readiness check\n'
  printf 'public_base_url=%s db_container=%s db_name=%s\n' "$PUBLIC_BASE_URL" "$DB_CONTAINER" "$DB_NAME"
  printf '\n'

  require_cmd curl || true
  require_cmd docker || true
  require_cmd node || true
  if [ "$fail_count" -gt 0 ]; then
    printf '\nSummary: FAIL failures=%d warnings=%d\n' "$fail_count" "$warn_count"
    exit 1
  fi

  check_public_status
  check_public_plans
  if read_db_state; then
    check_compliance
    check_channel_config
    check_plans
  fi

  printf '\nSummary: '
  if [ "$fail_count" -gt 0 ]; then
    printf 'FAIL failures=%d warnings=%d\n' "$fail_count" "$warn_count"
    exit 1
  fi
  if [ "$warn_count" -gt 0 ]; then
    printf 'WARN failures=0 warnings=%d\n' "$warn_count"
    exit 0
  fi
  printf 'OK failures=0 warnings=0\n'
}

main "$@"
