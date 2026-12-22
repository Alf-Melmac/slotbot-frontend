---
name: dependency-updates
description: >
  Check for and apply dependency updates in the Slotbot frontend: npm packages, the Node.js and npm
  pin, Vite+, the pinned agent skills and the pinned Claude Code LSP plugin. Use this skill
  whenever the user asks for outdated dependencies, wants to update, upgrade or bump packages
  (even a single one), asks whether an update has breaking changes, or mentions `vp outdated`.
---

# Dependency updates

The project-specific rules live in `CONTRIBUTING.md`, section "Updating Dependencies". Read it
first; this skill adds the order of work and what has to happen around it. Don't copy those rules
in here: if a rule is missing or wrong, fix it in `CONTRIBUTING.md`.

The work has two phases. First research and report without touching the repo, then apply what the
user approved.

## 0. Global `vp`

Compare the global version from `vp --version` with `npm view vite-plus version`. If the global
one is outdated, ask the user right away to run `! vp upgrade` themselves (it changes their
machine-wide `vp`). The research (steps 1–4) can go on before the upgrade, but nothing gets
updated ("3. Apply") until `vp --version` shows the new version. `vp migrate` upgrades the project
to the global version, so with an outdated global `vp` it can't update Vite+ the intended way.

## 1. Research

1. **Packages:** run `vp outdated`. Ranges use `^`, so "Wanted" only shows the newest version
   within the current major; look at "Latest".
2. **Node.js and npm:** `vp env list-remote --lts --sort desc` shows the newest LTS release (and
   whether a newer LTS major exists). Look up the npm version it ships with:

   ```bash
   curl -fsSL https://nodejs.org/dist/index.json | jq -r '.[] | select(.version == "v<node-version>") | .npm'
   ```

3. **Agent tooling:**
   - Skills: `vp dlx skills check` against `skills-lock.json`.
   - Claude Code LSP plugin: compare the `ref` of `typescript-native-lsp` in
     `.claude/settings.json` with the commit of the latest release of its repo:

     ```bash
     gh api "repos/<repo>/commits/$(gh api 'repos/<repo>/releases/latest' -q .tag_name)" -q .sha
     ```

     Only a new release is an update. Commits after the release aren't,
     so never compare with the newest commit of the default branch. Report the update with the
     release versions (e.g. 2.3.0 → 2.4.0), not only the commit hashes.
4. **Release notes:** for every update, read the notes of _all_ versions between current and
   latest (`gh release list` / `gh release view` on the package's repo, or its `CHANGELOG.md`).
   Match each change against how the project actually uses the package (search the imports). If
   notes for a version can't be found, say so instead of assuming nothing changed. Look for two
   kinds of changes:
   - **Changes that need action:** breaking changes, deprecations, changed behaviour of APIs we
     use.
   - **Notable features for this project:** a new API or option that could replace our own code,
     a cast or a workaround; a new component or hook (e.g. in Mantine) that fits a pattern we
     built by hand; fixes for bugs we work around; relevant performance gains. Skip features that
     don't touch anything the project does.

   Run this step in parallel subagents, once steps 1–3 have produced the list of updates. Give
   each update with long notes or a new major version its own agent (e.g. Mantine, Vite+,
   FullCalendar major); put the small patch updates together in one agent, or read them directly
   if they are only a few lines. Agents start without context, so each brief contains:
   - the packages, their repo or changelog and the exact range (current → latest),
   - the instructions of this step,
   - that the agent only reads: no file changes, no installs,
   - the answer format, per package: changes that need action (with file references), notable
     features (what they would replace, file reference, link), versions without notes.

   Check every change that needs action against its note and the code before it goes into the
   report.

## 2. Report and ask

Report before changing anything:

- A table of every outdated package and tool (agent tooling pins included): current → latest,
  and the action (update / keep, with the reason).
- The changes that affect this project, with file references, and any code change an update
  needs.
- Notable features worth using, each with what it would replace or improve (file reference) and
  a link to its release note, PR or changelog entry. Mark them as optional, so they don't block
  the update.
- What stays as it is and why (e.g. `@types/node` major).

Then ask one question: apply all updates (the default, offered first), or name the ones to
exclude. "All" means every entry with the action "update"; entries marked "keep" and the notable
features aren't part of it.

## 3. Apply

- **npm packages:** raise the approved ranges in `package.json` to `^<latest>`, dependencies and
  devDependencies together, then run `vp update` once. Never edit `package-lock.json` yourself;
  only npm writes it.
- **The special cases** from `CONTRIBUTING.md` that apply: Node.js/npm pin, Vite+
  (`vp migrate`), skills (`vp dlx skills update`).
- **Claude Code LSP plugin:** never edit `.claude/settings.json`. Print the new `ref` snippet and
  the file path, and leave the change to the user.
- **`AGENTS.md`:** run `vp install` once at the end to refresh its Vite+ section (see
  `CONTRIBUTING.md`). Run `vp check --fix` afterwards; if nothing else changed, the formatting
  diff disappears.

## 4. Verify

- `vp check` and `vp run build`. If an update breaks them and the notes or the error make the fix
  clear, fix the code; otherwise report it and ask whether to leave that update out.
- `npm audit`: compare with the state before the update and report new findings. Don't run
  `npm audit fix` without asking.

Report what changed, what was left out and why, and anything the user still has to do. Don't
commit unless asked.
