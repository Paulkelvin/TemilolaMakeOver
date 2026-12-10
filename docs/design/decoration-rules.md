# Decoration rules: keep the site calm

The brand is soft, clean and premium. Decoration is seasoning, not the meal. Before adding any decorative element, check it against these rules.

1. **One accent per section, at most.** A section may have a single texture accent (`BeautyAccents`) or a single soft shape. Never stack texture + blobs + stars in the same section.
2. **No stars, sparkles or confetti-style clutter** in section labels or backgrounds. (Removed on request; do not bring them back.)
3. **Nothing sits on top of text or images that people need to read or look at.** Accents live behind content, near headings or image corners, at low opacity.
4. **Phones get less than desktop.** Texture accents are desktop/tablet only (`md:`); phones download none of them.
5. **Light only.** No blur filters, no `backdrop-filter`, no per-frame JavaScript animation. Motion is CSS (transform and opacity), off for `prefers-reduced-motion`. Total texture weight stays under about 100 KB.
6. **Seasonal touches switch themselves off.** Christmas lights, hat, scroll bar and confetti are date-gated (1 Dec to 6 Jan) in `components/ui/Festive.tsx`. New seasonal items must do the same.
7. **When in doubt, remove it.** White space is part of the design.

Where things live: textures in `public/textures/`, `components/ui/BeautyAccents.tsx`, soft background shapes in `components/ui/FloatingDecor.tsx` and `BackgroundDecor.tsx`, seasonal items in `components/ui/Festive.tsx`.
