# db-tui — Next Steps

## Where things stand

**Working:**
- React app with WebTUI styling
- PostgreSQL `dbtui` database with `records` table and seed data
- Node API (`server/`) serving `GET /api/rows`
- React loads rows via `fetch('/api/rows')`
- Vim keymap infrastructure (`src/vim/`)

**Broken / incomplete:**
- Vim navigation after switching to async data load
- `useTableNavigation` hook not updated for “table appears later”
- `App.tsx` has leftover duplicate lines at the top (lines 5–6) that need removing

---

## Current step: Fix vim navigation with async Postgres data

### What’s happening

`App.tsx` shows `<p>Loading…</p>` first, then renders the `<table>` after fetch completes.

`useTableNavigation` runs its `useEffect` on the first render, when `tableRef.current` is still `null`. The effect bails out and never attaches the keymap.

The effect dependency array is only `[tableRef]`. The ref object never changes between renders, so the effect **does not run again** when the table finally mounts. Result: data loads, table displays, keys do nothing.

### What needs to happen

1. **`App.tsx`** — inside the component, after `loading`, `error`, and `rows` are defined:
   - Compute `isTableReady = !loading && !error && rows.length > 0`
   - Pass it to the hook: `useTableNavigation(tableRef, isTableReady)`
   - Remove the stray lines at the top of the file (duplicate `isTableReady` / `useTableNavigation` outside the component)
   - Keep only one `useTableNavigation` call inside `App`

2. **`vimTableNavigator.ts`** — accept `isTableReady: boolean` as a second argument
   - At the start of `useEffect`: `if (!isTableReady) return`
   - Add `isTableReady` to the dependency array: `[tableRef, isTableReady]`
   - Keep `requestAnimationFrame(() => table.focus())` inside the effect so focus happens when the table is real

3. **`vim/keymap.ts`** — fix line 13:
   - Change `ArrowDown` to `ArrowRight` for the `l` binding

4. **Verify**
   - Terminal 1: `npm run server`
   - Terminal 2: `npm run dev`
   - Table loads from Postgres
   - Active cell highlights on first cell without clicking
   - `j` / `k` / `h` / `l` move the highlight

### Why this pattern matters later

Any time data loads asynchronously (fetch, different table, tab switch), the navigator must re-attach when the DOM is ready — not only on first mount. `isTableReady` (or `rows.length`) as an effect dependency is the standard fix.

---

## High-level next steps

**Stabilize what you have**
- Fix vim navigation with `isTableReady` (above)
- Confirm `dotenv` loads before `Pool` in `server/db.ts` (or use `tsx --env-file=.env.local`)
- Delete dead vanilla files: `test.ts`, `main.ts`, `counter.ts`
- Move `Row` type to `src/types.ts`; keep `dummydata.ts` only if you still want local fallback data

**Editing**
- Add normal vs edit mode to vim keymap (`Enter` to edit, `Escape` to cancel)
- Render an input in the active cell while editing
- Skip keymap when focus is in an input/select (already partially handled by `isTypingInFormControl`)

**Save back to Postgres**
- Add `PATCH /api/rows/:id` (or `PUT`) on the server
- On save, `fetch` the update and refresh row state in React
- Map `data-active` cell → column name → SQL `UPDATE`

**Schema and columns**
- Add missing columns to match your original design (`selected`, `tag`, etc.)
- Update `schema.sql`, re-seed, confirm dynamic columns still render from keys

**Connection settings**
- TSV or JSON file for saved database connections (per your journal)
- UI or config to switch between local Postgres and a remote host
- Same React table; only the API connection string changes

**Cleanup and structure**
- Move `vimTableNavigator.ts` → `src/hooks/useTableNavigation.ts`
- Split `App.tsx` into smaller components (`DataTable`, `TableRow`) when it gets hard to read

**Later**
- Remote Postgres (change `DATABASE_URL` only)
- Row detail panel / second view with its own vim keymap reusing `src/vim/`
- Virtualized table if row count gets large

---

## Done criteria for the current step

- [ ] Keys move active cell immediately after table loads
- [ ] No click required to start navigating
- [ ] `curl http://localhost:3001/api/rows` returns three rows
- [ ] Browser table matches database content
- [ ] No duplicate / broken code at top of `App.tsx`