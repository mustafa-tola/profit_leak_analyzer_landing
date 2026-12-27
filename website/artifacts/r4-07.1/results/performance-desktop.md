# R4-04 Local performance comparison

Cold loads: 3 sequential runs per locale, fresh Chrome profile each run, cache disabled,
1280x900 @ DPR 1, 4x CPU slowdown, 150 ms latency, 1.6 Mbps down / 0.75 Mbps up, external HTTPS blocked.

| Locale | Runs | FCP (ms) | LCP (ms) | Load (ms) | Longest task (ms) | CLS | Total bytes | DOM nodes | Font (body) | Font ready (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| en | 3 | 1832 | 1832 | 3842 | 424 | 0 | 651728 | 444 | Inter, ui-sans-serif, system-ui, sans-serif | 1826 |
| ur | 3 | 1872 | 1872 | 3798 | 378 | 0 | 656291 | 444 | "Noto Naskh Arabic", "Segoe UI", Tahoma, sans-serif | 3996 |
| urr | 3 | 1748 | 1748 | 3804 | 385 | 0 | 652682 | 444 | Inter, ui-sans-serif, system-ui, sans-serif | 1752 |

Thresholds: FCP < 4000 ms, LCP < 6000 ms, load < 8000 ms, longest task < 1500 ms, CLS < 0.1, overflow <= 1 px, DOM nodes <= 4000, transfer <= 2 MB.

Checks: 30 passed, 0 failed.
