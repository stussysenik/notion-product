# notion-product

Notion-style block editor on Vite 8 and React 19, with caret math and block mutations kept outside the component tree.

**Reviewed 2026-11-27** · 2026-10-16 → 2026-10-16 · 1 commit

- **What it is** — Browser editor with a sidebar, editable blocks and a nanostores workspace atom.
- **Focus** — Make selection behavior and block operations testable without rendering React.
- **Learning outcome** — Insert, split and reorder blocks while `getCaret`/`setCaret` placement survives each immutable update.
- **Innovation** — `src/domain/` holds plain functions plus Vitest cases for the model and caret; components only dispatch them.
- **Build** — one-day build, 1 commit

## Screenshots / evidence

![Hero artwork](src/assets/hero.png)

Bundled hero asset — an image in `src/assets`, not a captured screenshot.

## Run

```bash
npm run dev
npm run build
npm run check
```

## Details

For production, the template recommends enabling type-aware lint rules through `oxlint-tsgolint`; `husky` and `lint-staged` wire `oxlint --fix` with Prettier on commit.
