package codex

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/QuantumNous/new-api/dto"
	relaycommon "github.com/QuantumNous/new-api/relay/common"
	relayconstant "github.com/QuantumNous/new-api/relay/constant"

	"github.com/gin-gonic/gin"
)

func TestConvertOpenAIResponsesRequestNormalizesStringInput(t *testing.T) {
	converted, err := (&Adaptor{}).ConvertOpenAIResponsesRequest(nil, nil, dto.OpenAIResponsesRequest{
		Model: "gpt-5.5",
		Input: json.RawMessage(`"Reply with OK only."`),
	})
	if err != nil {
		t.Fatalf("ConvertOpenAIResponsesRequest returned error: %v", err)
	}

	request, ok := converted.(dto.OpenAIResponsesRequest)
	if !ok {
		t.Fatalf("converted request type = %T, want dto.OpenAIResponsesRequest", converted)
	}

	const expected = `[{"role":"user","content":"Reply with OK only."}]`
	if string(request.Input) != expected {
		t.Fatalf("normalized input = %s, want %s", request.Input, expected)
	}
}

func TestConvertOpenAIResponsesRequestForcesUpstreamStream(t *testing.T) {
	stream := false
	converted, err := (&Adaptor{}).ConvertOpenAIResponsesRequest(nil, nil, dto.OpenAIResponsesRequest{
		Model:  "gpt-5.5",
		Input:  json.RawMessage(`[{"role":"user","content":"Reply with OK only."}]`),
		Stream: &stream,
	})
	if err != nil {
		t.Fatalf("ConvertOpenAIResponsesRequest returned error: %v", err)
	}

	request, ok := converted.(dto.OpenAIResponsesRequest)
	if !ok {
		t.Fatalf("converted request type = %T, want dto.OpenAIResponsesRequest", converted)
	}

	if request.Stream == nil || !*request.Stream {
		t.Fatalf("upstream stream = %v, want true", request.Stream)
	}
}

func TestConvertOpenAIResponsesRequestDropsUnsupportedPromptCacheRetention(t *testing.T) {
	converted, err := (&Adaptor{}).ConvertOpenAIResponsesRequest(nil, nil, dto.OpenAIResponsesRequest{
		Model:                "gpt-5.5",
		Input:                json.RawMessage(`[{"role":"user","content":"Reply with OK only."}]`),
		PromptCacheKey:       json.RawMessage(`"cache-key"`),
		PromptCacheRetention: json.RawMessage(`"24h"`),
	})
	if err != nil {
		t.Fatalf("ConvertOpenAIResponsesRequest returned error: %v", err)
	}

	request, ok := converted.(dto.OpenAIResponsesRequest)
	if !ok {
		t.Fatalf("converted request type = %T, want dto.OpenAIResponsesRequest", converted)
	}

	if len(request.PromptCacheRetention) != 0 {
		t.Fatalf("prompt_cache_retention = %s, want omitted", request.PromptCacheRetention)
	}
	if string(request.PromptCacheKey) != `"cache-key"` {
		t.Fatalf("prompt_cache_key = %s, want preserved", request.PromptCacheKey)
	}
}

func TestDoResponseAggregatesCodexStreamForNonStreamClient(t *testing.T) {
	gin.SetMode(gin.TestMode)
	recorder := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(recorder)

	upstream := strings.Join([]string{
		`event: response.output_text.delta`,
		`data: {"type":"response.output_text.delta","output_index":0,"content_index":0,"item_id":"msg_1","delta":"OK"}`,
		``,
		`event: response.completed`,
		`data: {"type":"response.completed","response":{"id":"resp_1","object":"response","created_at":123,"status":"completed","model":"gpt-5.5","output":[],"usage":{"input_tokens":10,"output_tokens":2,"total_tokens":12,"input_tokens_details":{"cached_tokens":1}}}}`,
		``,
	}, "\n")

	usage, apiErr := (&Adaptor{}).DoResponse(c, &http.Response{
		StatusCode: http.StatusOK,
		Header:     make(http.Header),
		Body:       io.NopCloser(strings.NewReader(upstream)),
	}, &relaycommon.RelayInfo{
		RelayMode: relayconstant.RelayModeResponses,
		IsStream:  false,
	})
	if apiErr != nil {
		t.Fatalf("DoResponse returned API error: %v", apiErr)
	}

	responseUsage, ok := usage.(*dto.Usage)
	if !ok {
		t.Fatalf("usage type = %T, want *dto.Usage", usage)
	}
	if responseUsage.PromptTokens != 10 || responseUsage.CompletionTokens != 2 || responseUsage.TotalTokens != 12 {
		t.Fatalf("usage = %+v, want prompt=10 completion=2 total=12", responseUsage)
	}
	if responseUsage.PromptTokensDetails.CachedTokens != 1 {
		t.Fatalf("cached tokens = %d, want 1", responseUsage.PromptTokensDetails.CachedTokens)
	}

	if recorder.Code != http.StatusOK {
		t.Fatalf("status code = %d, want %d; body=%s", recorder.Code, http.StatusOK, recorder.Body.String())
	}

	var response dto.OpenAIResponsesResponse
	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatalf("response body is not JSON: %v; body=%s", err, recorder.Body.String())
	}
	if response.ID != "resp_1" || len(response.Output) != 1 {
		t.Fatalf("response = %+v, want id resp_1 with one output message", response)
	}
	if got := response.Output[0].Content[0].Text; got != "OK" {
		t.Fatalf("output text = %q, want OK", got)
	}
}

func TestDoResponseKeepsCodexFunctionCallForNonStreamClient(t *testing.T) {
	gin.SetMode(gin.TestMode)
	recorder := httptest.NewRecorder()
	c, _ := gin.CreateTestContext(recorder)

	upstream := strings.Join([]string{
		`event: response.output_item.done`,
		`data: {"type":"response.output_item.done","output_index":0,"item":{"id":"fc_1","type":"function_call","status":"completed","call_id":"call_1","name":"web_fetch","arguments":"{\"url\":\"https://example.com\"}"}}`,
		``,
		`event: response.completed`,
		`data: {"type":"response.completed","response":{"id":"resp_2","object":"response","created_at":123,"status":"completed","model":"gpt-5.5","output":[],"usage":{"input_tokens":11,"output_tokens":3,"total_tokens":14}}}`,
		``,
	}, "\n")

	_, apiErr := (&Adaptor{}).DoResponse(c, &http.Response{
		StatusCode: http.StatusOK,
		Header:     make(http.Header),
		Body:       io.NopCloser(strings.NewReader(upstream)),
	}, &relaycommon.RelayInfo{
		RelayMode: relayconstant.RelayModeResponses,
		IsStream:  false,
	})
	if apiErr != nil {
		t.Fatalf("DoResponse returned API error: %v", apiErr)
	}

	var response dto.OpenAIResponsesResponse
	if err := json.Unmarshal(recorder.Body.Bytes(), &response); err != nil {
		t.Fatalf("response body is not JSON: %v; body=%s", err, recorder.Body.String())
	}
	if len(response.Output) != 1 {
		t.Fatalf("output count = %d, want 1", len(response.Output))
	}
	call := response.Output[0]
	if call.Type != "function_call" || call.Name != "web_fetch" || call.CallId != "call_1" {
		t.Fatalf("function call = %+v, want web_fetch call_1", call)
	}
	if string(call.Arguments) != `"{\"url\":\"https://example.com\"}"` {
		t.Fatalf("arguments = %s", call.Arguments)
	}
}
