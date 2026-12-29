# nexl as the source of truth for k8s services: plan and handoff

Last revised: 2026-12-30. Branch: `feature/unified-engine-modernization`.

> This repository is public. Keep secrets, internal addresses and environment details out of this file.

## 1. Goal

1. Describe every k8s service in nexl files, first for `cz-ut`, later for all environments.
2. Compare those files with the GitOps repository (read-only).
3. Provide an API and a "New service" screen to add a service.
4. Improve the nexl UI along the way, including a **Tools** menu.

`docs/ui-refactor-plan.md` and `docs/migration-handoff.md` describe the old Angular 5 app. The frontend is now Angular 22, so treat them as history.

## 2. Approved plan and status

| Step | What | Status |
|---|---|---|
| 1 | Field ownership (below) | Agreed |
| 2 | Pilot with two services | Done |
| 3 | All `cz-ut` services, compared with GitOps | Done: 41/41 match, 0 missing from the catalogue |
| 4 | More environments: yest, crm, batch, operation, prod (environment file plus overrides only) | **Next** |
| 5 | Consumers of the catalogue (revised, below) | Not started |
| 6 | Create-service API | Not started |
| 7 | Dedicated "New service" screen | Not started |

**Step 1, ownership**
- nexl: identity, routes, resources, replicas, autoscaling, env, Java options, secret key names.
- CD jobs: image tag and pod annotations.
- Vault: secret values. No secret values go into nexl.

**Merge order:** defaults → type (java/python/node) → environment → service → service-in-environment. Services are keyed by GitOps app name; the legacy name is `info.key`.

**Step 5, revised by the user**
- Do not generate nginx locations; nginx locations are going away.
- Before nginx is removed, its access restrictions and forwarded-prefix header (used by Swagger UI) need an equivalent in the gateway or mesh.
- Logs are collected with OpenTelemetry into Splunk (HEC), so no Splunk input files.
- Developer portal: probably "Homepage", not decided. Keep link data portal-neutral.

**Step 6, API**
- Validate, refuse duplicates, write the service file, add its import to `index.js`, save a revision, return a YAML preview.
- No writes or pull requests to GitOps (compare only, for now).
- The existing `save-file-to-storage` endpoint overwrites without validation; use it for trials only.

**Step 7, screen**
- A dedicated screen in the nexl UI.
- Load environments, types and defaults from the catalogue instead of hard-coding them.

## 3. Catalogue (outside this repo)

Location: `%USERPROFILE%\.nexl\storage\jenkins\deployment\k8s\catalog\`

| File | Content |
|---|---|
| `index.js` | One import line per file; example URLs in the header |
| `lib.js` | Merge (`'__remove__'` drops an inherited key), `commonValues`, `stageValues`, `topologyEntry`, `serviceInfo`, `directory` |
| `defaults.js`, `env\cz-ut.js` | Defaults, types, environment |
| `services\*.js` | 41 fully described `cz-ut` services |
| `deployments.js` | Where each of 158 apps is deployed (mirrors GitOps topology) |
| `outside.js` | 117 identity-only entries, used by search |
| `compare.py` | Read-only comparison with GitOps |

```powershell
# server must be running
python "$env:USERPROFILE\.nexl\storage\jenkins\deployment\k8s\catalog\compare.py"
curl.exe -g 'http://localhost:8181/jenkins/deployment/k8s/catalog/index.js?expression=${stageValues(${app},${env})~Y}&app=<app>&env=cz-ut'
```

Inputs:
- GitOps repo `C:\Workspaces\DevOps\DevGitOps-Repo` (read-only): `applications\topology.yaml`, `values\cz\common`, `values\cz\<stage>`.
- Inventories in `...\deployment\k8s\ut\ms-{cz,crm,batch,operation}-ut.js`.
- Legacy `...\deployment\micro-services\{deploy-ms,ms-information}.js`, still used by existing jobs. Do not change them.

nexl behaviour to remember:
- `"@ ./file.js";` is static text inclusion, with no folder scanning. Avoid `$$`, `$&`, `` $` `` and `$'` in included files.
- URL arguments are not globals inside functions; pass them as parameters.
- The engine evaluates `${...}` inside returned strings; a literal `$` is written `\u0024`.
- `~Y` returns YAML.
- Files written directly to storage get no nexl revision, and the catalogue is not in this git repo. Back it up or version it.

## 4. UI work from the last session (committed in `f442ab9`)

**Dark theme**
- Black and neutral gray palette in `frontend/src/themes.css`.
- `ThemeService.init()` is now called in `main.ts`, so the theme survives reload.

**Tools → Find service**
- `frontend/src/app/main/tools/service-search/`; data comes from the catalogue's `directory()`.
- Name autocomplete; filters for environment, group, type and React apps.
- One menu entry only (the user asked for that instead of four).

**Login and user display**
- Cause of "login" showing after refresh: the app is zoneless, so the HTTP response updated fields without redrawing.
- Fix: `detectChanges()` in the `AUTH_CHANGED` handler of `header/auth-menu`.
- Signed in: avatar chip with name and role, and a menu (Change password, Sign out).
- Signed out: "Not signed in" badge, "Sign in" button, amber header line. Register / Reset is kept.
- Verified in headless Edge with a faked session response. The user has not yet confirmed it with a real login.

## 5. Open items

- [ ] User to confirm the login display with a real session.
- [ ] Logo is blank: `nexl-logo.component.css` requests `/nexl/site/images/…`, but the build outputs it under `/nexl/site/nexl/site/images/`.
- [ ] Other screens that update from HTTP responses may also redraw only on the next click (zoneless).
- [ ] Confirm the type of the services inferred as Python (compare with the real repositories).
- [ ] Deferred by the user: fixes to the earlier `ms-cz-ut.js` inventory found in review.
- [ ] Raise with the GitOps owners: review how secrets are stored in values files, and drifted chart templates.
- [ ] The user will specify the next Tools feature.

## 6. Handoff

**Working rules**
- Read the code path first; make small changes and preserve behaviour.
- No tests, docs or Markdown unless asked. Ask before major dependency changes.
- Never write to the GitOps repo.
- The user prefers to approve a plan before larger steps.

**Build and run**
- `cd frontend; npm run build` writes to `site\`. Then press Ctrl+F5.
- Server: `node ./bin/nexl`, UI at `http://localhost:8181/nexl/site/`. A frontend build needs no restart.

**Working tree at handoff**
- `package-lock.json` and `frontend/package-lock.json` have local changes that are left uncommitted by design.
- `.gitconfig` and `*.repo-credentials` are ignored by git.
- `nexl.zip` is untracked. Do not commit it without asking (avoid `git add -A`).

**Start the next session with**
> Read `docs/k8s-catalog-plan-and-handoff.md`, run the catalogue compare, then propose how to do Step 4 before changing anything.
