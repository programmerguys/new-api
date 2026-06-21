package codex

import (
	"bufio"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"sort"
	"strings"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/dto"
	"github.com/QuantumNous/new-api/relay/channel/openai"
	relaycommon "github.com/QuantumNous/new-api/relay/common"
	"github.com/QuantumNous/new-api/service"
	"github.com/QuantumNous/new-api/types"

	"github.com/gin-gonic/gin"
)

type codexResponsesTextBuffer struct {
	outputIndex  int
	itemID       string
	contentIndex int
	text         strings.Builder
}

func codexResponsesStreamToNonStreamHandler(c *gin.Context, info *relaycommon.RelayInfo, resp *http.Response) (*dto.Usage, *types.NewAPIError) {
	if resp == nil || resp.Body == nil {
		return nil, types.NewError(errors.New("invalid codex response"), types.ErrorCodeBadResponse)
	}
	if resp.StatusCode < http.StatusOK || resp.StatusCode >= http.StatusMultipleChoices {
		return openai.OaiResponsesHandler(c, info, resp)
	}
	defer service.CloseResponseBodyGracefully(resp)

	var finalResponse *dto.OpenAIResponsesResponse
	textBuffers := make(map[string]*codexResponsesTextBuffer)
	itemOutputs := make(map[int]dto.ResponsesOutput)

	scanner := bufio.NewScanner(resp.Body)
	scanner.Buffer(make([]byte, 0, 64*1024), 1024*1024*16)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if !strings.HasPrefix(line, "data:") {
			continue
		}

		data := strings.TrimSpace(strings.TrimPrefix(line, "data:"))
		if data == "" || data == "[DONE]" {
			continue
		}

		var event dto.ResponsesStreamResponse
		if err := common.UnmarshalJsonStr(data, &event); err != nil {
			return nil, types.NewOpenAIError(err, types.ErrorCodeBadResponseBody, http.StatusInternalServerError)
		}

		switch event.Type {
		case "response.output_text.delta":
			buffer := codexResponsesTextBufferForEvent(textBuffers, event)
			buffer.text.WriteString(event.Delta)
		case dto.ResponsesOutputTypeItemDone:
			if event.Item != nil {
				outputIndex := codexResponsesOutputIndex(event)
				itemOutputs[outputIndex] = *event.Item
			}
		case "response.completed":
			if event.Response != nil {
				response := *event.Response
				finalResponse = &response
			}
		}
	}
	if err := scanner.Err(); err != nil {
		return nil, types.NewOpenAIError(err, types.ErrorCodeBadResponseBody, http.StatusInternalServerError)
	}
	if finalResponse == nil {
		return nil, types.NewOpenAIError(errors.New("missing response.completed event"), types.ErrorCodeBadResponseBody, http.StatusInternalServerError)
	}

	finalResponse.Output = codexResponsesBuildOutput(finalResponse.Output, itemOutputs, textBuffers)

	responseBody, err := json.Marshal(finalResponse)
	if err != nil {
		return nil, types.NewOpenAIError(err, types.ErrorCodeBadResponseBody, http.StatusInternalServerError)
	}
	c.Data(http.StatusOK, "application/json", responseBody)

	return codexResponsesUsage(finalResponse), nil
}

func codexResponsesTextBufferForEvent(buffers map[string]*codexResponsesTextBuffer, event dto.ResponsesStreamResponse) *codexResponsesTextBuffer {
	outputIndex := codexResponsesOutputIndex(event)
	contentIndex := codexResponsesContentIndex(event)
	key := fmt.Sprintf("%d:%d:%s", outputIndex, contentIndex, event.ItemID)
	if buffer, ok := buffers[key]; ok {
		return buffer
	}

	buffer := &codexResponsesTextBuffer{
		outputIndex:  outputIndex,
		itemID:       event.ItemID,
		contentIndex: contentIndex,
	}
	buffers[key] = buffer
	return buffer
}

func codexResponsesOutputIndex(event dto.ResponsesStreamResponse) int {
	if event.OutputIndex == nil {
		return 0
	}
	return *event.OutputIndex
}

func codexResponsesContentIndex(event dto.ResponsesStreamResponse) int {
	if event.ContentIndex == nil {
		return 0
	}
	return *event.ContentIndex
}

func codexResponsesBuildOutput(existing []dto.ResponsesOutput, itemOutputs map[int]dto.ResponsesOutput, textBuffers map[string]*codexResponsesTextBuffer) []dto.ResponsesOutput {
	if len(existing) > 0 {
		outputs := append([]dto.ResponsesOutput(nil), existing...)
		for _, buffer := range sortedCodexResponsesTextBuffers(textBuffers) {
			codexResponsesApplyTextBuffer(&outputs, buffer)
		}
		return outputs
	}

	combined := make(map[int]dto.ResponsesOutput, len(itemOutputs)+len(textBuffers))
	for index, output := range itemOutputs {
		combined[index] = output
	}
	for _, buffer := range sortedCodexResponsesTextBuffers(textBuffers) {
		output := combined[buffer.outputIndex]
		codexResponsesApplyTextBufferToOutput(&output, buffer)
		combined[buffer.outputIndex] = output
	}

	outputs := make([]dto.ResponsesOutput, 0, len(combined))
	for _, index := range sortedCodexResponsesOutputIndexes(combined) {
		outputs = append(outputs, combined[index])
	}
	return outputs
}

func codexResponsesApplyTextBuffer(outputs *[]dto.ResponsesOutput, buffer *codexResponsesTextBuffer) {
	if buffer == nil || buffer.text.Len() == 0 {
		return
	}
	for index := range *outputs {
		if index == buffer.outputIndex || (*outputs)[index].ID == buffer.itemID {
			codexResponsesApplyTextBufferToOutput(&(*outputs)[index], buffer)
			return
		}
	}

	output := dto.ResponsesOutput{}
	codexResponsesApplyTextBufferToOutput(&output, buffer)
	*outputs = append(*outputs, output)
}

func codexResponsesApplyTextBufferToOutput(output *dto.ResponsesOutput, buffer *codexResponsesTextBuffer) {
	if output == nil || buffer == nil || buffer.text.Len() == 0 {
		return
	}
	if output.Type == "" {
		output.Type = "message"
	}
	if output.ID == "" {
		output.ID = buffer.itemID
	}
	if output.Status == "" {
		output.Status = "completed"
	}
	if output.Role == "" {
		output.Role = "assistant"
	}

	text := buffer.text.String()
	if len(output.Content) == 0 {
		output.Content = []dto.ResponsesOutputContent{{
			Type:        "output_text",
			Text:        text,
			Annotations: []interface{}{},
		}}
		return
	}
	if output.Content[0].Text == "" {
		output.Content[0].Text = text
	}
	if output.Content[0].Type == "" {
		output.Content[0].Type = "output_text"
	}
	if output.Content[0].Annotations == nil {
		output.Content[0].Annotations = []interface{}{}
	}
}

func sortedCodexResponsesOutputIndexes(outputs map[int]dto.ResponsesOutput) []int {
	indexes := make([]int, 0, len(outputs))
	for index := range outputs {
		indexes = append(indexes, index)
	}
	sort.Ints(indexes)
	return indexes
}

func sortedCodexResponsesTextBuffers(buffers map[string]*codexResponsesTextBuffer) []*codexResponsesTextBuffer {
	sorted := make([]*codexResponsesTextBuffer, 0, len(buffers))
	for _, buffer := range buffers {
		sorted = append(sorted, buffer)
	}
	sort.Slice(sorted, func(i, j int) bool {
		if sorted[i].outputIndex != sorted[j].outputIndex {
			return sorted[i].outputIndex < sorted[j].outputIndex
		}
		if sorted[i].contentIndex != sorted[j].contentIndex {
			return sorted[i].contentIndex < sorted[j].contentIndex
		}
		return sorted[i].itemID < sorted[j].itemID
	})
	return sorted
}

func codexResponsesUsage(response *dto.OpenAIResponsesResponse) *dto.Usage {
	usage := &dto.Usage{}
	if response == nil || response.Usage == nil {
		return usage
	}

	usage.PromptTokens = response.Usage.InputTokens
	usage.CompletionTokens = response.Usage.OutputTokens
	usage.TotalTokens = response.Usage.TotalTokens
	if response.Usage.InputTokensDetails != nil {
		usage.PromptTokensDetails.CachedTokens = response.Usage.InputTokensDetails.CachedTokens
	}
	return usage
}
