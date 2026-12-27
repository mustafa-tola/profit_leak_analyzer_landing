# R4-04 Local performance comparison

Cold loads: 3 sequential runs per locale, fresh Chrome profile each run, cache disabled,
390x844 @ DPR 2, 4x CPU slowdown, 150 ms latency, 1.6 Mbps down / 0.75 Mbps up, external HTTPS blocked.

| Locale | Runs | FCP (ms) | LCP (ms) | Load (ms) | Longest task (ms) | CLS | Total bytes | DOM nodes | Font (body) | Font ready (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| en | 3 | 3076 | 3076 | 5703 | 3713 | 0 | 683989 | 441 | Inter, ui-sans-serif, system-ui, sans-serif | 3100 |
| ur | 3 | 3808 | 3744 | 6071 | 3963 | 0 | 688539 | 441 | "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif | 10060 |
| urr | 3 | 3120 | 3120 | 5420 | 3305 | 0 | 684927 | 441 | Inter, ui-sans-serif, system-ui, sans-serif | 3131 |

Thresholds: FCP < 4000 ms, LCP < 6000 ms, load < 8000 ms, longest task < 1500 ms, CLS < 0.1, overflow <= 1 px, DOM nodes <= 4000, transfer <= 2 MB.

Checks: 27 passed, 3 failed.
