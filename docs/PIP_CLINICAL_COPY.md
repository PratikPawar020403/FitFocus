# Pip Clinical Copy Review (`charts-phase-b`)

All lines are selected dynamically in `src/utils/calculators/pipCopy.ts` from existing clinical status helpers (`getBMIStatus`, `getBodyFatStatus`, `getRFMStatus`, `getWHRStatus`, `getWHtRStatus`, `getRHRStatus`, `evaluateBloodPressure`, `getStepsStatus`, `getSleepEfficiencyStatus`, `isLowWeightOrLowFat`, `isUnder18Age`). No section shows Pip when no data exists for that section.

---

## 1. Under Hero (`getHeroPipLine`, prefixed with `"Hi, I'm Pip."`)

| Condition | Line |
|---|---|
| Under 18 (`isUnder18` or `age < 18`) | These adult reference ranges aren't tuned for under-18s yet. Take them lightly and check in with a parent, guardian, or clinician if you have questions. |
| Low-weight / low-fat guard (`isLowWeightOrLowFat`) | There's no need to push these numbers lower. If your weight or body fat sits below the usual range unexpectedly, a gentle chat with a clinician can help. |
| Any `"risk"` status + at least one `"optimal"` status | Some of your numbers sit in the usual range, while one or two are worth a chat with a clinician. Bring these along next time you check in — estimates are just a starting point. |
| Any `"risk"` status (no `"optimal"` statuses) | A few of your recorded numbers sit outside the usual range and may be worth a chat with a clinician. Estimates are only a snapshot, so context always comes first. |
| BMI `"optimal"` & WHtR not `"optimal"` | Your weight sits in the usual range for your height, while your waist measurement is worth a peek. Checking both together gives a fuller picture than weight alone. |
| BMI not `"optimal"` & WHtR `"optimal"` | Your waist sits in the usual range even though BMI is a little higher. Muscle mass or a larger frame can nudge BMI up on its own. |
| Any `"warning"` status (no `"risk"`) | Most of your recorded numbers look steady, with one or two worth getting curious about. Small, everyday habits usually matter more than any single reading. |
| All banded metrics `"optimal"` | The numbers you've recorded so far sit right in their usual ranges. Keep doing what feels sustainable — numbers are here to inform, never to grade you. |
| Only `"neutral"` / tracked metrics | These estimates give you a calm snapshot to explore at your own pace. Add a couple more tools whenever you're curious. |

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
