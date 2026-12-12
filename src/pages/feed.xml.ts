/**
 * @fileoverview The RSS feed of the most recent blog posts.
 */

import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { load } from "cheerio";
import { getPosts, getPostUrl } from "../lib/blog";

//-----------------------------------------------------------------------------
// Data
//-----------------------------------------------------------------------------

const metadata = {
	title: "ESLint Blog",
	description: "feed description",
	url: "https://eslint.org/",
	feedUrl: "https://eslint.org/feed.xml",
};

const MAX_ENTRIES = 10;

//-----------------------------------------------------------------------------
// Helpers
//-----------------------------------------------------------------------------

function htmlForFeed(html: string, base: string): string {
	const $ = load(html, {}, false);

	// Remove copy buttons and wrappers.
	$(".copy-btn, .line-numbers-wrapper").remove();
	$("pre").removeClass("line-numbers-mode");

	// Flatten code blocks.
	$(".code-wrapper, pre span").each((_, element) => {
		$(element).replaceWith($(element).contents());
	});

	// Convert relative URLs to absolute URLs.
	$("[href], [src]").each((_, element) => {
		const $element = $(element);

		for (const attribute of ["href", "src"]) {
			const value = $element.attr(attribute);

			if (value) {
				try {
					$(element).attr(attribute, new URL(value, base).href);
				} catch {
					continue;
				}
			}
		}
	});

	return $.root().html() ?? "";
}

//-----------------------------------------------------------------------------
// Exports
//-----------------------------------------------------------------------------

export const GET: APIRoute = async () => {
	const posts = await getPosts();

	return rss({
		title: metadata.title,
		description: metadata.description,
		site: metadata.url,
		xmlns: { atom: "http://www.w3.org/2005/Atom" },
		customData: `<atom:link href="${metadata.feedUrl}" rel="self" type="application/rss+xml"/>`,
		items: posts.slice(0, MAX_ENTRIES).map(post => {
			const url = new URL(getPostUrl(post), metadata.url).href;

			return {
				title: post.data.title,
				link: url,
				pubDate: post.data.date,
				content: htmlForFeed(post.rendered?.html ?? "", url),
			};
		}),
	});
};
