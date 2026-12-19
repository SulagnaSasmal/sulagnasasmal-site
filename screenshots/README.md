# Visual QA

The desktop and mobile hero captures show the warm palette and generated documentation system illustration. They predate the latest floating skill cards and identity colour animation, so use the Vercel preview to review those details. Mobile uses a 390 px viewport with no horizontal overflow. Desktop uses a 1440 px viewport. The page opens in light mode and supports dark mode. Reduced motion is supported.

| View | Before | After |
| --- | --- | --- |
| Desktop | ![Before desktop](before-desktop.png) | ![After desktop](after-desktop.png) |
| Mobile | ![Before mobile](before-mobile.png) | ![After mobile](after-mobile.png) |

Tools section captures: [desktop](after-tools-desktop.png), [mobile](after-tools-mobile.png). Media section captures: [desktop](after-media-desktop.png), [mobile](after-media-mobile.png).

Additional captures: [dark desktop](after-desktop-dark.png), [dark mobile](after-mobile-dark.png), [light desktop](after-desktop-light.png), [light mobile](after-mobile-light.png).

## Lighthouse

Local preview, Chrome 158, 2026-12-19. Separate mobile and desktop runs. Accessibility scored 100 in both. Performance was below the requested 95 target in these runs.

| Form factor | Performance | Accessibility |
| --- | ---: | ---: |
| Mobile emulation | 63 | 100 |
| Desktop | 42 | 100 |

Accessibility scored 100 in both viewport runs. Performance scored 63 on mobile and 42 on desktop, below the 95 target. Lighthouse attributed most blocking time to style and layout on this long single-page document, with additional image delivery and cache lifetime findings. Reduced motion is supported, and mobile document width matches the 390 px viewport.
