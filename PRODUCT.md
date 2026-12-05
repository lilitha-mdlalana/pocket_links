# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Developers saving things for themselves: docs, articles, tools and references found while browsing. Each person uses it alone; there is no team or sharing. They save in the middle of other work (from the browser extension or the Add link button) and come back later to find, open, or tidy what they saved.

## Product Purpose

Pocket Links is a personal link library. Save a page from any tab, sort it into a category, find it again with search, and pin the few you open all the time. Success means saving takes a second and finding something later takes a few more.

## Positioning

A small, fast, single-purpose library with a one-click browser extension, made by a developer for developers. It isn't a read-later reader, a social bookmarking site, or a notes app.

## Operating Context

- Web app (Next.js) with All Links, Pinned, category pages, search, and a Profile page for categories and the extension token.
- Chrome extension (MV3) popup in `extension/` that saves the current tab using an API token. It is part of the same product and should share its look.
- Sign-in is GitHub OAuth only.
- Used on desktop mostly, with a usable phone layout.

## Capabilities and Constraints

- Links have a URL, an optional title (falls back to the domain), an optional description, at most one category, and a pinned flag.
- Lists: 12 per page, sortable by newest, oldest, title, or pinned first, shown as a list or grid.
- Categories: create, rename, and delete. Deleting keeps the links, without a category.
- One extension token per user; regenerating it replaces the old one.
- Stack: Next.js Pages Router, Chakra UI v2, Prisma/Postgres, NextAuth. Colour tokens live in `src/styles/tokens.ts` and the theme in `src/styles/theme.ts`.
- The app is currently dark-only. The user wants a light mode (see Brand Commitments).

## Brand Commitments

- Name: "Pocket Links" in titles and copy; the wordmark is set lowercase as "pocketlinks".
- Copy uses British English ("organised", day-month dates) and plain, direct wording.
- The user wants a light mode added alongside dark.
- Rejected: black with lime-green. It reads as a generic dev-tool template and doesn't feel like the user's own product.

## Evidence on Hand

- No real users, testimonials, metrics, or press. Don't invent any.
- The landing page uses an illustrative mockup of the app with sample links (React, Next.js, TypeScript and others). It is labelled as an illustration, not real data.
- No extension store listing yet; the install link appears only when `NEXT_PUBLIC_EXTENSION_URL` is set.

## Product Principles

1. Saving is instant; everything else (title, category) is optional.
2. Finding beats organising: search and pins come before folders.
3. Tell the truth about what the product does; no invented proof.
4. One look across the web app, landing page, and extension.

## Accessibility & Inclusion

Text contrast of at least 4.5:1 and outlines on clickable things of at least 3:1, in both themes. Every control works with the keyboard and has a visible focus ring. Touch targets are at least 44px on touch devices.
