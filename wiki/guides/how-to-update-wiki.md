# Guide: How to Update the Wiki After Code Changes

This guide provides a quick checklist and copy-paste templates for keeping the **Braun** Knowledge Base (`/wiki`) synchronized after every code change, as required by [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md).

---

## 1. Quick 3-Step Workflow

1. **Identify Affected Wiki Page(s)**:
   Check the Module-to-Wiki table in [AGENTS.md](file:///c:/Users/VIP/Desktop/work/Braun/AGENTS.md) or [wiki/README.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/README.md).
2. **Update the Domain Module or Architecture Doc**:
   - Added/renamed a file? Update the **File Map** table in `wiki/modules/<domain>.md`.
   - Changed an API path or function? Update **Section 4 (API Endpoints & Service Functions)** in `wiki/modules/<domain>.md`.
   - Changed a TypeScript interface/DTO? Update **Section 3 (Data Models & Key Interfaces)** in `wiki/modules/<domain>.md`.
   - Added a new Redux slice? Add it to `wiki/modules/<domain>.md` and [wiki/architecture/state-and-api.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/architecture/state-and-api.md).
3. **Log the Change in `wiki/CHANGELOG.md`**:
   Prepend a new entry at the top of the **Chronological Changes** section in [wiki/CHANGELOG.md](file:///c:/Users/VIP/Desktop/work/Braun/wiki/CHANGELOG.md).

---

## 2. Change Log Entry Template

Copy and fill out this block at the top of `wiki/CHANGELOG.md`:

```markdown
### [YYYY-MM-DD] - Short Descriptive Title of Change
- **Type**: `Feature` | `Fix` | `Refactor` | `API/Model` | `UI/UX` | `Config`
- **Module(s)**: [01-pms-front-office](file:///c:/Users/VIP/Desktop/work/Braun/wiki/modules/01-pms-front-office.md)
- **Files Changed**:
  - `app/src/shared/apis/...`
  - `app/src/pages/...`
- **Summary**:
  - Bullet 1 explaining what was changed and why.
  - Bullet 2 explaining any API contract or UI behavior update.
- **Wiki Pages Updated**:
  - `wiki/modules/01-pms-front-office.md`
```

---

## 3. Architecture Decision Record (ADR) Template

When making a major architectural change (e.g., adding a new global library, changing authentication flow, or restructuring folders), create a new file `wiki/decisions/ADR-00X-short-title.md`:

```markdown
# ADR-00X: Title of Decision

- **Status**: Proposed | Accepted | Superseded
- **Date**: YYYY-MM-DD

## 1. Context
What problem or requirement prompted this decision?

## 2. Decision
What architectural approach did we choose?

## 3. Consequences
What files, modules, and workflows are impacted?
```
