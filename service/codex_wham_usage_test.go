package service

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestFetchCodexWhamUsageSendsExpectedRequest(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/backend-api/wham/usage" {
			t.Fatalf("unexpected path: %s", r.URL.Path)
		}
		assertCodexWhamHeaders(t, r)
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"rate_limit":{"allowed":true}}`))
	}))
	defer server.Close()

	statusCode, body, err := FetchCodexWhamUsage(
		context.Background(),
		server.Client(),
		server.URL+"/",
		" access-token ",
		" account-id ",
	)

	if err != nil {
		t.Fatalf("FetchCodexWhamUsage returned error: %v", err)
	}
	if statusCode != http.StatusOK {
		t.Fatalf("unexpected status code: %d", statusCode)
	}
	if !strings.Contains(string(body), `"allowed":true`) {
		t.Fatalf("unexpected response body: %s", string(body))
	}
}

func TestFetchCodexWhamResetCreditsSendsExpectedRequest(t *testing.T) {
	t.Parallel()

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/backend-api/wham/rate-limit-reset-credits" {
			t.Fatalf("unexpected path: %s", r.URL.Path)
		}
		assertCodexWhamHeaders(t, r)
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write([]byte(`{"available_count":2,"credits":[]}`))
	}))
	defer server.Close()

	statusCode, body, err := FetchCodexWhamResetCredits(
		context.Background(),
		server.Client(),
		server.URL,
		"access-token",
		"account-id",
	)

	if err != nil {
		t.Fatalf("FetchCodexWhamResetCredits returned error: %v", err)
	}
	if statusCode != http.StatusOK {
		t.Fatalf("unexpected status code: %d", statusCode)
	}
	if !strings.Contains(string(body), `"available_count":2`) {
		t.Fatalf("unexpected response body: %s", string(body))
	}
}

func assertCodexWhamHeaders(t *testing.T, r *http.Request) {
	t.Helper()

	if got := r.Header.Get("Authorization"); got != "Bearer access-token" {
		t.Fatalf("unexpected Authorization header: %q", got)
	}
	if got := r.Header.Get("chatgpt-account-id"); got != "account-id" {
		t.Fatalf("unexpected chatgpt-account-id header: %q", got)
	}
	if got := r.Header.Get("Accept"); got != "application/json" {
		t.Fatalf("unexpected Accept header: %q", got)
	}
	if got := r.Header.Get("originator"); got != "codex_cli_rs" {
		t.Fatalf("unexpected originator header: %q", got)
	}
}
