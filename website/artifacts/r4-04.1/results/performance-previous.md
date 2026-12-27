# R4-04 Local performance comparison

Cold loads: 3 sequential runs per locale, fresh Chrome profile each run, cache disabled,
390x844 @ DPR 2, 4x CPU slowdown, 150 ms latency, 1.6 Mbps down / 0.75 Mbps up, external HTTPS blocked.

| Locale | Runs | FCP (ms) | LCP (ms) | Load (ms) | Longest task (ms) | CLS | Total bytes | DOM nodes | Font (body) | Font ready (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| en | 3 | 3252 | 3252 | 5808 | 4003 | 0 | 682012 | 436 | Inter, ui-sans-serif, system-ui, sans-serif | 3287 |
| ur | 3 | 3708 | 3708 | 5946 | 4051 | 0 | 686552 | 436 | "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif | 10106 |
| urr | 3 | 3128 | 3128 | 5765 | 3850 | 0 | 682950 | 436 | Inter, ui-sans-serif, system-ui, sans-serif | 3257 |

Thresholds: FCP < 4000 ms, LCP < 6000 ms, load < 8000 ms, longest task < 1500 ms, CLS < 0.1, overflow <= 1 px, DOM nodes <= 4000, transfer <= 2 MB.

Checks: 27 passed, 3 failed.
