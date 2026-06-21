#!/usr/bin/env node

import { execFileSync } from 'node:child_process';

const DEFAULT_DB_CONTAINER = process.env.DB_CONTAINER || 'codex-relay-postgres';
const DEFAULT_DB_USER = process.env.DB_USER || 'root';
const DEFAULT_DB_NAME = process.env.DB_NAME || 'new-api';
const PRODUCT_NAME = 'CyberPoet Codex';
const PRODUCT_LOOKUP_KEY = 'cyberpoet_codex_subscription_relay_live';

const args = new Set(process.argv.slice(2));
const apply = args.has('--apply');

function usage() {
  console.log(`Usage:
  node scripts/sync_cyberpoet_stripe_prices.mjs [--apply]

Creates or reuses Stripe recurring prices for enabled subscription_plans and writes
the resulting price ids back to subscription_plans.stripe_price_id.

Environment:
  DB_CONTAINER  default ${DEFAULT_DB_CONTAINER}
  DB_USER       default ${DEFAULT_DB_USER}
  DB_NAME       default ${DEFAULT_DB_NAME}

Default mode is dry-run. Pass --apply to create Stripe objects and update DB.`);
}

if (args.has('--help') || args.has('-h')) {
  usage();
  process.exit(0);
}

function psql(sql) {
  return execFileSync('docker', [
    'exec',
    '-i',
    DEFAULT_DB_CONTAINER,
    'psql',
    '-U',
    DEFAULT_DB_USER,
    '-d',
    DEFAULT_DB_NAME,
    '-v',
    'ON_ERROR_STOP=1',
    '-At',
    '-F',
    '\t',
    '-c',
    sql,
  ], { encoding: 'utf8' }).trim();
}

function psqlExec(sql) {
  if (!apply) {
    console.log(`[dry-run] db update skipped: ${sql.replace(/\s+/g, ' ').trim()}`);
    return '';
  }
  return psql(sql);
}

function centsFromDecimal(value) {
  const cents = Math.round(Number(value) * 100);
  if (!Number.isInteger(cents) || cents <= 0) {
    throw new Error(`Invalid price_amount: ${value}`);
  }
  return cents;
}

function normalizeCurrency(value) {
  const currency = String(value || '').trim().toLowerCase();
  if (!/^[a-z]{3}$/.test(currency)) {
    throw new Error(`Invalid currency: ${value}`);
  }
  return currency;
}

function normalizeInterval(value) {
  const interval = String(value || '').trim().toLowerCase();
  if (!['day', 'week', 'month', 'year'].includes(interval)) {
    throw new Error(`Stripe recurring interval unsupported: ${value}`);
  }
  return interval;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function parsePlans(raw) {
  if (!raw) return [];
  return raw.split('\n').filter(Boolean).map((line) => {
    const [id, title, subtitle, priceAmount, currency, durationUnit, durationValue, stripePriceId] = line.split('\t');
    return {
      id: Number(id),
      title,
      subtitle,
      priceAmount,
      currency: normalizeCurrency(currency),
      durationUnit: normalizeInterval(durationUnit),
      durationValue: Number(durationValue || 1),
      stripePriceId: stripePriceId || '',
    };
  });
}

function formBody(values) {
  const body = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== null && value !== '') body.append(key, String(value));
  }
  return body;
}

async function stripeRequest({ method = 'GET', path, key, body, idempotencyKey }) {
  const headers = {
    Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}`,
  };
  if (body) headers['Content-Type'] = 'application/x-www-form-urlencoded';
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;

  const response = await fetch(`https://api.stripe.com${path}`, {
    method,
    headers,
    body: body ? formBody(body) : undefined,
  });
  const text = await response.text();
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { raw: text.slice(0, 400) };
  }
  if (!response.ok) {
    const message = parsed.error?.message || parsed.raw || JSON.stringify(parsed);
    throw new Error(`Stripe ${method} ${path} failed: HTTP ${response.status} ${message}`);
  }
  return parsed;
}

async function listAllStripeObjects({ key, path }) {
  const objects = [];
  let startingAfter = '';
  for (;;) {
    const separator = path.includes('?') ? '&' : '?';
    const pagePath = `${path}${separator}limit=100${startingAfter ? `&starting_after=${encodeURIComponent(startingAfter)}` : ''}`;
    const page = await stripeRequest({ key, path: pagePath });
    objects.push(...page.data);
    if (!page.has_more || page.data.length === 0) break;
    startingAfter = page.data[page.data.length - 1].id;
  }
  return objects;
}

async function ensureProduct(key) {
  const products = await listAllStripeObjects({ key, path: '/v1/products?active=true' });
  const existing = products.find((product) => product.metadata?.lookup_key === PRODUCT_LOOKUP_KEY || product.name === PRODUCT_NAME);
  if (existing) {
    console.log(`[stripe] product reuse ${existing.id} ${existing.name}`);
    return existing;
  }
  if (!apply) {
    console.log(`[dry-run] would create product ${PRODUCT_NAME}`);
    return { id: 'prod_dry_run', name: PRODUCT_NAME };
  }
  const product = await stripeRequest({
    method: 'POST',
    path: '/v1/products',
    key,
    idempotencyKey: `create-${PRODUCT_LOOKUP_KEY}`,
    body: {
      name: PRODUCT_NAME,
      description: 'Stable, cost-effective Codex subscription relay capacity for ZCode, Codex CLI, and Responses API clients.',
      url: 'https://ai.kaigongpai.com/pricing',
      'metadata[lookup_key]': PRODUCT_LOOKUP_KEY,
      'metadata[service]': 'codex_subscription_relay',
    },
  });
  console.log(`[stripe] product created ${product.id} ${product.name}`);
  return product;
}

async function ensurePrices({ key, product, plans }) {
  const activePrices = await listAllStripeObjects({ key, path: '/v1/prices?active=true' });
  const priceByLookup = new Map(activePrices.filter((price) => price.lookup_key).map((price) => [price.lookup_key, price]));
  const results = [];

  for (const plan of plans) {
    const lookupKey = `cyberpoet_codex_${slugify(plan.title)}_${plan.durationValue}_${plan.durationUnit}_${plan.currency}_live`;
    const cents = centsFromDecimal(plan.priceAmount);
    const existing = priceByLookup.get(lookupKey);

    if (existing) {
      console.log(`[stripe] price reuse plan=${plan.id} lookup=${lookupKey} id=${existing.id}`);
      results.push({ plan, lookupKey, price: existing, created: false });
      continue;
    }

    if (!apply) {
      console.log(`[dry-run] would create price plan=${plan.id} ${plan.title} ${plan.currency} ${cents} every ${plan.durationValue} ${plan.durationUnit}`);
      results.push({ plan, lookupKey, price: { id: `price_dry_run_${plan.id}` }, created: false });
      continue;
    }

    const price = await stripeRequest({
      method: 'POST',
      path: '/v1/prices',
      key,
      idempotencyKey: `create-${lookupKey}`,
      body: {
        product: product.id,
        currency: plan.currency,
        unit_amount: cents,
        lookup_key: lookupKey,
        nickname: `${PRODUCT_NAME} - ${plan.title}`,
        'recurring[interval]': plan.durationUnit,
        'recurring[interval_count]': plan.durationValue,
        'recurring[usage_type]': 'licensed',
        'metadata[subscription_plan_id]': plan.id,
        'metadata[subscription_plan_title]': plan.title,
        'metadata[service]': 'codex_subscription_relay',
      },
    });
    console.log(`[stripe] price created plan=${plan.id} lookup=${lookupKey} id=${price.id}`);
    results.push({ plan, lookupKey, price, created: true });
  }

  return results;
}

function updatePlanPriceIds(results) {
  for (const { plan, price } of results) {
    psqlExec(`update subscription_plans set stripe_price_id = '${price.id}', updated_at = extract(epoch from now())::bigint where id = ${plan.id};`);
    if (apply) console.log(`[db] plan=${plan.id} ${plan.title} stripe_price_id=${price.id}`);
  }
}

function printSummary(results) {
  console.log('\nSummary');
  for (const { plan, price, lookupKey, created } of results) {
    console.log([
      `plan=${plan.id}`,
      `title=${JSON.stringify(plan.title)}`,
      `price_id=${price.id}`,
      `lookup_key=${lookupKey}`,
      `created=${created}`,
    ].join(' '));
  }
}

const stripeKey = psql("select value from options where key = 'StripeApiSecret' limit 1;");
if (!stripeKey) {
  throw new Error('StripeApiSecret is empty in options');
}

const rawPlans = psql(`
  select id, title, subtitle, price_amount, currency, duration_unit, duration_value, stripe_price_id
  from subscription_plans
  where enabled = true
  order by sort_order desc, id;
`);
const plans = parsePlans(rawPlans);
if (plans.length === 0) throw new Error('No enabled subscription plans found');

console.log(`[mode] ${apply ? 'apply' : 'dry-run'} plans=${plans.length}`);
const product = await ensureProduct(stripeKey);
const results = await ensurePrices({ key: stripeKey, product, plans });
updatePlanPriceIds(results);
printSummary(results);
