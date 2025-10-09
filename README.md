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
    # Snapie — Landing page (Vite + React + TypeScript)

    This repository is the Snapie landing page and demo UI (Vite + React + TypeScript). It displays a trending feed of Hive "snaps" and implements media handling (images, direct videos, YouTube embeds) and a responsive masonry-style layout.

    This README covers how to run locally, build, and deploy to Vercel with a custom domain.

    ## Quick start

    Prerequisites:
    - Node.js 18+ (or a recent LTS)
    - npm or yarn

    Run locally:

    ```bash
    # install
    npm ci

    # development server (hot reload)
    npm run dev

    # open http://localhost:5173
    ```

    Build for production:

    ```bash
    npm run build
    # output will be in the `dist/` directory
    ```

    Preview production build locally:

    ```bash
    npx serve dist
    # or: npx http-server dist
    ```

    ## Environment variables

    This project uses Vite-style variables prefixed with `VITE_`.

    - `VITE_API_BASE_URL` — URL of your backend API (example used in code: `https://menosoft.xyz`).

    Do not store secrets in client-side env vars. Add these variables in your Vercel project settings for production.

    ## Deployment (Vercel)

    1. Push your repository to GitHub (or GitLab/Bitbucket).
    2. Create a new Vercel project and import this repository.
       - Build Command: `npm run build`
       - Output Directory: `dist`
    3. In Vercel Project Settings → Environment Variables, add `VITE_API_BASE_URL` (and any other `VITE_` vars).
    4. Add your custom domain (for example `snapie.xyz`) in Vercel → Domains and follow the DNS instructions Vercel provides.

    DNS notes (typical):
    - Apex (`snapie.xyz`): A → 76.76.21.21
    - `www.snapie.xyz`: CNAME → `cname.vercel-dns.com.`

    If you use Cloudflare, set DNS entries to DNS-only (grey cloud) while Vercel verifies the domain.

    ## What this project contains

    - `src/` — React components and styles
    - `src/components/TrendingSnaps.tsx` — Trending feed, media extraction, avatars, payouts, masonry layout
    - `src/services/hiveApi.ts` — Hive API helpers used to fetch trending snaps
    - `dist/` — production build output (generated)

    ## Tips and troubleshooting

    - If Vercel fails to detect Vite, explicitly set the build command and output directory as above.
    - Ensure all `VITE_` env vars are set in the Vercel dashboard — `.env` files are only used locally.
    - Large bundles: the `@hiveio/dhive` dependency can produce large chunks; consider code-splitting if needed.

    ## License

    MIT

    ---

    If you want, I can add a `DEPLOY.md` with step-by-step screenshots for the Vercel setup and DNS records. Want me to add that and commit it? 
