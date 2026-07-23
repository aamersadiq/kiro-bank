---
inclusion: manual
---

# Command: prep-codebase

> Prepare an unfamiliar codebase for AI/human onboarding by running codebase-discovery then understand.
> Arguments: [repo or subsystem] [full|code-only]

Prepare this repo (or the subsystem named in the arguments below) for onboarding and
spec-driven work by running two skills back-to-back:

1. **`codebase-discovery`** — reverse-engineers domain, architecture, business rules and
   workflows into onboarding docs under `docs/`.
2. **`understand`** — builds an interactive knowledge graph of the codebase's architecture
   and components.

## Procedure

1. Resolve `codebase-discovery` via the skill system. If it cannot be found, **stop and report
   an error** naming the missing skill and where it would normally be installed from — do not
   reimplement its behavior or continue without it. Otherwise invoke it with the arguments
   below and wait for it to complete.
2. Resolve `understand` via the skill system. If it cannot be found, **stop and report an
   error** the same way. Otherwise invoke it (scoped to the same repo/subsystem) and wait for
   it to complete.
3. Report what each phase produced (paths to generated `docs/`, and the knowledge graph /
   dashboard location from `understand`), noting any phase skipped due to a missing skill.

Never silently skip a phase or fabricate its output.

```text
$ARGUMENTS
```
