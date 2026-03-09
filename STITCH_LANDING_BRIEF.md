# OpenBox Check – Stitch Landing Page Brief

Use this doc with Stitch (and the 4 screen references you provided) to design a **crazy, animated, interactive landing page** that is **fully mobile-first** and accurately reflects the product. The last section is a **verification checklist** so we can confirm the design works with the app.

---

## 1. What OpenBox Check Is

- **One-liner**: A free, ~30-second guided checklist to verify used or open-box phones **before you buy or accept delivery**.
- **Problem**: People get scammed or get faulty devices on OLX, Facebook Marketplace, local sellers, Amazon open-box, etc. They don’t know what to check.
- **Solution**: User enters their phone model (e.g. “iPhone 15”, “S23 Ultra”). We show a **short, step-by-step checklist** (packaging, IMEI/identity, hardware, accessories). They tap **Done** or **Problem** per step. At the end they get a **shareable verification report** (copy summary / download image) to show the seller or keep for records.
- **No sign-up**, no account. Works in the browser; optional **Advanced (AI)** checklist needs internet.

---

## 2. The Four Screens (Flow After Landing)

So Stitch understands the full journey and can match tone/flow:

| # | Screen    | Route     | What happens |
|---|-----------|-----------|----------------------------------------------------------------|
| 1 | **Landing** | `/`      | Hero, value prop, “How it works”, CTA → start verification. *(This is what Stitch is designing.)* |
| 2 | **Verify**  | `/verify` | “What phone are you checking?” — search input, quick brand chips (Apple, Samsung, OnePlus, Xiaomi), Basic vs Advanced (AI) toggle, **“Start checklist”** button. |
| 3 | **Checklist** | `/checklist` | One step per screen: card with check title, short description, “Why this matters” (optional). Sticky header (device name, progress bar), footer: **✔ Done** / **❌ Problem**. “View all steps” to jump. At the end → Report. |
| 4 | **Report**   | `/report` | Summary card (device, “Looks OK” or “Issues detected”, passed/issues counts). **Copy summary** + **Download image**. If issues: “Recommendation” section with advice. **“Start a new checklist”** → back to Verify. |

Landing must lead clearly into **Screen 2** via a single primary CTA (e.g. “Verify this phone” or “Start checking”) that goes to **`/verify`**.

---

## 3. User Flow (End-to-End)

```
Landing (/) 
  → tap main CTA 
Verify (/verify): enter phone, pick Basic or Advanced, “Start checklist”
  → Checklist (/checklist): tap through steps (Done / Problem)
  → Report (/report): see summary, copy/download, optionally “Start a new checklist” → /verify
```

- **Landing** is the only page Stitch is redesigning. It must feel **animated, interactive, and mobile-first** while clearly explaining this flow.

---

## 4. Landing Page Requirements (For Stitch)

### 4.1 Must-have content

- **Headline**: Convey “verify your phone before buying or accepting delivery” (inclusive of both buying and receiving delivery).
- **Subtext**: ~30-second guided checklist for used and open-box phones.
- **Primary CTA**: One clear button/link that **navigates to `/verify`** (e.g. “Verify this phone”, “Start checking”, “Check your phone”).
- **Trust / context**: Mention it works for OLX, Facebook Marketplace, local sellers, Amazon open-box (short line or small badges).
- **How it works** (3 steps):  
  1) Enter your phone (we tailor the checklist)  
  2) Follow the checks (tap Done or Problem)  
  3) Get a report (shareable summary)

These can be presented in an **animated, interactive** way (e.g. scroll-triggered steps, hover/tap reveals, subtle motion).

### 4.2 Design direction

- **Crazy, animated, interactive**: Use motion (entrance, scroll, micro-interactions), but keep **readability and tap targets** strong on mobile.
- **Mobile-first**:  
  - Layout and hierarchy must work on small screens first (e.g. 320px–430px width).  
  - Touch targets ≥ 44px.  
  - No critical info hidden behind hover-only; support tap.
- **Compatibility**: The landing will live in our Next.js app. Avoid dependencies or interactions that break on mobile (e.g. heavy desktop-only hover states). Prefer CSS animations / lightweight JS.

### 4.3 Technical hook

- The **primary CTA must link to `/verify`**.  
  - In Next.js we use `<Link href="/verify">...</Link>`.  
  - If Stitch outputs static HTML, the href must be **`/verify`** (same origin; no full URL required).

---

## 5. Verification Checklist (Does It Work With the App?)

After Stitch delivers the landing, use this to verify:

- [ ] **Mobile**: Layout and animations look and work on a narrow viewport (e.g. 375px). No horizontal scroll, no cut-off CTA.
- [ ] **Primary CTA**: There is exactly one main action (button/link) that goes to **`/verify`** (path is `/verify`).
- [ ] **Message match**: Headline/subtext align with “verify before buying or accepting delivery” and “~30 second checklist for used and open-box phones.”
- [ ] **How it works**: The 3-step flow (enter phone → follow checks → get report) is visible and understandable.
- [ ] **Trust**: OLX / Marketplace / local sellers / open-box are mentioned (or equivalent).
- [ ] **Performance**: Animations are smooth on a mid-range phone; no blocking or jank.
- [ ] **Integration**: Replacing the current `app/page.tsx` (or embedding Stitch’s block) still allows **TrackPageView** and **MobileShell** (or equivalent) so the app layout and analytics keep working. If Stitch outputs a full page, we’ll wrap or merge with our layout/nav.

---

## 6. Quick Reference: Routes & Copy

| Route       | Purpose                          | Key copy / elements |
|------------|-----------------------------------|---------------------|
| `/`        | Landing (Stitch design)           | Hero, 3 steps, CTA → `/verify`, trust line |
| `/verify`  | Choose phone & checklist type     | Search, brand chips, Basic/Advanced, “Start checklist” |
| `/checklist` | Step-by-step verification       | Progress, step card, Done / Problem |
| `/report`  | Summary & share                   | “Looks OK” / “Issues”, Copy summary, Download image |

Use this brief so Stitch’s output is on-brand, flow-accurate, and **verifiable** against the app. Once the landing is implemented, run through the checklist above to confirm it works with the rest of the flow.
