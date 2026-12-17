# Design system — Arkham retrospective

## World
A film-program retrospective of the games: dark projection surface, cold steel, yellow section breaks and chapter selection. The fan tribute is deliberately distinct from any official game's UI.

## Tokens
| Role | Value |
| --- | --- |
| Page ink | #0c1013 |
| Surface | #151d22 |
| Primary text | #e7e9e7 |
| Secondary text | #a2a9ab |
| Divider | #343d41 |
| Signal yellow | #f4dc4d |
| Display | Barlow Condensed, 700–800 |
| Body | Barlow, 400–700 |
| Desktop content max | 1440px |
| Mobile break | 620px |
| Tablet break | 900px |

## Composition
Full-width projection, then a four-chapter selector, poster retrospective, yellow chronological section and text-led extended series. Mobile navigation collapses and posters become a two-column layout. Focus outlines and reduced-motion preferences are respected.

## Motion
Only the chapter projector fades its background between chapters. No breakout character layers, pointer tracking, scaling or parallax. The state is communicated with aria-pressed and a live announcement; keyboard arrow navigation is supported.

## Assets
Public Steam CDN library artwork for the four games. Source and limitations documented in README.md. Fonts are remote and have system fallbacks.

## Review
Static code and config validated. Native visual review was blocked by the local browser access restriction; live rendering and remote asset loading have not been confirmed.
