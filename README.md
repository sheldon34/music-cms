# DJ PimPim Official Website

React + Vite + Tailwind CSS website for DJ PimPim, powered by **Sanity CMS** with an embedded **Sanity Studio** admin interface at `/studio`.

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Sanity Environment Variables**:
   Copy `.env.example` to `.env.local` and set your Sanity project ID and dataset:
   ```env
   VITE_SANITY_PROJECT_ID=your_sanity_project_id
   VITE_SANITY_DATASET=production
   VITE_SANITY_API_VERSION=2025-02-19
   ```
   > Never place any Sanity API write/read tokens into `VITE_*` variables. Public reads use `perspective: 'published'` without a token, and `/studio` authenticates administrators directly via Sanity project membership.

3. **Configure Sanity CORS Origins**:
   In [Sanity Manage](https://www.sanity.io/manage), under **API → CORS origins**, add your local and production origins:
   - `http://localhost:3000` (Allow credentials: enabled for Studio login)
   - Your production domain (e.g. `https://your-domain.com`, Allow credentials: enabled)

4. **Seed Initial Content**:
   ```bash
   npx sanity dataset import sanity/seed/initial-content.ndjson production --replace
   ```
   If you have live data on the legacy backend, you can also export it while the server is online:
   ```bash
   node scripts/migrate-from-legacy.mjs
   npx sanity dataset import sanity/seed/legacy-export.ndjson production --replace
   ```

5. **Run Development Server**:
   ```bash
   npm run dev
   ```
   - Public website: `http://localhost:3000/`
   - Administrator Sanity Studio: `http://localhost:3000/studio`
