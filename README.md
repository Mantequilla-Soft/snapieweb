# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    # Snapie — Landing page and demo UI

    Snapshot: a concise overview
    ----------------------------
    Snapie is a small landing page and front-end demo for the Snapie/Hive social feed. It fetches trending "snaps" from Hive containers and renders them with first-class media handling: images (markdown & HTML), direct video files (.mp4/.webm), and YouTube embeds. The UI uses a responsive masonry (Pinterest-like) layout so visual content reads naturally.

    Why this repo exists
    --------------------
    - Demonstrate a lightweight Vite + React + TypeScript front-end for Snapie.
    - Provide a production-ready static site (built to `dist/`) that can be hosted on Vercel or any static host.
    - Show Hive integration patterns (fetching posts, replies, JSON metadata).

    Key features
    ------------
    - Trending feed from Hive (peak.snaps container)
    - Media extraction and rendering:
      - Markdown images and HTML <img> tags
      - Direct video files (.mp4, .webm, .ogg, etc.) rendered with <video>
      - YouTube detection and iframe embed
    - Real Hive avatars pulled from images.hive.blog
    - Payout display (pending or total) and basic engagement stats
    - Responsive masonry layout using CSS columns (1–3 columns)
    - Account request UI wired to `/faucet/request-account`

    Repository layout
    -----------------
    - `src/` — React source code
      - `components/TrendingSnaps.tsx` — main feed component and media utilities
      - `components/Downloads.tsx`, `Hero.tsx`, `AccountRequest.tsx`, etc. — landing page sections
      - `services/hiveApi.ts` — central Hive fetch helpers
    - `index.html`, `vite.config.ts`, `package.json` — build config
    - `dist/` — generated production output after `npm run build`

    Quick start (developer)
    -----------------------
    Requirements:
    - Node.js 18+ (LTS recommended)
    - npm (or yarn)

    Install and run locally:

    ```bash
    npm ci
    npm run dev    # starts Vite at http://localhost:5173
    ```

    Build production assets:

    ```bash
    npm run build
    # `dist/` will contain the static site
    ```

    Preview production build locally:

    ```bash
    npx serve dist
    # or: npx http-server dist
    ```

    Environment variables
    ---------------------
    This project reads only Vite client variables (prefixed with `VITE_`). Set them in your environment or in your hosting provider (Vercel recommended):

    - `VITE_API_BASE_URL` — URL to the backend API used for account requests and any server-side endpoints (example used here: `https://menosoft.xyz`).

    Important: client-side env vars are public. Do not store secrets here.

    Deploying to Vercel (recommended)
    --------------------------------
    1. Push this repo to GitHub.
    2. In Vercel, import the repository and create a new project.
       - Build Command: `npm run build`
       - Output Directory: `dist`
    3. Add `VITE_` environment variables in the Vercel project settings.
    4. Add a custom domain (e.g. `snapie.xyz`) and follow Vercel's verification DNS records.

    Typical DNS records for Vercel:

    - Apex (`snapie.xyz`): A → `76.76.21.21`
    - `www.snapie.xyz`: CNAME → `cname.vercel-dns.com.`

    Note: If you use Cloudflare, set DNS entries to DNS-only (grey cloud) to allow Vercel to verify TLS.

    Contributing and development notes
    ----------------------------------
    - Keep the `VITE_` prefix for variables you want available in the browser.
    - The Hive fetcher uses public API nodes; if you run into rate limits, consider swapping or adding node endpoints in `src/services/hiveApi.ts`.

    Planned improvements (next steps)
    --------------------------------
    - Better chunking / code-splitting for large dhive bundles
    - Server-side rendering (optional) for improved SEO
    - Add tests for media extraction utilities

    License
    -------
    MIT

    Contact
    -------
    If you want me to add a `DEPLOY.md` with step-by-step Vercel/DNS screenshots or to wire up a CI/CD preview, say the word and I will add it.
