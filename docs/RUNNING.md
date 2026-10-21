# How to Run TypeIndia.io

This guide provides simple, step-by-step instructions to run, test, and build the TypeIndia.io Tamil99 typing learning web application locally.

---

## 1. Prerequisites

- **Node.js**: v18.18+ or v20.x LTS ([Download Node.js](https://nodejs.org/))
- **npm**: v9+ (comes with Node.js)
- **Web Browser**: Chrome, Edge, Firefox, or Safari (desktop recommended for physical keyboard typing)

---

## 2. Quick Start (Development Mode)

1. Open your terminal and navigate to the `client` directory:
   ```bash
   cd client
   ```

2. Install dependencies (first time only):
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit:
   ```
   http://localhost:5173/
   ```

The application is now live! You can navigate to:
- **Home Page**: `http://localhost:5173/`
- **Course Map & Lesson Player**: `http://localhost:5173/tutorial`
- **Speed Test**: `http://localhost:5173/speed-test`
- **Progress Dashboard**: `http://localhost:5173/dashboard`

---

## 3. Running Automated Tests

Run the full automated test suite (45 Tamil99 engine golden tests + 4 curriculum validation tests):

```bash
cd client
npm test
```

To run tests in interactive watch mode while editing code:
```bash
npm run test:watch
```

---

## 4. Code Quality & Linting Checks

Run TypeScript type-checking and ESLint static analysis:

```bash
cd client

# Check strict TypeScript types
npm run typecheck

# Check ESLint rules
npm run lint
```

---

## 5. Building for Production

Compile the optimized, minified client bundle to `client/dist`:

```bash
cd client
npm run build
```

To preview the production build locally:
```bash
npm run preview
```

---

## 6. Running with Docker (Optional)

You can also run the production Nginx container using Docker:

```bash
# Build and start container on port 3000
docker compose up --build

# Visit in browser:
# http://localhost:3000/
```

---

## 7. Useful Links & Documentation

- [System Architecture](ARCHITECTURE.md)
- [Tamil99 Engine & Composition Rules](TAMIL99-ENGINE.md)
- [Cloud Deployment Guide (Azure, Vercel, AWS)](DEPLOYMENT.md)
- [Technical Audit Report](AUDIT.md)
