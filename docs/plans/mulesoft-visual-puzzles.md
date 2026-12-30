# MuleSoft Visual Puzzles — Beta Feature Roadmap

> **Status:** Planning  
> **Created:** 2026-12-29  
> **Fits into:** Horizon 2 (Differentiation) of the product roadmap — this is
> the "things no other platform can offer" tier, because no DataWeave practice
> site teaches the *integration context* DataWeave lives inside.

---

## The idea in one paragraph

A new section — **MuleSoft Lab** (beta) — with visual, interactive puzzles that
teach MuleSoft beyond DataWeave syntax. Connectors, flows, error handling
strategies, and runtime behaviour as drag/drop, multiple-choice, and
visual-debugging exercises. The differentiator: *you learn DataWeave in context*,
not in isolation, which is what real MuleSoft work demands and certification exams
test.

---

## Why this matters

1. **Certification gap.** MCD Level 1 & 2 test connectors, flow design, error
   scopes, and API-led architecture — not just DataWeave transforms. DWCode
   currently covers only the DataWeave slice.
2. **No competitor does this.** Trailhead has text quizzes. Anypoint has docs.
   Nobody has *interactive visual puzzles* for MuleSoft flow design.
3. **Stickiness.** Visual puzzles are fast to attempt (30s–3min), easy to share
   ("can you solve this?"), and naturally viral in MuleSoft Slack/Discord
   communities.
4. **Widens the funnel.** Some MuleSoft developers rarely write DataWeave but
   constantly design flows. This brings them in.

---

## Puzzle categories

### 1. 🔌 Connector Identification

**Format:** Visual card showing a scenario → pick the right connector(s).

| Example | Answer |
|---|---|
| "Read rows from a Postgres table every 5 minutes" | Database connector (Select), Scheduler |
| "Post a Salesforce record when a file lands in S3" | Amazon S3 (On New Object), Salesforce (Create) |
| "Expose a REST API that validates input against a RAML spec" | HTTP Listener, APIkit Router |

**Variants:**
- **Pick the connector** — given a scenario, choose from 4–6 options
- **Pick the operation** — connector is known, choose the right operation
  (Upsert vs Create, On New Object vs On New/Updated)
- **Spot the wrong one** — a flow diagram with one connector that doesn't
  belong or is misconfigured

**Data model:** Each puzzle has `scenario`, `distractors[]`, `correctAnswer`,
`explanation`, `tags[]` (connector names, cert objective), `difficulty`.

---

### 2. 🔀 Flow Builder

**Format:** Drag-and-drop flow assembly. Given a requirement, arrange
processors in the right order.

| Example |
|---|
| "Build a flow that reads from an HTTP listener, validates the payload with DataWeave, transforms it, calls a Salesforce upsert, and returns the result or a custom error." |
| Given blocks: HTTP Listener, Transform Message, Validation, Salesforce Connector (Upsert), Set Payload (error), Choice Router, Logger |
| Correct order: HTTP Listener → Validation → Transform → Salesforce Upsert → (error scope) → Set Payload + Logger |

**Variants:**
- **Arrange the flow** — all blocks given, put them in order
- **Fill the gap** — flow shown with 1–3 missing slots, pick from options
- **Split the flow** — given a monolithic flow, break it into sub-flows/API-led
  layers (Experience/Process/System)

**Visual:** A horizontal or vertical lane (like Mule flow XML rendered visually).
Components are draggable cards with icons. Connections snap into place. Wrong
placements show a red highlight with an explanation.

---

### 3. 🐛 Flow Debugging

**Format:** A complete flow diagram + an error message or wrong output.
Identify the broken component and explain/fix it.

| Example |
|---|
| Flow: HTTP → Transform → Database Insert. Error: `MULE:CONNECTIVITY`. Where's the problem? |
| Answer: Database connector — connection config is wrong or DB is unreachable. The Transform ran fine (it would throw `MULE:EXPRESSION` or `WEAVE:*`). |

**Variants:**
- **Identify the error source** — given error type, point to the component
- **Pick the error handler** — given an error, choose the right error handling
  strategy (On Error Continue vs Propagate, Try scope vs flow-level)
- **Fix the config** — a connector's config panel (visual) with one wrong
  setting; spot and correct it
- **Trace the payload** — given input, trace what the payload looks like after
  each processor; spot where it goes wrong

---

### 4. 🧩 Output Prediction

**Format:** Given a visual flow + input payload → predict the output at a
specific point. The DataWeave in Transforms is shown.

| Example |
|---|
| Input: `{"name": "Alice", "orders": [100, 200]}` |
| Flow: Transform 1 (maps to XML) → Transform 2 (filters orders > 150) → Set Variable |
| Q: What does the `orders` variable contain after the flow? |

**Variants:**
- **What's the output?** — full flow, predict final payload (multiple choice)
- **What type is it?** — predict `application/json` vs `application/xml` vs
  `application/java` after a chain of transforms
- **Will it compile?** — a flow with DataWeave that may or may not have a type
  mismatch; binary yes/no with explanation
- **What's in the variable?** — flows that use Set Variable / Set Payload;
  predict the Mule event's state

---

### 5. 🏗️ Architecture Puzzles

**Format:** Given a business requirement, design the API-led connectivity
architecture.

| Example |
|---|
| "An e-commerce company needs: mobile app + web app to browse products, with data from SAP (inventory) and Salesforce (customer records), and all orders go to a Kafka topic for downstream processing." |
| Design the Experience / Process / System layers and name the APIs. |

**Variants:**
- **Layer assignment** — given 6 APIs, drag each into the correct layer
- **API naming** — given a system diagram, name the APIs correctly
- **Spot the anti-pattern** — a "point-to-point" architecture; identify what
  should be refactored into API-led

---

### 6. 🔐 Error Handling Puzzles

**Format:** Given a flow and a failure scenario, choose or build the error
handling strategy.

| Example |
|---|
| Flow calls 3 external systems. System B sometimes times out. Requirement: if B fails, skip it, log the failure, continue with Systems A and C results. |
| Correct: Wrap B in a Try scope with On Error Continue; log in the error handler; the main flow continues. |

**Variants:**
- **Choose the strategy** — On Error Continue, Propagate, Try, or Global handler
- **Build the error scope** — drag error handler blocks into a flow
- **What error type?** — given a failure scenario, predict the Mule error type
  (`MULE:CONNECTIVITY`, `HTTP:TIMEOUT`, `MULE:EXPRESSION`, etc.)
- **Retry or fail?** — when to use Until Successful vs Try

---

## Where this lives in the app

```
/mulesoft-lab              ← landing page, beta badge
/mulesoft-lab/connectors   ← connector identification puzzles
/mulesoft-lab/flows        ← flow builder (drag & drop)
/mulesoft-lab/debugging    ← flow debugging
/mulesoft-lab/predict      ← output prediction
/mulesoft-lab/architecture ← API-led design puzzles
/mulesoft-lab/errors       ← error handling puzzles
```

**Navigation:** A new top-level link in the navbar — "MuleSoft Lab (Beta)" — or
under the existing "More" menu initially.

---

## Implementation phases

### Phase 0 — Data model & static puzzles (1–2 weeks)

- Design the puzzle schema in `@dwcode/shared` (puzzle types, difficulty, scoring,
  tags mapped to MCD objectives)
- Server model + API endpoints: CRUD for puzzles, submit answer, track progress
- Seed 15–20 hand-written puzzles across all 6 categories (3–4 each)
- No drag-and-drop yet; multiple-choice only

**Delivers:** A working `/mulesoft-lab` with text+image-based puzzles. Enough
to validate interest.

### Phase 1 — Visual flow renderer (2–3 weeks)

- Build a `<FlowDiagram>` component that renders a Mule flow from a JSON
  definition: processors as cards, arrows between them, error scopes as containers
- Read-only first — used in Debugging, Output Prediction, and Architecture puzzles
  as the visual context for the question
- Component library for Mule processors: HTTP, Database, Salesforce, Transform,
  Logger, Choice, Scatter-Gather, Try, Set Variable/Payload, etc.
- Light/dark theme, responsive (but designed for desktop — nobody builds flows
  on mobile)

**Delivers:** Puzzles now show actual flow diagrams instead of text descriptions.

### Phase 2 — Interactive drag-and-drop (2–3 weeks)

- Make `<FlowDiagram>` interactive: drag components from a palette into slots
- Snap validation: some components can only go in certain positions (e.g., a
  Listener must be first)
- Used for Flow Builder and Error Handling puzzle types
- Scoring: correct placement + order + bonus for first attempt

**Delivers:** The flagship interactive experience — visual flow building.

### Phase 3 — Connector deep-dives (1–2 weeks)

- Each connector gets a reference card: what it does, common operations, config
  gotchas, related connectors
- Link puzzles to connector cards: "Learn more about this connector"
- Link to relevant MuleSoft documentation
- Cross-link with existing DataWeave problems: "Practice the transform for
  this connector's output"

**Delivers:** Educational depth, not just quiz mechanics.

### Phase 4 — Certification mapping & progress (1–2 weeks)

- Map every puzzle to MCD Level 1/2 exam objectives
- Per-objective readiness radar (extends existing `<SkillRadar>`)
- "MCD Prep Mode" — a guided sequence of puzzles + DataWeave problems that
  covers every exam objective
- Progress persistence, streak integration with existing engagement system

**Delivers:** The direct exam-prep value proposition.

### Phase 5 — Community & generation (ongoing)

- Community-submitted puzzles behind moderation (extends existing contribution
  flow)
- AI-assisted puzzle generation from MuleSoft docs (with mandatory human review,
  per existing roadmap philosophy)
- "Puzzle of the day" in the daily challenge rotation
- Shareable puzzle links for social/community sharing

---

## Scoring & difficulty

Reuse `@dwcode/shared` difficulty tiers (Easy/Medium/Hard/Expert) with the same
coin rewards. Add puzzle-specific scoring:

| Factor | Points |
|---|---|
| Correct answer | Base (5 / 10 / 20 / 30 by difficulty) |
| First attempt | +50% bonus |
| Under time (varies by puzzle) | +25% bonus |
| Streak (3+ correct in a row) | +10% per streak step |

Puzzles contribute to the user's overall score, rank, and skill radar — but in a
separate "MuleSoft Integration" skill axis, distinct from the DataWeave axes.

---

## Technical decisions to make

| Decision | Options | Recommendation |
|---|---|---|
| Flow diagram library | Custom SVG, React Flow, Mermaid | **React Flow** — it handles drag-and-drop, zoom/pan, and custom node types out of the box. Mermaid is read-only. Custom SVG is too much work. |
| Puzzle storage | MongoDB collection | Same DB, new `puzzles` collection — same pattern as problems |
| Images for connectors | SVGs inline, sprite sheet, MuleSoft icon set | **Inline SVGs** in a component library — keeps them themeable and doesn't depend on MuleSoft's CDN |
| Client or server grading | | **Server-side** for scored puzzles (same as DataWeave problems — the answer is a secret). Client-side OK for unscored "practice" mode. |
| Beta gating | Feature flag, URL-based, auth-gated | **URL + visual beta badge** — no gate; let everyone try it. Beta badge manages expectations. |

---

## What this is NOT

- **Not a Mule runtime simulator.** We don't execute actual Mule flows. The
  puzzles are about *understanding* — connector choice, flow design, error
  strategy, payload prediction — not running XML configs.
- **Not Anypoint Studio.** We don't replicate the full IDE. The flow builder is
  a learning tool with constrained, puzzle-specific palettes.
- **Not a replacement for DataWeave practice.** It complements it. DataWeave
  problems stay the core; this widens the platform's coverage of MuleSoft.

---

## Success metrics

| Metric | Target (3 months post-launch) |
|---|---|
| Weekly users attempting ≥1 puzzle | 15% of active users |
| Puzzle completion rate | >60% (if lower, puzzles are too hard or unclear) |
| Return rate (users who come back for more puzzles) | >40% W1 retention |
| Community shares (shared puzzle links) | >50/week |
| MCD prep mode starts | Tracking — this is the leading indicator for paid conversion |

---

## Open questions

1. **Naming:** "MuleSoft Lab" vs "Integration Lab" vs "Flow Lab" vs something
   else? "MuleSoft" in the name is good for SEO but could attract trademark
   attention.
2. **Priority vs other H2 items:** This competes with certification prep (H2.1)
   for time — but it *feeds into* cert prep, so they're complementary. Ship the
   static puzzles (Phase 0) early and let them grow alongside cert work.
3. **Connector icon licensing:** MuleSoft connector icons may be trademarked.
   Use generic/custom icons with the connector *name*, or investigate whether
   MuleSoft's community license covers educational use.
4. **Flow JSON schema:** Define a minimal schema for representing Mule flows as
   JSON (for the renderer). Don't try to match Mule XML 1:1 — keep it
   pedagogical, not production-accurate.
