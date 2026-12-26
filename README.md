<p align="center">
  <img src="client/public/logo.png" alt="TypeBharat Logo" width="320" />
</p>

# TypeBharat - Tamil99 Touch Typing Platform

**Live Site:** [https://typebharat.online](https://typebharat.online) *(initial setup live)*

A production-ready, browser-based typing education platform for native Indian script typing, focusing on the official **Tamil99 keyboard layout** (INFITT & Tamil Nadu Government G.O. Ms. No. 17 standard).

TypeBharat maps physical ANSI 104-key desktop keyboards directly to native Tamil script without requiring OS keyboard remapping or transliteration ("Tanglish").

---

## ⚡ Quick Start

```bash
# 1. Navigate to the client directory
cd client

# 2. Install dependencies
npm install

# 3. Start local development server
npm run dev
```

Open your browser at **`http://localhost:5173/`**.

For detailed setup, test, and build instructions, see **[How to Run (docs/RUNNING.md)](docs/RUNNING.md)**.

---

## 🚀 Key Features

- **Standard Tamil99 Finite State Machine**: Implements Rules 1–8:
  - Base vowels (`a` $\rightarrow$ `அ`, `q` $\rightarrow$ `ஆ`)
  - Immediate uyirmei composition (`k` + `g` $\rightarrow$ `மெ`)
  - Auto-pulli doubles (`h` + `h` $\rightarrow$ `க்க`)
  - Auto-pulli mellinam-vallinam pairs (`ங-க`, `ஞ-ச`, `ண-ட`, `ந-த`, `ம-ப`, `ன-ற`)
  - Grantha shift characters (`Shift+Q` $\rightarrow$ `ஸ`, `Shift+W` $\rightarrow$ `ஷ`, `Shift+T` $\rightarrow$ `க்ஷ`, `Shift+Y` $\rightarrow$ `ஸ்ரீ`, `Shift+F` $\rightarrow$ `ஃ`)
- **Lossless Keystroke History Stack**: Backspace restores the exact preceding physical keystroke state.
- **Prefix-Aware Cluster Validation**: In-progress typing (e.g. `க` towards target `கெ`) is highlighted as in-progress rather than an immediate error.
- **5-Row ANSI Virtual Keyboard & SVG Hand Visualizer**: Displays dual legends (base + Shift) on all keycaps with synchronized finger-color zones and active finger pulsing.
- **7-Unit Progressive Curriculum**: 3 stages per lesson (**Learn** $\rightarrow$ **Practice** $\rightarrow$ **Test**) with performance-based unlocking and 0–3 star ratings.
- **ISTM Keystroke WPM**: 5 physical keystrokes = 1 word.
- **Supabase Persistence**: Authenticated and guest session persistence with offline `localStorage` fallback.

---

## 🧪 Testing & Quality Gates

```bash
cd client

# Run 49 automated unit, golden, and curriculum tests
npm test

# Run strict TypeScript type check
npm run typecheck

# Run ESLint static analysis
npm run lint

# Build optimized production bundle
npm run build
```

---

## 📚 Documentation

- **[How to Run Guide](docs/RUNNING.md)**: Local development, testing, building, and docker instructions.
- **[System Architecture](docs/ARCHITECTURE.md)**: Component topology, input engine FSM, curriculum engine, and Supabase persistence.
- **[Tamil99 Engine Specification](docs/TAMIL99-ENGINE.md)**: Verified key mapping tables, composition rules 1–8, history stack, and scoring formula.
- **[Cloud Deployment Guide](docs/DEPLOYMENT.md)**: Azure Static Web Apps, Vercel, AWS S3/CloudFront, and Nginx container deployment.
- **[Technical Audit Report](docs/AUDIT.md)**: Complete findings traceability matrix and remediation records.
- **[Contributing Guide](CONTRIBUTING.md)**: How to set up locally and contribute code, translations, or new languages.

---

## 🙏 Credits

- **Logo Design:** Created by [@Chandrusankar](https://github.com/Chandrusankar)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.