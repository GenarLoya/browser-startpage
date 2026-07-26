# browser-startpage

Personal browser startpage — Vite + React 19 + TypeScript + Tailwind v4 + Base UI. Single-file build that opens directly in a browser (no server needed).

## Stack

- Vite 8 + React 19 + TypeScript strict
- Tailwind v4 (`@tailwindcss/vite`)
- Base UI (`@base-ui/react`) wrapped in hand-rolled shadcn-style primitives at `src/components/ui/`
- IndexedDB persistence via `idb-keyval` (single key `browser-startpage:state:v1`)
- `@dnd-kit/core` for drag-and-drop folder reparenting
- `cmdk` + JSONP Google Suggestions for the omnibox / command palette
- `react-markdown` for Obsidian-style bookmark notes
- Single-file output via `vite-plugin-singlefile`

## Development

```bash
pnpm install
pnpm dev        # vite dev server with HMR
pnpm build      # produces dist/index.html (single file, ~660 KB)
pnpm preview    # serves dist/ on http://localhost:4173
pnpm lint       # oxlint
```

## Releases

The release workflow at `.github/workflows/release.yml` runs on every push to `main`.

**It bumps the version and publishes a release only when there are releasable commits** since the last tag. A releasable commit is anything matching Conventional Commits:

| Prefix      | Bump      | Example                            |
|-------------|-----------|------------------------------------|
| `feat:`     | minor     | `feat: add multi-select bulk delete` |
| `fix:`      | patch     | `fix: scrollbar overflow in sidebar` |
| `perf:`     | patch     | `perf: debounce command palette`    |
| `refactor:` | patch     | `refactor: extract FolderTree hooks` |
| `revert:`   | patch     | `revert: undo brand image upload`   |
| `feat!:`, `BREAKING CHANGE:` in body | major | `feat!: drop localStorage fallback` |

Commits without those prefixes (e.g. `docs:`, `chore:`, `style:`) do NOT trigger a release — the workflow exits early with "No releasable commits".

### Flow

1. Push commits with conventional prefixes to `main`.
2. Job `bump` reads commits since the last tag, decides the bump, runs `pnpm bumpp` (interactive flags bypassed), commits `package.json` + `pnpm-lock.yaml` as `chore(release): v<version> [skip ci]`, tags `v<version>`, and pushes both to origin.
3. Job `release` builds the single-file bundle and creates a GitHub Release via `softprops/action-gh-release@v2`, attaching `dist/index.html` as a downloadable asset.

### Manual overrides

- First release: tag manually with `git tag v0.1.0 && git push --tags` if you want to bootstrap before any conventional commit lands.
- Skip a commit from triggering: use `chore:`, `docs:`, `style:`, `test:`, or `build:` prefixes — none bump the version.
- Force a specific bump: edit `package.json` and push; the next releasable run will use it as the base.

## Downloading a release

After a release, the asset `index.html` is the complete startpage — open it from `file://` or serve it however you want. No backend, no install.
