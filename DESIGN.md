---
name: TopGuard website
description: The public company site for TopGuard, the app's Meadow world drawn with a quieter, more grown-up material.
colors:
  brand: "#2E8A5E"
  brand-deep: "#1F6644"
  brand-text: "#1E6B47"
  brand-soft: "#E8F5EE"
  brand-line: "#BFE2CE"
  family-peach: "#E57A54"
  meals-amber: "#D98224"
  meals-text: "#9F590B"
  meals-soft: "#FEF4E4"
  meals-line: "#F4D4A4"
  bedtime-lavender: "#7B67C7"
  school-sky: "#2983C7"
  places-mint: "#1F9774"
  sos-red: "#D93A49"
  sos-text: "#B42331"
  meadow-canvas: "#F4F8F5"
  meadow-band: "#EAF2EC"
  card-white: "#FFFFFF"
  sub-surface: "#F3F8F4"
  hairline: "#DCE7DF"
  hairline-strong: "#C2D6C8"
  divider: "#E3ECE6"
  ink-text: "#15241C"
  moss-muted: "#546B5E"
  ink-band: "#0E1F17"
  ink-band-text: "#E6F1EA"
  ink-band-muted: "#A9C2B3"
  phone-frame: "#1B2620"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, Nunito, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(46px, 6.6vw, 92px)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline-page:
    fontFamily: "Plus Jakarta Sans, Nunito, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(40px, 5.2vw, 68px)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Plus Jakarta Sans, Nunito, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(32px, 3.9vw, 52px)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Plus Jakarta Sans, Nunito, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "19px"
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  lead:
    fontFamily: "Plus Jakarta Sans, Nunito, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "20px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Plus Jakarta Sans, Nunito, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Plus Jakarta Sans, Nunito, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
  clock:
    fontFamily: "Nunito, ui-rounded, SF Pro Rounded, -apple-system, sans-serif"
    fontWeight: 900
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
rounded:
  chip: "10px"
  btn: "12px"
  sub: "14px"
  card: "18px"
  panel: "24px"
  stage: "32px"
  band: "36px"
  phone: "48px"
  full: "999px"
spacing:
  gutter: "32px"
  gutter-mobile: "20px"
  container: "1240px"
  grid-row: "28px"
  grid-col: "36px"
  head-gap: "64px"
  section-tight: "80px"
  section-mobile: "88px"
  section: "128px"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.card-white}"
    typography: "{typography.label}"
    rounded: "{rounded.btn}"
    padding: "0 24px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.brand-deep}"
  button-ghost:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink-text}"
    rounded: "{rounded.btn}"
    padding: "0 24px"
    height: "52px"
  button-ghost-hover:
    backgroundColor: "{colors.sub-surface}"
  button-on-band:
    backgroundColor: "{colors.card-white}"
    textColor: "{colors.ink-band}"
    rounded: "{rounded.btn}"
    padding: "0 24px"
    height: "52px"
  button-small:
    rounded: "{rounded.chip}"
    padding: "0 16px"
    height: "40px"
  card:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.card}"
    padding: "28px"
  form-panel:
    backgroundColor: "{colors.card-white}"
    rounded: "{rounded.panel}"
    padding: "32px"
  input:
    backgroundColor: "{colors.meadow-canvas}"
    textColor: "{colors.ink-text}"
    rounded: "11px"
    padding: "12px 14px"
  input-focus:
    backgroundColor: "{colors.card-white}"
  nav-link:
    textColor: "{colors.moss-muted}"
    padding: "8px 12px"
  nav-link-active:
    textColor: "{colors.ink-text}"
  status-label:
    textColor: "{colors.moss-muted}"
    typography: "{typography.label}"
  status-label-now:
    textColor: "{colors.brand-text}"
  product-band:
    backgroundColor: "{colors.ink-band}"
    textColor: "{colors.ink-band-text}"
    rounded: "{rounded.band}"
  note:
    backgroundColor: "{colors.meals-soft}"
    textColor: "{colors.ink-text}"
    rounded: "{rounded.sub}"
    padding: "16px 18px"
---

# Design System: TopGuard website

## Overview

**Creative North Star: "The Quiet Meadow Office"**

The website is the app's own world, Meadow green with its semantic tones and Plus Jakarta Sans over Nunito, redrawn for a company page that families, investors and schools take seriously. The app's chunky, raised, toy-like material (thick borders with a 4-5px bottom edge, every button a pressable slab) is stepped down on the site to hairline 1px borders, soft long offset shadows and flat buttons with a 1px press. The result reads polished and calm; the owner's brief was that the earlier site felt "too toyish and simple".

Density is low and the page is led by statements. Large heavy headlines set tight (-0.04em) carry the argument; long muted lead paragraphs explain; lists are ruled with hairlines instead of boxed into card walls. One deep ink-green surface (the product band and the footer) gives the page its weight. The real product appears as phone pictures drawn in code, and those pictures deliberately keep the app's raised material so a visitor recognises the app the moment they see it.

Every token lives in `src/site/fk-theme.css` under `.fk`; light and dark mode switch on `html[data-panel-theme="dark"]`, the same switch and stored choice as the admin panel. A second look can be layered with `data-look` on `<html>`; the only example ("Dune") is not in use.

**Key Characteristics:**
- Meadow palette and app fonts pinned from the app; the site changes the material, not the identity.
- Hairline borders, soft depth, flat buttons with a quiet 1px press.
- Headings stand alone: no label, kicker or pill above any heading.
- Tone colours appear only where they mean something (lock state, a rule's category, roadmap status, notices).
- Phone pictures are the one place the app's raised 2px border / 4px bottom edge survives.
- Full light and dark mode from one token file.

## Colors

A cool, low-chroma meadow green on near-white mint paper, with six saturated app tones held back for meaning and one deep ink-green for weight.

### Primary
- **Meadow Green** (brand): the only action colour. Primary buttons, focus rings (2px outline, 3px offset), the active nav underline, the "now" status dot, selection tint, the roadmap's current marker.
- **Deep Meadow** (brand-deep): primary button border and its hover fill. Never a surface.
- **Meadow Ink Text** (brand-text): green text on light grounds, links, check marks, the accent line of a headline (the second line of the home h1). In dark mode it becomes a bright mint (#6EE0A8).
- **Meadow Wash / Meadow Line** (brand-soft, brand-line): icon tile grounds and the active tour icon; never a section background.

### Secondary (semantic tones from the app)
Each tone ships as solid / edge / text / soft / line in the token file; the site reaches them through `--t`, `--t-text`, `--t-soft`, `--t-line` set per element.
- **Family Peach** (family-peach): family time. The product band's glow and the sync control when the child's phone is paused.
- **Meals Amber** (meals-amber) with its text, soft and line steps: dinner rules and the site's one notice style (draft legal text, sign-in notices).
- **Bedtime Lavender** (bedtime-lavender), **School Sky** (school-sky), **Places Mint** (places-mint): their own features, mostly inside phone pictures and feature tiles.
- **SOS Red** (sos-red, sos-text): SOS and form errors only.

### Neutral
- **Mint Paper** (meadow-canvas): page background. **Meadow Band** (meadow-band): alternate sections, the tour stage, hover grounds for quiet controls.
- **Card White** (card-white) and **Sub Surface** (sub-surface): raised panels and their insets.
- **Hairline** (hairline), **Strong Hairline** (hairline-strong), **Divider** (divider): every border and rule. Strong hairline is the hover border for ghost buttons and inputs.
- **Forest Ink** (ink-text): all heading and body text; also the 1px top rule of the home status ledger.
- **Moss Muted** (moss-muted): lead paragraphs, secondary copy, inactive nav and tour rows.
- **Ink Band** (ink-band) with **Band Text** and **Band Muted**: the product band and footer. Pure white is used for headings on it.
- **Phone Frame** (phone-frame): the device bezel.

Dark mode remaps the same names (canvas #0F1612, card #18231D, line #2A3D33, text #F1F7F3, muted #9BB2A4, band #08110D) and brightens every tone's text step; tone solids stay the same.

### Named Rules
**The Tone Means Something Rule.** A tone colour appears only when it names a state or category: a lock, a rule type, a roadmap status, a notice. Decoration in peach or lavender is off-system.

**The One Ink Rule.** Ink Band is the page's single dark mass: the product band and the footer. No other section goes dark.

## Typography

**Display Font:** Plus Jakarta Sans (with Nunito, then the system stack)
**Body Font:** Plus Jakarta Sans
**Clock Font:** Nunito (rounded system fallbacks), for times and step numbers

**Character:** A geometric sans set heavy and tight for statements, with a rounded companion reserved for numbers so clocks feel like the app. Plus Jakarta Sans has no Cyrillic; Russian falls back to Nunito automatically. Fonts are self-hosted from `/fonts`.

### Hierarchy
- **Display** (800, clamp 46-92px, 0.98): the home statement only, capped near 12ch.
- **Headline Page** (800, clamp 40-68px, 0.98): inner page heroes, capped near 15ch.
- **Headline** (800, clamp 32-52px, 1.04): section headings; the product band and feature rows use a smaller clamp (30-44px).
- **Title** (800, 19px, 1.3): card, rule and step titles; tour rows and FAQ questions run 18.5-20px at 700.
- **Lead** (400, 20px, 1.55, Moss Muted): the paragraph under a hero, about 590-680px wide; section intros are 18-19px.
- **Body** (400, 17px, 1.6; 16px under 640px): paragraphs, max around 68ch in prose.
- **Label** (700, 13.5-14.5px): status labels, ledger title, form labels (600), footer column heads. Sentence case, never uppercase, never tracked out.

### Named Rules
**The Heading Stands Alone Rule.** Nothing sits above a heading: no eyebrow, kicker, category pill or dotted label. Context goes into the heading or the lead below it.

**The Heavy And Tight Rule.** Headings are weight 800 with negative tracking (-0.015em at 19px down to -0.04em at display); body text is never tracked.

## Layout

A 1240px container with 32px gutters (20px under 640px). Sections breathe at 128px vertical padding (80px for tight sections, 88px on phones), with a 64px gap between a section's heading block (max 760px) and its content. Most sections are asymmetric two-column grids (roughly 0.85-0.9fr copy to 1.1-1.15fr art, gaps 56-80px) that collapse to one column at 1100px. Item grids use 28px row and 36px column gaps and read as ruled columns: each item has only a 1px top rule, no box.

The home opens with a left-aligned statement against a 360px status ledger, then the product band inset 16px from the viewport edges (8px on phones). Sticky elements (header at 72px, tour stage at 104px, FAQ heading at 112px) hold the reader's place on long sections. At 1100px the nav becomes a full-screen menu; at 640px phone pictures zoom down and secondary phones hide.

## Elevation & Depth

A hybrid: surfaces are mostly flat and separated by hairlines, and the few real panels float on soft, long, low-opacity shadows with a negative spread so they read as lift without an outline of darkness. Shadows are tinted with Forest Ink (rgba(21,36,28,…)) in light mode and pure black in dark mode.

### Shadow Vocabulary
- **Soft lift** (`box-shadow: 0 1px 2px rgba(21,36,28,.05), 0 14px 34px -18px rgba(21,36,28,.22)`): standalone cards, the personal panel, the investor strip, tables.
- **Deep lift** (`box-shadow: 0 2px 6px rgba(21,36,28,.06), 0 40px 80px -30px rgba(21,36,28,.35)`): the join form, the sign-in card, menus, phone pictures.
- **Button glow** (`box-shadow: 0 1px 0 rgba(255,255,255,.18) inset, 0 8px 20px -10px <brand at 70%>`): primary buttons only.
- **Input focus halo** (`box-shadow: 0 0 0 4px <brand at 16%>`): focused fields.

### Named Rules
**The Hairline First Rule.** Separate with a 1px line before reaching for a shadow; only a panel that holds an action or a form earns lift.

**The Phone Keeps Its Edge Rule.** Inside phone pictures, cards, tab bars and sheets keep the app's 2px border with a 4px darker bottom edge, and app buttons keep their 3px solid under-shadow. This raised look never leaves the phone.

## Shapes

Gently rounded throughout, getting rounder as the surface gets larger: chips and small buttons 10px, buttons 12px, inputs 11px, notes and insets 14px, cards 18px, form and auth panels 24px, art stages and the personal panel 32px, the product band 36px, phone bezels 48px (screen 40px). Status dots, avatars, the FAQ toggle and step numbers are full circles. Borders are 1px everywhere in website chrome. Icon tiles are 40px squares at 11px radius (48px at 13px for large).

## Components

### Buttons
Flat and confident, with a quiet press.
- **Shape:** gently rounded (12px), 52px tall, 24px side padding, 16px weight 700 label, optional trailing arrow that nudges 2px right on hover.
- **Primary:** Meadow Green fill, white text, 1px Deep Meadow border, the button glow. Hover fills Deep Meadow; active moves down 1px. Transitions 0.18s on cubic-bezier(.16,1,.3,1).
- **Ghost:** Card White fill, Forest Ink text, 1px hairline, a 1px shadow. Hover: Sub Surface fill, strong hairline border.
- **On band:** white fill, Ink Band text, used only on the dark product band.
- **Small:** 40px tall, 10px radius, 14.5px label (header and menus).
- **Text link:** Meadow Ink Text, weight 700, 1.5px underline at 35% opacity, 4px offset; hover makes the underline solid and widens the arrow gap.

### Status labels
A coloured dot plus sentence-case words ("Testing now", "Next", "Later", draft dates). Muted by default with a 55% muted dot; the current stage turns Meadow Ink Text with a solid Meadow Green dot. No pill background.

### Cards / Containers
- **Corner Style:** 18px for cards, 24px for form panels, 32px for stages.
- **Background:** Card White on Mint Paper or Meadow Band.
- **Shadow Strategy:** soft lift for cards, deep lift for forms (see Elevation).
- **Border:** 1px hairline.
- **Internal Padding:** 28px cards, 32px form panels (22px on phones), 34px sign-in card.
- **In grids:** cards drop their box entirely and become a 1px top rule with 26px top padding.

### Inputs / Fields
- **Style:** 1px hairline on Mint Paper, 11px radius, 12px by 14px padding, 16px text; labels 14px weight 600 above with 8px gap.
- **Hover:** strong hairline border.
- **Focus:** Meadow Green border, background lifts to Card White, 4px brand halo at 16%. No outline.
- **Error:** SOS text, weight 700, below the form.

### Navigation
A sticky 72px header on Mint Paper at 82% with 16px backdrop blur; its bottom hairline appears only after scrolling. Links are 15px weight 600 in Moss Muted, Forest Ink on hover; the active link gets a 2px Meadow Green underline inset 12px. Log in is a disclosure opening a 300px menu panel (16px radius, deep lift) of icon-tile rows. Below 1100px a burger opens a full-screen menu of 22px weight 700 links divided by hairlines. The footer sits on Ink Band with white column heads and muted links that turn white on hover.

### Notes
One notice style: Meals Amber wash, 1px amber line, amber icon, Forest Ink text, 14px radius. Used for drafts and sign-in notices only.

### Product band (signature)
The deep Ink Band panel (36px radius, inset from the viewport) holding the mechanism: copy and a hairline-ruled fact list on the left, a parent and a child phone on the right joined by a sync line. Pressing "Start family time" pauses the child's phone; the band's peach and green radial glows fade in over 1.2s and the sync node fills Family Peach. Reduced motion shows the end state without transitions.

### Status ledger (signature)
The home hero's right column: a 1px Forest Ink top rule, a 14px label, then hairline-ruled rows of audience name, status label and an arrow that slides 3px on hover.

### Feature tour (signature)
A ruled list of features; the open row shows its body and a Meadow Wash icon tile, and a sticky 32px-radius stage on Meadow Band shows that feature's phone, swapped with a 0.55s rise-and-unblur. Below 1100px the phone moves inline under the open row.

### Phone pictures (signature)
App screens drawn in code (`mocks.tsx`), sized by `--pw` (240-300px). They use the same tokens but the app's own material: 2px borders with 4px bottom edges, buttons with 3px solid under-shadows, 10px uppercase section labels, Nunito clocks at weight 900. They are illustrations of the app, not website components; nothing here may be copied into site chrome.

## Do's and Don'ts

### Do:
- **Do** take every colour, radius, shadow and font from `fk-theme.css` variables, so light, dark and future looks keep working.
- **Do** separate content with 1px hairlines and ruled lists; give lift only to panels that hold an action or form.
- **Do** keep buttons flat: Meadow Green fill, 1px Deep Meadow border, 1px press on active.
- **Do** use a tone colour only when it names a state or category (lock, rule type, roadmap status, notice).
- **Do** keep the app's raised 2px/4px-edge material inside phone pictures so they read as the app.
- **Do** say status honestly with the status label: testing now, next, later.
- **Do** provide a reduced-motion end state for every animation; reveals only settle 10px and never hide content waiting for script.

### Don't:
- **Don't** put an eyebrow, kicker, category pill or dotted label above a heading.
- **Don't** use the app's raised 4-5px bottom edges, thick borders or solid under-shadows on website chrome.
- **Don't** decorate with tone colours, or tint whole sections with them outside a feature's art stage.
- **Don't** add a second dark section; Ink Band belongs to the product band and footer.
- **Don't** uppercase or letter-space website labels; the uppercase 10px label exists only inside phone pictures.
- **Don't** box item grids into a wall of shadowed cards.
