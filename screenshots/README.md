# Visual QA

Screenshots show the homepage before and after the redesign. The mobile after capture has a 390 px viewport and no horizontal overflow. The desktop capture uses a 1440 px viewport.

| View | Before | After |
| --- | --- | --- |
| Desktop | ![Before desktop](before-desktop.png) | ![After desktop](after-desktop.png) |
| Mobile | ![Before mobile](before-mobile.png) | ![After mobile](after-mobile.png) |

Dark theme capture: [after-desktop-dark.png](after-desktop-dark.png).

## Lighthouse

Local static preview, Chrome 158, 2026-12-19. Scores are from separate mobile and desktop runs.

| Form factor | Performance | Accessibility |
| --- | ---: | ---: |
| Mobile emulation | 70 | 100 |
| Desktop | 73 | 100 |

Accessibility meets the 95 target. Performance remains below target in local Lighthouse runs.

Reduced motion was checked. The hero orbit stops when the system requests reduced motion. Mobile document width matches the 390 px viewport.
