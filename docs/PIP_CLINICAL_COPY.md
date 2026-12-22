# FitFocus Clinical Copy Review Packet

> ## One-Page Summary for the Clinician
> - **Scope:** User-visible guidance strings across Pip notes, metric explainers (20 metrics), chart captions, What-If Playground, Paste Numbers dialog, Export text/PNG, Celebration banner, Simple/Detail toggle, Safety copy, and Health Summary & Actionable Tips (`14` documented sections below).
> - **Flagged items updated per review:**
>   1. **Resting heart rate (`rhr`):** Usual range updated to **`60–100 bpm`**. `81–100` reads *"Upper end of usual (60–100 bpm)"*. `< 60` reads *"Under 60 bpm (common in fit people; check in if dizzy or faint)"*.
>   2. **Protein (`protein`):** Restored kidney caveat: *"If you have kidney disease, check protein targets with your clinician first."* Imperial `~0.36 g/lb` retained.
>   3. **Body fat (`±4%` tape estimate margin):** Softened to *"often"* and added *"the margin can be larger for very lean or higher-BMI people"*.
>   4. **Sleep:** Kept `≥ 85%` efficiency and added `65+` note (*"about 7–9 hours for adults 18–64; about 7–8 hours for many adults 65+"*).
>   5. **Daily steps:** Kept Paluch et al. (2022) two-bracket rule and added *"Steps aren't the only way to count movement."*
>   6. **Water intake:** Added fluid-limit caveat: *"If you've been told to limit fluids (for example with heart, kidney or liver conditions), follow your clinician's advice."*
>   7. **Low-weight & BMI/WHtR hero copy:** Low-weight line updated to remove *"If this is unexpected"* implication; added dedicated `bmiLowWaistUsual` condition so underweight BMI never sees *"even though BMI is a little higher"*.
>   8. **Boundaries:** BMI explainer shows `18.5–24.9` (standard) / `18.5–22.9` (adjusted); WHtR explainer notes *"Under 0.5 (below 0.4 may be worth checking if expected)"*.
>   9. **Confirmed existing safety copy (in `clinicalExplorers.ts` & `safetyGuards.ts`):** BP crisis rule (`≥ 180` top **or** `≥ 120` bottom): with emergency symptoms → call local emergency number right away; without symptoms → rest 5 minutes, recheck seated with a properly fitted cuff, and call a clinician promptly if still this high. `< 90/60` neutral note asks about faint/dizzy/lightheaded; two-tier symptom banner, beta-blocker/calcium-channel-blocker caveat, and pregnancy note all exist in `SAFETY_COPY`.
> - **Status thresholds used (single source of truth in `src/utils/calculators/clinicalConfig.ts`):**
>   - `BMI`: `18.5–24.9` standard (`< 25`); `18.5–22.9` adjusted (`< 23`, `asian-middle-eastern-black`).
>   - `WHtR`: `< 0.5` usual (with `< 0.4` noted as worth checking if expected), `0.5–0.59` worth a peek, `≥ 0.6` clinician chat.
>   - `WHR`: `≤ 0.90` (male) / `≤ 0.85` (female) usual (WHO 2008).
>   - `Resting HR`: `60–100 bpm` usual (`81–100` noted as upper end of usual; `< 60` common in fit people, check in if dizzy/faint).
>   - `Blood pressure`: AHA/ACC categories (normal `< 120/80`, elevated `120–129/<80`, stage 1 `130–139/80–89`, stage 2 `≥ 140/90`); crisis `≥ 180/120`; `< 90/60` neutral `"lower than usual"` note.
>   - `Steps`: `≥ 6,000` (`60+`) / `≥ 8,000` (`< 60`).
>   - `Sleep efficiency`: `≥ 85%` usual.
>   - `VO₂max`, `ABSI`, `BRI`, `BMR`, `TDEE`, `Water`, `IPF GL`: `Tracked` (neutral, informational/estimate or sport score).
> - **Quoted references:** WHO (waist-to-hip cut-offs), Ashwell (WHtR string test), Tanaka et al. (2001, `MHR = 208 − 0.7 × age`), Uth et al. (2004, VO₂max ratio), Mifflin–St Jeor (BMR), Paluch et al. (2022, steps), AHA/ACC (blood pressure), IPF GL (2020 Classic strength score).
> - **Status labels:** `In the usual range` / `Worth a peek` / `Worth a chat with a clinician` / `Tracked`.

---

# Pip Clinical Copy Review (`charts-phase-b` through `charts-phase-k`)

All lines are selected dynamically in `src/utils/calculators/pipCopy.ts` from existing clinical status helpers (`getBMIStatus`, `getBodyFatStatus`, `getRFMStatus`, `getWHRStatus`, `getWHtRStatus`, `getRHRStatus`, `evaluateBloodPressure`, `getStepsStatus`, `getSleepEfficiencyStatus`, `isLowWeightOrLowFat`, `isUnder18Age`). No section shows Pip when no data exists for that section.

---

## 1. Under Hero (`getHeroPipLine`, prefixed with `"Hi, I'm Pip."`)

| Condition | Line |
|---|---|
| Under 18 (`isUnder18` or `age < 18`) | These adult formulas don't apply under 18. A paediatrician or family clinician is the best guide. |
| Low-weight / low-fat guard (`isLowWeightOrLowFat`) | There's no need to push these numbers lower. Talking to a clinician or someone you trust can help. |
| Any `"risk"` status + at least one `"optimal"` status | Some numbers sit in the usual range, while one or two are worth a chat with a clinician. Estimates are just a starting point. |
| Any `"risk"` status (no `"optimal"` statuses) | A few recorded numbers sit outside the usual range and may be worth a clinician chat. Context always comes first. |
| BMI `"optimal"` & WHtR not `"optimal"` | Your weight sits in the usual range for your height, while your waist is worth a peek. Checking both gives a fuller picture. |
| BMI `< 18.5` & WHtR `"optimal"` (`bmiLowWaistUsual`) | Your BMI is below the usual range, which isn't something to chase lower. Talking to a clinician or someone you trust can help. |
| BMI `≥` upper cutoff & WHtR `"optimal"` (`bmiPeekWaistUsual`) | Your waist sits in the usual range even though BMI is a little higher. Muscle or frame size can nudge BMI up. |
| Any `"warning"` status (no `"risk"`) | Most of your numbers look steady, with one or two worth getting curious about. Everyday habits matter most. |
| All banded metrics `"optimal"` | Your recorded numbers sit right in their usual ranges. Keep doing what feels sustainable — these are guides, not grades. |
| Only `"neutral"` / tracked metrics | These estimates give you a calm snapshot to explore at your own pace. Add more tools whenever you're curious. |

---

## 2. Before Cardiovascular Health (`getCardioPipLine`)

| Condition | Line |
|---|---|
| RHR or BP has `"risk"` status | One of your heart or blood pressure readings sits in the range worth a chat with a clinician. A single reading can shift with stress, caffeine, or activity, so rechecking at rest helps. |
| RHR or BP has `"warning"` status | Your resting rate or blood pressure is slightly outside the typical band — worth keeping an eye on across a few calm mornings. If you can chat comfortably while walking, you're likely in an easy zone. |
| RHR or BP has `"optimal"` status | Your heart and blood pressure numbers sit in their usual resting range. My heart-zone tip: if you can talk easily while moving, you're right in a steady aerobic pace. |
| Only MHR / THR / VO₂max (`"neutral"` / tracked) | Your heart rate zones are estimates based on your age — real days wobble, and that's completely normal. Use perceived effort alongside the numbers. |

---

## 3. Before Metabolism & Energy (`getMetabolicPipLine`)

| Condition | Line |
|---|---|
| Low-weight / low-fat guard (`isLowWeightOrLowFat`) | Energy estimates are just rough guideposts, and there's no reason to aim for a deficit here. Nourishing meals and steady rest come first. |
| TDEE recorded | Most of your day's energy goes simply to keeping your body running at rest. These are estimates within roughly ±10%, so real days naturally wobble. |
| Only BMR / Lean Mass / Protein Target recorded | Your resting energy and protein estimates are a starting point, not a rigid rule. Appetite, sleep, and daily movement all shift what your body needs. |

---

## 4. Before Lifestyle & Strength (`getLifestylePipLine`)

| Condition | Line |
|---|---|
| Both Steps and Sleep `"optimal"` | Your daily movement and sleep efficiency both sit in their usual ranges. Consistent routines like these quietly support everything else on this page. |
| Steps below target (`!== "optimal"`) | A few extra minutes of walking — even one short stroll — can nudge your daily steps toward your age-based target. Every bit of movement counts. |
| Sleep efficiency `< 85%` (`!== "optimal"`) | Your sleep efficiency is a little below the 85% mark, which can happen when time in bed includes restless patches. A steady wind-down routine can help. |
| Steps or Sleep `"optimal"` (other absent) | Your recorded daily habits look steady and supportive. Small, repeatable routines matter far more than chasing a perfect score. |
| Only Water and/or IPF GL (`"neutral"` / tracked) | Hydration and strength scores are tracked here as personal reference points rather than health verdicts. Keep what helps you feel good. |

---

## 5. Phase C Chart Copy (`src/utils/calculators/chartSummaries.ts` & chart components)

- **Hero radar key:** `Dark band = usual range`
- **1-metric cobalt block prompt:** `Add 2 more tools (like Waist Ratios, Heart Rate, or Sleep) to unlock your shape radar.`
- **Heart Zones (`HeartZonesChart.tsx`):**
  - Title & question: `Heart zones` / `How does effort step up from an easy stroll to all-out?`
  - Effort labels (non-judgmental): `Easy stroll`, `Chat-pace walk`, `Steady effort`, `Hard effort`, `All out`
  - Target overlay label: `Your target range`
  - Summary: `Estimated max heart rate is {mhr} bpm using Tanaka (208 − 0.7 × age), shown with {Tanaka (% of Max HR) | Karvonen (Heart Rate Reserve)}.`
- **String Test (`StringTestChart.tsx`):**
  - Title & question: `The string test` / `How does your waist compare with half of your height?`
  - Summary: `Your WHO waist ({waist} cm) vs half your height ({halfHeight} cm): {comparisonLabel}. Cut a string to your height and fold it in half — a common guide is for it to fit around your waist.`
- **Energy What-If Slider (`EnergyFuelChart.tsx`):**
  - Label: `What if your activity changed?`
  - End labels: `Mostly sitting` / `Extra active`
  - Sub-label: `Just playing, nothing is saved`
  - Reset button: `Reset`
- **Heart Zones (`HeartZonesChart.tsx`) Target Overlay:**
  - `Your target range ({moderate | vigorous}, {Tanaka | Karvonen}): {lower}–{upper} bpm`
- **Weight & Waist Scatter (`WeightWaistScatterChart.tsx`):**
  - Chip status follows `clinicalConfig` (`"Worth a chat with a clinician"` only when `getBMIStatus` or `getWHtRStatus` returns `"risk"`, e.g. `WHtR >= 0.6`; `"Worth a peek"` for `BMI 26.1 / WHtR 0.526`).
  - Region copy when both above: `Both sit above the usual range. Small, steady habits count, and checking in with a clinician can help if you'd like context.`

---

## 6. Phase E Visuals & Jargon Tooltips (`BodyFatTwoMethodsChart.tsx` & `LifestyleChartsPanel.tsx`)

- **Body Fat, Two Methods:**
  - Difference > 5 points note: `Why these differ: Navy uses neck and waist (plus hip for women), while RFM uses height and waist. Natural body proportions or tape placement can put them {diff} points apart.`
  - Single method note: `Only the {Navy | RFM} estimate is recorded so far.`
- **Steps Path (`Lifestyle` tab):**
  - Below target: `{stepsToTarget} steps to your target of {targetSteps}`
  - Target reached: `You reached your {targetSteps}-step target — steady going!`
- **Sleep in Everyday Terms (`Lifestyle` tab):**
  - `About {minutesAsleepPerHour} minutes asleep for every hour in bed` (rounded integer)
- **Water in Everyday Terms (`Lifestyle` tab):**
  - `About {glasses} glasses of 250 mL ({liters} L) per day — a practical everyday guide based on your weight, not a strict cutoff. If you've been told to limit fluids, follow your clinician's advice.` (no healthy/unhealthy cutoff)
- **Jargon Tooltips:**
  - `U.S. Navy`: `Estimates body fat from your neck, waist, and hip tape measurements.`
  - `RFM`: `Relative Fat Mass estimates body fat from just your height and waist.`
  - `±4% band`: `Tape-based estimates often sit within about 4 percentage points of lab scans, and the margin can be larger for very lean or higher-BMI people.`
  - `sleep efficiency`: `The percentage of your total time in bed that you actually spend asleep.`
  - `250 mL glasses`: `One standard metric drinking glass (about 8.5 fl oz), used here as an everyday visual.`

---

## 7. Phase F Expandable Card Explainers (`src/data/metricExplainers.ts`)

All 20 Dashboard `MetricCard`s read their expanded explainer copy from `getMetricExplainer(id, ctx)`. Ranges come directly from `CLINICAL_THRESHOLDS` / `getBodyFatAgeBand`, and metrics without clinical bands are marked **Informational only** or **Personal estimate**.

| Metric ID | Usual Range / Estimate Label | Pip Line | Review Flag |
|---|---|---|---|
| `bmi` | `18.5–24.9` (standard) / `18.5–22.9` (adjusted by background) | A quick weight-to-height ratio — it can't tell muscle from fat on its own. | Resolved: `18.5–24.9` / `18.5–22.9` boundaries. |
| `body-fat` | Age & sex band (`±4%` estimate band) | Tape estimates often carry about ±4% wiggle room compared with lab scans — and the margin can be larger for very lean or higher-BMI people. | Resolved. |
| `rfm` | Age & sex band (`±4%` estimate band) | Uses just height and waist — handy to compare alongside the Navy estimate. | — |
| `whr` | `≤ 0.90` (men) / `≤ 0.85` (women) — WHO (2008) sex-specific reference | Looks at body shape balance rather than total weight. | Resolved: matches `≤` in code. |
| `whtr` | Under `0.5` (below `0.4` may be worth checking if expected) | Think of the string test: a common guide is a waist under half your height. | Resolved. |
| `absi` | Informational only (requires age- and sex-specific z-scores) | Tracked for curiosity only — no single cutoff applies without population norms. | — |
| `bri` | Informational only (cutoffs vary across populations) | Another way to picture waist-to-height proportion — informational only. | — |
| `rhr` | `60–100 bpm` (usual resting range for most adults) | Most adults sit between 60 and 100 bpm at rest. Fit people are often lower. Morning readings under calm conditions compare best. | Resolved (`81–100`: upper end of usual; `< 60`: common in fit people, check in if dizzy/faint). |
| `mhr` | Personal estimate (`±10–12 bpm` individual variation; no healthy cutoff) | Everyone's true ceiling differs a bit, so treat this as a rough guidepost. | — |
| `thr` | Personal estimate (depends on age, method, and chosen effort) | The talk test during exercise is always a good companion to these numbers. | — |
| `blood-pressure` | Below `120/80 mmHg` (AHA/ACC 2017 adult resting reference) | A single reading can wobble — calm, repeated morning averages give clearer context. | Check `< 120/80 mmHg` AHA/ACC normal reference wording. |
| `vo2max` | Personal estimate (uses estimated Max HR; wide individual uncertainty) | A rough ballpark only — lab testing is the only way to measure true VO₂max. | — |
| `bmr` | Personal estimate (depends on weight, height, age, and sex) | Simply what your body uses to keep everything ticking before you even move. | — |
| `tdee` | Personal estimate (`±10%` day-to-day variation) | Real days naturally wobble around this number — it's a starting guide, not a strict budget. | — |
| `lean-mass` | Personal estimate (depends on body size and body fat estimate) | Includes muscle, bone, organs, and water — not just skeletal muscle. | — |
| `protein` | Personal estimate (general adult RDA starts at `0.8 g/kg` / `~0.36 g/lb`; varies by age and training) | A flexible daily range rather than a number you need to hit to the gram. If you have kidney disease, check protein targets with your clinician first. | Resolved. |
| `water` | Personal estimate (no universal healthy cutoff; thirst and climate vary) | A friendly hydration guide — plain thirst and daily routine are helpful cues too. If you've been told to limit fluids (for example with heart, kidney or liver conditions), follow your clinician's advice. | Resolved. |
| `steps` | `≥ 6,000` (`60+`) / `≥ 8,000` (under `60`) | Every extra 1,000 steps adds up — no need for all-or-nothing targets. Steps aren't the only way to count movement. | Resolved. |
| `sleep` | `≥ 85%` of time in bed asleep | Pairs best with total sleep hours (about 7–9 hours for adults 18–64; about 7–8 hours for many adults 65+). | Resolved. |
| `ipf-gl` | Sport score, not a health metric | Purely a strength-sport comparison number — nothing to do with medical health. | — |

---

## Open questions for the clinician

All prior open questions (RHR `60–100 bpm` and protein kidney caveat) are resolved and synced across code and packet. Remaining item for clinician sign-off: BP `< 120/80 mmHg` reference wording in Section 7. *(Note: age cutoffs intentionally differ by source — steps `60+` per Paluch et al. 2022, sleep `65+` per adult sleep duration guidance, and older-adult BMI `70+` per malnutrition-risk guidance. Resting HR `81–100 bpm` returns status `"optimal"`, never `"warning"`.)*

---

## 8. Phase G What-If Playground Copy (`src/components/dashboard/WhatIfPlayground.tsx` & `pipCopy.ts`)

| Element | Copy | Review Flag |
|---|---|---|
| Playground header | `Explore what changes` · `Just playing, nothing is saved` | Check framing: purely exploratory, no goal/target wording. |
| Playground subtext | `Slide any input to see how your cards, hero, and charts move together. Summary notes and tips stay on your recorded numbers.` | Check that keeping Summary & Tips on recorded numbers is clear. |
| Pip exploring line (`PIP_HERO_LINES.exploring`) | `Just exploring: here's how your numbers move together when you try different inputs.` | Check neutral tone while sliders are active. |
| Explored low-weight guard note | `There's no need to push these numbers lower — these ranges are only here for calm curiosity. Talking to a clinician or someone you trust can help.` | Check non-alarming low-weight wording when exploring downward. |
| Delta readout | `Recorded: {recorded} → Exploring: {current} ({+/-diff})` | Check neutral delta phrasing (no `"lose"` / `"improve"` / `"goal"`). |
| `"What moved"` strip | `What moved: {label} {recorded} → {effective} ({+/-diff})` | Check neutral live strip (no good/bad delta colours). |
| Changed-card badge | `Playing` | — |

---

## 9. Phase H Step 9a Views, Filters, Compare & Body Map Copy

| Element | Copy | Review Flag |
|---|---|---|
| `"Worth a peek"` filter tooltip | `Includes clinician-chat items` | Check that grouping `warning` and `risk` under this filter is clear. |
| Active filter count | `Showing {N} of {M} metrics` | — |
| Empty filter state | `No recorded metrics match this filter right now.` | — |
| Compare replacement announcement | `Replaced {oldTitle} with {newTitle}` | — |
| Compare shared range bar label | `Each dot shows where that number sits within its own usual range. The numbers use different units.` | Check clarity that different units are normalized only to each metric's own display range. |
| Body Map — Height marker note | `Full standing height — paired with weight for BMI and with waist for WHtR and body shape.` | — |
| Body Map — Waist (WHO) marker note | `Measured midway between your lowest rib and hip bone (WHO spot) — feeds WHR, WHtR, ABSI, and BRI.` | — |
| Body Map — Hip marker note | `Measured around the widest part of your hips — paired with waist for Waist-to-Hip Ratio and Navy body fat.` | — |
| Body Map — Missing required data | `Add your {height / waist (WHO)} in Waist Ratios to see how your measurements map onto your silhouette.` | — |
| Body Map — Missing hip note | `Hip not added yet — add it in Waist Ratios to show the hip marker.` | — |

---

## 10. Phase I Step 9b-1 Units Toggle & Exports Copy

| Element | Copy | Review Flag |
|---|---|---|
| Unit toggle | `Metric` / `Imperial` | In-memory only (not persisted). |
| Export menu — playground caveat | `Exports use your recorded numbers, not what-if values.` | Shown when playground sliders are active. |
| Copy my numbers header | `FitFocus numbers v1` | — |
| Copy my numbers footer | `Estimates only. Keep this somewhere private.` | — |
| Copy confirmation (`aria-live`) | `Copied recorded numbers to clipboard.` | — |
| Copy fallback message | `Could not copy automatically — try Download as image instead.` | — |
| PNG image title & footer | `My FitFocus numbers` · `General wellness estimates, not medical advice.` | No date, name, or identifier. |
| Protein explainer (Imperial) | `Personal estimate (general adult RDA starts at ~0.36 g/lb; varies by age and training; check with your clinician if you have kidney disease)` | Matches `0.8 g/kg ≈ 0.36 g/lb` baseline and kidney caveat. |
| Water glass tooltip | `One standard 250 mL drinking glass (about 8.5 fl oz), used here as an everyday visual.` | — |

---

## 11. Phase J Step 9b-2 Paste Numbers Copy

| Element | Copy | Review Flag |
|---|---|---|
| Empty dashboard link | `Have numbers from last time? Paste them` | — |
| Dialog subtitle | `For this visit only. Nothing is saved or sent.` | — |
| Dialog intro | `Paste text copied from FitFocus (FitFocus numbers v1). Calculated values are ignored and recalculated.` | — |
| Under-18 notice | Reuses `SAFETY_COPY.ageGateTitle` / `SAFETY_COPY.ageGateBody` + `Nothing from this paste will be imported, calculated, or stored.` | Blocks import completely. |
| Adult confirmation | `I confirm I'm 18 or older. These are adult formulas and estimates only.` | Required before `"Use these numbers"`. |
| Replace confirmation | `Replace your current numbers? Press "Use these numbers" again to confirm.` | — |
| Loaded banner | `Loaded from pasted numbers` · `Undo` | — |

---

## 12. Phase K Step 9c Polish, Celebration & Copy Depth Strings (3 new strings)

| Element | Copy | Review Flag |
|---|---|---|
| All-tools-tried celebration banner | `You've explored all {N} tools. Nice curiosity!` | Shown only when user completes the final calculator themselves (never from paste). |
| Copy depth toggle | `Explain it simply` / `Show me the detail` | In-memory only; status & safety wording stays visible in both modes. |
| String test — Simple caption line | `{waist} vs {halfHeight} half height ({comparison}).` | Full caption remains readable to assistive technology via `sr-only`. |

---

## 13. Safety Copy & Blood Pressure Crisis Strings (`safetyGuards.ts` & `clinicalExplorers.ts`)

| Element | Verbatim Copy |
|---|---|
| Symptom banner (urgent) | `Chest pain, severe breathlessness, or fainting? Call your local emergency number.` |
| Symptom banner (non-urgent) | `New breathlessness, palpitations, or unexplained weight loss? Skip the calculator and talk to a clinician.` |
| Under-18 notice (`ageGateTitle` / `ageGateBody`) | `Made for adults 18+` — `These adult formulas don't apply under age 18 — growing bodies follow different growth curves and ranges. If you're checking for someone under 18, a paediatrician or family clinician is the best guide.` |
| Pregnancy / breastfeeding | `Body composition, BMI, waist, calorie, heart rate target, and fluid formulas are not calibrated for pregnancy or postpartum changes.` |
| Beta-blockers / rate-limiting CCBs | `Heart rate zones and resting HR numbers can be blunted — perceived exertion (how hard it feels) is a better guide.` |
| Older adults (70+) | `A BMI below ~22 may deserve a closer look, and muscle-preserving protein/strength matter more.` |
| Athletes & heavy strength training | `Higher muscle mass can push BMI up while resting heart rate and body fat sit low — look at waist ratios alongside BMI.` |
| Heart failure, kidney disease, or oedema | `Fluid retention shifts weight and circumference; always follow your clinician's fluid and weight targets.` |
| Low-weight support note | `There's no need to push these numbers lower. Every body has a different baseline, and if food, weight, or exercise feels heavy right now, talking to a clinician or someone you trust can help.` |
| BP crisis (`≥ 180 / ≥ 120` OR rule, with symptoms) | `A top number of 180 or higher, or a bottom number of 120 or higher, is very high. With chest pain, shortness of breath, back pain, numbness, weakness, vision changes, or trouble speaking, call your local emergency number right away.` |
| BP crisis (`≥ 180 / ≥ 120` OR rule, no symptoms) | `A top number of 180 or higher, or a bottom number of 120 or higher, is very high. Rest quietly for 5 minutes and recheck using a properly fitted cuff with your arm supported and relaxed while seated. If still this high without symptoms, call a clinician promptly.` |
| BP lower than usual (`< 90 / < 60`) | `Your reading is lower than usual. Some people sit here naturally, but if you feel faint, dizzy, or lightheaded, talk to a clinician.` |
| Human disclaimer | `FitFocus shares general wellness estimates for curiosity — not medical advice or a diagnosis. Check in with a clinician for personal health decisions.` |

---

## 14. Health Summary & Actionable Tips (`SummaryContent.tsx` & `useTips.ts`)

- **Confirmed absent:** Zero `"composite risk"` wording remains anywhere. Weight/movement tip (`weight-management`) is suppressed whenever `isLowWeightOrLowFat` is `true`. BP Stage 2 (`≥ 140/90`) maps directly to `status: "risk"` (`"Worth a chat with a clinician"`). BP Stage 1 (`130–139 / 80–89`) maps to `"warning"` (`"Worth a peek"`) with *"Repeat readings on different days help confirm this."*
- **Health Summary (`SummaryContent.tsx`):**
  - Low-weight / low-fat guard: uses `SAFETY_COPY.lowWeightSupportTitle` & `SAFETY_COPY.lowWeightSupportBody`.
  - Older adult (`70+`) BMI `< ~22`: `For adults over 70, a BMI of {val} kg/m² (below ~22) may deserve a closer look. Check in with your clinician.`
  - BMI usual: `Your BMI of {val} kg/m² sits right in the usual adult range. Pair it with Waist-to-Height Ratio for fuller context.`
  - BMI below usual: `Your BMI of {val} kg/m² sits below the usual adult range. If this isn't your normal baseline, checking in with a clinician can help.`
  - WHtR / WHR / BRI / Body Fat: generated dynamically from shared status helpers (`getWHtRDescription`, `getWHRDescription`, `getBRIDescription`, `getBodyFatAgeBand`).
- **Actionable Tips (`useTips.ts`):**
  - `weight-management` (hidden when `isLowWeightOrLowFat`): `Gentle movement & nourishment` — `Small, sustainable habits — like adding a daily walk and balanced meals — support steady energy without harsh restriction.`
  - `hydration`: `Daily hydration` — `Your weight-based guide is about {L} L a day — not a strict target. Plain thirst helps guide you, and if you've been told to limit fluids, follow your clinician's advice.`
  - `general-wellness` (hidden when `isLowWeightOrLowFat`): `Steady movement` — `Regular physical activity of 150+ minutes per week supports overall health and well-being. Start gently if you're new to exercise, and check with a clinician first if you have a heart condition or symptoms.`
- **Resting HR `> 100` (`fitness.ts`):** `Elevated resting rate (> 100 bpm at true rest — recheck at rest; caffeine, fever, stress, thyroid, anaemia, or meds can raise it. If it stays high or you feel unwell, talk to a clinician)`
- **Playground minimums (`whatIfPlayground.ts`):** Weight slider bounded to `±10%` of recorded weight with a hard floor of `40 kg` (`min 45 cm` for waist), and hidden entirely for under-18 or low-weight/low-fat users.
