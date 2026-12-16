import { OgImage } from "@/lib/og-image";
import { getSite } from "@/lib/site";
import { ImageResponse } from "@vercel/og";
import type { APIRoute } from "astro";
import { fontData, experimental_getFontFileURL } from "astro:assets";

export const prerender = false;

const site = await getSite();

export const GET = (async ({ params, request, url }) => {
	const { searchParams } = url;

	const title = searchParams.get("title") || "ESLint";
	const summary = searchParams.get("summary") || site.shared.description;
	const features =
		searchParams.get("features")?.split(",").filter(Boolean) || [];

	const [regular, bold] = await Promise.all(
		[400, 700].map(async weight => {
			console.log(
				fontData["--font-inter"].find(font => font.style === "normal"),
			);

			const src = fontData["--font-inter"].find(
				font =>
					Number(font.weight) === weight && font.style === "normal",
			)?.src[0].url!;

			return fetch(experimental_getFontFileURL(src, url)).then(res =>
				res.arrayBuffer(),
			);
		}),
	);

	// http://eslint.org/og/?title=eqeqeq&summary=Require%20the%20use%20of%20===%20and%20!==&features=fixable,suggestions
	return new ImageResponse(OgImage({ title, summary, features }), {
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
				weight: 700,
				style: "normal",
			},
		],
	});
}) satisfies APIRoute;
