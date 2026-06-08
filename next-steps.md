# db-tui — Next Steps

## Where things stand (post Day 3)

**Working:**
- React app with WebTUI styling
- Multi-screen flow: connections → tables → data
- Connection config via `settings.yaml` (local + remote)
- Node API: `GET /api/connections`, `GET /api/tables`, `GET /api/tables/:name`, `PATCH /api/tables/:name`
- Dynamic schema from Postgres: columns, types, `primaryKey`
- Vim navigation with `isTableReady` (async table mount)
- Normal / insert modes (`I` / `A` to edit, caret start/end)
- `CellEditor` in active cell; **Enter** saves, **Escape** cancels
- `updateCell` + `saveCell` — edits persist to Postgres

**Not done yet:**
- `next-steps.md` is outdated (still describes old `GET /api/rows` flow)
- Save errors replace the whole screen (`setError`)
- PK columns editable in UI (server blocks; UI doesn't)
- Remote connection tested end-to-end on real tables
- Schema columns from original design (`selected`, `tag`, etc.)
- Component/hook cleanup (`App.tsx` is large)
- Visual mode, sort/filter, row detail panel, virtualization

---

## Next session — do first

### 1. Stabilize and document
- [ ] Manual regression on `records`: navigate, edit text/int/bool, Enter saves, Escape cancels, refresh confirms persistence
- [ ] Test remote connection in settings — open a table, edit one cell, confirm it persists
- [ ] Update this file (`next-steps.md`) to match current architecture
- [ ] Journal entry (Day 3): `isTableReady`, mode/keymap split, PATCH + `primaryKey`, Enter vs Escape

### 2. Small UX fixes
- [ ] Save errors as inline/banner — don't replace entire table view
- [ ] Show current mode (`normal` / `insert`) in UI until it's muscle memory
- [ ] Block `I`/`A` on primary-key columns (skip insert mode)
- [ ] Server: return 400 for unknown `connection` id (not generic 500)

---

## Soon after

### 3. Schema closer to CMS design
- [ ] Add `selected`, `tag` (etc.) to `schema.sql`, re-seed
- [ ] Confirm new columns render and save without code changes
- [ ] Support / test `timestamp` and `json` column kinds if needed

### 4. Structure cleanup (when `App.tsx` feels heavy)
- [ ] Extract `CellEditor` → `src/components/CellEditor.tsx`
- [ ] Extract data table → `DataTable.tsx`
- [ ] Move `vimTableNavigator.ts` → `src/hooks/useTableNavigation.ts`
- [ ] Align `getRowKey` with `tableData.primaryKey` (not hardcoded `id`)

---

## Later

- Row detail panel / second view (reuse `src/vim/`)
- Sort and filter
- Connection management UI (YAML or TSV per journal)
- Lowercase `i` / `a` keybindings
- Visual mode
- Virtualized table if row count gets large

---

## Journal questions — status

- **Vim structure for normal/insert/visual?** Yes — split keymaps + `mode` state is a solid base. Add visual when you need selection.
- **Works with any database structure?** Mostly — dynamic columns + PK + PATCH. Gaps: composite PKs untested, no-PK tables, read-only columns.

---

## Done criteria (editing milestone — complete)

- [x] Keys move active cell after table loads
- [x] `I` / `A` open editor in active cell
- [x] Enter saves to Postgres
- [x] Escape cancels without save
- [x] `curl` PATCH updates a row
- [x] Browser table matches DB after refresh