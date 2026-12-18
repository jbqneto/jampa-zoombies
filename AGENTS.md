
## Repo rules (set by José)
- Never commit screenshots, captures, videos or other generated binaries (docs/compare/ is git-ignored). Keep them local; reference them in STATUS.md by path only.
- Before every commit run `git status` and check sizes (`git diff --cached --stat`); anything over ~500 KB that is not a shipped game asset must not be committed.
- Local tests (browser/Playwright/headless) must run MUTED: start with audio disabled (e.g. Chrome `--mute-audio`, or the game's mute setting).
