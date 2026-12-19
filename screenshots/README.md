# Visual QA

The desktop and mobile captures show the homepage before and after the redesign. Mobile uses a 390 px viewport with no horizontal overflow. Desktop uses a 1440 px viewport. The redesigned page opens in light mode, matching the original palette, and also supports dark mode. The animated system graphic remains active in both themes.

| View | Before | After |
| --- | --- | --- |
| Desktop | ![Before desktop](before-desktop.png) | ![After desktop](after-desktop.png) |
| Mobile | ![Before mobile](before-mobile.png) | ![After mobile](after-mobile.png) |

Tools section captures: [desktop](after-tools-desktop.png), [mobile](after-tools-mobile.png).

Additional captures: [dark desktop](after-desktop-dark.png), [dark mobile](after-mobile-dark.png), [light desktop](after-desktop-light.png), [light mobile](after-mobile-light.png).

## Lighthouse

Local static preview, Chrome 158, 2026-12-19. Separate mobile and desktop runs.

| Form factor | Performance | Accessibility |
| --- | ---: | ---: |
| Mobile emulation | 91 | 100 |
| Desktop | 100 | 100 |

Accessibility reaches the 95 target. Desktop performance reaches 100; mobile performance is 91, below the 95 target. Reduced motion is supported, and mobile document width matches the 390 px viewport.
