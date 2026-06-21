#!/usr/bin/env node

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const DEFAULT_BASE_URL = 'https://ai.kaigongpai.com/v1';
const DEFAULT_MODEL = 'gpt-5.5';
const DEFAULT_TIMEOUT_MS = 30000;
const MAX_PREVIEW_CHARS = 1200;

const helpText = `Codex Responses API smoke test

Usage:
  BASE_URL=https://ai.kaigongpai.com/v1 \\
  API_KEY="$KAIGONGPAI_CODEX_API_KEY" \\
  MODEL=gpt-5.5 \\
  node scripts/codex_responses_smoke.mjs

No-key negative reachability:
  BASE_URL=https://ai.kaigongpai.com/v1 \\
  MODEL=gpt-5.5 \\
  node scripts/codex_responses_smoke.mjs --expect-auth-failure

Options:
  --base-url <url>              API base URL. Root URL or /v1 URL are both accepted.
  --api-key <key>               API key. Prefer API_KEY env so shell history stays clean.
  --api-key-file <path>         Read API key from a local file.
  --model <model>               Model name used for /v1/responses.
  --timeout-ms <number>         Per-request timeout. Default: ${DEFAULT_TIMEOUT_MS}.
  --expect-auth-failure         Treat 401/403 as expected. Default when API key is missing.
  --models-required            Fail if /v1/models is 404/405. Default: optional.
  --skip-models                 Skip /v1/models.
  --json                        Print final machine-readable summary after text diagnostics.
  --help                        Show this help.

Environment:
  BASE_URL, API_KEY, API_KEY_FILE, MODEL, EXPECT_AUTH_FAILURE, TIMEOUT_MS
  KAIGONGPAI_CODEX_BASE_URL, KAIGONGPAI_CODEX_API_KEY, KAIGONGPAI_CODEX_MODEL
`;

const secretPatterns = [
  [/(Authorization\s*:\s*Bearer\s+)[^\s"',)]+/gi, '$1<redacted>'],
  [/(Bearer\s+)(?:sk-[A-Za-z0-9_-]{8,}|eyJ[A-Za-z0-9_.-]{20,}|[A-Za-z0-9_.-]{32,})/g, '$1<redacted>'],
  [/(api[_-]?key["'\s:=]+)["']?[^"',\s)]+/gi, '$1<redacted>'],
  [/((?:access_|refresh_|id_)?token["'\s:=]+)["']?[^"',\s)]+/gi, '$1<redacted>'],
  [/sk-[A-Za-z0-9_-]{8,}/g, 'sk-<redacted>'],
  [/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, '<jwt-redacted>'],
];

export const sanitizeForLog = (value) => {
  let text = typeof value === 'string' ? value : String(value);
  for (const [pattern, replacement] of secretPatterns) {
    text = text.replace(pattern, replacement);
  }
  return text;
};

const shapeOf = (value) => {
  if (Array.isArray(value)) return 'list';
  if (value === null) return 'null';
  return typeof value;
};

const shortJson = (value) => {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  return sanitizeForLog(text.length > MAX_PREVIEW_CHARS ? `${text.slice(0, MAX_PREVIEW_CHARS)}...` : text);
};

const parseJson = (text) => {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (error) {
    return { ok: false, error };
  }
};

const parseBool = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  return ['1', 'true', 'yes', 'on'].includes(String(value).trim().toLowerCase());
};

const parseNumber = (value, fallback) => {
  const parsed = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const readKeyFile = (path) => {
  if (!path) return '';
  return fs.readFileSync(path, 'utf8').trim();
};

const normalizeBaseUrl = (baseUrl) => {
  const trimmed = String(baseUrl || DEFAULT_BASE_URL).trim().replace(/\/+$/, '');
  return trimmed.endsWith('/v1') ? trimmed : `${trimmed}/v1`;
};

const endpointUrl = (baseUrl, endpoint) => `${normalizeBaseUrl(baseUrl)}${endpoint}`;

const normalizeHeaderMap = (headers) => {
  const map = {};
  for (const [key, value] of headers.entries()) {
    map[key.toLowerCase()] = value;
  }
  return map;
};

const buildHeaders = ({ apiKey, accept = 'application/json', json = false }) => {
  const headers = {
    accept,
    'user-agent': 'kaigongpai-codex-smoke/1.0',
  };
  if (json) headers['content-type'] = 'application/json';
  if (apiKey) headers.authorization = `Bearer ${apiKey}`;
  return headers;
};

const request = async ({ fetchImpl, method, url, apiKey, body, timeoutMs, accept }) => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(new Error(`timeout after ${timeoutMs}ms`)), timeoutMs);
  const startedAt = Date.now();
  try {
    const response = await fetchImpl(url, {
      method,
      headers: buildHeaders({ apiKey, accept, json: body !== undefined }),
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await response.text();
    return {
      transportOk: true,
      status: response.status,
      ok: response.ok,
      headers: normalizeHeaderMap(response.headers),
      text,
      durationMs: Date.now() - startedAt,
    };
  } catch (error) {
    return {
      transportOk: false,
      error,
      status: 0,
      ok: false,
      headers: {},
      text: '',
      durationMs: Date.now() - startedAt,
    };
  } finally {
    clearTimeout(timeout);
  }
};

export const summarizeModelsBody = (body) => {
  const diagnostics = [];
  const topLevel = shapeOf(body);
  const dataShape = body && typeof body === 'object' && !Array.isArray(body) ? shapeOf(body.data) : 'missing';
  const modelIds = Array.isArray(body?.data)
    ? body.data
        .map((item) => item?.id)
        .filter(Boolean)
        .slice(0, 5)
    : [];

  diagnostics.push(`top-level=${topLevel}`);
  diagnostics.push(`data=${dataShape}${Array.isArray(body?.data) ? ` length=${body.data.length}` : ''}`);
  if (modelIds.length > 0) diagnostics.push(`sample_models=${modelIds.join(',')}`);
  if (!Array.isArray(body?.data)) diagnostics.push('/v1/models 返回的 data 不是 list，模型列表客户端可能无法解析。');

  return { topLevel, dataShape, modelIds, diagnostics };
};

export const summarizeNonStreamBody = (body) => {
  const diagnostics = [];
  const topLevel = shapeOf(body);
  const outputShape =
    body && typeof body === 'object' && !Array.isArray(body) && Object.hasOwn(body, 'output') ? shapeOf(body.output) : 'missing';
  const errorShape = body && typeof body === 'object' && !Array.isArray(body) && body.error ? shapeOf(body.error) : 'missing';
  const usageShape = body && typeof body === 'object' && !Array.isArray(body) && body.usage ? shapeOf(body.usage) : 'missing';
  const outputTextShape =
    body && typeof body === 'object' && !Array.isArray(body) && Object.hasOwn(body, 'output_text')
      ? shapeOf(body.output_text)
      : 'missing';

  diagnostics.push(`top-level=${topLevel}`);
  diagnostics.push(`output=${outputShape}${Array.isArray(body?.output) ? ` length=${body.output.length}` : ''}`);
  diagnostics.push(`output_text=${outputTextShape}`);
  diagnostics.push(`usage=${usageShape}`);

  if (Array.isArray(body)) {
    diagnostics.push('Responses stream=false 预期 top-level JSON object；当前是 list，ZCode/Codex 客户端可能报响应结构异常。');
  } else if (!body || typeof body !== 'object') {
    diagnostics.push('Responses stream=false 预期 JSON object；当前不是 object。');
  } else if (!Array.isArray(body.output)) {
    diagnostics.push('Responses stream=false 的 output 不是 list；这会触发“返回非 list”类客户端报错。');
  }

  if (errorShape !== 'missing') diagnostics.push(`error=${shortJson(body.error)}`);

  return { topLevel, outputShape, outputTextShape, usageShape, diagnostics };
};

const parseSseFrames = (text) => {
  const frames = [];
  let currentEvent = 'message';
  let currentData = [];

  const flush = () => {
    if (currentData.length === 0) {
      currentEvent = 'message';
      return;
    }
    const data = currentData.join('\n');
    frames.push({ event: currentEvent, data });
    currentEvent = 'message';
    currentData = [];
  };

  for (const rawLine of text.replace(/\r\n/g, '\n').split('\n')) {
    if (rawLine === '') {
      flush();
      continue;
    }
    if (rawLine.startsWith(':')) continue;
    if (rawLine.startsWith('event:')) {
      currentEvent = rawLine.slice('event:'.length).trim() || 'message';
      continue;
    }
    if (rawLine.startsWith('data:')) {
      currentData.push(rawLine.slice('data:'.length).trimStart());
    }
  }
  flush();
  return frames;
};

export const summarizeStreamBody = (text, contentType = '') => {
  const frames = parseSseFrames(text || '');
  const eventTypes = new Set();
  const jsonTypes = new Set();
  let jsonCount = 0;
  let done = false;
  let parseErrors = 0;

  for (const frame of frames) {
    eventTypes.add(frame.event);
    if (frame.data === '[DONE]') {
      done = true;
      continue;
    }
    const parsed = parseJson(frame.data);
    if (!parsed.ok) {
      parseErrors += 1;
      continue;
    }
    jsonCount += 1;
    if (parsed.value?.type) jsonTypes.add(parsed.value.type);
  }

  const isSse = /text\/event-stream/i.test(contentType) || frames.length > 0;
  const diagnostics = [
    `content-type=${contentType || 'missing'}`,
    `SSE events=${frames.length}`,
    `json_events=${jsonCount}`,
    `done=${done}`,
  ];
  if (eventTypes.size > 0) diagnostics.push(`event_names=${[...eventTypes].join(',')}`);
  if (jsonTypes.size > 0) diagnostics.push(`json_types=${[...jsonTypes].join(',')}`);
  if (!isSse) diagnostics.push('Responses stream=true 预期 text/event-stream；当前没有可解析 SSE 帧。');
  if (parseErrors > 0) diagnostics.push(`SSE data JSON parse errors=${parseErrors}`);

  return {
    isSse,
    done,
    eventCount: frames.length,
    eventTypes: [...jsonTypes],
    eventNames: [...eventTypes],
    jsonCount,
    parseErrors,
    diagnostics,
  };
};

const responsePayload = ({ model, stream }) => ({
  model,
  input: 'Reply with exactly OK.',
  stream,
  max_output_tokens: 8,
});

const isExpectedAuthFailure = (status, expectAuthFailure) => expectAuthFailure && (status === 401 || status === 403);

const summarizeHttpFailure = ({ label, response, expectAuthFailure }) => {
  if (!response.transportOk) {
    return {
      ok: false,
      diagnostics: [`${label} transport error=${sanitizeForLog(response.error?.message || response.error)}`],
    };
  }

  if (isExpectedAuthFailure(response.status, expectAuthFailure)) {
    return {
      ok: true,
      diagnostics: [`预期鉴权失败：HTTP ${response.status}，说明 endpoint 可达且未放行无 key 请求。`, `body_preview=${shortJson(response.text || '')}`],
    };
  }

  return {
    ok: false,
    diagnostics: [`HTTP ${response.status} 非预期失败。`, `body_preview=${shortJson(response.text || '')}`],
  };
};

const runModels = async (context) => {
  const url = endpointUrl(context.baseUrl, '/models');
  const response = await request({
    fetchImpl: context.fetchImpl,
    method: 'GET',
    url,
    apiKey: context.apiKey,
    timeoutMs: context.timeoutMs,
    accept: 'application/json',
  });

  const header = `[models] GET ${url} -> HTTP ${response.status} ${response.durationMs}ms`;
  if (!response.transportOk || !response.ok) {
    const optionalNotSupported = !context.modelsRequired && (response.status === 404 || response.status === 405);
    const failure = summarizeHttpFailure({ label: 'models', response, expectAuthFailure: context.expectAuthFailure });
    const ok = optionalNotSupported || failure.ok;
    const diagnostics = optionalNotSupported
      ? [`/v1/models 返回 HTTP ${response.status}，按 optional models endpoint 处理为 not-applicable。`]
      : failure.diagnostics;
    return { label: 'models', ok, status: response.status, header, diagnostics };
  }

  const parsed = parseJson(response.text);
  if (!parsed.ok) {
    return {
      label: 'models',
      ok: false,
      status: response.status,
      header,
      diagnostics: [`/v1/models 不是合法 JSON：${sanitizeForLog(parsed.error.message)}`, `body_preview=${shortJson(response.text)}`],
    };
  }

  const summary = summarizeModelsBody(parsed.value);
  return {
    label: 'models',
    ok: Array.isArray(parsed.value?.data),
    status: response.status,
    header,
    diagnostics: summary.diagnostics,
    summary,
  };
};

const runNonStream = async (context) => {
  const url = endpointUrl(context.baseUrl, '/responses');
  const response = await request({
    fetchImpl: context.fetchImpl,
    method: 'POST',
    url,
    apiKey: context.apiKey,
    timeoutMs: context.timeoutMs,
    accept: 'application/json',
    body: responsePayload({ model: context.model, stream: false }),
  });

  const header = `[responses:non-stream] POST ${url} -> HTTP ${response.status} ${response.durationMs}ms`;
  if (!response.transportOk || !response.ok) {
    const failure = summarizeHttpFailure({ label: 'responses:non-stream', response, expectAuthFailure: context.expectAuthFailure });
    return { label: 'responses:non-stream', ok: failure.ok, status: response.status, header, diagnostics: failure.diagnostics };
  }

  const parsed = parseJson(response.text);
  if (!parsed.ok) {
    return {
      label: 'responses:non-stream',
      ok: false,
      status: response.status,
      header,
      diagnostics: [`stream=false 返回非 JSON：${sanitizeForLog(parsed.error.message)}`, `body_preview=${shortJson(response.text)}`],
    };
  }

  const summary = summarizeNonStreamBody(parsed.value);
  return {
    label: 'responses:non-stream',
    ok: summary.topLevel === 'object' && summary.outputShape === 'list',
    status: response.status,
    header,
    diagnostics: summary.diagnostics,
    summary,
  };
};

const runStream = async (context) => {
  const url = endpointUrl(context.baseUrl, '/responses');
  const response = await request({
    fetchImpl: context.fetchImpl,
    method: 'POST',
    url,
    apiKey: context.apiKey,
    timeoutMs: context.timeoutMs,
    accept: 'text/event-stream, application/json',
    body: responsePayload({ model: context.model, stream: true }),
  });

  const header = `[responses:stream] POST ${url} -> HTTP ${response.status} ${response.durationMs}ms`;
  if (!response.transportOk || !response.ok) {
    const failure = summarizeHttpFailure({ label: 'responses:stream', response, expectAuthFailure: context.expectAuthFailure });
    return { label: 'responses:stream', ok: failure.ok, status: response.status, header, diagnostics: failure.diagnostics };
  }

  const contentType = response.headers['content-type'] || '';
  const summary = summarizeStreamBody(response.text, contentType);
  return {
    label: 'responses:stream',
    ok: summary.isSse && summary.eventCount > 0,
    status: response.status,
    header,
    diagnostics: summary.diagnostics,
    summary,
  };
};

const emitResult = (emit, result) => {
  emit(result.header);
  for (const line of result.diagnostics) emit(`[${result.label}] 诊断: ${line}`);
};

export const runSmoke = async ({
  baseUrl = DEFAULT_BASE_URL,
  apiKey = '',
  model = DEFAULT_MODEL,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  expectAuthFailure,
  modelsRequired = false,
  skipModels = false,
  fetchImpl = globalThis.fetch,
  logger = console.log,
} = {}) => {
  if (typeof fetchImpl !== 'function') {
    throw new Error('global fetch is unavailable; use Node.js 18+ or pass fetchImpl');
  }

  const resolved = {
    baseUrl: normalizeBaseUrl(baseUrl),
    apiKey: String(apiKey || '').trim(),
    model: String(model || DEFAULT_MODEL).trim(),
    timeoutMs,
    expectAuthFailure: expectAuthFailure ?? !String(apiKey || '').trim(),
    modelsRequired,
    skipModels,
    fetchImpl,
  };
  const emit = (line) => logger(sanitizeForLog(line));

  emit(
    `[config] base_url=${resolved.baseUrl} model=${resolved.model} auth=${resolved.apiKey ? 'set' : 'missing'} mode=${
      resolved.expectAuthFailure ? 'expect-auth-failure' : 'authenticated'
    } timeout_ms=${resolved.timeoutMs}`,
  );

  const results = {};
  if (!resolved.skipModels) {
    results.models = await runModels(resolved);
    emitResult(emit, results.models);
  }

  results.responsesNonStream = await runNonStream(resolved);
  emitResult(emit, results.responsesNonStream);

  results.responsesStream = await runStream(resolved);
  emitResult(emit, results.responsesStream);

  const ok = Object.values(results).every((result) => result.ok);
  emit(`[summary] ok=${ok} authenticated=${Boolean(resolved.apiKey)} result_count=${Object.keys(results).length}`);

  return {
    ok,
    authenticated: Boolean(resolved.apiKey),
    baseUrl: resolved.baseUrl,
    model: resolved.model,
    expectAuthFailure: resolved.expectAuthFailure,
    results,
  };
};

export const parseArgsForSmoke = (argv, env = process.env) => {
  const options = {
    baseUrl: env.BASE_URL || env.KAIGONGPAI_CODEX_BASE_URL || DEFAULT_BASE_URL,
    apiKey: env.API_KEY || env.KAIGONGPAI_CODEX_API_KEY || '',
    apiKeyFile: env.API_KEY_FILE || '',
    model: env.MODEL || env.KAIGONGPAI_CODEX_MODEL || DEFAULT_MODEL,
    timeoutMs: parseNumber(env.TIMEOUT_MS, DEFAULT_TIMEOUT_MS),
    expectAuthFailure: parseBool(env.EXPECT_AUTH_FAILURE),
    modelsRequired: false,
    skipModels: false,
    json: false,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const equalIndex = arg.indexOf('=');
    const name = equalIndex === -1 ? arg : arg.slice(0, equalIndex);
    const inlineValue = equalIndex === -1 ? undefined : arg.slice(equalIndex + 1);
    const nextValue = () => (inlineValue !== undefined ? inlineValue : argv[++index]);

    switch (name) {
      case '--base-url':
        options.baseUrl = nextValue();
        break;
      case '--api-key':
        options.apiKey = nextValue();
        break;
      case '--api-key-file':
        options.apiKeyFile = nextValue();
        break;
      case '--model':
        options.model = nextValue();
        break;
      case '--timeout-ms':
        options.timeoutMs = parseNumber(nextValue(), DEFAULT_TIMEOUT_MS);
        break;
      case '--expect-auth-failure':
        options.expectAuthFailure = true;
        break;
      case '--models-required':
        options.modelsRequired = true;
        break;
      case '--skip-models':
        options.skipModels = true;
        break;
      case '--json':
        options.json = true;
        break;
      case '--help':
      case '-h':
        options.help = true;
        break;
      default:
        throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!options.apiKey && options.apiKeyFile) {
    options.apiKey = readKeyFile(options.apiKeyFile);
  }
  if (options.expectAuthFailure === undefined) {
    options.expectAuthFailure = !String(options.apiKey || '').trim();
  }
  return options;
};

const main = async () => {
  const options = parseArgsForSmoke(process.argv.slice(2));
  if (options.help) {
    console.log(helpText);
    return;
  }

  const result = await runSmoke(options);
  if (options.json) {
    console.log(sanitizeForLog(JSON.stringify(result, null, 2)));
  }
  process.exitCode = result.ok ? 0 : 1;
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(sanitizeForLog(`[fatal] ${error.stack || error.message || error}`));
    process.exitCode = 1;
  });
}
