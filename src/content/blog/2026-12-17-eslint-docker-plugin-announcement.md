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

Most projects have at least one Dockerfile, and it rarely gets the same
scrutiny as the code it packages. It's written once, copied between
repositories, and tweaked only when something breaks. Yet that small file
decides what ends up in your production images and, more and more often, what
environment your AI coding agents are allowed to work in. Today, we're
bringing ESLint's linting to Dockerfiles with the official `@eslint/docker`
plugin, the latest addition to a lineup of language plugins that already
includes JSON, Markdown, CSS, and
[shell scripts](/blog/2026/11/eslint-shell-plugin-announcement/).

## Why lint your Dockerfiles?

Dockerfiles have long defined how applications are built and deployed to
production, so mistakes in them can lead to bloated images, unpredictable
builds, and security vulnerabilities. Today, Dockerfiles have taken on another
important role: they often define the sandbox that AI coding agents run in.
Many teams now give agents a container where they can install dependencies,
run commands, and execute code without touching the host machine. That
container is only as safe and predictable as the Dockerfile that defines it.

An unpinned base image means the agent's environment can change from one run
to the next without anyone noticing. Running as root or using `sudo` gives an
agent more privileges than it needs. Fetching remote files with `ADD` pulls
unreviewed content into the environment. These are the same problems that
affect production images, but in an agent sandbox they can affect what an
autonomous tool is able to do on your behalf. Linting your Dockerfiles helps
ensure that both your production setup and your AI sandboxes are built on a
solid, consistent foundation.

## Dockerfile linting with `@eslint/docker`

The [`@eslint/docker`](https://npmjs.com/package/@eslint/docker) plugin is an
officially supported language plugin for ESLint. It provides parsing for
Dockerfiles, a set of rules inspired by [hadolint](https://github.com/hadolint/hadolint)
and the [Dockerfile best practices](https://docs.docker.com/build/building/best-practices/),
and a recommended configuration. To use it, install it from npm:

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

The recommended configuration enables rules that catch common problems, such as
base images without a pinned tag, use of `sudo` or `apt-get upgrade` in `RUN`
instructions, relative `WORKDIR` paths, and multiple `CMD` or `ENTRYPOINT`
instructions in the same stage. You can also configure the plugin manually and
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

Several rules can automatically fix problems. For example, `docker/no-maintainer`
converts the deprecated `MAINTAINER` instruction into a `LABEL`, and
`docker/prefer-exec-form` rewrites `CMD` and `ENTRYPOINT` into exec (JSON array)
form when it's safe to do so. Others, like `docker/prefer-copy-over-add` and
`docker/no-cd-in-run`, offer editor suggestions instead. For the complete list
of rules and configuration options, see the
[README](https://npmjs.com/package/@eslint/docker).

Have an idea for a rule? [Open an issue](https://github.com/eslint/docker/issues).

## Configuration comments

ESLint configuration comments work inside Dockerfiles, too. Because Dockerfile
comments must start at the beginning of a line (a trailing `#` is treated as
part of the instruction's arguments), use `eslint-disable-next-line` rather than
`eslint-disable-line`:

```dockerfile
# eslint-disable-next-line docker/no-maintainer
MAINTAINER jane@example.com

# eslint-disable docker/require-image-tag
FROM node
# eslint-enable docker/require-image-tag
```

## Creating custom rules

The `@eslint/docker` plugin parses Dockerfiles into an ESTree-style syntax
tree, which ESLint rules can traverse just as they do for JavaScript. This
means you can write custom rules to enforce the conventions that matter to
your project, such as requiring images from an approved registry. The parser
is built on [`dockerfile-ast`](https://www.npmjs.com/package/dockerfile-ast),
the parser behind Docker's official language server, and is error-tolerant, so
even malformed Dockerfiles produce a syntax tree. You can explore the
Dockerfile syntax tree in the [ESLint Code Explorer](https://explorer.eslint.org).

## Conclusion

Dockerfiles define how many applications are built and deployed, and
increasingly, the environments where AI agents do their work. Mistakes in them
can lead to bloated images, unpredictable builds, and security issues. With `@eslint/docker`, you can lint Dockerfiles alongside the rest of your code
using ESLint's configuration system and familiar rule APIs.

With the addition of Dockerfile support, ESLint continues to grow into a
versatile tool capable of linting many kinds of source files. We hope this
plugin helps you catch problems in your container builds and makes it easier to
maintain consistent quality across your projects.

As a reminder, ESLint is an independent open source project maintained by a
group of volunteers in their spare time. If you enjoy using ESLint, please
talk to your company about [sponsoring the project](/donate).
