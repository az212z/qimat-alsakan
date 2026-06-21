# IMAGE-NOTES — قمة السكن للعقارات (qimat-alsakan)

Real-estate office. Real Google-Maps photos, professional re-output only (Pillow). No AI generation.

## Output set (`assets/img/`)
- **hero.jpg** (1600×900, 16:9) — HERO. Night shot of the branded illuminated storefront sign "قمة السكن للعقارات / QIMAT ALSAKAN REAL ESTAT". Strongest, cleanest brand image. From r-1.
- **g1.jpg** (1200×900, 4:3) — Daytime storefront: lit sign + phone 0551009129 + glass showroom. From r-2.
- **g2.jpg** (1200×900, 4:3) — Office interior: twin desks, bright clean fit-out, high ceiling. From r-3.
- **g3.jpg** (1200×900, 4:3) — Office workstation detail (CCTV monitor, printer, desk). From r-4; tightened crop to remove dead wall space.
- **logo.jpg** (1600×900) — Tight crop of the illuminated sign as a wordmark for the build. From r-1.

## Kept (4 of 8) + 1 logo crop
- r-1 → hero + logo (their own branded sign, night)
- r-2 → g1 (their own branded sign, day)
- r-3 → g2 (their own office interior)
- r-4 → g3 (their own office, plainer; cropped for cleaner framing)

## Excluded
- r-5 — DIFFERENT business (عميد العقار / سلاسل داوني). Not this office.
- r-6 — DIFFERENT business (Romooz Alahmedia Real Estate).
- r-7 — DIFFERENT business (Masaken Laban Est).
- r-8 — DIFFERENT business (أصول لبن للعقارات / Osoul Laban).

Note: only 4 photos genuinely belong to this office; the Maps gallery was contaminated with 4 neighboring real-estate offices' storefronts, all excluded.

## Processing
Smart-crop via `ImageOps.fit` (LANCZOS) to fixed ratios with subject-centered focus. Clean corporate grade: `autocontrast(cutoff=0.4)`, brightness 1.03, contrast 1.05, saturation 1.06 (subtle/cool), Sharpness 1.15 + `UnsharpMask(1.3,60,2)`. Progressive JPEG q88, long edge ≤1600. Consistent look across the set. Raw retained in `img_raw/`.
