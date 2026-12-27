# R4-04 Local performance comparison

Cold loads: 3 sequential runs per locale, fresh Chrome profile each run, cache disabled,
390x844 @ DPR 2, 4x CPU slowdown, 150 ms latency, 1.6 Mbps down / 0.75 Mbps up, external HTTPS blocked.

| Locale | Runs | FCP (ms) | LCP (ms) | Load (ms) | Longest task (ms) | CLS | Total bytes | DOM nodes | Font (body) | Font ready (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| en | 3 | 1680 | 1680 | 3996 | 810 | 0 | 682711 | 436 | Inter, ui-sans-serif, system-ui, sans-serif | 1677 |
| ur | 3 | 1644 | 1644 | 3989 | 759 | 0 | 687251 | 436 | "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif | 4767 |
| urr | 3 | 1692 | 1692 | 4009 | 829 | 0 | 683649 | 436 | Inter, ui-sans-serif, system-ui, sans-serif | 1685 |

Thresholds: FCP < 4000 ms, LCP < 6000 ms, load < 8000 ms, longest task < 1500 ms, CLS < 0.1, overflow <= 1 px, DOM nodes <= 4000, transfer <= 2 MB.

Checks: 30 passed, 0 failed.
