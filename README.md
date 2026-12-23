# Portfolio

Personal portfolio for Martin Michalec, in the same visual family as
`studenthost-landing`: Astro, Tailwind CSS v4, React 19, Geist + Monaspace
Neon, and dithercn components on the dither engine. Colours are warm (amber and
coral) instead of StudentHost's blue and cyan, for now.

## Development

```bash
pnpm install
pnpm dev       # http://localhost:4321
pnpm check
pnpm build     # static output in dist/
```

## Structure

```text
src/
├── components/
│   ├── MonogramHero.tsx         # hero: dithered "MM" monogram over a drifting field
│   └── dithercn/                # dithercn examples (installed from dithercn.dev/r)
│       ├── dither-card.tsx      # focus cards with dithered glow + rim
│       ├── dither-text.tsx      # hero name filled with a dithered gradient
│       ├── divider.tsx          # telemetry rule with a label
│       └── stat-card.tsx        # GitHub telemetry numbers
├── content.ts                   # all copy, links, work items, stack, telemetry
├── layouts/Base.astro           # <head>, favicon, theme script (.dark class)
├── lib/dither/                  # dithercn engine
├── lib/utils.ts
├── pages/index.astro            # page markup
└── styles/global.css            # theme tokens + --dither-* tokens
public/favicon.svg
```

## Content

- Source: GitHub README of `martasskv5` (martin@michalec.it, michalec.it,
  StudentHost, CachyOS + Proxmox lab).
- Telemetry numbers (5 stars, 404 commits, 9 PRs, 1 issue, 1D streak) are the
  snapshot shown in the README screenshot. Update them in `src/content.ts` or
  wire them to a build step later.
- **Name / initials**: `profile` in `src/content.ts`; the hero shader draws
  the two Ms in `src/components/MonogramHero.tsx`.
- **Colours**: `--brand`, `--brand-text`, `--brand-amber`, `--brand-coral` and
  `--hero-field` in `src/styles/global.css` (light and dark blocks).
- **Dither components**: install or refresh with
  `npx shadcn@latest add https://dithercn.dev/r/dither-text.json` etc.

## Notes

- Light/dark follows the StudentHost contract: `.dark` on `<html>`, stored in
  `localStorage.theme` (`light`, `dark`, or unset for system), flipped by the
  header button.
- Under `prefers-reduced-motion: reduce`, the hero shader shows a still frame
  and the dither components animate off.
- `.gitignore` starts with `!*` so Tailwind v4 scans this project even though
  an ancestor `~/.gitignore` ignores everything.
