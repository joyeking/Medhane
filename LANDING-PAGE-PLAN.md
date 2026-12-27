# Medhane landing page: design and continuation plan

**Status: implemented locally.** The design notes below record the starting point and the
decisions behind the revision. Verified the hero, ritual row and all four previews at 13
viewport sizes from 320 × 568 through 1920 × 1080. Checked the nine-item catalogue destination,
Zinjible & Feto deep link, one-time reveals, keyboard open/close, Next cycle, focus return, and
the reduced-motion path. The preview still uses the project's sample catalogue. Client approval
of the product details and commercial terms remains a separate launch requirement.

## What needs to change

The existing homepage opens with a broad promise, then shows the same coffee pot and honey jar
again in Four small rituals. The range tabs repeat three of those blends. The process cards
repeat Our Story, and the national statistics do not help someone choose a blend. The result is
a long series of competing introductions. Keep the floating MD navigation, Outfit / Manrope
type, ink buttons, ingredient illustrations, and the working ritual transition.

## Page sequence and visual direction

1. **Hero — identify the product and offer one next step.** On warm paper, use a compact
   two-line headline ("Ethiopian herbal and grain blends"), a short explanation, and one ink
   button ("Browse all 9 blends") to the full shop. Label the catalogue as a concept. The Shop
   page already lists nine items and says the bag is a preview. Do not imply checkout is live.
   Keep the heading and button together, above the artwork on narrow phones.
2. **Hero gallery — one still life, not a second row of cards.** Group the existing grain,
   moringa, and seed illustrations in a single composition beside the headline. Use a quiet,
   oversized line motif based on the MD mark behind it. Add a short ingredient key using real
   catalogue names. Avoid auto-rotation, new photos, unconfirmed packaging and repeated labels.
3. **Four small rituals — the main interactive section.** Keep its cream background, four
   colored covers, swipeable phone row, and full-screen previews. Preserve Next, Escape,
   focus return, direct blend links, and motion preferences. Keep the section short enough
   to see the title, artwork and captions together below the floating nav at normal sizes.
4. **One example — read a blend name.** Replace the range tabs, process cards and statistics
   with a short, typographic example drawn from Zinjible & Feto in `blends.html` and
   `herbs.html`: ginger, garden cress seed, and green cardamom. Link directly to the existing
   blend entry for details. Use a simple ingredient list rather than another gallery.
5. **Footer — navigation and context.** Keep the compact footer. Leave the full catalogue,
   product specifications, plant records, sourcing narrative and safety guidance on the Shop,
   Blends, Herb Library, Story and FAQ pages respectively.

## Implementation and checks

- Work in `index.html`, `assets/app.css` and the existing `assets/app.js` reveal logic.
  Reuse `assets/rituals.svg`. No framework, new dependency, new price, testimonial, product
  result, health claim or commercial promise. Remove obsolete homepage-only code; preserve
  shared styles and interactions used by other pages.
- Use the brand tokens for forest green, fern, mint, honey and neutral surfaces. Keep text on
  quiet surfaces. Give the hero and ritual showcase natural heights with viewport-aware caps
  on decorative artwork and spacing. Never force scroll snapping, crop text, or lock normal
  page scrolling to fit a screen. Let longer explanations and small or zoomed windows flow.
- Reveal only below-the-fold content with a small, once-only fade and lift. Keep essential
  content visible with reduced motion, keyboard focus, or JavaScript disabled.
- Verify `node --check assets/app.js`, `node tools/verify.mjs .` and `git diff --check`.
  In OpenCode's built-in browser, check `http://127.0.0.1:4173/` at phone, tablet, short
  laptop and desktop dimensions. Measure hero and ritual height, check overflow, the shop
  link and blend anchors, keyboard and Next/Back, and reduced motion. Do not publish.
- Existing project: `D:\Media\download\AI\projects\Medhane`. The working tree already contains
  the previous six-page polish and `assets/rituals.svg`. Preserve those changes. If the local
  preview is stopped, its script is `node tools/serve.mjs 4173`.

## Navigation and palette update

The header now shows every destination on all six pages, with a second row of links on phones.
Keep the navigation usable without JavaScript. The updated green palette also covers the MD
favicon, hero artwork, ingredient tiles, and ritual transitions. Verify page changes individually
in this order: Home, Blends, Herb Library, Shop, Our Story, FAQ.
