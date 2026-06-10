# Keyboard navigation and component structure

## User

ok look at layout.html . The description of what should happen is in it. I want vim-like keyboard navigation (the menu buttons can be triggered with the keystrokes listed, like \h to trigger the help button). 

Can you break down how I should approach doing all this stuff? Make a list of features and then give me an order of how I can approach this? 

I would like to get one panel at a time working, but I also would like to make the panels components (is component the right word? reuseable for react).

## Assistant

I'll read `layout.html` and scan the React app structure so the feature list and build order match what's already there.

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/layout.html"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/App.tsx"}
```

### Tool Glob File Search

```
{"targetDirectory":"/Users/emma/04_CODE/02_tools/db-tui/src","globPattern":"**/*.{tsx,ts,jsx,js}"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/vim/keymap.ts"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/vim/attachKeymap.ts"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/hooks/vimTableNavigator.ts"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/devlog/db-tui-journal.md"}
```

### Tool Glob File Search

```
{"targetDirectory":"/Users/emma/04_CODE/02_tools/db-tui","globPattern":"**/*"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/devlog/next-steps.md"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/vim/types.ts"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/src/main.tsx"}
```

### Tool Read File V2

```
{"path":"/Users/emma/04_CODE/02_tools/db-tui/server/index.ts","limit":80}
```

## Assistant

Here’s a breakdown based on `layout.html`, your journal notes, and what you already have in React (`App.tsx`, `vim/`, `useTableNavigation`).

---

## Yes — “components” is the right word

In React, each panel should be a **reusable component**. The pattern you want is:

- **Shell components** — layout that stays on screen (menu bar, splash, data table area)
- **Panel components** — modal dialogs with shared chrome (header, ESC hint, OK/Close)
- **Hooks** — vim keymaps and list navigation, separate from UI
- **State** — which connection/table/columns are active (lifted above panels so the data table can use it)

`layout.html` is your **wireframe/spec**; React components are the **implementation**.

---

## Feature list (from `layout.html` + your journal)

### A. App shell (always visible)

| Feature | Notes |
|--------|--------|
| Menu bar | Buttons: `\d` database, `\t` table, `\v` view, `\e` edit query, `\o` open query, `\y` clipboard, `\h` help |
| Splash screen | ASCII art; hidden once table data is loaded |
| Main data area | Spreadsheet-style table (you already have this in `App.tsx`) |
| Optional shortcut bar | Second row under menu — pinned keystrokes from Help panel |
| Status / mode indicator | From journal: show `normal` / `insert` until muscle memory |

### B. Global keyboard system

| Feature | Notes |
|--------|--------|
| Leader-key menu shortcuts | `\` + letter opens the matching panel (same as clicking the button) |
| ESC closes active panel | Shown in every panel header |
| Enter confirms panel action | Connect, Select Table, OK, etc. |
| Keymap layering | Global (menu) → panel (list nav) → table (existing `useTableNavigation`) → insert (cell editor) |
| Mini-buffer (future) | Echo typed keys before action fires — good after basic keymaps work |
| `:wq` (future) | Save panel settings and close |

### C. Panels (7 dialogs)

**1. Database (`\d`)** — simplest, starts the flow  
- List connections from `settings.yaml` (API: `GET /api/connections` already exists)  
- Select + Connect (Enter)  
- On success → auto-open Table panel  

**2. Table (`\t`)** — disabled until connected  
- Header shows current DB name  
- Search/filter by table name  
- Scrollable list (exclude system tables)  
- Preview: first 2 rows + column badges (alphabetical)  
- Select + Enter → open View panel  
- Journal extras later: netrw-style `-` back, `p` details, `f` favorite  

**3. View (`\v`)** — column picker before data loads  
- Left: all columns with checkboxes + select all/none  
- Right: ordered list of checked columns  
- `<` / `>` reorder selected column (note: layout says `<` moves down, `>` moves up — document that clearly)  
- OK → fetch/display data with chosen columns  

**4. Edit query (`\e`)** — most complex; optional upstream path  
- SQL editor, Preview / Run / Save  
- Block destructive ops (DROP, DELETE rows/columns)  
- Save to `saved-queries.yaml` (title + query + connection)  
- New server endpoints + file I/O  

**5. Open query (`\o`)**  
- Browse `saved-queries.yaml`  
- Run or send to Edit query panel  

**6. Clipboard & registers (`\y`)**  
- Show system clipboard  
- Vim registers `a`, `b`, `c` — editable, auto-save to `registers.yaml`  

**7. Help (`\h`)**  
- List all keybindings  
- Checkboxes to pin shortcuts to the second menu bar  

### D. Data table (already partly built)

| Feature | Status |
|--------|--------|
| j/k/h/l cell movement | Done (`useTableNavigation`) |
| I/A insert, Escape normal | Done |
| Enter save cell | Done |
| Column subset from View panel | Not yet — needs view state wired in |
| Splash hidden when data loads | Not yet |
| za fold, `:m` column move | Journal — later |

### E. Backend / persistence (new work)

| File / API | Used by |
|-----------|---------|
| `settings.yaml` | Database panel (exists) |
| `saved-queries.yaml` | Query + Open query panels |
| `registers.yaml` | Registers panel |
| Table preview endpoint (optional) | Table panel — or client-side fetch with `LIMIT 2` |

---

## Recommended build order (one panel at a time)

The goal is: **shell first, then panels in user-flow order**, reusing your existing table vim code last.

### Phase 0 — Foundation (do this before any panel)

This is the scaffolding everything else hangs on.

1. **Port the shell from `layout.html` to React**  
   - `AppShell`: menu bar, splash container, data area  
   - Move styles from `layout.html` into `style.css` or CSS modules  
   - Stop using `App.tsx`’s screen-switching (`connections` → `tables` → `data`); that becomes panel-driven state instead  

2. **App state model** (one place, panels read/write it)  
   ```ts
   connection: ConnectionSummary | null
   table: string | null
   visibleColumns: string[]  // order matters
   tableData: TableResult | null
   openPanel: 'database' | 'table' | 'view' | ... | null
   ```

3. **Panel primitives**  
   - `PanelFrame` — WebTUI box, header title, “ESC”, children, footer buttons  
   - `usePanel` or `PanelContext` — `open(id)`, `close()`, `isOpen(id)`  
   - Render with `<dialog>` + `showModal()` / `close()`, or a fixed overlay — pick one pattern and stick with it  

4. **Global keymap router** (extend your existing `attachKeymap`)  
   - When `openPanel === null` and focus is not in an input: `\d`, `\t`, etc. open panels  
   - When a panel is open: ESC closes; panel-specific map handles j/k, Enter  
   - When data table is active: delegate to existing `useTableNavigation`  
   - `shouldIgnore`: skip when `event.target` is `input`, `textarea`, or `contentEditable`  

   Leader key: start with **two-key sequence** (`\` then `d` within ~500ms). Simpler than true Vim leader and matches your button labels.

5. **Extract `DataTable` + `CellEditor`** from `App.tsx` into components (your `next-steps.md` already suggests this). Plug into the shell’s data area; splash hides when `tableData` is set.

**Done when:** Layout looks like `layout.html`, `\h` opens an empty Help panel, ESC closes it, splash still shows, no regression on table editing once you wire data back in.

---

### Phase 1 — Database panel (`\d`)

Smallest panel, unblocks everything else.

- Reuse `GET /api/connections`  
- List with j/k + Enter (introduce `useListNavigation` — same pattern as table nav but 1D)  
- On Connect: set `connection`, enable `\t` button, auto-open Table panel  
- Replace old “Choose a database” screen entirely  

**Done when:** You can connect via keyboard only and land in Table panel.

---

### Phase 2 — Table panel (`\t`)

- Reuse `GET /api/tables?connection=...`  
- Search input (filter client-side for now)  
- Scrollable list + `useListNavigation`  
- Preview pane: either `GET /api/tables/:name?limit=2` or full fetch + slice first 2 rows  
- Column badges from metadata  
- On Select: set `table`, open View panel  

**Done when:** Full keyboard path: `\d` → connect → pick table → View opens.

---

### Phase 3 — View panel (`\v`)

- Input: column list from table metadata (fetch schema or reuse table endpoint)  
- Checkbox list + select all/none  
- Ordered column list with `<` / `>`  
- On OK: set `visibleColumns`, fetch/display data, hide splash  

This is the bridge between “picker UI” and your existing spreadsheet.

**Done when:** Data table shows only selected columns in chosen order; splash disappears.

---

### Phase 4 — Help panel (`\h`)

- Static keybinding list (can codegen from your keymap objects later)  
- Checkboxes → pinned shortcuts → optional `ShortcutBar` under menu  
- Good for validating panel UX without new backend work  

---

### Phase 5 — Registers panel (`\y`)

- `registers.yaml` + small API  
- `navigator.clipboard.readText()` for system clipboard  
- Auto-save on change (no Save button, per spec)  

---

### Phase 6 — Query panels (`\e`, `\o`)

Do these last — new persistence, SQL validation, and they can short-circuit the normal flow.

- `saved-queries.yaml` + CRUD API  
- Query editor component (textarea with its own insert-mode keymap)  
- Server-side guardrails on SQL  
- Open query → Run or Edit (hands off to query panel)  

---

## Suggested folder structure

```
src/
  components/
    layout/
      AppShell.tsx
      MenuBar.tsx
      SplashScreen.tsx
      ShortcutBar.tsx
    panels/
      PanelFrame.tsx
      DatabasePanel.tsx
      TablePanel.tsx
      ViewPanel.tsx
      HelpPanel.tsx
      RegistersPanel.tsx
      QueryPanel.tsx
      OpenQueryPanel.tsx
    data/
      DataTable.tsx
      CellEditor.tsx
  hooks/
    useListNavigation.ts    # j/k in panels
    useTableNavigation.ts   # rename from vimTableNavigator
    usePanelStack.ts
    useGlobalKeymap.ts
  state/
    useAppState.ts          # or React context
  vim/
    keymap.ts               # table maps (existing)
    globalKeymap.ts         # \d, \t, ESC, etc.
    panelKeymap.ts          # shared panel keys
    attachKeymap.ts         # existing
```

---

## How panels stay reusable

Each panel component should look like:

```tsx
type DatabasePanelProps = {
  connections: ConnectionSummary[]
  onConnect: (conn: ConnectionSummary) => void
  onClose: () => void
}
```

- **No fetching inside the panel** at first — parent loads data, panel renders + emits events  
- **`PanelFrame` wraps all panels** — shared header, ESC, WebTUI classes  
- **Keymaps attach per panel** via `useEffect` when mounted, same as `useTableNavigation` does today  
- **Flow chaining lives in the parent** (`AppShell` or `App.tsx`): “on connect → open table panel”, not inside `DatabasePanel`  

That keeps panels testable and swappable.

---

## Reuse what you already built

You don’t need to throw away the vim work:

```9:18:src/vim/keymap.ts
export const tableNormalKeymap: KeyMap = {
    ...bind(['j', 'ArrowDown'], {type: 'move', row: 1, col: 0 }),
    ...bind(['k', 'ArrowUp'], {type: 'move', row: -1, col: 0 }),
    // ...
}
```

- **Table keymaps** stay scoped to when `openPanel === null` and the data table is focused  
- **New `globalKeymap`** handles `\` sequences and only runs when no panel is open (or when menu should work globally — your call, but usually panels eat keys first)  
- **`attachKeymap` + `resolveAction`** pattern scales; you may later need **multi-key sequences** (leader + letter), which is a small extension on top  

---

## Practical “one panel at a time” checklist

For each panel, repeat:

1. Build UI in `PanelFrame` with hardcoded/mock data  
2. Add `useListNavigation` (or panel-specific keys)  
3. Wire to real API / yaml  
4. Wire confirm action to app state + next panel in chain  
5. Add `\x` to global keymap  
6. Manual test: keyboard only, no mouse  
7. Journal what felt awkward  

---

## What I’d do first tomorrow

1. Phase 0 shell + `PanelFrame` + Help panel stub (`\h` / ESC)  
2. Phase 1 Database panel  
3. Phase 2 Table panel  
4. Extract and re-home `DataTable`  
5. Phase 3 View panel  
6. Everything else  

That order follows the real user journey in `layout.html` (database → table → view → data) and keeps backend risk low until the core path works.

If you want, in a follow-up I can sketch the `useGlobalKeymap` leader-key design or the `PanelFrame` + `openPanel` state shape in more detail — still in Ask mode, no edits.