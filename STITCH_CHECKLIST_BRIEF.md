# OpenBox Check – Stitch Checklist Screen Brief

Use this doc with Stitch so it can build the **checklist screen** (`/checklist`) that matches the app. The screen shows one verification step at a time; users tap **Done** or **Problem** and move to the next step until they reach the report.

---

## 1. Page URL and query params

**Base route:** `/checklist`

**Query parameters (all required for a valid checklist):**

| Param     | Description                    | Example values |
|----------|--------------------------------|----------------|
| `brand`  | Brand name                     | `Apple`, `Samsung`, `OnePlus`, `Xiaomi` |
| `model`  | Template key (URL-safe, for lookup) | `iphone+15`, `s23+ultra`, `oneplus+12`, `xiaomi+14` |
| `product`| Display name for the device    | `Iphone+15`, `S23+Ultra`, `OnePlus+12`, `Xiaomi+14` |
| `type`   | Checklist type                 | `basic` or `advanced` |

**Example URLs:**

- Apple, basic:  
  `http://localhost:3000/checklist?brand=Apple&model=iphone+15&product=Iphone+15&type=basic`
- Samsung, advanced:  
  `http://localhost:3000/checklist?brand=Samsung&model=s23+ultra&product=S23+Ultra&type=advanced`
- OnePlus, basic:  
  `http://localhost:3000/checklist?brand=OnePlus&model=oneplus+12&product=OnePlus+12&type=basic`
- Xiaomi, advanced:  
  `http://localhost:3000/checklist?brand=Xiaomi&model=xiaomi+14&product=Xiaomi+14&type=advanced`

Stitch should design one checklist layout that works for **any** `brand` + `model` + `product` + `type`; only the step count and labels change.

---

## 2. Total steps per variant (for layout and progress)

Steps are shown **one per screen**. Total steps depend on **brand** (for basic) and **type** (basic vs advanced).

### 2.1 Basic checklist – steps per brand

| Brand   | Sections | Total steps | Section breakdown |
|---------|----------|-------------|--------------------|
| **Apple**  | 4 | **12** | Packaging (3), Identity/IMEI (2), Hardware (4), Accessories (3) |
| **Samsung**| 4 | **13** | Packaging (3), Identity/IMEI (2), Hardware (4), Accessories (4) |
| **OnePlus**| 4 | **13** | Packaging (3), Identity/IMEI (2), Hardware (4), Accessories (4) |
| **Xiaomi** | 4 | **13** | Packaging (3), Identity/IMEI (2), Hardware (4), Accessories (4) |

So for **basic**: total steps are **12 (Apple)** or **13 (Samsung, OnePlus, Xiaomi)**.

### 2.2 Advanced checklist

- **Basic** steps (same as above: 12 or 13) **plus** AI-generated sections for: **Camera**, **Speaker**, **Display**, **Battery/charging**.
- Advanced adds **4 sections**, with **2–4 steps per section** → about **8–16 extra steps**.
- **Total steps (advanced):** roughly **20–29** (e.g. Apple basic 12 + 8–16 ≈ 20–28; Samsung 13 + 8–16 ≈ 21–29).

For Stitch: support a **variable total** (e.g. 12–29); the UI uses a **progress bar** like “Step 5 of 13” or “Step 15 of 24”.

---

## 3. Step and section structure (data for Stitch)

Each **step** has:

- **id** – unique string (e.g. `pkg-seal`, `id-imei-box`, `hw-screen`)
- **title** – short label (e.g. “Box seal is intact”, “Screen condition”)
- **description** – optional one-line how-to or context
- **category** – one of: `packaging`, `identity`, `hardware`, `accessories`, `camera`, `speaker`, `display`, `battery`
- **critical** – optional boolean; when true, show “Why this matters” (expandable)
- **source** – `static` (basic) or `ai` (advanced-only steps)

Categories are shown as badges; “identity” is displayed as **“Identity / IMEI”**.

Each **section** has:

- **id** – e.g. `packaging`, `identity`, `hardware`, `accessories`, `camera`, `speaker`, `display`, `battery`
- **title** – e.g. “Packaging check”, “Identity / IMEI & serial”, “Hardware check”, “Camera check”
- **description** – optional
- **steps** – array of steps above

Steps are shown in order: all sections in sequence, one step per “screen” (card).

---

## 4. UI structure (what Stitch should build)

### 4.1 Sticky header

- **Line 1:** Device display name (from `product`) + brand (e.g. “Iphone 15 · Apple”). Optional: **Badge** “Basic” or “Advanced” (from `type`).
- **Line 2:** **Progress bar** – “Step X of Y” (e.g. “Step 3 of 12”), with a visual progress indicator (e.g. bar or dots).

### 4.2 Main content (scrollable)

- **One step per view** (one card per step):
  - **Category badge** – e.g. “Packaging”, “Identity / IMEI”, “Hardware”, “Camera”.
  - **Step title** (e.g. “Box seal is intact”).
  - **Step description** (if present).
  - **“Why this matters”** – optional expandable (e.g. `<details>`) for steps marked critical; short line like “This check helps avoid accepting a damaged or mismatched device.”
- **“View all steps”** control – toggles a list of all step titles with:
  - Step number and title
  - Optional indicators: ✔ for done, ❌ for problem
  - Tapping a step jumps to that step (and can close the list)

### 4.3 Sticky footer

- Small link: **“Problem found?”** (opens problem modal).
- Two buttons (touch-friendly, e.g. ≥ 44px height):
  - **✔ Done** – primary; marks step done and goes to next (or to report if last step).
  - **❌ Problem** – secondary/danger style; marks step as problem and goes to next (or to report if last step).

### 4.4 Problem modal (overlay)

- **Title:** “What went wrong?”
- **Optional note:** Text area, placeholder e.g. “Optional – describe the issue”.
- **Actions:** “Cancel” (close without saving) and “Mark as problem & continue” (saves note, marks step as problem, advances like ❌ Problem).

---

## 5. Flow and behaviour (for copy/interactions)

- User lands on `/checklist?brand=…&model=…&product=…&type=…`.
- One step is shown at a time; header shows “Step X of Y”.
- **Done** → next step, or if last step → navigate to **Report**.
- **Problem** (or via modal “Mark as problem & continue”) → same: next step or Report.
- “View all steps” allows jumping to any step; progress and done/problem state should stay in sync in the list.
- After the last step, user is sent to `/report` (summary, copy summary, download image, “Start a new checklist” back to `/verify`).

---

## 6. Quick reference: step counts for Stitch

| Variant        | Total steps |
|----------------|------------|
| Apple + basic  | 12         |
| Samsung + basic| 13         |
| OnePlus + basic| 13         |
| Xiaomi + basic | 13         |
| Any brand + advanced | **Basic steps + 8–16** (variable; e.g. 20–29 total) |

---

## 7. Prompt for Stitch (copy-paste)

Use the following prompt so Stitch can build the checklist screen that matches the app:

```
Build the OpenBox Check **checklist screen** for the route `/checklist` with query params: brand, model, product, type (basic | advanced).

**URL pattern:** /checklist?brand=Apple|Samsung|OnePlus|Xiaomi&model=<url-encoded-model>&product=<url-encoded-display-name>&type=basic|advanced

**Step counts:**
- Basic: Apple = 12 steps; Samsung, OnePlus, Xiaomi = 13 steps each. Sections: Packaging (3), Identity/IMEI (2), Hardware (4), Accessories (3 or 4).
- Advanced: same basic steps + 4 extra sections (Camera, Speaker, Display, Battery) with 2–4 steps each → total about 20–29 steps. Progress bar must support variable total (e.g. "Step 5 of 13" or "Step 18 of 24").

**Layout (mobile-first, one step per screen):**
1. **Sticky header:** Device name + brand, Basic/Advanced badge, progress bar (current step / total).
2. **Main:** Single step card: category badge (Packaging, Identity/IMEI, Hardware, Accessories, Camera, Speaker, Display, Battery), step title, optional description, optional expandable "Why this matters" for critical steps. Below: "View all steps" toggle that shows a list of all steps (number, title, done/problem indicators); tap to jump to that step.
3. **Sticky footer:** "Problem found?" link, then two buttons: "✔ Done" (primary) and "❌ Problem" (secondary/danger). Both ≥ 44px height.
4. **Problem modal:** Title "What went wrong?", optional text area for notes, "Cancel" and "Mark as problem & continue". Tapping overlay closes modal.

**Step data shape (for reference):** Each step has id, title, optional description, category (packaging|identity|hardware|accessories|camera|speaker|display|battery), optional critical flag. Sections: Packaging check, Identity/IMEI, Hardware check, Accessories check; for advanced add Camera check, Speaker check, Display check, Battery/charging.

**Behaviour:** Done → next step or report; Problem (or modal confirm) → next step or report. After last step, navigate to /report. Design so the same UI works for any brand (Apple, Samsung, OnePlus, Xiaomi) and type (basic or advanced); only step count and labels change. Match the existing app’s styling (neutral background, primary buttons, danger for Problem, clear typography) and ensure touch targets are at least 44px.
```

---

Use this brief so Stitch’s checklist screen matches the app’s step counts, URL pattern, layout, and behaviour for all brands and both basic and advanced types.
