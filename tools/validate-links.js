import path from "node:path";
import TapRender from "@munter/tap-render";
import spot from "tap-spot";
import hyperlink from "hyperlink";

const tapRenderInstance = new TapRender();

tapRenderInstance.pipe(spot()).pipe(process.stdout);

const skipPatterns = [
	"https://",
	"fragment-redirect",
	path.normalize("dist/sponsors"),
	"/docs",
];

function skipFilter(report) {
	return Object.values(report).some(value =>
		skipPatterns.some(pattern => String(value).includes(pattern)),
	);
}

async function main() {
	try {
		await hyperlink(
			{
				inputUrls: ["../dist/index.html"],
				root: path.resolve(import.meta.dirname, "../dist"),
				canonicalRoot: "https://eslint.org/",
				recursive: true,
				internalOnly: true,
				pretty: true,
				concurrency: 25,
				skipFilter,
			},
			tapRenderInstance,
		);
	} catch (err) {
		console.log(err.stack);
		process.exit(1);
	}
	const results = tapRenderInstance.close();

	process.exit(results.fail ? 1 : 0);
}

await main();
