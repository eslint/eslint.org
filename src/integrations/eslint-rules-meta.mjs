/**
 * @fileoverview Vite plugin that exposes the metadata of ESLint's built-in
 * rules to the playground as the `virtual:eslint-rules-meta` module.
 * @author Pixel998
 */

//-----------------------------------------------------------------------------
// Data
//-----------------------------------------------------------------------------

const MODULE_ID = "virtual:eslint-rules-meta";
const RESOLVED_MODULE_ID = `\0${MODULE_ID}`;

function createMeta(plugin) {
	const rules = plugin.rules ?? {};
	const rulesMeta = Object.fromEntries(
		Object.entries(rules).map(([key, { meta }]) => [key, meta]),
	);

	return rulesMeta;
}

//-----------------------------------------------------------------------------
// Exports
//-----------------------------------------------------------------------------

export default function eslintRulesMeta() {
	return {
		name: "eslint-rules-meta",

		resolveId(id) {
			return id === MODULE_ID ? RESOLVED_MODULE_ID : void 0;
		},

		async load(id) {
			if (id !== RESOLVED_MODULE_ID) {
				return void 0;
			}

			const { builtinRules } =
				await import("eslint/use-at-your-own-risk");
			const rulesMeta = Object.fromEntries(
				Array.from(builtinRules, ([key, { meta }]) => [key, meta]),
			);

			const { default: css } = await import("@eslint/css");
			const { default: json } = await import("@eslint/json");
			const { default: markdown } = await import("@eslint/markdown");

			const cssRulesMeta = createMeta(css);
			const jsonRulesMeta = createMeta(json);
			const markdownRulesMeta = createMeta(markdown);

			return `
			export default ${JSON.stringify(rulesMeta)};
			export const cssRulesMeta = ${JSON.stringify(cssRulesMeta)};
			export const jsonRulesMeta = ${JSON.stringify(jsonRulesMeta)};
			export const markdownRulesMeta = ${JSON.stringify(markdownRulesMeta)};
			`;
		},
	};
}
