# CareerID Frontend

Next.js App Router frontend for CareerID.

## Run locally

From this directory:

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Student Portal demo

Open [http://localhost:3000/demo/student](http://localhost:3000/demo/student) to explore the student overview, profile, four-year journey, evidence library, skills, CV/Portfolio preview, and Basic/Plus plan comparison.

This route uses local mock data for demonstration only. It does not call the API or write to the database. The Plus price is an unverified proposal assumption; no payment is processed and the plan is not changed. Features that are not implemented are labeled as previews. The root route remains the real authentication and timeline experience.

The static demo is published at [CareerID Student Portal](https://hoanghoacdo-dev.github.io/khoi_nghiep/demo/student/). GitHub Actions builds with `GITHUB_PAGES=true`, enabling static export under the repository path. That build omits Cache Components and Partial Prefetching because Next.js does not support PPR in static export; local development keeps both options enabled.

## Checks

```powershell
corepack pnpm lint
corepack pnpm build
```
