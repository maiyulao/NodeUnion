# Contributing to NodeUnion

For help installing the client or importing a profile, start with [support](SUPPORT.md). To build the app, see [Build NodeUnion](../docs/building.md) or [中文编译指南](../docs/building.zh.md).

## Publishing from a maintainer checkout

Use a fresh, full clone. Before committing, run `python3 tools/git_privacy.py install` in this repository. Repeat after changes to the checker. The installer sets a project-only identity, disables personal commit signing in this clone and installs local hooks. It leaves application signing unchanged.

Use `git private-commit -m "Describe the change"` to record UTC timestamps. Use lightweight release tags. Run `python3 tools/git_privacy.py check HEAD` to check the entire branch before publication. Do not merge old clones or publish backup refs. Reapply selected source changes to a clean branch instead.

The hooks check staged files, messages, authors, committers and outgoing history. They cannot hide the account used for a push, issue, PR or release. Avoid the web editor for maintainer commits. Inspect screenshots, binaries and generated files manually. CI checks published builds after push and cannot prevent exposure from another clone.

## Improve an installation guide

The [English](../README.md) and [Simplified Chinese](../README.zh.md) guides live at the root. [Other translations](../docs/i18n/) use the same download references. Edit the prose directly. Use the actual menu labels from the app. When the app does not have a translation, keep the English button names so readers can find them.

To add a language, register its code and native name in [github.js](../website/src/github.js), copy a nearby guide and translate it. Keep the language and download markers intact. Run these commands from the repository root with Node.js 24.

```sh
node tools/downloads.mjs
node tools/downloads.mjs --check
```

Preview the rendered table and check the links for your platform. The [release workflow](workflows/downloads.yml) refreshes the pinned packages from GitHub. Keep real subscriptions, credentials, QR codes and signing files out of examples and screenshots.

## Report or fix a client issue

[Search existing issues](https://github.com/maiyulao/NodeUnion/issues) first. Include your package type and operating system, then describe the smallest set of steps that reproduces the problem. A focused pull request should explain the user-visible change, include relevant tests and list which platforms you verified. Preserve [upstream notices](../assets/licenses/upstream-notices.txt).
