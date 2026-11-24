# ADR-001: In-Repository Knowledge Base (`/wiki`) & Mandatory Agent Sync via `AGENTS.md`

- **Status**: Accepted
- **Date**: 2026-11-24
- **Deciders**: Project Maintainers & AI Architecture Team

---

## 1. Context & Problem Statement

The **Braun** hospitality platform spans 10 major functional domains (PMS Front Office, Rooms/Pricing, Corporate/Groups, Housekeeping, Maintenance, Laundry, Purchasing, Restaurant POS, HRM, and Accounting/Admin), comprising 84 Redux slices, 80+ TypeScript models, and over 500 UI components and pages.

Historically, commit messages were terse (e.g., `added things`, `updated a bug`, `k12`), making it difficult to track when API endpoints, models, or domain workflows changed, or for developers and AI agents to quickly understand the full project architecture.

## 2. Decision

1. **In-Repository Wiki (`/wiki`)**:
   - Store all architectural documentation, module maps, and a structured `CHANGELOG.md` directly inside `/wiki` in the Git repository rather than an external, unversioned wiki.
2. **Root `AGENTS.md` Enforcement**:
   - Place an `AGENTS.md` file in the repository root with a strict rule: **every code modification must update `wiki/CHANGELOG.md` and the affected `wiki/modules/*.md` or `wiki/architecture/*.md` file before the task is marked complete.**

## 3. Consequences

- **Positive**:
  - Documentation and code evolve atomically in the same Git working tree and commits.
  - AI agents and developers gain a fast, structured index (`wiki/README.md`) to locate any page, slice, API, or model across all 10 domains without blind searching.
  - Every API change (such as `PmsReservation.ts` endpoint adjustments) is immediately recorded with date, scope, and rationale in `wiki/CHANGELOG.md`.
- **Maintenance Responsibility**:
  - Agents and contributors must treat updating `/wiki` as a mandatory step in the Definition of Done.
