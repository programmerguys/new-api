#!/usr/bin/env node

import assert from 'node:assert/strict';
import http from 'node:http';
import { test } from 'node:test';

import {
  parseArgsForSmoke,
  runSmoke,
  sanitizeForLog,
  summarizeNonStreamBody,
  summarizeStreamBody,
} from './codex_responses_smoke.mjs';

const withServer = async (handler, fn) => {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}/v1`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
};

test('sanitizes bearer tokens and API keys from diagnostic text', () => {
  const unsafe = [
    'Authorization: Bearer sk-test-secret-value',
    'api_key="sk-another-secret"',
    'token: eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.payload.signature',
  ].join('\n');

  const safe = sanitizeForLog(unsafe);

  assert(!safe.includes('sk-test-secret-value'));
  assert(!safe.includes('sk-another-secret'));
  assert(!safe.includes('payload.signature'));
  assert(safe.includes('Bearer <redacted>'));
});

test('parses inline arguments without truncating values that contain equals', () => {
  const parsed = parseArgsForSmoke(
    ['--base-url=https://ai.kaigongpai.com/v1', '--api-key=sk-test-with=padding', '--model=gpt-test'],
    {},
  );

  assert.equal(parsed.baseUrl, 'https://ai.kaigongpai.com/v1');
  assert.equal(parsed.apiKey, 'sk-test-with=padding');
  assert.equal(parsed.model, 'gpt-test');
});

test('diagnoses non-stream response shape and catches non-list output', () => {
  const summary = summarizeNonStreamBody({
    id: 'resp_test',
    object: 'response',
    output: { type: 'message' },
  });

  assert.equal(summary.topLevel, 'object');
  assert.equal(summary.outputShape, 'object');
  assert(summary.diagnostics.some((line) => line.includes('output 不是 list')));
});

test('diagnoses SSE stream frames and done marker', () => {
  const summary = summarizeStreamBody(
    [
      'event: response.created',
      'data: {"type":"response.created","response":{"id":"resp_test"}}',
      '',
      'event: response.output_text.delta',
      'data: {"type":"response.output_text.delta","delta":"O"}',
      '',
      'data: [DONE]',
      '',
    ].join('\n'),
    'text/event-stream',
  );

  assert.equal(summary.isSse, true);
  assert.equal(summary.done, true);
  assert.equal(summary.eventCount, 3);
  assert(summary.eventTypes.includes('response.created'));
  assert(summary.diagnostics.some((line) => line.includes('SSE events=3')));
});

test('runs low-cost smoke flow without leaking Authorization', async () => {
  const logs = [];
  await withServer(async (request, response) => {
    if (request.method === 'GET' && request.url === '/v1/models') {
      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(JSON.stringify({ object: 'list', data: [{ id: 'gpt-test' }] }));
      return;
    }

    if (request.method === 'POST' && request.url === '/v1/responses') {
      let rawBody = '';
      for await (const chunk of request) rawBody += chunk;
      const body = JSON.parse(rawBody || '{}');

      if (body.stream) {
        response.writeHead(200, { 'content-type': 'text/event-stream' });
        response.write('event: response.created\n');
        response.write('data: {"type":"response.created","response":{"id":"resp_stream"}}\n\n');
        response.write('event: response.output_text.delta\n');
        response.write('data: {"type":"response.output_text.delta","delta":"OK"}\n\n');
        response.end('data: [DONE]\n\n');
        return;
      }

      response.writeHead(200, { 'content-type': 'application/json' });
      response.end(
        JSON.stringify({
          id: 'resp_sync',
          object: 'response',
          output: [{ type: 'message', content: [{ type: 'output_text', text: 'OK' }] }],
          usage: { input_tokens: 4, output_tokens: 1 },
        }),
      );
      return;
    }

    response.writeHead(404, { 'content-type': 'application/json' });
    response.end(JSON.stringify({ error: { message: 'not found' } }));
  }, async (baseUrl) => {
    const result = await runSmoke({
      baseUrl,
      apiKey: 'sk-test-secret-value',
      model: 'gpt-test',
      timeoutMs: 5000,
      logger: (line) => logs.push(line),
    });

    assert.equal(result.ok, true);
    assert.equal(result.results.models.ok, true);
    assert.equal(result.results.responsesNonStream.ok, true);
    assert.equal(result.results.responsesStream.ok, true);
    assert(logs.length > 0);
    assert(!logs.join('\n').includes('sk-test-secret-value'));
  });
});
