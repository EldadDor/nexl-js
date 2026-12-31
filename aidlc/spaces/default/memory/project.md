# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

- **Repository posture**: Nexl-Server JS is an existing, working brownfield repository. Primary work is incremental UI refactoring (modernization and dark theme) and feature add-ons (such as persistence/versioning).
- **Change discipline**: Prefer minimal, safe, reversible edits over broad rewrites. Preserve existing behavior unless a change is explicitly requested. Follow established repo patterns before introducing new abstractions.
- **Dependency upgrades**: Updating or upgrading needed npm packages is allowed, but ask the user before major changes (major framework/runtime/core dependency bumps or library replacements) and keep each upgrade in its own commit.
- **Scope selection**: For routine work in this repo, prefer brownfield-friendly scopes (`refactor`, `bugfix`, `express`, or `classic`) unless full Ideation/Operation ceremony (`feature`, `enterprise`) is explicitly requested.

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Inherits org.md defaults for AI-DLC runs (existing suite stays green; targeted tests per scope). -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

- **Angular (`frontend/`)**: Follow Angular style conventions with feature-area cohesion. Keep components focused on presentation/UI behavior, templates simple, and constructors/lifecycle hooks thin (move complex logic into services or helper methods). Reuse existing shared building blocks and avoid rename/move-only refactors without clear benefit.
- **UI & Dark Theme**: Favor incremental UI improvements. Use semantic CSS custom properties/design tokens (`surface`, `text`, `border`, `primary`, `muted`, `danger`, `accent`) with a root-level theme switch (data attribute or root class) instead of duplicating component styles or hardcoding raw color names. Maintain accessible contrast and focus states.
- **Node.js Backend (`backend/`)**: Maintain clear separation between HTTP routing/controllers, business logic/services, file/expression parsing, and persistence/versioning. Handle failure paths carefully around parsing, file operations, and save flows.

## Tech Stack

- **Frontend**: Angular (`frontend/`)
- **Backend**: Node.js (`backend/`)
- **Expression Engine**: Custom expression language in `nexl-engine/` that reads files and produces JSON/XML outputs (legacy evaluator + separate opt-in jq-style evaluator)

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

- NEVER break the `nexl-engine/` legacy expression evaluator behavior or its public API (`nexlize`, `handleArgs`, etc.) unless explicitly requested; keep the jq-style evaluator as a separate, opt-in path.
- NEVER introduce breaking HTTP or engine API changes unless explicitly requested.
- NEVER overwrite version history destructively when implementing persistence/versioning features unless explicit restore/overwrite behavior is requested.
- NEVER perform unrelated cleanup or refactoring outside the requested task scope (note larger issues briefly instead).

## Mandated

- ALWAYS inspect the relevant frontend, backend, and `nexl-engine/` code paths, shared services, styling tokens, and side effects before proposing or implementing changes.
- ALWAYS keep persistence/versioning history append-only by default so the latest state is easy to retrieve while preserving prior revisions and existing parsing/output behavior.
- ALWAYS preserve backward compatibility across existing endpoints, file formats, and UI flows unless a breaking change is explicitly approved.

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
