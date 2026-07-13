# db-tui — next steps

Living roadmap for the project. Spec reference: `layout.html`, `db-tui-journal.md`.

**Build approach:** one panel at a time, keyboard-only manual test after each step, journal what felt awkward.

---

## What's done

### Foundation
- App shell: `AppShell`, `MenuBar`, `SplashScreen`, `ShortcutBar` (stub)
- `PanelFrame` with `<dialog popover>` + ESC close
- App state in `App.tsx`: connection, table, `visibleColumns`, `tableData`, `openPanel`
- `DataTable` + `CellEditor` extracted; cell edit + PATCH save works
- Vim table navigation: j/k/h/l, I/A insert, Escape, Enter commit
- `useListNavigation` + `TreeList` for 1D panel lists
- `attachKeymap` / `keymap.ts` pattern for table + list keymaps

### Panels (working)
| Panel | Key | Status |
|-------|-----|--------|
| Database | `d` | Done — list connections, skip unreachable, Enter connects, auto-opens Table |
| Table | `t` | Basic — list tables, Enter selects, opens View |
| View | `v` | **Partial** — see Phase 1 below |
| Help | `h` | Stub — static text only |

### Backend
- `settings.yaml` → `GET /api/connections` (with reachability ping)
- `GET /api/tables`, `GET /api/tables/:name`, `PATCH /api/tables/:name`
- `applyVisibleColumns()` filters column subset for DataTable

### Data flow (working)
`\d` connect → `\t` pick table → View panel → OK → table loads with chosen columns → splash hides.

---

## Decisions (locked in)

These override older journal notes:

- **Enter toggles** add/remove on both panes (no Shift-Enter)
- **`h` / `l`** switch pane focus (left = selected, right = available) — not ctrl-h/ctrl-l
- **Tree list + ✓** instead of checkboxes for column selection

---

## Phase 1 — Finish View panel (`\v`) ← do this first

**Goal:** View panel matches journal spec for everything except the decisions above. Data table shows chosen columns in chosen order; reopening view restores last picks.

### Already working
- Two scrollable panes (left = selected order, right = available columns)
- j/k navigation per pane via `useListNavigation`
- Enter toggles column on/off
- h/l pane focus; each pane keeps its own cursor position
- `<` / `>` reorder in left pane
- OK → `visibleColumns` → fetch + `applyVisibleColumns` → DataTable
- Table select auto-opens view; `\v` reopens when table is selected

### 1.1 Reopen persistence
When `\v` opens for a table that already has `visibleColumns`, pre-fill `selectedNames` from that instead of resetting to `[]`.

- Pass `initialSelection?: string[]` from `App` into `ViewPanel`
- Only reset selection when `selectedTable` changes, not every time `columns` refetches

**Done when:** Pick columns → OK → reopen `\v` → same columns still selected in same order.

### 1.2 `G` / `gg` list jumps
On the focused pane:
- `G` → jump to last item
- `gg` → jump to first item (two-key sequence, ~300ms window)

- Add `list-top` / `list-bottom` to `vim/types.ts`
- Handle in `useListNavigation` or a view-specific hook
- Clamp index when list is empty

**Done when:** Long column list; `gg` and `G` work on whichever pane is focused.

### 1.3 `/` filter
Footer shows `/`; press `/` to filter the **focused** pane live (no Enter to apply).

- State: `filterQuery`, `isFilterMode`
- Derive `filteredAvailable` / `filteredSelected` from query
- Pass filtered arrays to `TreeList` and `useListNavigation` `itemCount`
- Clamp `selectedIndex` when filter shrinks the list
- `Escape` clears filter and exits filter mode
- While filtering, only accept typing + Escape (ignore other vim keys)

**Done when:** Type `/id` on right pane → only matching column names shown; switch to left pane with `h` → filter applies there instead.

### 1.4 Sort badges (`1` / `2`)
On the **left** pane, highlight a column and press `1` or `2` to toggle `[1 order]` / `[2 order]` badges next to the name.

- State: `primarySort: string | null`, `secondarySort: string | null`
- Update `getLabel` on left pane
- Extend `onConfirm` to pass sort info, e.g. `{ visibleColumns, primarySort, secondarySort }`
- **MVP sort:** client-side row sort in `tableUtils` after fetch (server `ORDER BY` later)

**Done when:** Badge shows on column; OK → rows sorted by primary then secondary.

### 1.5 Keymap cleanup
`ViewPanel` currently uses a raw `document.addEventListener` for h/l, `<`, `>`. Consolidate into `viewPanelKeymap` (commented stub in `keymap.ts`) + `attachKeymap` as you add `/`, `gg`, `1`, `2`.

### 1.6 Polish
- Fix `TreeList` className: `tree-List` → `tree-list` (CSS targets `.tree-list`)
- Optional: `a` = select all visible (filtered) columns, `n` = clear selected
- Optional: `GET /api/tables/:name/columns` so opening view doesn't fetch full table data just for schema
- Update instructions `<p>` to match final keys

**Phase 1 done when:** Full keyboard path works: toggle columns → reorder → filter → set sort → OK → table correct. Reopen restores state. No mouse required.

---

## Phase 2 — Table panel polish (`\t`)

Table panel works but is thin compared to `layout.html`.

- Search/filter by table name (client-side; `/` or dedicated input)
- Preview pane: first 2 rows of selected table
- Column badges (alphabetical) for selected table
- Exclude system tables from list
- **Later (journal):** netrw-style `-` back, `p` details, `f` favorite

**Done when:** Browse tables with search + preview before opening View.

---

## Phase 3 — Help panel + shortcut bar (`\h`)

- Full keybinding list (table, panels, global — can codegen from `keymap.ts` later)
- Checkboxes to pin shortcuts → `ShortcutBar` under menu (currently empty stub)
- Add `\v` and view-panel keys once Phase 1 is done

**Done when:** Pin `\d` and `\t` → second bar shows those keys.

---

## Phase 4 — Global keyboard system

| Feature | Status |
|---------|--------|
| Plain `d`/`t`/`v`/`h` shortcuts | Temporary stand-in |
| Leader key `\` + letter | Not started |
| ESC closes panel | Done |
| Keymap layering | Partial — global vs panel vs table vs insert |
| Status / mode indicator (`normal` / `insert`) | Not started |
| Mini-buffer (echo keys) | Future |
| `:wq` save + close | Future |

**Done when:** `\d` etc. match button labels; only one keymap active at a time; mode visible somewhere on screen.

---

## Phase 5 — Registers panel (`\y`)

Stub file exists (`RegistersPanel.tsx` is empty). Not wired in `App` or `MenuBar`.

- `registers.yaml` + read/write API
- Show system clipboard (`navigator.clipboard.readText()`)
- Vim registers `a`, `b`, `c` — editable, auto-save on change
- Wire `\y` in menu + global keymap

---

## Phase 6 — Query panels (`\e`, `\o`)

Stub files exist. Most complex panels — do last.

**Edit query (`\e`):**
- SQL editor (textarea with its own insert-mode keymap)
- Preview / Run / Save
- Block destructive ops server-side (DROP, DELETE, etc.)
- `saved-queries.yaml` + CRUD API

**Open query (`\o`):**
- Browse saved queries
- Run or hand off to Edit query panel

These can short-circuit the normal db → table → view flow.

---

## Phase 7 — Data table extras

| Feature | Notes |
|---------|-------|
| Column subset from View | Done via `visibleColumns` |
| Splash hidden when data loads | Done |
| `za` toggle column fold | Journal — later |
| `:m +1` / `:m -1` move column in layout | Journal — later |
| ctrl-f / ctrl-b page scroll in active field | Journal Day 4 |

---

## Phase 8 — Backend / persistence

| File / API | Status | Used by |
|------------|--------|---------|
| `settings.yaml` | Done | Database panel |
| `saved-queries.yaml` | Not started | Query panels |
| `registers.yaml` | Not started | Registers panel |
| Columns-only endpoint | Optional | View panel |
| Table preview with `LIMIT 2` | Optional | Table panel |

**Ongoing:** saved DB connections must stay optional — unreachable connections show `X`, never crash the app (already handled in DatabasePanel).

---
## Per-panel checklist (repeat for each new panel)
1. Build UI in `PanelFrame` with mock data
2. Add `useListNavigation` or panel-specific keymap
3. Wire to real API / yaml
4. Wire confirm action to app state (+ next panel in chain if applicable)
5. Add global shortcut
6. Manual test: keyboard only, no mouse
7. Note what felt awkward in `db-tui-journal.md`
---
## What to do next (in order)
1. **View 1.1** — reopen persistence (`initialSelection`)
2. **View 1.2** — `G` / `gg`
3. **View 1.3** — `/` filter
4. **View 1.4** — sort badges + client-side sort
5. **View 1.5–1.6** — keymap cleanup + polish
6. **Table panel** — search + preview
7. **Help + ShortcutBar**
8. **Leader key + mode indicator**
9. Everything else (registers, queries, table extras):w
