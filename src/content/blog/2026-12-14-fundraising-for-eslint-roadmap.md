---
layout: post
title: "Help us fund ESLint's next chapter"
teaser: "We've published an ambitious plan to modernize ESLint. To make it happen, we need to raise our monthly donations from around $8,600 to $20,000 so the team has the time to focus on it."
tags:
  - Sponsorships
  - Donations
  - Sustainability
  - Roadmap
authors:
  - nzakas
categories:
  - Financials
---

Earlier this month, we published the [ESLint Modernization Plan](https://github.com/eslint/eslint/discussions/21623), a roadmap for the biggest set of changes to ESLint's core since the introduction of flat config. Many of the ideas in that plan aren't new. We've been talking about them for years in issues, RFCs, and team meetings. What's new is that we've organized them into a single, coherent plan, and we believe that we can actually make them happen.

There's just one problem: time. ESLint is maintained by a small team of people working part time, mostly in their spare time. To give the team the time it needs to deliver this plan, we're asking for your help. **Our goal is to raise ESLint's monthly donations from around $8,600/month today to $20,000/month.**

## ESLint today

ESLint has been around for 13 years. Over that time, its code has been tested in real-world scenarios at the largest companies in the world, in projects of every size and shape. As of this writing, ESLint is downloaded more than 224 million times a week from npm and is used by more than 27 million repositories on GitHub. It's one of the most widely used developer tools in the world.

ESLint is also part of the [OpenJS Foundation](https://openjsf.org/about), a non-profit organization that supports the long-term health of the JavaScript ecosystem. That sets ESLint apart from many other JavaScript tools that are run by for-profit companies. ESLint isn't built to drive revenue for a business or to steer you toward a paid product. It's built for the community, and it's funded by the community, which is why your support matters so much.

With the community's support, ESLint has also grown well beyond its roots as a JavaScript linter. Thanks to language plugins, it can now lint [HTML](https://html-eslint.org), [CSS](https://github.com/eslint/css), [Markdown](https://github.com/eslint/markdown), [JSON](https://github.com/eslint/json), [shell scripts](https://github.com/eslint/shell), and more. ESLint is becoming a single tool for verifying almost every type of file in your project.

That matters more now than ever. AI tools are generating a growing share of the code that gets written today, and that code needs to be checked. Deterministic tools like ESLint give you a consistent, repeatable way to verify that code follows your team's rules and avoids known problems, no matter whether a person or a model wrote it. The work outlined in our roadmap, such as project-level rules and import following, will make ESLint even better at catching the kinds of mistakes that slip through when large amounts of code are produced quickly.

## What we're planning

The Modernization Plan is designed to make ESLint faster, smarter about your project, and better at the things people have been asking for. Here's a quick overview of what's included:

* **First-class TypeScript support.** Rather than treating TypeScript as something layered on top of ESLint, we want to bring it into the core toolchain. The first part of this work is [already under way](https://github.com/eslint/rfcs/pull/153).
* **Environment awareness.** ESLint runs in four main contexts: manually on the command line, in precommit hooks, in CI, and in your editor. Each has different needs, and we want plugins to be able to ask ESLint which environment they're running in so they can adjust accordingly.
* **An async core.** Allowing rules and parsers to be asynchronous opens the door to faster, external parsers and to rules that do things that aren't possible today.
* **Project awareness and import following.** ESLint currently lints files one at a time with no knowledge of how they relate to each other. We want ESLint to understand the project root, follow imports (including type imports and CSS imports), and build a dependency graph. This lets rules like those in `eslint-plugin-import` work much more efficiently.
* **Project-level rules.** With a dependency graph in place, rules can span multiple files and report problems once the entire project has been linted. Think of finding exports that are never imported anywhere or CSS classes that are duplicated across files.
* **Dependency-aware caching.** Today, results that depend on other files, such as type-aware linting with typescript-eslint or many `eslint-plugin-import` rules, can't be safely cached. Invalidating a file's cache when one of its dependencies changes makes caching useful for these cases.
* **Rule capability declarations.** If rules declare up front what they need (type information, scope analysis, code path analysis), ESLint can skip expensive computations that no enabled rule uses.
* **Plugin lifecycle hooks.** Language plugins will be notified when a lint run starts and ends, allowing them to set up and tear down shared resources.
* **Improved performance.** Underpinning everything else is performance. None of these features matter if ESLint is slow, so speed is a priority throughout.

Taken together, these changes represent a fundamental evolution in how ESLint works. ESLint will move from being a tool that looks at one file at a time to a tool that understands your entire project.

## Why we need more funding

AI has changed what a small team can accomplish, and it's part of why we believe this plan is achievable at all. But AI can't decide what ESLint should become. Someone still has to choose which tradeoffs are acceptable, decide when a breaking change is worth the disruption it causes, weigh feedback from the community, and take responsibility for what ships to millions of developers. Those decisions require human judgment, and making them well requires sustained, focused time.

Right now, our team members are paid hourly for the time they spend on ESLint, and each person can bill a maximum of 40 hours per month. Much of that time goes to the day-to-day work of keeping ESLint running: triaging issues, reviewing pull requests, fixing bugs, cutting releases every two weeks, maintaining our language plugins, and answering questions. That maintenance work isn't optional, and it doesn't leave much room for large, multi-month projects.

Our current income doesn't cover the maintenance we're already doing. As we shared in our [2025 year in review](/blog/2026/01/eslint-2025-year-review/), we spent about $58,000 more than we brought in last year, and about $60,000 more than we brought in the year before. We've been able to do this because of reserves built up in earlier years, but those reserves won't last forever. Without additional funding, we'll eventually need to reduce what we pay the team or stop paying people altogether. ESLint takes a lot of work to maintain and we believe the team deserves to be paid for their time.

Here's what reaching $20,000/month would allow us to do:

1. **Stop drawing down our reserves.** Reaching our goal puts ESLint on stable footing where our regular maintenance work is fully funded by monthly donations.
1. **Give team members more time to focus on the roadmap.** The more money we raise, the more hours team members can spend on ESLint instead of looking for other work to pay their bills. Large changes like an async core or project-level rules need people who can spend uninterrupted time thinking through the design, not just squeezing in an hour here and there.
1. **Keep the plan moving at a steady pace.** Even with AI assistance, the Modernization Plan is a lot of work and will take a while to complete. Predictable monthly funding lets us plan ahead and commit people to specific parts of the roadmap over many months.

Recurring donations are especially important because they let us make commitments. A one-time donation is greatly appreciated, but monthly donations are what allow us to tell a team member, "You can spend the next six months working on this."

## How you can help

If you or your company rely on ESLint, here's how you can help us reach our goal:

* **Ask your company to sponsor ESLint.** Most of ESLint's funding comes from companies that depend on it, and company sponsorships are the fastest way for us to reach $20,000/month. If your company uses ESLint, please share this post with whoever makes decisions about open source funding. You can find all of the details on our [donate page](/donate).
* **Become an individual sponsor.** Every monthly donation helps, no matter the size. You can sponsor ESLint through [Open Collective](https://opencollective.com/eslint) or [GitHub Sponsors](https://github.com/sponsors/eslint).
* **Increase your existing sponsorship.** If you already sponsor ESLint, thank you! If you're able to increase your monthly donation, that will help us get to our goal even faster.
* **Spread the word.** Share this post on social media, in your company's Slack, or with anyone else who might be interested in seeing ESLint continue to grow.

## Conclusion

ESLint has always been a community-funded project, and that's not going to change. We're incredibly grateful to everyone who already supports ESLint financially, as you've made it possible for us to get to where we are today. The Modernization Plan is our vision for where ESLint goes next, and we're excited to get started. With your help reaching $20,000/month, we'll have the time to make it a reality.

If you have thoughts on the roadmap itself, please join the [discussion on GitHub](https://github.com/eslint/eslint/discussions/21623). We'd love to hear from you.
