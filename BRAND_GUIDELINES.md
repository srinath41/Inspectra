# Inspectra — Brand Guidelines (Precision Aperture)

## Official Symbol: Precision Aperture
Four chamfered geometric blades arranged symmetrically to frame a **central negative-space letter `I`** with a subtle Arctic Mint precision core (`#65AC98` dark / `#286C5B` light).

- **Not a magnifying glass**, not an eye/brain/robot, not generic code brackets.
- Diagonal polarity (`#E8F0ED` / `#202D30` primary blades + `#8CC9B5` / `#397F6C` mint blades) keeps the silhouette sharp from **`16×16px` favicon** up to hero scale.
- Wordmark: **`INSPECTRA`** in `Inter`, uppercase, weight `600`, letter-spacing `0.13em`.

## SVG & Binary Asset Inventory
| Asset | Location | Purpose |
|---|---|---|
| `inspectra-symbol.svg` | `frontend/src/assets/brand/` | Full-color standalone Precision Aperture mark |
| `inspectra-symbol-mono.svg` | `frontend/src/assets/brand/` | Single-color monochrome mark (`currentColor`) |
| `inspectra-icon.svg` | `frontend/src/assets/brand/` | Rounded square app icon |
| `inspectra-logo-dark.svg` | `frontend/src/assets/brand/` | Primary horizontal lockup (dark backgrounds) |
| `inspectra-logo-light.svg` | `frontend/src/assets/brand/` | Primary horizontal lockup (light backgrounds) |
| `favicon.svg` (`?v=5`) | `frontend/public/` | Vector browser tab favicon |
| `favicon.ico` (`?v=5`) | `frontend/public/` | Multi-size binary ICO (`16×16`, `32×32`) |
| `logo192.png` / `logo512.png` | `frontend/public/` | Manifest & Apple touch PNG icons |

React component: `frontend/src/components/brand/InspectraLogo.jsx` (`size`, `showWordmark`, `monochrome`).

## Official Palette (Arctic — Slate & Mint)
- **Dark:** `#11191D` canvas · `#172228` sidebar · `#1D2A30` surface · `#26363C` elevated · `#E8F0ED` text · `#8CC9B5` mint accent · `#65AC98` strong mint.
- **Light:** `#F2F6F4` canvas · `#E8EFEC` sidebar · `#FFFFFF` surface · `#202D30` text · `#397F6C` mint accent · `#286C5B` strong mint.
