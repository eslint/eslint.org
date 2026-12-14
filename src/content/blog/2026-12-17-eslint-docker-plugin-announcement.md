---
layout: post
title: ESLint now officially supports linting of Dockerfiles
teaser: "Continuing our journey towards a language-agnostic linter with official Dockerfile support."
tags:
  - Open Source
  - Linting
  - Parsing
authors:
  - nzakas
categories:
  - Announcements
---

If you open any random project you are more likely than not to come across a Dockerfile describing the environment in which the project runs. These files rarely get as much scrutiny as source code, and yet, they have just as high a likelihood of causing serious problems. What gets into your Dockerfile gets into production, and with AI agents modifying files at a dizzying pace, you need to be certain nothing intentionally or accidentally dangerous lands. That's why we're excited to announce linting support for `Dockerfile` in ESLint.

## Why lint your Dockerfiles?

My personal belief is that any file that can be linted in your project should be linted, and often the only thing standing in the way is a lack of a configurable linter for that language. I was recently reviewing a Dockerfile in my project and found all kinds of errors that existed in the file from its creation. (It had, naturally, been copied verbatim from somewhere else.)

While Dockerfiles have been the way we define our applications, a newer use makes reviewing them even more important: AI agent sandboxes. A misconfiguration here or there can let your agent out of its sandbox or let it run unsafe commands inside. You can only trust the sandbox as far as you trust the Dockerfile defining it.

## Dockerfile linting with `@eslint/docker`

The [ESLint Docker plugin](https://npmjs.com/package/@eslint/docker) has rules for common problems such as running as root (or using `sudo`), using an unpinned image, and fetching remote files, along with other rules inspired by [hadolint](https://github.com/hadolint/hadolint)
and [Dockerfile best practices](https://docs.docker.com/build/building/best-practices/). To use it, install it from npm:

```shell
npm install @eslint/docker -D
```

Then add the recommended configuration to your `eslint.config.js`:

```js
import { defineConfig } from "eslint/config";
import docker from "@eslint/docker";

export default defineConfig([
    {
        files: [
            "**/Dockerfile",
            "**/Dockerfile.*",
            "**/*.dockerfile",
            "**/Containerfile",
        ],
        plugins: { docker },
        language: "docker/dockerfile",
        extends: ["docker/recommended"],
    },
]);
```

You can also configure the plugin manually and
choose just the rules you want:

```js
import { defineConfig } from "eslint/config";
import docker from "@eslint/docker";

export default defineConfig([
    {
        files: ["**/Dockerfile"],
        plugins: { docker },
        language: "docker/dockerfile",
        rules: {
            "docker/require-image-tag": "error",
            "docker/no-maintainer": "error",
        },
    },
]);
```

As with other language plugins, some rules can automatically fix problems that they find. For example, the `docker/no-maintainer` rule
converts the deprecated `MAINTAINER` instruction into a `LABEL`, and
the `docker/prefer-exec-form` rule rewrites `CMD` and `ENTRYPOINT` into exec (JSON array)
form when it's safe to do so. For the complete list
of rules and configuration options, see the
[README](https://npmjs.com/package/@eslint/docker).

Have an idea for a rule? [Open an issue](https://github.com/eslint/docker/issues).

## Configuration comments

ESLint configuration comments also work inside Dockerfiles. You can use `eslint-disable-next-line` along with `eslint-disable` and `eslint-enable` to fine-tune reporting in your Dockerfile:

```dockerfile
# eslint-disable-next-line docker/no-maintainer
MAINTAINER jane@example.com

# eslint-disable docker/require-image-tag
FROM node
# eslint-enable docker/require-image-tag
```

## Creating custom rules

As with other language plugins, the parser creates an ESTree-style syntax tree that allows you to easily create your own custom Dockerfile rules. The parser is built on [`dockerfile-ast`](https://www.npmjs.com/package/dockerfile-ast), the parser behind Docker's official language server. You can explore the Dockerfile syntax tree in [ESLint Code Explorer](https://explorer.eslint.org).

## Conclusion

Dockerfiles are just as important as other files in your project and deserve the same level of scrutiny from static analysis tools. Especially in the age of AI where you may not be generating or editing Dockerfiles yourself, having a trusted, deterministic way to validate their contents is important. 

The goal of ESLint is to allow you to lint as many of your project's files as possible to avoid problems early in the software development lifecycle. Dockerfiles now join the growing list of languages ESLint can work with, including JavaScript/TypeScript, [CSS](https://github.com/eslint/css), [JSON](https://github.com/eslint/json), [Markdown](https://github.com/eslint/markdown), [HTML](https://html-eslint.org/), and [shell scripts](https://github.com/eslint/shell).

As a reminder, ESLint is an independent open source project maintained by a group of volunteers in their spare time. If you enjoy using ESLint, please talk to your company about [sponsoring the project](/donate).
