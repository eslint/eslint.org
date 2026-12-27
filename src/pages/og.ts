import { OgImage as renderOgImage } from "@/lib/og-image";
import { getSite } from "@/lib/site";
import { ImageResponse } from "@vercel/og";
import type { APIRoute } from "astro";

export const prerender = false;

const regular = await fetch(
	"https://eslint.org/assets/fonts/Inter/static/Inter-Regular.ttf",
).then(res => res.arrayBuffer());

const bold = await fetch(
	"https://eslint.org/assets/fonts/Inter/static/Inter-Bold.ttf",
).then(res => res.arrayBuffer());

const site = await getSite();

export const GET = (async ({ request }) => {
	const { searchParams } = new URL(request.url);

	const title = searchParams.get("title") || "ESLint";
	const summary = searchParams.get("summary") || site.shared.description;
	const features =
		searchParams.get("features")?.split(",").filter(Boolean) || [];

	// http://eslint.org/og/?title=eqeqeq&summary=Require%20the%20use%20of%20===%20and%20!==&features=fixable,suggestions
	return new ImageResponse(renderOgImage({ title, summary, features }), {
		fonts: [
			{
				name: "Inter",
				data: regular,
				weight: 400,
				style: "normal",
			},
			{
				name: "Inter",
				data: bold,
				weight: 900,
				style: "normal",
			},
		],
	});
}) satisfies APIRoute;
