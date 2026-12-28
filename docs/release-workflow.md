# English and German Release Workflow

This workflow publishes the English application to `NameLesSs00/Braunn` and a German-only build to `NameLesSs00/BraunnDe`, then leaves the working session on the English repository.

## Repository and language targets

| Target | Repository | UI locale | Public link |
| --- | --- | --- | --- |
| English | `https://github.com/NameLesSs00/Braunn.git` | `APP_LANGUAGE = 'en'` | `https://braun-dashboard.tech-gear.net/` |
| German | `https://github.com/NameLesSs00/BraunnDe.git` | `APP_LANGUAGE = 'de'` | Link to the English app above |

The German target is German-only, not a bilingual language switch. It must include a visible link to the English app. Keep German-specific commits and configuration out of the English repository.

## Release steps

1. **Inspect before changing anything**
   - Confirm the current repository, branch, remotes, and worktree status.
   - Preserve all user changes; do not reset, clean, force-push, or include unrelated work.
   - Check authentication and that the intended remote repositories and target branches are accessible.
2. **Verify the English release**
   - Confirm `app/src/config/appConfig.ts` selects English.
   - Run the production build, lint, and tests from the English checkout.
   - Resolve build failures before publishing. Report pre-existing type-check or translation-audit findings rather than silently treating them as passed.
   - Review the exact staged diff and commit only the intended changes.
3. **Publish English**
   - Push the intended commit to the configured English repository and its agreed branch, using a normal fast-forward push.
   - Confirm the remote branch points to the pushed commit.
4. **Prepare the German release separately**
   - Use a separate clone or worktree for `BraunnDe`; do not transform the English checkout in place.
   - Bring over only the intended English release changes, preserving target-repository-specific history and configuration.
   - Set `APP_LANGUAGE` to German and verify German routes, date formatting, and translation coverage.
   - Add or verify a clearly visible link labeled in German (for example, **Englische Version**) to `https://braun-dashboard.tech-gear.net/`.
   - Run the production build, lint, and tests in the German checkout. Review its diff and commit only the German release changes.
5. **Publish German**
   - Push to the agreed branch of `NameLesSs00/BraunnDe` using a normal fast-forward push.
   - Confirm the remote commit and, if deployment is configured, verify the deployed German UI and English link.
6. **Return to English**
   - Leave the active working directory/repository on `NameLesSs00/Braunn`, on its English branch.
   - Verify `APP_LANGUAGE` is English and the worktree is clean (or report any intentionally retained changes).
   - Keep the German checkout separate for the next release.

## Safety and reporting

- Never put access tokens in chat, files, command history, or commits. Use Git Credential Manager or authenticated `gh`/Git credentials.
- Do not push if the required build fails, the target branch is unclear, or credentials/permissions are unavailable. State the blocker and the exact checks completed.
- Do not use force-push. Fetch and inspect remote divergence before pushing.
- Report commit IDs and push results for each repository separately. Do not claim a push or deployment succeeded without verifying it.
