# nexl-js docs and task index

Last revised: 2026-12-30. Branch: `feature/unified-engine-modernization`.

Start here. This file lists every document and every open task. The plan files hold the detail; this file holds the status. When a task changes state, update it here first.

Status: ✅ done · 🔶 partly done · ▶️ next · ⏳ planned · 💤 deferred / optional · ❓ needs a decision from the user

---

## 1. Documents

| File | Kind | State | Use it for |
|---|---|---|---|
| [k8s-catalog-plan-and-handoff.md](k8s-catalog-plan-and-handoff.md) | Plan + handoff | **Current** | k8s service catalogue (steps 1–7), latest UI work, open items |
| [persistence-versioning-plan.md](persistence-versioning-plan.md) | Plan | Mostly done (V1–V4) | SQLite revisions, remaining phases V5–V7 |
| [migration-handoff.md](migration-handoff.md) | Plan + handoff | Partly superseded | Backend upgrades (done), frontend phases F0–F4, test commands |
| [ui-refactor-plan.md](ui-refactor-plan.md) | Plan | Historical (Angular 5) | UI phases 1–8; its "do not upgrade Angular/jqWidgets" rule no longer applies |
| [refactor-scan-report.md](refactor-scan-report.md) | Analysis | Historical (Angular 5) | Hotspots, security observations |
| [nexl-js-codebase-reference.md](nexl-js-codebase-reference.md) | Reference | Stale versions | Code layout; its version table still says Angular 5 / Express 4 |
| [how-it-works.md](how-it-works.md) | Reference | Mostly current | Architecture, paths, build flow |
| [running-nexljs.md](running-nexljs.md) | How-to | Current | Local run and frontend dev server |
| [auth-and-ldap.md](auth-and-ldap.md) | Reference | Current | Admin bootstrap, tokens, register/login, LDAP |

Current stack: Node 22+ (`.nvmrc` 24), Express 5, Angular 22 (zoneless, mostly standalone components), jqWidgets still in use, QuickJS sandbox, better-sqlite3 13.

---

## 2. Now

| ID | Task | Status | Source |
|---|---|---|---|
| K8S-4 | Add the yest, crm, batch, operation and prod environments to the catalogue (environment file plus overrides only). Run `compare.py` first and propose an approach before making changes. | ▶️ | k8s §2 |
| OPS-1 | User confirms the signed-in header display with a real login | ❓ | k8s §5 |

---

## 3. Backlog by track

### 3.1 k8s service catalogue (`k8s-catalog-plan-and-handoff.md`)

| ID | Task | Status |
|---|---|---|
| K8S-1 | Field ownership agreed (nexl / CD jobs / Vault) | ✅ |
| K8S-2 | Pilot with two services | ✅ |
| K8S-3 | All `cz-ut` services, compared with GitOps (41/41 match) | ✅ |
| K8S-4 | More environments | ▶️ |
| K8S-5 | Catalogue consumers: no nginx generation; gateway/mesh equivalents for access rules and forwarded prefix; OTel to Splunk (no input files); portal-neutral link data | ⏳ |
| K8S-6 | Create-service API: validate, reject duplicates, write the file, add its import, save a revision, return a YAML preview (no GitOps writes) | ⏳ |
| K8S-7 | "New service" screen, with options loaded from the catalogue | ⏳ (after K8S-6) |
| K8S-8 | Check the services inferred as Python against their real repositories | ⏳ |
| K8S-9 | Back up or version the catalogue (it is outside this repo, and direct writes get no revision) | ⏳ |
| K8S-10 | Fixes to the `ms-cz-ut.js` inventory found in review | 💤 user deferred |
| K8S-11 | Raise with the GitOps owners: how secrets are stored in values files; drifted chart templates | 💤 external |
| K8S-12 | Next Tools menu feature | ❓ user to specify |

### 3.2 UI bugs and polish (current Angular 22 app)

| ID | Task | Status | Source |
|---|---|---|---|
| UI-1 | Dark theme with black/neutral palette, theme kept after reload | ✅ `f442ab9` | k8s §4 |
| UI-2 | Tools → Find service | ✅ `f442ab9` | k8s §4 |
| UI-3 | Auth menu redraw fix and avatar chip | ✅ (pending OPS-1) | k8s §4 |
| UI-4 | Logo is blank: wrong image path (`/nexl/site/nexl/site/images/`) | ⏳ | k8s §5 |
| UI-5 | Audit other screens for zoneless "redraws only after a click" bugs | ⏳ | k8s §5 |
| UI-6 | Non-blocking toast for non-critical errors (`misc/toast`) | ⏳ | ui-refactor Phase 6 |
| UI-7 | Empty states (file tree, search results) and a restyled loader | ⏳ | ui-refactor Phase 6 |
| UI-8 | Split the large components. Explorer (~1220 lines) and editor (~950 lines) are partly split into `file-actions`, `file-persistence`, `tab-state` and `ace-wrapper` services | 🔶 | ui-refactor 4.1–4.2 |
| UI-9 | Split the HTTP tester into request/response parts; fix the `http-requests-buider-and-tester` folder name typo | ⏳ | ui-refactor 4.3 |
| UI-10 | Replace `GlobalComponentsService` with a dialog service | ⏳ | scan report Rank 8 |
| UI-11 | Lazy-loaded feature areas. `main.module.ts` still exists; most components are standalone | 🔶 | ui-refactor Phase 5 |
| UI-12 | Accessibility: `aria-label`s, dialog close labels, narrow-screen header, saved splitter state | ⏳ | ui-refactor Phase 8 |
| UI-13 | Final dark-theme pass on every screen (Ace theme sync is done) | 🔶 | ui-refactor Phase 7 |

### 3.3 Frontend platform (`migration-handoff.md`)

| ID | Task | Status |
|---|---|---|
| FE-F0 | Safety net / manual smoke checklist | 💤 skipped; write the checklist before FE-F2 |
| FE-F1 | Angular 5 → 22 (fresh workspace and port) | ✅ `8d44780`, `fa06a12`, `afc123f` |
| FE-F2 | Replace jqWidgets incrementally. Migrated the header and explorer menus, all workspace split panes, the HTTP tester's panel layout and history, and the request examples accordion. The editor tabs, trees, settings and permissions ribbons, dialogs, grids, and legacy form controls still use jqWidgets. | 🔶 in progress |
| FE-F3 | Theme tokens (done: 71 CSS variables, `data-theme`, ThemeService). Remaining: replace global script tags with imports (`backend/common/*.js`, js-beautify, Ace, CodeMirror) | 🔶 |
| FE-F4 | Integration cleanup: deep links, favicon route, `package.json` files/scripts, remove `node_modules.7z` (ask first), optional CI | ⏳ |

### 3.4 Persistence and versioning (`persistence-versioning-plan.md`)

| ID | Task | Status |
|---|---|---|
| V1 | `db.js`, `versioning.js`, revision saved on file save | ✅ |
| V2 | `/nexl/versioning/{list,get,restore,delete}` routes | ✅ |
| V3 | Version history panel (list and preview) | ✅ `filemanager/version-history` |
| V4 | Restore (backend and UI) | ✅ |
| V5 | Retention settings (`maxRevisionsPerFile`, `retentionDays`) and a cron purge job | ⏳ |
| V6 | One-time backfill script `backend/scripts/backfill-revisions.js` | ⏳ |
| V7 | Revision label input in the save dialog | ⏳ |

### 3.5 Backend, engine and repository hygiene

| ID | Task | Status | Source |
|---|---|---|---|
| BE-1 | Engine import, jq evaluator, QuickJS sandbox, dependency majors (express 5, winston 3, axios 1, …) | ✅ | migration §1 |
| BE-2 | Split `storage-utils.js` (I/O, cache, webhooks, search, backup) | ⏳ | scan report Rank 4 |
| BE-3 | Security gaps: rate limiting, CSRF, LDAP bind password stored in plain text, webhook URL validation | ⏳ | scan report §7 |
| BE-4 | Replace or vendor `ldapjs-no-python`, `figlet`, `clone`, `j79-utils` | 💤 | migration backlog |
| BE-5 | Compare OS-process isolation with QuickJS | 💤 | migration backlog |
| BE-6 | Four stale HTTP expression test expectations (cases #2 and #11): fix or leave | ❓ | migration F0.3 |
| BE-7 | `npm audit`: 5 moderate (`minimatch`/`glob` via archiver 8); do not use `--force` | 💤 | migration §1 |
| DOC-1 | Refresh the version tables in `nexl-js-codebase-reference.md` and `how-it-works.md` (Node ≥6, Angular 5, `ng build --prod`) | ⏳ only when asked | this index |

---

## 4. Adding a task

1. Pick the track. Use the next free ID with that track's prefix (`K8S-`, `UI-`, `FE-`, `V`, `BE-`, `DOC-`). Open a new prefix only for a new track.
2. Add one row with a short description, a status and a source (a plan section or the user's request).
3. Put larger designs in the track's plan file, or in a new `docs/<topic>-plan.md` if the user asks for one, and link it in §1.
4. When a task is finished, set ✅ and add the commit hash. Do not delete the row.
5. Move a task to §2 when it becomes the active work.
