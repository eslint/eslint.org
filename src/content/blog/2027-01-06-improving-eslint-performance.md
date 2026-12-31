---
layout: post
title: How we're working to make ESLint faster
teaser: "Deep analysis has led us to some surprising discoveries that can improve performance."
tags:
  - Performance
  - Linting
  - Parsing
authors:
  - nzakas
categories:
  - Storytime
---

As more of JavaScript ecosystem tools move to Rust in order to improve performance, the question of "Why not rewrite ESLint in Rust?" is being asked more frequently. I already posted a [response](https://github.com/eslint/eslint/discussions/21626) to that question explaining why a Rust rewrite doesn't make sense for ESLint. I also acknowledged in that post the importance of improving ESLint's performance to be better positioned for the onslaught of AI-generated code people need reviewed. In this post, I'll explain the contributors to ESLint performance and how we're working to address each.

## What takes time

There are many different phases to an ESLint CLI run and each contributes to the overall time of the entire run. In our recent analysis, we broke down the phases of a CLI run into categories:

1. **Parsing.** The act of converting the source text into an abstract syntax tree (AST) that is used to run rules. This time is affected by the parser you're using and how much work that parser does before returning the AST.
2. **Scope analysis.** Evaluating the AST to identify variables, functions, types, and other symbols inside the program. This information is used to determine when variables are unused, for example.
3. **Control flow analysis.** Evaluating how execution can proceed through the program in order to identify unreachable code and other logic errors.
4. **`SourceCode` setup.** Creating the internal `SourceCode` object that represents the file inside of rules and elsewhere. This is important because rules use this object to inspect the AST and scope information.
5. **AST traversal.** Visiting each node in the AST to run rules. ESLint uses a single traversal per file with all rules running through that single traversal.
6. **Rule execution.** Executing each of the configured rules against the AST.
7. **Garbage collection.** V8 stopping to remove unneeded memory allocations.
8. **Everything else.** Anything that doesn't fall into the other categories. This includes Node.js module loading and bootstrapping, filesystem access, and anything else.

An important note is running the CLI with `--fix` means any file that has lint errors will be linted at least twice, once to find and fix errors and then a second time to verify the fixes didn't introduce more fixable errors. As a result, `--fix` performance can be significantly slower than running without.

You can see an example breakdown in the image below.

### Parsing

The most popular parser for ESLint is `@typescript-eslint/parser`, which is necessary for parsing TypeScript files. ESLint's built-in parser, Espree, can only parse JavaScript files. Comparing the two gives us a lot of information about where bottlenecks exist in the core because we can slice off the parsing time from the rest.

For Espree, it's common to see parsing take up 10-30% of the total run time while `@typescript-eslint/parser` tends to take 40-50% of the run time. This is because of `@typescript-eslint/parser`'s design, which delegates parsing to `typescript` and then converts the returned tree into a new AST that ESLint can understand. This results in two different ASTs in memory for the same file, which in turn increases the garbage collection cycles needed during the run. (The more objects you have, the more frequent the garbage collection cycles.)

**What we're doing:** Investing in a [new parser](https://github.com/eslint/rfcs/pull/153) (JSKit) that's capable of parsing both JavaScript and TypeScript directly without calling out to `typescript`. This alone reduces the overall memory usage, but we've also taken this a step further. There is also a natively compiled version of JSKit that boost the parsing speed even further, primarily by avoiding any garbage collection during the parse phase. As you can see from the earlier chart, we've seen pure parse time improvements that are 2x faster when parsing JavaScript and nearly 10x faster when parsing TypeScript.

**Caveat:** The JSKit parser does not enable type-aware linting, which is something that `@typescript-eslint/parser` does. The measurements discussed above are for non-type-aware linting only. Type-aware linting requires the full TypeScript type checker, which ends up affecting the parse phase timing. We're working on improvements to the ESLint core to enable type-aware linting in the future.

### Scope analysis

ESLint currently uses `eslint-scope` as the scope analyzer and `@typescript-eslint/parser` uses its own scope analyzer as a replacement. Scope analysis involves traversing the AST to identify all of the scoped symbols in a program and then constructing a scope tree for easy access inside of rules. That means a second tree, in addition to the AST, for each file.

**What we're doing:** JSKit also includes a new scope analyzer that works on both JavaScript and TypeScript, and also has a natively compiled version to further improve performance.  The JSKit scope analyzer has shown improvements of nearly 4x for JavaScript files and 1.5-2x for TypeScript files when swapped in via `languageOptions.parser`. We're also working towards a way to lazily create the scope tree only when needed instead of always doing so, in which case, we expect to see further improvements and a reduction in garbage collection cycles.
