---
title: "How to release a new version to npm"
description: "How maintainers release a new version of stdnum: pull request titles, page histories, the release pull request and publishing to npm."
---

# How to release a version

This is for maintainers. [release-please](https://github.com/googleapis/release-please) does the work: it reads the commits on `main` and keeps one release pull request up to date.

## 1. Title each pull request for the changelog

Pull requests are squash merged, so the title becomes the commit on `main`. It must be a [Conventional Commit](https://www.conventionalcommits.org/), which a CI check enforces. It also decides the version:

| Title | Version |
| --- | --- |
| `fix(de/vat): …` | Patch |
| `feat(br): …` | Minor |
| `feat(br)!: …`, or a `BREAKING CHANGE:` footer | Major |

## 2. Update the history of the number pages

```bash
npm run docs:history
```

Each number's page has a History section, built from `CHANGELOG.md`. This command writes which validators each new commit changed to `tools/docs/history.json`. Commit the file when it changes. It needs the `gh` CLI when the clone is shallow.

Without this step, a change still shows on the pages that its title names, such as `fix(de/vat): …`.

## 3. Merge the release pull request

Every push to `main` updates it with the next version and the `CHANGELOG.md` entry. Merging it tags the release, creates the GitHub release and publishes the package to npm with provenance. The workflow is [`release.yaml`](https://github.com/koblas/stdnum-js/blob/main/.github/workflows/release.yaml).
