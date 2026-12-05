# UI Checklist

Fixes from the UI critique run on 2026-12-05 (score **18/40**, Poor). Tick an item off when it's fixed. To get a new score, re-run `/impeccable critique`.

The full report, with reasoning for each finding, is in `.impeccable/critique/2026-12-05T13-02-44Z__src.md`.

**Order of work:** the save/open loop (F1, F2) first, then the other priority issues. The landing page keeps its current look; only the copy and mockup get corrected.

---

## Top priorities

### Save and open links
- [x] **F2 (P0): Saving shows "Link saved" even when it failed.** `CreateLinkModal.tsx:85` never checks `response.ok`, so a 409/401/500 still shows a success toast and reloads the page.
  - Check `res.ok`.
  - On a 409, keep the modal open and show "You already saved this" next to the URL field.
  - On other errors, keep the form values and show the server's message.
  - Replace `router.reload()` with `router.replace(router.asPath)`.
- [x] **F1 (P0): No direct way to open a link.** Titles aren't links, and "Open" is inside a menu at `opacity={0}` (`LinkCard.tsx:168, 278`). Touch and keyboard users can't find it.
  - Make the title and favicon an `<a target="_blank" rel="noopener noreferrer">`.
  - Keep row actions faintly visible at all times, fully visible on `_focusWithin`, and always fully visible on touch screens (`hover: none`).
- [x] **F5 (P1): You can't see which links are pinned.** *(Done differently: the green pin stays visible in the action area when a link is pinned, instead of a separate glyph by the title.)* The pin icon only appears on hover (`LinkCard.tsx:68-76`). Show a small pin glyph next to the title when a link is pinned.

### Theme and fonts
- [x] **F4 (P1): Chakra runs in light mode.** `ChakraProvider` has no theme (`_app.tsx:29`), and Poppins only wraps `<main>`, so the sidebar, modals and toasts use the system font.
  - Use `extendTheme` with dark mode as the default and a global background and text colour from `T`.
  - Put `poppins.variable` on the root element.
- [x] **F3 (P1): The Edit modal renders light.** It also has a blue button, a native `<select>`, and Save/Cancel in reverse order (`EditLinkModal.tsx`). Build one dark `LinkFormModal` for both create and edit.

### Contrast
- [x] **F6 (P1): `T.muted #6b7280` is too faint**, at 3.6–4.1:1 on every surface. Raise it to about `#8b919c`, and remove the `opacity={0.7}` dimming on empty-state text.
- [x] **F7 (P1): Input borders `#1f1f1f` are 1.19:1**, so fields are effectively invisible. Add an `inputBorder` token around `#3f3f3f`.
- [x] **F8 (P1): White on `#ef4444` (Delete button) is 3.76:1.** Change the fill to `#dc2626`.

### Adding links
- [x] **F9 (P1): "Tag" and "Category" name the same thing.** *(Done in the app. The landing page still says "Tag"; that's covered by F25.)* Use "Category" everywhere, including forms, Profile, empty states and toasts.
- [x] **F10 (P1): Categories can only be created on Profile.** Add inline "Create category" to the link form, and a "+" next to the sidebar's Categories heading.
- [x] **F12 (P1): Title and description are required, and the URL isn't the first field.** Put the URL first with autofocus. Make title optional (fall back to the domain) and description optional.

---

## Other P1

- [x] **F11: The sidebar doesn't show the current page.** There's no active state for the current category or nav item. Highlight it and add `aria-current="page"` (`Sidebar.tsx:82, 130-154`). _Done: nav items and categories highlight, with `aria-current="page"`._
- [x] **F13: Empty search results say "No links yet."** Show `No links match "q"` with a "Clear search" action. Redirect page numbers past the last page to the last page (`index.tsx:263-269`). *(Done for search with no matches and page numbers past the end. Clamping `?page=0` is still F38.)*
- [x] **F14: There's no way to clear a search.** Search only runs on Enter, and searching from a category page drops the category. Add a clear button and Esc-to-clear, and either keep the category or say the search covers everything. _Done: × button and Esc clear the search. Search still covers all links, not just the current category._
- [x] **F15: The mobile drawer misbehaves.** It has no `DrawerOverlay`, stays open after navigating, and `returnFocusOnClose={false}` loses keyboard focus (`Sidebar.tsx:187-198`).
- [x] **F30: Regenerate and Revoke token act immediately.** Add a confirm that explains this disconnects the extension (`Profile.tsx:248-274`).

## P2

- [x] **F16:** The title column is fixed at 120/160px while the description takes the rest of the row. Make the title width flexible and add a `title` attribute so truncated titles can be read (`LinkCard.tsx:226-244`). *(Done: titles get about a third of the row on desktop. On phones they fill the row, with domain · category · date underneath.)*
- [x] **F17:** The category chip is a `Box` with `onClick`, so keyboard users can't reach it. Render it as a `Link` (`LinkCard.tsx:188-202, 246-262`). _Done: the chip is a link with a focus ring; hidden on its own category page._
- [ ] **F18:** Delete can't be undone. Use a soft delete with an "Undo" toast.
- [x] **F19:** Error toasts show raw exception text (`Error TypeError…`). Write plain messages instead. _Done: toasts say what failed in plain words; server details are no longer shown._
- [x] **F20:** Each pin shows a toast and waits for a full server refetch. Update the row immediately and only toast on failure (`usePinLink.ts`). _Done: the pin flips instantly, double-clicks are blocked, and it rolls back with a toast only on failure._
- [x] **F21:** Sidebar category counts go stale after delete or edit. Refetch them after those changes. _Done: counts refresh after create, edit, delete, rename._
- [x] **F22:** Every CTA goes to NextAuth's unstyled default sign-in page, and GitHub is never mentioned. Call `signIn("github")` directly and label the button "Continue with GitHub".
- [x] **F23:** Deleting a category is a hidden, disabled button with no explanation. Keep it visible, and offer to move the category's links when deleting it (`Profile.tsx:367-389`). *(Done: the button shows on focus and on touch screens. Deleting a category that still has links opens a dialog explaining why, with a link to its links. Deleting it anyway, with the links moved, is still open.)*
- [x] **F24:** A full-screen loading gate covers content on landing and the dashboard. Remove it on landing (middleware already handles redirects) and pass the session from the server on the dashboard.
- [x] **F25:** The landing mockup and copy promise features that don't exist: Tags, Recent, full-text search, pinned-at-top. Make them match what's built. *(Done: the mockup has no Tags or Recent, the copy no longer says "tag" or "full-text", and the pinned claim now matches the Pinned page.)*
- [x] **F26:** Copy mixes "organised" and "organize". Pick one locale and use it for copy and dates. _Done: British English ("organised") and day-month dates throughout._
- [ ] **F27:** There are no keyboard shortcuts. Add `/` (search), `n` (add), `j`/`k` (move between rows) and Enter (open).
- [ ] **F28:** There are no bulk actions and no paste-to-add.
- [x] **F29:** Token errors fail silently, including load, generate, revoke and clipboard copy (`Profile.tsx:48-88`).
- [x] **F31:** The first-run empty state is two grey lines. Replace it with three steps: add a link, install the extension, create categories.
- [x] **F32:** The token section doesn't link to the extension or say how to use the token. *(Done: Profile shows the setup steps. The install step links to the store once `NEXT_PUBLIC_EXTENSION_URL` is set.)*
- [x] **F33:** The delete dialog doesn't name the link. Include its title and domain. _Done: names the link by title._
- [x] **F34:** White initials on light avatar colours are about 2:1. Choose dark or light text per background (`linkHelpers.ts`). _Done: text colour chosen by contrast._
- [x] **F35:** Accessibility markup is missing: _Done: `<h1>` titles, `<nav>`, `<main>`, list markup, labelled search and avatar menu._
  - Page titles aren't `<h1>`.
  - The sidebar has no `<nav>` landmark.
  - The search field has no `aria-label`.
  - The avatar menu button has no label.
- [x] **F36:** Screen readers read the landing mockup's fake text aloud. Add `aria-hidden` to it.
- [x] **F37:** The landing mockup is unreadable at 375px. Hide its sidebar below `md`.
- [x] **F38:** `?page=0` or a non-numeric page crashes the query. Clamp the value or redirect. _Done: invalid page numbers fall back to 1._
- [x] **F39:** Error states are light-themed and differ from page to page. Build one shared dark `ErrorState` component. _Done: shared `ErrorState`._
- [x] **F40:** "recently added" looks like a sort control but does nothing. Make it a real sort menu or remove it. _Done: real sort menu (newest, oldest, title, pinned first), kept in the URL._
- [x] **F41:** The list/grid toggle resets on navigation, and Pinned has no toggle. Save the choice and add the toggle to Pinned. _Done: saved in localStorage; Pinned has the toggle and a sort menu._
- [x] **F42:** Toasts appear in different positions. Set the position once through `toastOptions`. _Done: bottom-right everywhere._
- [x] **F43:** The full URL of every saved link is sent to Google's favicon service. Send only the hostname, or proxy the request. _Done: only the hostname is sent._

## P3

- [x] **F44:** Dates have no year. Show the year when it isn't the current one. _Done._
- [x] **F45:** Row hover `#111` on `#0b0b0b` is invisible. Use about `#161616`. _Done: `#161616`._
- [x] **F46:** Hard-coded hex values bypass `T`: `#a3e635`, `#1a2e05`, `#ef4444`, `#f59e0b` and others. Add tokens for them. _Done (landing mockup avatar colours stay as data)._
- [x] **F47:** The landing mockup hard-codes the initials "LM". Use a neutral glyph.
- [x] **F48:** Delete leftover code: `containers/Home/Home.tsx`, `PaginationControls`, `usePagination`, `useCategoriesSimple`, `globals.css`. _Done._
- [x] **F49:** Pagination differs between pages (`disabled` vs `isDisabled`), and both buttons spin at once. Build one shared component. _Done: shared `Pagination`, only the clicked side spins._
- [x] **F50:** An unknown category shows Next's default light 404. Add a dark `pages/404.tsx`. _Done: dark `pages/404.tsx`._
- [x] **F51:** An empty description shows "No description" in grid view but nothing in row view. Make them consistent. _Done: empty descriptions show nothing in both views._
