# R4-04 Local performance comparison

Cold loads: 3 sequential runs per locale, fresh Chrome profile each run, cache disabled,
390x844 @ DPR 2, 4x CPU slowdown, 150 ms latency, 1.6 Mbps down / 0.75 Mbps up, external HTTPS blocked.

| Locale | Runs | FCP (ms) | LCP (ms) | Load (ms) | Longest task (ms) | CLS | Total bytes | DOM nodes | Font (body) | Font ready (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| en | 3 | 2364 | 2364 | 3993 | 518 | 0 | 625624 | 444 | Inter, ui-sans-serif, system-ui, sans-serif | 2359 |
| ur | 3 | 2120 | 2120 | 3805 | 459 | 0 | 630187 | 444 | "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif | 4127 |
| urr | 3 | 2204 | 2204 | 3801 | 504 | 0 | 626578 | 444 | Inter, ui-sans-serif, system-ui, sans-serif | 2191 |

Thresholds: FCP < 4000 ms, LCP < 6000 ms, load < 8000 ms, longest task < 1500 ms, CLS < 0.1, overflow <= 1 px, DOM nodes <= 4000, transfer <= 2 MB.

Checks: 30 passed, 0 failed.
