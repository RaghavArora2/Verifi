# Stitch export – Generated Screen project

**Project:** Generated Screen (ID: 4728197056562101349)

## Screens & files

### 1. Generated Screen (Landing)
**Screen ID:** `16953398e146450abded86829809f3dc`

| File | Description |
|------|-------------|
| `screen-16953398e146450abded86829809f3dc.png` | Screenshot (may be thumbnail resolution) |
| `screen-16953398e146450abded86829809f3dc.html` | Full HTML/CSS/JS landing page code |

### 2. Verify Phone - Consistent Design
**Screen ID:** `bac8750a9e514ca9aececc6f84b09382`

| File | Description |
|------|-------------|
| `verify-phone-consistent-bac8750a9e514ca9aececc6f84b09382.png` | Screenshot (verify screen) |
| `verify-phone-consistent-bac8750a9e514ca9aececc6f84b09382.html` | Full HTML/CSS/JS verify page code (dark theme, hero-gradient, glass-card, brand colors) |

## Screen 1 details (Landing)

- **Title:** Generated Screen  
- **Device:** MOBILE (780×4870 px design)  
- **Content:** OpenBox Check landing – dark theme, hero, “How it works”, CTAs to `/verify`

## Screen 2 details (Verify)

- **Title:** Verify Phone - Consistent Design  
- **Device:** MOBILE (780×2754 px design)  
- **Content:** Verify page – dark theme, back nav, “What phone are you checking?”, search, brand chips, Basic/Advanced toggle, “Start checklist” CTA

## HTML summary

- **Title:** OpenBox Check \| Verify Before You Buy  
- **Stack:** Tailwind CSS (CDN), Inter font, custom theme (`brand` blue `#00A3FF`, dark bg `#05070A`)  
- **Sections:** Hero (gradient, CTA “Verify this phone” → `/verify`), trust marquee (OLX, Facebook Marketplace, etc.), How it works (3 steps with scroll reveal), footer (“Start checking now” → `/verify`)  
- **Interactivity:** Scroll reveal (IntersectionObserver), touch scale on buttons/links  
- **CTAs:** All primary actions link to `/verify` (correct for your app)

## How the image was downloaded

The screenshot URL from Stitch was downloaded with:

```bash
curl -L -o "screen-16953398e146450abded86829809f3dc.png" "<screenshot.downloadUrl>"
```

If the PNG is low resolution, open the screen in Stitch and export a higher-res image from there.

## Using the HTML in your Next.js app

You can:

1. Replace or merge the content of `app/page.tsx` with the markup from the HTML (convert to React/JSX, use your existing `MobileShell` and `TrackPageView` where needed).  
2. Keep the Stitch design (dark theme, Tailwind config, animations) and ensure the root layout or globals don’t override critical styles.  
3. Keep all links to `/verify` as-is so the flow matches `STITCH_LANDING_BRIEF.md`.
