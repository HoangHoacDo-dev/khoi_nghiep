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

Open [http://localhost:3000/demo/student](http://localhost:3000/demo/student) to explore the student overview, profile, four-year journey, evidence library, skills, and CV/Portfolio preview.

This route uses one local mock-data module for demonstration only. It does not call the API or write to the database. Features that are not implemented are labeled as previews. The root route remains the real authentication and timeline experience.

## Checks

```powershell
corepack pnpm lint
corepack pnpm build
```
