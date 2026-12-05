---
name: Pocket Links
description: A personal link library that reads like a printout you have marked up.
colors:
  paper: "#f7f5ef"
  paper-sidebar: "#f2efe7"
  paper-sheet: "#fffdf8"
  paper-hover: "#ece9e0"
  paper-row-hover: "#f0ede5"
  hairline: "#dedad0"
  hairline-strong: "#c9c4b8"
  field-outline: "#8a867c"
  field-outline-hover: "#6e6a61"
  ink: "#1c1b19"
  ink-hover: "#3a3833"
  ink-muted: "#66635b"
  ink-soft: "#ebe7dc"
  highlighter: "#ffe14d"
  danger: "#b3261e"
  danger-fill-hover: "#8f1d17"
  warning: "#8a5a00"
  success: "#23744b"
  night-paper: "#171614"
  night-sidebar: "#131210"
  night-sheet: "#1f1d1a"
  night-hover: "#2a2824"
  night-row-hover: "#1d1b18"
  night-hairline: "#2e2b27"
  night-hairline-strong: "#3d3a34"
  night-field-outline: "#7b776d"
  night-field-outline-hover: "#9a958a"
  night-type: "#eeebe3"
  night-muted: "#a6a297"
  night-rule: "#8a867c"
  night-highlighter: "#f0cf3a"
  night-danger: "#f07a6a"
  night-danger-fill: "#c0392b"
  night-warning: "#e0a43a"
  night-success: "#6cc08f"
  tint-pink: "#ff9ec6"
  tint-blue: "#94cdfb"
  tint-green: "#93e0a5"
  tint-orange: "#ffb877"
  tint-lilac: "#c9b0ff"
  tint-teal: "#86dccf"
  tint-stone: "#d2cbbb"
typography:
  display:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "64px"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "32px"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.03em"
  page-title:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.43
  body:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "18px"
  figures:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
rounded:
  swatch: "2px 5px 2px 5px"
  tag: "3px 7px 3px 7px"
  highlighter: "3px 8px 4px 9px"
  field: "5px"
  control: "6px"
  card: "7px"
  dialog: "8px"
spacing:
  row-y: "10px"
  gutter-sm: "16px"
  gutter-md: "24px"
  sidebar: "220px"
  top-bar: "52px"
  tag-column: "132px"
  date-column: "64px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    typography: "{typography.title}"
    padding: "0 12px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
  button-primary-night:
    backgroundColor: "{colors.night-type}"
    textColor: "{colors.night-paper}"
  tag:
    backgroundColor: "{colors.tint-pink}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tag}"
    typography: "{typography.label}"
    padding: "0 8px"
  highlighter-mark:
    backgroundColor: "{colors.highlighter}"
    textColor: "{colors.ink}"
    rounded: "{rounded.highlighter}"
    padding: "0 0.32em"
  highlighter-mark-night:
    backgroundColor: "{colors.night-highlighter}"
    textColor: "{colors.ink}"
  input-search:
    backgroundColor: "{colors.paper-sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "6px 12px"
  link-row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    padding: "10px 24px"
  link-row-hover:
    backgroundColor: "{colors.paper-row-hover}"
  link-card:
    backgroundColor: "{colors.paper-sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "16px"
  dialog:
    backgroundColor: "{colors.paper-sheet}"
    rounded: "{rounded.dialog}"
---

# Design System: Pocket Links

## Overview

**Creative North Star: "Marked Print"**

Pocket Links reads like a printout you have gone over with a pen and a highlighter. The ground is warm off-white paper, the type is one plain print sans in ink, and exactly one yellow highlighter says where you are and what you pinned. Categories are soft pastel tags with ink type, like coloured sticky flags. At night the same print turns over: warm near-black paper and light type, with the highlighter and the tags keeping their ink text.

The density is a working list, not a showcase. Rows are separated by hairlines, page headings sit over a full ink rule, and decoration is limited to the marks a reader would actually make. The world refuses the grey bookmark app with one accent colour, the black-and-neon dev tool, and the decorated brand shell; PRODUCT.md records black with lime-green as rejected outright.

The same world runs across the dashboard, the landing page and the Chrome extension popup. The popup re-declares the palette as plain CSS variables and bundles Geist, so it loads nothing from outside.

**Key Characteristics:**
- Warm paper ground, ink type, ink primary actions.
- One yellow highlighter with uneven ends, always carrying ink text.
- Pastel category tags with uneven corners, assigned by creation order.
- An ink rule under every page heading; hairlines everywhere else.
- Geist for everything people read; Geist Mono only for figures and machine strings.
- Light and dark follow the device; the account menu can pin either.

## Colors

Warm paper and ink, one yellow highlighter, and seven pastels that belong only to categories.

### Primary
- **Ink** (`ink`): body type, headings, the page-heading rule, primary buttons ("Add link", "Continue with GitHub", popup "Save"), the logo tile and the focus ring in light mode. In dark mode the same jobs pass to **Night Type** (`night-type`), with buttons inverting to light fill and night-paper text.
- **Ink Hover** (`ink-hover`): primary button hover in light mode; dark mode hovers to pure white.

### Secondary
- **Highlighter** (`highlighter`, `night-highlighter` at night): the yellow marker stroke. Text on it is always ink (`ink`) in both modes (13.2:1 light, 11.2:1 dark). Its jobs are listed in the Highlighter Rule below.

### Tertiary
- **Category Tints** (`tint-pink`, `tint-blue`, `tint-green`, `tint-orange`, `tint-lilac`, `tint-teal`, `tint-stone`): pastel tag fills and the matching sidebar swatches. Ink text on every tint, in both modes (9.0:1 to 11.0:1). Assigned by the category's place in creation order (cuid ids sorted ascending), in that order, so the first seven categories never share a colour; past seven they cycle.

### Neutral
- **Paper** (`paper` / `night-paper`): page ground, top bar, rows.
- **Sidebar Paper** (`paper-sidebar` / `night-sidebar`): the fixed sidebar and the mobile drawer, one step off the page.
- **Sheet** (`paper-sheet` / `night-sheet`): inputs, menus, dialogs, grid cards, Profile panels and paper notices.
- **Hover** (`paper-hover` / `night-hover`) and **Row Hover** (`paper-row-hover` / `night-row-hover`): ghost-button and nav hover; list-row hover.
- **Ink Soft** (`ink-soft`, `night-hover` at night): neutral tag fill when a link has no tint.
- **Fallback avatars** (sites without a favicon) take one of the seven category tints, picked by a hash of the title, with ink initials.
- **Hairline** (`hairline` / `night-hairline`) and **Strong Hairline** (`hairline-strong` / `night-hairline-strong`): row dividers, card and panel borders, the top bar's bottom edge; hover borders and scrollbar thumbs.
- **Field Outline** (`field-outline` / `night-field-outline`) with hover steps: the border on every field and outlined control, held at 3:1 or better against paper and sheet.
- **Muted Ink** (`ink-muted` / `night-muted`): secondary text, domains, dates, counts, inactive nav. At least 4.9:1 on every light surface, 6.6:1 at night.
- **Night Rule** (`night-rule`): the page-heading rule in dark mode, where full light type would glare (5.0:1 on night paper).
- **Status** (`danger`, `warning`, `success` and their night versions): text and borders only. Toasts are sheet cards with the status colour in the border and icon, never a tinted fill. `danger` also fills destructive buttons, with `danger-fill-hover` (`night-danger-fill` at night).

### Named Rules
**The Highlighter Rule.** The highlighter has four jobs and no others: the place you are (the active sidebar item, and the marked phrase on the landing page), pinned link titles, text selection, and a single marked word inside a notice (the popup's "Already **saved**"). It is never decoration, never a background panel, never a full-width fill, and its text is always ink.

**The Yellow Is Taken Rule.** No category tint may be yellow; yellow belongs to the highlighter. Pinned borrows the highlighter as its tint because pinned is one of the highlighter's jobs.

**The Ink On Pastel Rule.** Tags, swatch-adjacent labels and highlighted words keep ink text in both modes. Dark mode never flips them to light text.

**The Contrast Floor Rule.** Text holds 4.5:1 and outlines on fields and clickable things hold 3:1, in both modes. A colour that fails the floor does not ship, however close it is to the world.

## Typography

**Display Font:** Geist (with system-ui, -apple-system, Segoe UI, sans-serif)
**Body Font:** Geist
**Label/Mono Font:** Geist Mono (with ui-monospace, monospace), figures only

**Character:** One plain print sans in four weights (400, 500, 600, 700), loaded through next/font; bold with tight negative tracking for headings, regular for reading. The popup bundles the same Geist files. Chakra's `mono` font alias resolves to Geist Mono.

### Hierarchy
- **Display** (700, 64px desktop / 44px mobile, 1.04, -0.04em): the landing hero only.
- **Headline** (700, 32px / 26px, 1.1, -0.03em): landing feature headings; the closing call to action runs larger (48px / 32px, 1.08, -0.035em).
- **Page Title** (700, 26px / 22px, 1.15, -0.02em): every dashboard page heading, with its count beside it in muted 14px on the same baseline.
- **Title** (600, 14px): link titles in rows and cards, Profile panel headings (16px), field labels.
- **Body** (400, 14px; landing copy 16-18px at 1.6-1.65): descriptions, help text, menus. Reading measure is held to 40-44ch.
- **Label** (500, 12px, 18px line): category tags; 11px in the mobile inline tag.
- **Figures** (Geist Mono 400, 12px; 11px in Profile counts): dates, sidebar and Profile category counts, the extension token and API strings.

### Named Rules
**The One Typeface Rule.** Geist is the only face people read. Geist Mono appears only where the content is a figure or a machine string (dates, counts, tokens, URLs as data). Never mono for labels, buttons or headings.

**The Baseline Count Rule.** A page title's count sits on the title's baseline in muted body size with tabular figures; it is never a badge.

## Layout

The dashboard is a fixed 220px sidebar plus a fluid main column. A 52px top bar holds search (capped at 480px) on the left and the ink "Add link" button and account menu on the right. Below md the sidebar becomes a left drawer of the same width, opened from a menu button in the top bar.

Page headings sit at 16px / 24px side padding with 20-28px above and 12px below, then the ink rule. Lists run edge to edge as rows: 10px vertical padding, 16px / 24px horizontal, hairline beneath each. Rows have no description column; the description travels in the title's hover tooltip. Columns from left: favicon (32px) with title and domain, a fixed 132px tag column, a 64px right-aligned mono date column (lg and up), then actions. Below sm the tag column folds into the domain line as a small inline tag; below lg the date does too.

Grid view uses sheet cards (16px padding) carrying the title, up to three lines of description, then tag and date along the bottom. Twelve links per page, numbered pagination below.

Profile is a single 640px column of sheet panels. The landing page is a 1200px container: a two-column hero, then feature rows separated by full ink rules, then a centred closing call to action between ink rules.

Interactive targets grow to 44px on coarse pointers. Row actions (pin) reveal on row hover or focus and stay visible on touch screens and when the link is pinned.

## Elevation & Depth

Flat print. Depth comes from paper steps (sidebar, paper, sheet) and hairlines, not shadows. Only floating layers carry a shadow, and it is a soft warm one.

### Shadow Vocabulary
- **Menu** (`box-shadow: 0 8px 24px -10px rgba(29, 26, 22, 0.35)`): dropdown menus.
- **Toast** (`box-shadow: 0 6px 20px -8px rgba(29, 26, 22, 0.35)`): status toasts.

### Named Rules
**The Flat Page Rule.** Rows, cards, panels and headings never cast shadows. Hover changes a border or a ground colour, never lifts.

## Shapes

Two corner languages. Controls are plainly rounded: fields 5-6px, buttons 6-7px, cards 7px, dialogs 8px. Anything that stands for a hand-made mark has uneven corners: tags (`3px 7px 3px 7px`), the highlighter (`3px 8px 4px 9px`, with box-decoration cloned across line breaks), the logo stroke (`1px 3px 1px 3px`), and the category swatch (`2px 5px 2px 5px`, skewed -12deg, 14x8px in the sidebar and 16x10px before a page title). The logo is an ink tile with corners at 22% of its size and one highlighter stroke across it.

## Components

### Buttons
- **Shape:** gently rounded (6px; 7px on the landing).
- **Primary:** ink fill with paper text, 700 weight, 14px; inverts at night to light fill and night-paper text.
- **Hover / Focus:** fill steps to Ink Hover (white at night) over 0.15s; focus is a 2px ring in the focus colour, offset 2px.
- **Outlined (Sign in, pagination, popup ghost):** transparent with a field-outline border and ink text.
- **Icon buttons:** ghost, muted icon, hover to ink on the hover ground.

### Chips
- **Style:** category tag: tint fill, ink text, 12px 500, 18px line (28px on coarse pointers), 8px side padding, uneven corners. Truncates with an ellipsis.
- **State:** links to the category page; hover underlines. Hidden on that category's own page.

### Cards / Containers
- **Corner Style:** 7px (cards), 6px (Profile panels), 8px (dialogs).
- **Background:** sheet.
- **Shadow Strategy:** none (see Flat Page Rule); dialogs and menus float over a dimmed overlay.
- **Border:** 1px hairline; cards step to the strong hairline on hover.
- **Internal Padding:** 16px cards, 20px panels.

### Inputs / Fields
- **Style:** sheet ground (the sidebar's new-category field uses paper), 1px field-outline border, 6px radius, 14px text (13px in the popup), muted placeholder.
- **Focus:** border turns the focus colour with a matching 1px ring; no glow.
- **Error / Disabled:** danger border and a danger message below; disabled at reduced opacity.
- **Select (popup):** native chevron replaced by a drawn muted chevron, 10px from the right.

### Navigation
- **Sidebar:** wordmark at top, then All Links and Pinned with 14px icons, then a small uppercase "Categories" group heading with an add button, then categories with skewed tint swatches and mono counts. Inactive items are muted 400; the active item turns ink 600 and its label wears the highlighter. Hover gives the hover ground. There is no active background block (`activeNavBg` is transparent).
- **Mobile:** the same sidebar in a left drawer; it closes on navigation.

### Page Header (signature)
Bold page title, muted count on the same baseline, an optional tint swatch before the title (the category's tint, or the highlighter on Pinned), sort and view controls to the right, and a 1px ink rule (night rule in dark mode) across the full width beneath.

### Highlighter Mark (signature)
A solid yellow stroke behind a word, with uneven ends and 0.32em overhang on each side. On the landing hero it draws in once, left to right (0.9s, `cubic-bezier(0.16, 1, 0.3, 1)`, 0.25s delay); the text stays visible throughout, starting in the page's text colour and settling into ink. With reduced motion the stroke is simply there. Everywhere else it is static.

### Wordmark
The ink logo tile with its highlighter stroke, then "pocket" in ink 700 and "links" in muted 400, set tight (-0.02em) with no gap between the words.

### Link Row
Favicon tile (32px, 6px corners, hairline border), title (14px 600; highlighted when pinned; underlines on hover) over the muted domain, the tag column, the mono date, and the actions (pin, more menu). The whole row gets the row-hover ground.

### Empty State
A 48px sheet tile with a hairline border holding a muted icon, a 700 heading, and muted help text at 40ch, with actions below. First-use states (nothing saved yet) use an ink tile with a paper icon instead; never the highlighter.

### Popup Notice
A sheet box with a 1px ink border and 6px corners; a single key word inside it wears the highlighter.

## Do's and Don'ts

### Do:
- **Do** pull every colour from `T` in `src/styles/tokens.ts`; it points at CSS variables that switch between the light and night palettes.
- **Do** give each category its tint through `categoryTint(id, sortedIds)` so the sidebar, tags and headers agree.
- **Do** put ink text on the highlighter and on every pastel tint, in both modes.
- **Do** draw a 1px ink rule (night rule in dark mode) under every page heading.
- **Do** set dates, counts and tokens in Geist Mono and everything else in Geist.
- **Do** use the 2px focus-colour ring with a 2px offset on buttons and links: ink in light mode, night type in dark.
- **Do** hold text at 4.5:1 and outlines at 3:1 in both modes.
- **Do** let colour mode follow the device by default, with Light, Dark and Match device in the account menu.

### Don't:
- **Don't** use the highlighter for decoration, emphasis in running copy, a background panel or a full-width fill.
- **Don't** add a yellow category tint, or a second accent colour.
- **Don't** flip tag or highlighter text to light in dark mode.
- **Don't** put shadows on rows, cards, panels or headings.
- **Don't** introduce another typeface, or use mono for labels, buttons or headings.
- **Don't** add a description column to rows; the description belongs in the title tooltip and on grid cards.
