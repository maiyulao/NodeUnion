package main

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"strings"
	"time"

	C "github.com/metacubex/mihomo/constant"
	"github.com/metacubex/mihomo/tunnel"
)

var unlockTargets = map[string]string{
	"exit":            "https://www.cloudflare.com/cdn-cgi/trace",
	"Netflix":         "https://www.netflix.com/title/81280792",
	"YouTube Premium": "https://www.youtube.com/premium?hl=en",
	"Disney+":         "https://www.disneyplus.com/",
	"ChatGPT":         "https://chatgpt.com/",
	"Claude":          "https://claude.ai/",
	"Gemini":          "https://gemini.google.com/app?hl=en",
}

// Keep every connection, including redirects, on the same concrete adapter.
func unlockClient(proxy C.Proxy) *http.Client {
	return &http.Client{
		Transport: &http.Transport{
			DisableKeepAlives:      true,
			MaxResponseHeaderBytes: 64 << 10,
			DialContext: func(ctx context.Context, network, addr string) (net.Conn, error) {
				var metadata C.Metadata
				if err := metadata.SetRemoteAddress(addr); err != nil {
					return nil, err
				}
				return proxy.DialContext(ctx, &metadata)
			},
		},
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if strings.Contains(req.URL.Path, "/unavailable") || strings.Contains(req.URL.Path, "/app-unavailable-in-region") ||
				len(via) >= 4 || req.URL.Scheme != "https" || req.URL.Host != via[0].URL.Host {
				return http.ErrUseLastResponse
			}
			return nil
		},
	}
}

func handleUnlock(name string) string {
	proxy := tunnel.ProxiesWithProviders()[name]
	if proxy == nil {
		return ""
	}
	switch proxy.Type() {
	case C.Direct, C.Reject, C.RejectDrop, C.Compatible, C.Pass, C.Dns, C.Relay, C.Selector, C.Fallback, C.URLTest, C.LoadBalance:
		return ""
	}
	client := unlockClient(proxy)
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	type result struct{ service, status string }
	results := make(chan result, len(unlockTargets))
	for service, target := range unlockTargets {
		go func(service, target string) {
			results <- result{service, probeUnlock(ctx, client, service, target)}
		}(service, target)
	}
	report := make(map[string]string)
	for range unlockTargets {
		r := <-results
		report[r.service] = r.status
	}
	data, _ := json.Marshal(report)
	return string(data)
}

func probeUnlock(ctx context.Context, client *http.Client, service, target string) string {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target, nil)
	if err != nil {
		return "unknown"
	}
	req.Header.Set("Accept-Language", "en-US,en;q=0.8")
	resp, err := client.Do(req)
	if err != nil {
		return unlockError(err)
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 512<<10))
	if err != nil {
		return unlockError(err)
	}
	return classifyUnlock(service, resp.StatusCode, resp.Header.Get("Location"), string(body))
}

func unlockError(err error) string {
	if errors.Is(err, context.DeadlineExceeded) {
		return "timeout"
	}
	return "network"
}

func classifyUnlock(service string, code int, location, raw string) string {
	if service == "exit" {
		if code == 200 {
			var ip, region string
			for _, line := range strings.Split(raw, "\n") {
				k, v, _ := strings.Cut(line, "=")
				if k == "ip" && net.ParseIP(v) != nil {
					ip = v
				}
				if k == "loc" && len(v) == 2 && v[0] >= 'A' && v[0] <= 'Z' && v[1] >= 'A' && v[1] <= 'Z' {
					region = v
				}
			}
			if ip != "" {
				return strings.TrimSpace(ip + "  " + region)
			}
		}
		return ""
	}
	body := strings.ToLower(raw)
	has := func(markers ...string) bool {
		for _, m := range markers {
			if strings.Contains(body, m) {
				return true
			}
		}
		return false
	}
	if code >= 300 && code < 400 {
		if service == "Claude" && strings.Contains(location, "/app-unavailable-in-region") {
			return "restricted"
		}
		if service == "Disney+" && strings.Contains(location, "/unavailable") {
			return "restricted"
		}
		return "unknown"
	}
	if code == 451 || has("unsupported_country", "unsupported country, region", "not available in your country", "not available in your region", "isn't available in your country", "isn’t available in your country", "not yet available in your location") {
		return "restricted"
	}
	if code == 429 || has("cf-chl-", "<title>just a moment", "verify you are human", "unusual traffic from your computer") {
		return "challenge"
	}
	if code == 403 {
		return "denied"
	}
	if code != 200 {
		return "unknown"
	}
	switch service {
	case "Netflix":
		if has("81280792") && has("og:video", "videoobject", "data-uia=\"title-info-title\"") {
			return "likely"
		}
	case "YouTube Premium":
		if has("youtube premium") && has("ypcbuyscreen", "get youtube premium", "try it free") {
			return "likely"
		}
	case "Gemini":
		if has("45631641,null,true") {
			return "likely"
		}
	case "ChatGPT":
		if has("chatgpt") && has("prompt-textarea", "id=\"composer-text-input\"") {
			return "likely"
		}
	case "Claude":
		if has("claude") && has("continue with google", "continue with email") {
			return "likely"
		}
	case "Disney+":
		if has("disney+") && has("subscribe now", "sign up now", "choose your plan") {
			return "likely"
		}
	}
	if has("<title") && has(strings.ToLower(service)) {
		return "reachable"
	}
	return "unknown"
}
