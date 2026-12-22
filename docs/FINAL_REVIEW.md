# FitFocus — Final Review (`charts-phase-k`)

No merge or push performed. No new features added. Only **must-fix** items were patched in small commits on `charts-phase-k`.

---

## 1. Branch & Baseline Verification

- **Current branch:** `charts-phase-k` (linear descendant of `main` `8a9c1e6` containing `charts-phase-a` through `charts-phase-j`).
- **Automated checks:**
  - `npx tsc --noEmit`: exit `0`
  - `npm test -- --run`: `1` test file passed, `26/26` tests passed
  - `npm run build`: exit `0` (`dist/assets/index-Cleb-pks.js` `1,362.64 kB` / gzip `386.45 kB`, CSS `137.50 kB` / gzip `22.67 kB`)
  - `npm run lint`: initially `8` errors / `11` warnings. **3 real runtime errors** (`react-hooks/rules-of-hooks` in `SleepEfficiencyResults.tsx`) were **fixed** as a must-fix item; remaining `5` errors are pre-existing template/config rules (`command.tsx`, `textarea.tsx`, `lib/utils.ts` `any`, `tailwind.config.ts` `require()`).
- **Pull request steps (not opened/merged):**
  1. Push `charts-phase-k`: `git push -u origin charts-phase-k`
  2. Open a PR on GitHub targeting `main` from `charts-phase-k`.
  3. Recommended PR description: *"Clinical dashboard redesign & privacy-first polish (Phases A–K): colour-blocked hero, Pip status notes, interactive charts, What-If playground, Cards/Charts/Table/Body Map views, filters & Compare mode, in-memory Metric/Imperial toggle, Copy/PNG export, strict Paste Numbers import with under-18 block & Undo, count-up numbers, paste-guarded all-tools celebration, Simple/Detail toggle, and shared `INPUT_LIMITS`."*

---

## 2. Privacy & Dependency Audit

- **Tracked files & git history:**
  - `git ls-files` matched **only** the 5 brand assets: `public/apple-touch-icon.png`, `public/favicon-32x32.png`, `public/hero-organic-bg.jpg`, `public/icon-192x192.png`, `public/og-share.png`.
  - **Zero** screenshots, PDFs, `verify_*.mjs`, or `build_*_pdf.mjs` scripts exist in tracked files or git history.
  - **Zero** hits for `C:\Users\` in tracked files.
- **Storage, network & analytics search (`src/`):**
  - **Zero** `fetch()`, `XMLHttpRequest`, `sendBeacon`, or analytics scripts.
  - `src/utils/storage.ts:92-93`: delete-only legacy purge (`localStorage.removeItem` / `sessionStorage.removeItem`).
  - `src/hooks/use-theme.tsx:35,42`: stores `"light"` UI theme preference only.
  - `src/components/ui/sidebar.tsx:85`: unused shadcn template cookie (`sidebar:state`), zero health data.
- **Dependencies:**
  - `git diff main..charts-phase-k -- package.json`: **no changes** (zero new dependencies).
  - `npm audit --omit=dev`: could not complete in this offline sandbox (`403 Forbidden` to `registry.npmjs.org`). Run `npm audit --omit=dev` locally before release.
- **In-browser privacy verification (production build via `vite preview`):**
  - **Reload test:** Paste numbers → reload page → empty dashboard, no banner, no undo snapshot; `localStorage` contains only `["health-metrics-ui-theme"]`, `sessionStorage` is empty (`[]`).
  - **Start over test:** Clears metrics, profile, banner, compare panel, playground, and `sessionStorage` (`[]`).
  - **URL / title / history:** `http://localhost:4173/dashboard`, title `Your Health Dashboard | FitFocus` — zero health values leaked.
  - **Canvas PNG & clipboard:** Download uses `fitfocus-numbers.png` (neutral filename, no date/name/ID); clipboard writes only on explicit user click; neither writes to storage or network.
  - **Browser autocomplete/spellcheck fix applied:** Added `autoComplete="off"`, `autoCorrect="off"`, `autoCapitalize="off"`, `spellCheck={false}` to the paste textarea (`PasteNumbersDialog.tsx`) and numeric inputs (`MetricField.tsx`).

---

## 3. Accessibility, Console & Cross-Browser Audit

- **`axe-core` (production build):** `0` violations (`0` serious/critical) across:
  - `final-cards-imperial-detail-1440`
  - `final-charts-1440`
  - `final-table-1440`
  - `final-body-map-1440`
  - `final-cards-375`
- **Reflow:** `375 / 375 ok=true` and `320 / 320 ok=true` (zero horizontal overflow).
- **Layout Shift (CLS):** `0` on populated dashboard load.
- **Console (production build):** `0` page errors, `0` React key/act warnings. The `7` `net::ERR_NAME_NOT_RESOLVED` console errors are from the offline sandbox blocking `fonts.googleapis.com` / `fonts.gstatic.com`.
- **`aria-live` regions:**
  - Dashboard uses polite live regions for: Compare replacement (`CompareMetricsPanel`), filter count & transient export status (`DashboardControlsBar`, auto-clears after 4s), playground debounced summary (`WhatIfPlayground`), celebration banner, and loaded-from-paste banner (`Dashboard.tsx`).
  - Validation notices in `PasteNumbersDialog` and `MetricField` use `role="alert"`.
- **Cross-browser note:** Playwright Chromium was executed. WebKit and Firefox binaries are not installed in this offline environment — test PNG download, clipboard fallback, and mobile `visualViewport` bottom-sheet behaviour manually in Safari (WebKit) and Firefox before merging.

---

## 4. Copy Review Packet

- Added a **one-page clinician summary** at the top of `docs/PIP_CLINICAL_COPY.md` covering string scope, all 7 flagged review items (including RHR `60–80` vs `60–100` and protein kidney-caveat wording), exact `CLINICAL_THRESHOLDS`, quoted references, and status labels.

---

## 5. Quality, Dead Code & Leftovers (Not Removed)

- `src/components/dashboard/ComingSoonFeatures.tsx`: unused component.
- `src/utils/storage.ts`: legacy optional fields `stressLevel`, `compositeRisk`, `wilksScore` (kept for backward type compatibility).
- `src/utils/types/calculator.types.ts`: unused `CompositeRiskInput` interface.
- `index.html:7,13,21`: meta description still reads `"Ten simple, science-backed health tools"` (update to `"13"` or `"Thirteen"` when ready).

---

## 6. Prioritised Fix List

### Must Fix Before Merge (Fixed on `charts-phase-k`)
1. `SleepEfficiencyResults.tsx`: moved `useState` hooks above early return (`react-hooks/rules-of-hooks` crash fix).
2. `PasteNumbersDialog.tsx` & `MetricField.tsx`: added `autoComplete="off"`, `autoCorrect="off"`, `autoCapitalize="off"`, `spellCheck={false}` to prevent browser persistence/spellcheck of health numbers.

### Should Fix
1. Update `index.html` meta description (`"Ten"` → `"Thirteen"` health tools).
2. Run `npm audit --omit=dev` locally with network access and resolve any high/critical advisories.
3. Verify fonts, PNG download, clipboard fallback, and mobile bottom sheet in real Safari/Firefox.

### Nice to Have
1. Remove unused `ComingSoonFeatures.tsx`, `CompositeRiskInput`, and legacy `stressLevel`/`compositeRisk` type fields.
2. Split Vite bundle (`1.36 MB`) via route-level `React.lazy` code-splitting.
3. Clean up remaining 5 pre-existing ESLint errors (`command.tsx`, `textarea.tsx`, `lib/utils.ts`, `tailwind.config.ts`).

---

## 7. How to Test by Hand (10-Item Checklist)

1. **Real phone fonts & feel:** Open Home, Calculators, Dashboard, and Footer on a real phone to confirm Playfair Display/Inter load and touch scrolling isn't blocked.
2. **Keyboard Tab order:** Tab through Dashboard view tabs, Simple/Detail toggle, Metric/Imperial toggle, Export menu, Compare pin/unpin, expandable card `"More about this"`, chart tabs, and Body Map markers.
3. **Paste dialog focus trap:** Open `"Paste numbers"`, Tab past the last button (wraps back to first), press `Escape` (closes and returns focus to trigger).
4. **Screen reader (VoiceOver / TalkBack / NVDA):** Confirm count-up reads the final number immediately, `"Replaced X with Y"` announces on 3rd compare pin, and Simple mode chart caption still exposes the full `sr-only` text.
5. **Under-18 import block:** Paste a block with `age: 16 years` and confirm nothing imports and `"Use these numbers"` stays disabled.
6. **Reload privacy check:** Paste numbers, move a playground slider, refresh the browser, and confirm the dashboard returns to empty.
7. **Start over button:** Click `"Start over"` → `"Yes, clear"` and verify everything resets cleanly.
8. **PNG download (Safari & Firefox):** Download `fitfocus-numbers.png` in both Metric and Imperial and check thousands separators (`1,754 kcal`, `8,200`) and decimal preservation (`0.0790`).
9. **Software keyboard on mobile:** Open `"Paste numbers"` and the mobile playground sheet with the on-screen keyboard up to ensure buttons stay reachable.
10. **Clinician review:** Share `docs/PIP_CLINICAL_COPY.md` with your clinician and confirm the 2 open questions (RHR `60–80` vs `60–100`, protein kidney-caveat wording).
