package main

import (
	"context"
	"errors"
	"net/http"
	"testing"

	C "github.com/metacubex/mihomo/constant"
)

func TestUnlockSignals(t *testing.T) {
	for _, tc := range []struct {
		service              string
		code                 int
		location, body, want string
	}{
		{"exit", 200, "", "ip=2001:db8::1\nloc=JP\n", "2001:db8::1  JP"},
		{"exit", 200, "", "ip=invalid\nloc=US", ""},
		{"Netflix", 200, "", "81280792 VideoObject", "likely"},
		{"Netflix", 404, "", "", "unknown"},
		{"YouTube Premium", 200, "", "YouTube Premium is not available in your country. Try it free", "restricted"},
		{"Disney+", 302, "/unavailable", "", "restricted"},
		{"ChatGPT", 403, "", "unsupported_country", "restricted"},
		{"ChatGPT", 403, "", "<title>Just a moment...</title>", "challenge"},
		{"ChatGPT", 200, "", "<title>ChatGPT</title>", "reachable"},
		{"Claude", 302, "https://www.anthropic.com/app-unavailable-in-region", "", "restricted"},
		{"Claude", 403, "", "", "denied"},
		{"Gemini", 200, "", "45631641,null,true", "likely"},
		{"Gemini", 200, "", "<title>Sign in</title>", "unknown"},
	} {
		if got := classifyUnlock(tc.service, tc.code, tc.location, tc.body); got != tc.want {
			t.Errorf("%s: got %q want %q", tc.service, got, tc.want)
		}
	}
}

type failedNode struct {
	C.Proxy
	host string
	port uint16
}

func (n *failedNode) DialContext(_ context.Context, m *C.Metadata) (C.Conn, error) {
	n.host, n.port = m.Host, m.DstPort
	return nil, errors.New("node offline")
}
func TestUnlockUsesNode(t *testing.T) {
	n := &failedNode{}
	client := unlockClient(n)
	if got := probeUnlock(context.Background(), client, "Claude", unlockTargets["Claude"]); got != "network" || n.host != "claude.ai" || n.port != 443 {
		t.Fatalf("got %s via %s:%d", got, n.host, n.port)
	}
	origin, _ := http.NewRequest("GET", unlockTargets["Disney+"], nil)
	for _, target := range []string{"https://www.disneyplus.com/unavailable", "http://www.disneyplus.com/", "https://example.org/"} {
		req, _ := http.NewRequest("GET", target, nil)
		if client.CheckRedirect(req, []*http.Request{origin}) != http.ErrUseLastResponse {
			t.Error(target)
		}
	}
	if unlockError(context.DeadlineExceeded) != "timeout" {
		t.Error("deadline misclassified")
	}
}
