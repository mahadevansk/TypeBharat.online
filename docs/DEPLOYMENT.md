# TypeIndia.io Cloud-Ready Deployment Guide

## 1. Prerequisites and Environment Variables

### 1.1 Prerequisites
- **Node.js**: v18.18+ or v20.x LTS
- **Package Manager**: npm v9+ (lockfile `package-lock.json` committed)
- **Supabase Project**: Active project with database schema applied

### 1.2 Environment Variables
Frontend build configuration is injected at build time via Vite environment variables:

| Variable | Required | Description | Example |
| :--- | :--- | :--- | :--- |
| `VITE_SUPABASE_URL` | Yes | Supabase Project URL | `https://xyzcompany.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | Yes | Supabase Public Anon Key (client-safe) | `eyJhbGciOi...` |
| `VITE_APP_ENV` | Optional | Deployment environment tag | `production` / `staging` |

> [!CAUTION]
> Never expose `SUPABASE_SERVICE_ROLE_KEY` or any database connection string in frontend code or repository environment files.

---

## 2. CI/CD Quality Gates

The repository enforces 5 mandatory quality gates on every Pull Request and push to `main` via [.github/workflows/ci-cd.yml](file:///d:/Works/TypeIndia_Project/TypeIndia.io/.github/workflows/ci-cd.yml):

```bash
# 1. Clean installation from lockfile
npm ci

# 2. Strict TypeScript type check
npm run typecheck

# 3. Static code analysis
npm run lint

# 4. Automated unit, golden, and curriculum tests
npm test

# 5. Production client bundle compilation
npm run build
```

---

## 3. Provider-Specific Deployment Configurations

The application is cloud-neutral. Any static hosting provider supporting single-page application (SPA) routing fallbacks can host the `client/dist` bundle.

### 3.1 Azure Static Web Apps
- **Configuration File**: `client/staticwebapp.config.json`
- **Routing**: Rewrites all non-asset routes to `/index.html`.
- **Security Headers**: Injects `X-Content-Type-Options`, `X-Frame-Options`, and `Content-Security-Policy`.
- **Cache Headers**: 1-year immutable caching on `/assets/*`, `no-cache` on `/index.html`.
- **Deployment via SWA CLI**:
  ```bash
  npm run build
  npx @azure/static-web-apps-cli deploy ./dist --env production
  ```

### 3.2 Vercel
- **Configuration File**: `client/vercel.json`
- **Routing**: Rewrites `/(.*)` to `/index.html`.
- **Headers**: Configured for immutable asset caching and secure headers.
- **Deployment via Vercel CLI**:
  ```bash
  vercel --prod
  ```

### 3.3 AWS S3 + CloudFront
1. **S3 Bucket**:
   - Create private S3 bucket (e.g. `typeindia-production-assets`).
   - Sync `dist/` to S3:
     ```bash
     # Upload hashed assets with 1-year immutable cache
     aws s3 sync dist/assets s3://typeindia-production-assets/assets \
       --cache-control "public, max-age=31536000, immutable"

     # Upload root files with no-cache
     aws s3 sync dist/ s3://typeindia-production-assets/ \
       --exclude "assets/*" \
       --cache-control "no-cache, no-store, must-revalidate"
     ```
2. **CloudFront Distribution**:
   - Origin: S3 bucket via Origin Access Control (OAC).
   - Viewer Protocol Policy: Redirect HTTP to HTTPS.
   - **Custom Error Response (SPA Fallback)**:
     - HTTP Error Code: `403: Forbidden` and `404: Not Found`
     - Response Page Path: `/index.html`
     - HTTP Response Code: `200: OK`

### 3.4 Containerized Deployment (Docker + Nginx)
- **Dockerfile**: `client/Dockerfile` builds multi-stage static container.
- **Nginx Config**: `client/nginx.conf` listens on port 3000, handles gzip compression, SPA `try_files $uri $uri/ /index.html`, and caching.
- **Run Locally or in Container Cluster**:
  ```bash
  docker compose build
  docker compose up -d
  ```

---

## 4. Smoke Test Verification Checklist (Staging & Production)

Run the following checks immediately after promotion:
1. **Homepage Load**: Verify `http://<host>/` renders the Tamil99 hero, desktop keyboard advisory banner, and course progression cards.
2. **SPA Routing**: Navigate to `/tutorial`, refresh the page directly in the browser, and ensure no 404 error occurs.
3. **Tutorial Lesson 1**:
   - Click "தொடங்கு" on Lesson 1 (`/tutorial?lesson=u1-l1`).
   - Verify 5-row ANSI VirtualKeyboard highlights `KeyA` and Left Pinky in HandVisualizer.
   - Type `a` `s` `d` `g` `a` `s` `d` `g` and confirm Lesson Results Modal displays with stars.
4. **Session Persistence**: Complete a practice drill and verify record appears in Dashboard or `localStorage`.

---

## 5. Rollback Procedure

- **Azure Static Web Apps / Vercel**:
  - In provider portal, navigate to Deployments and click **Rollback to Previous Deployment**. Instant propagation (< 1 minute).
- **AWS S3 + CloudFront**:
  - Re-sync previous version artifact from deployment bucket archive to active bucket.
  - Issue CloudFront cache invalidation:
    ```bash
    aws cloudfront create-invalidation --distribution-id <DIST_ID> --paths "/*"
    ```
- **Docker / Kubernetes**:
  - Roll back image tag to previous stable digest (`kubectl rollout undo deployment/typeindia-frontend`).
