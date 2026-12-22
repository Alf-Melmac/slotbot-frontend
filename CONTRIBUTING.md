# Contributing to Slotbot

Slotbot is released under the AGPL-3.0 license. If you would like to contribute something, or want to hack on the code
this document should help you get started.

## Using GitHub Issues

We use GitHub issues to track bugs and enhancements.
If you have a general usage question please ask on the [Discord](https://discord.gg/HSkgZNhfNK).

If you are reporting a bug, please help to speed up problem diagnosis by providing as much information as possible.

## Reporting Security Vulnerabilities

Details in the backend's [SECURITY](https://github.com/Alf-Melmac/slotbotServer/blob/develop/SECURITY.md).

## Code Conventions and Housekeeping

None of these is essential for a pull request, but they will all help. They can also be added after the original pull
request but before a merge.

- Add a JSDoc comment to new components, hooks and functions, preferably with a sentence on what they are for.
- Make sure `vp check` passes (formatting, linting and type checking). A pre-commit hook runs `vp check --fix` on staged
  files; it is installed by `vp install`.
- If no-one else is using your branch, please rebase it against the current develop branch (or other target branch in
  the project).
- When writing a commit message please
  follow [these conventions](https://tbaggery.com/2008/04/19/a-note-about-git-commit-messages.html).

## Contributing workflow

- Decide on what you want to contribute.
- If you want to implement a new feature, discuss it with the maintainers (preferably via
  [Discord](https://discord.gg/HSkgZNhfNK)) before you start coding.
- After finalising the issue details, you can start working on the code.
- Get a code review and fix any issues that the maintainers find.
- If you can't finish your task, or change your mind - that's fine! Just let us know in the GitHub issue that you
  created in the first step of this process. The Slotbot community is friendly - we won't judge or question you if you
  decide to cancel your submission.
- Your PR is merged. You are awesome ❤️!

## Working with the Code

- Install [Vite+](https://viteplus.dev/guide/) (the `vp` CLI). It installs the Node.js and npm versions pinned in
  `package.json` (`devEngines`) on its own.
- Fork the repository, then clone or download your fork.
- Install the dependencies with `vp install`.
- Start the [backend](https://github.com/Alf-Melmac/slotbotServer). In development the frontend expects it on port
  `8090` of the same host.
- Run `vp dev`. The app opens on port `3000`.

Before opening a pull request, run `vp check` and `vp run build`.

### Updating Dependencies

Dependencies use `^` ranges. On an update, raise the range to the new version (`^<latest>`), so `package.json` names
the version that was tested. Then run `vp update` to install dependencies and update their dependencies at the same
time.

Node.js follows the newest LTS major version, with the newest release of that major and the npm version shipped with
it. On every dependency update, re-pin both:

```bash
vp env list-remote --lts --sort desc
curl -fsSL https://nodejs.org/dist/index.json | jq -r '.[] | select(.version == "v<node-version>") | .npm'
vp env pin <node-version> npm@<npm-version> --target dev-engines --force
```

Keep `@types/node` on the same major version as Node.js, even if a newer one is listed as latest.

Update Vite+ with `vp migrate`. It updates `vite-plus` together with the `vite` alias to `@voidzero-dev/vite-plus-core`
in `devDependencies` and `overrides`. `vp migrate` upgrades the project to the version of the global `vp`, so upgrade
that first:

```bash
vp upgrade
vp migrate
```

`vp install` runs `vp config` (the `prepare` script), which refreshes the Vite+ section of `AGENTS.md`. Run
`vp install` once at the end. Review the diff before committing.

The AI agent tooling has pins of its own:

- Agent skills from other repositories are pinned to a commit in `skills-lock.json`. Check for and apply updates with
  `vp dlx skills check` and `vp dlx skills update`.
- The TypeScript LSP plugin for Claude Code is pinned to a release commit (`ref`) in `.claude/settings.json`.
