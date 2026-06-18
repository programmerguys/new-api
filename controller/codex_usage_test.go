package controller

import (
	"errors"
	"testing"
)

func TestAttachCodexResetCreditsAddsDetailToUsagePayload(t *testing.T) {
	t.Parallel()

	payload := map[string]any{
		"rate_limit": map[string]any{"allowed": true},
	}

	enriched := attachCodexResetCredits(
		payload,
		200,
		[]byte(`{"available_count":2,"credits":[{"status":"available"}]}`),
		nil,
	)

	enrichedMap, ok := enriched.(map[string]any)
	if !ok {
		t.Fatalf("expected map payload, got %T", enriched)
	}

	detail, ok := enrichedMap["rate_limit_reset_credits_detail"].(map[string]any)
	if !ok {
		t.Fatalf("missing reset credits detail: %#v", enrichedMap)
	}
	if got := detail["available_count"]; got != float64(2) {
		t.Fatalf("unexpected available_count: %#v", got)
	}
	if _, exists := enrichedMap["rate_limit_reset_credits_detail_error"]; exists {
		t.Fatalf("unexpected reset credits error: %#v", enrichedMap)
	}
}

func TestAttachCodexResetCreditsKeepsUsagePayloadWhenDetailFails(t *testing.T) {
	t.Parallel()

	payload := map[string]any{
		"rate_limit": map[string]any{"allowed": true},
	}

	enriched := attachCodexResetCredits(
		payload,
		503,
		[]byte(`service unavailable`),
		errors.New("network down"),
	)

	enrichedMap, ok := enriched.(map[string]any)
	if !ok {
		t.Fatalf("expected map payload, got %T", enriched)
	}
	if _, exists := enrichedMap["rate_limit_reset_credits_detail"]; exists {
		t.Fatalf("unexpected reset credits detail: %#v", enrichedMap)
	}

	errDetail, ok := enrichedMap["rate_limit_reset_credits_detail_error"].(map[string]any)
	if !ok {
		t.Fatalf("missing reset credits error detail: %#v", enrichedMap)
	}
	if got := errDetail["upstream_status"]; got != 503 {
		t.Fatalf("unexpected upstream_status: %#v", got)
	}
	if got := errDetail["message"]; got != "network down" {
		t.Fatalf("unexpected error message: %#v", got)
	}
}
