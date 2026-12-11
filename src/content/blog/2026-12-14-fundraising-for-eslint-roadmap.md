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

Earlier this month, we published the [ESLint Modernization Plan](https://github.com/eslint/eslint/discussions/21623), a roadmap for how we want to evolve ESLint going forward. We've been talking about a lot of these changes for several years and, thanks to AI, we're finally in a position to pursue these large changes.

We have the plan and the [team](https://eslint.org/team), but what we don't have is time. ESLint is maintained by a team of volunteers who work mostly in their spare time. In order to allow more team members to spend more time on ESLint, we need to be able to pay them.

While we do currently have sponsorships of around $8,600 USD each month, that doesn't actually cover how much time it takes for ESLint's ongoing maintenance, never mind an ambitious project like the modernization plan. **We're asking you to help raise our monthly donations to $20,000 USD each month.**

## ESLint today

ESLint was created in 2013 and since that time has grown to be one of the most important and widely-used tools in the JavaScript ecosystem. At the time of my writing, ESLint is downloaded more than 224 million times a week from npm and is used by more than 27 million GitHub repositories. And those numbers continue to grow as more AI-driven projects are created every second.

ESLint is part of the [OpenJS Foundation](https://openjsf.org/about), a non-profit organization that supports the long-term health of the JavaScript ecosystem. ESLint isn't a free product trying to get you to upgrade to a paid one or attract new business for a company. It's built by developers to benefit developers. That also means we don't have any other sources of revenue besides donations and the ads you see on our website. We rely on community support to fund the project.

The sponsorships we've received so far have helped ESLint to grow beyond just being a JavaScript linter. With language plugins, it can now lint [HTML](https://html-eslint.org), [CSS](https://github.com/eslint/css), [Markdown](https://github.com/eslint/markdown), [JSON](https://github.com/eslint/json), [shell scripts](https://github.com/eslint/shell), and more. People used to ask if there was an "ESLint for (some language)," and now, ESLint can be the ESLint for any language.

Static analyzers like ESLint are more important now because of AI-generated code. We need deterministic tools to verify the code AI generates rather than asking a different LLM for its (non-deterministic) opinion on the correctness of the code. The ability to write your own rules at any time ensures that your team or project preferences are always followed by humans and AI alike.

## What we're planning

The modernization plan is meant to fill the gaps in ESLint's coverage so that it understands more about your code and is able to analyze it faster. It also fills in a lot of the gaps that people have been asking for over the years. Here's an overview:

There have been a lot of discussions over the years about how we'd like to update ESLint. The hard truth is that ESLint is a project run by volunteers in their spare time, and as such, it's been difficult to make large changes. We’ve had more ideas than we’ve had time to implement them, and doing so would take time away from the daily maintenance the project requires.

Fortunately, thanks to AI, we’re able to stretch a bit and accomplish more. That’s led us to rethink what we’d like to do with ESLint going forward. A lot of what I’m going to share here has already been discussed at one point or another, this is just a reorganization of those ideas into a coherent plan.

* **TypeScript toolkit** \- All of our core is built around JavaScript-specific tooling. typescript-eslint has done an admirable job of trying to work around these limitations. It’s time to bring TypeScript directly into our underlying toolchain instead of treating it like a separate language. The first part of this is [already under way](https://github.com/eslint/rfcs/pull/153).  
* **Environment awareness** \- There are four different ways that ESLint is primarily used: manual CLI usage, precommit checks, CI checks, and inside an editor. Each of these has different expectations and performance characteristics. Making sure that plugins know about the environment in which it’s operating will help optimize these experiences. I envision that as defining a session that rules and plugins can interrogate to determine what type of environment it's executing in.  
* **Async core** \- By allowing async rules, we can effectively defer expensive operations until they’re actually needed rather than up front. Similarly, allowing async parsing operations would allow calling out to external programs that may be able to perform faster parsing.  
* **Import following** \- In order to gather enough information to accurately lint a file, we need to follow imports for values and types. This applies similarly to CSS imports.  
* **Project-awareness** \- In order to create a dependency graph, we need to know the shape of the project overall. That means understanding what the root is in order to follow imports from that point. Doing so allows us to implement the checks in `eslint-plugin-import` more efficiently. (This will be a bit trickier now that JavaScript can import non-JS sources.)  
* **Project-level rules** \- To be able to properly implement certain classes of checks (i.e., is an import truly unused, is a CSS class duplicated, etc.), we need rules that can span multiple files and report their findings at the end.  
* **Dependency-aware caching** \- Instead of just caching information about a file outside of the larger project, we need to cache it inclusive of its dependencies so if the dependencies change, the dependent file is invalidated. This will address the non-cacheable `eslint-plugin-import` and type-aware typescript-eslint results.  
* **Rule capability declarations** \- Right now all rules wait to run until all information about a file is available, but that’s inefficient. If a rule doesn’t need type information then it shouldn’t have to wait for type information to be available. Allowing rules to declare what they actually use would allow more optimal scheduling of rules. We could also completely avoid calculating things when no running rule requests them (think: scopes, code paths, types).  
* **Plugin lifecycle hooks** \- In order to allow language plugins to specify information about their file types (dependencies, etc.), they need to be made aware of when ESLint is doing certain things. For example, when a linting run is about to start and when it ends.  
* **Improved performance**  \- The overall goal is to improve ESLint’s performance by adding in the necessary pieces to avoid what’s currently slowing us down.

This is a lot of work, even with AI, and will likely take a lot of time to complete. Ideally, we'll deliver individual pieces of this plan on a regular schedule, building up ESLint's capabilities one-by-one until we've completed each phase.

## Why we need more funding

It's already a lot of work maintaining ESLint. There are issues to triage, pull requests to review, bugs to fix, RFCs to review, releases to publish, plugins to maintain, and questions to answer. Many of these are now AI-generated and are coming in faster than ever. To do this, we're already spending more money than we bring in each month, and that has been a trend for the last few years. (As mentioned in our [2025 year in review](/blog/2026/01/eslint-2025-year-review/), we spent about $58,000 more than we brought in last year.) The only reason we're able to do that is because we're drawing down reserves that we saved up from earlier years, but that approach will not last much longer.

We've already had to limit the number of hours we'll pay each contributor to 40 hours each month. Asking people to work more hours without pay is not something we're comfortable doing. This work is important and contributors deserve to be paid for the time they put in and our current sponsorships don't allow us to do that. Adding a big, multi-month plan when we already can't afford to pay people for all the day-to-day work isn't reasonable.

Reaching $20,000 USD each month will allow some team members to forego other part-time work to focus on the project. It will allow us to raise the limit on how much we can pay contributors each month so we can start breaking even instead of drawing down our reserves. The overall effect is that the team will have more time available to work on the modernization plan in addition to the ongoing maintenance.

While we appreciate every donation, including small one-time donations, it's the larger recurring donations that allow us to plan our time and money wisely going forward. That's why we're asking for help to reach a monthly goal rather than an overall goal.

## How you can help

If you or your company rely on ESLint, there are a few ways you can help us reach our goal of $20,000 USD each month:

* **Ask your company to sponsor ESLint.** Companies get the biggest benefit from their employees using ESLint. If every company with ESLint in use became a sponsor, we'd have more than enough money to run the project for the foreseeable future. If your company uses ESLint, please share this post with your manager and start a discussion about how you can support ESLint. Most of our company donations started because one developer had a conversation with their manager. You can find all of the details on our [donate page](/donate).
* **Become an individual sponsor.** Every monthly donation helps, no matter how small. You can sponsor ESLint yourself directly through [Open Collective](https://opencollective.com/eslint) or [GitHub Sponsors](https://github.com/sponsors/eslint).
* **Increase your existing sponsorship.** If you're already an ESLint sponsor, thank you! And if it's possible for you to increase your donation amount, we'd really appreciate it.
* **Spread the word.** Share this post anywhere you can: in your company Slack, on social media, in your newsletter, maybe even over holiday dinner.

There are millions of dollars seeding startups and billions of dollars spent on AI right now. A monthly donation of $1,000-5,000 to ESLint makes a huge impact on a project that so many people rely on every day.

## Conclusion

ESLint has always been a community-driven and community-funded project that exists to make developers' lives easier. Static code analysis is only going to get more important going forward and ESLint is already a strong foundation on which to build the next-generation tooling to meet the challenges of AI-driven development.

We've been doing this for years operating on a shoestring budget and we're ready to take the next step. To do that, we're asking for your financial support to make the modernization plan a reality. $20,000 USD each month is enough to propel this plan forward and we appreciate your help in reaching that goal.

You can [donate on Open Collective](https://opencollective.com/eslint) or [donate on GitHub Sponsors](https://github.com/sponsors/eslint).
