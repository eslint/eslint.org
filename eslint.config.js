import { defineConfig, globalIgnores } from "eslint/config";
import eslintConfigESLint from "eslint-config-eslint";
import eslintConfigESLintBase from "eslint-config-eslint/base";
import tsParser from "@typescript-eslint/parser";
import globals from "globals";
import reactPlugin from "eslint-plugin-react";
import jsxA11yPlugin from "eslint-plugin-jsx-a11y";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import reactPackage from "react/package.json" with { type: "json" };

const playgroundFiles = "src/components/playground/**/*.{js,jsx}";

export default defineConfig([
	globalIgnores([
		"dist/**",
		".astro/**",
		".netlify/**",
		"public/assets/js/**",
		"src/scripts/**",
		"src/data/**",
	]),

	{
		files: ["**/*.{ts,mts,cts,tsx}"],
		languageOptions: {
			parser: tsParser,
		},
	},

	{
		ignores: [playgroundFiles],
		extends: [eslintConfigESLint],
		languageOptions: {
			globals: globals.nodeBuiltin,
		},
	},

	{
		files: ["tools/**/*.js"],
		rules: {
			"no-console": "off",
			"n/no-process-exit": "off",
		},
	},

	// Playground
	{
		files: [playgroundFiles],
		extends: [
			eslintConfigESLintBase,
			reactPlugin.configs.flat.recommended,
			reactPlugin.configs.flat["jsx-runtime"],
			jsxA11yPlugin.flatConfigs.recommended,
			reactHooksPlugin.configs.flat.recommended,
		],
		settings: {
			react: {
				// "detect" uses an API that was removed in ESLint v10
				version: reactPackage.version,
			},
		},
		languageOptions: {
			parserOptions: {
				ecmaFeatures: {
					jsx: true,
				},
			},
			sourceType: "module",
			globals: {
				...globals.browser,
				...globals.es2021,
			},
		},
		rules: {
			"react/jsx-no-useless-fragment": "error",

			// Disable rules that the codebase doesn't currently follow.
			// It might be a good idea to enable these in the future.
			"react/prop-types": "off",
			"func-style": "off",
		},
	},

	// Disable rules that the codebase doesn't currently follow.
	// It might be a good idea to enable these in the future.
	{
		rules: {
			"jsdoc/require-jsdoc": "off",
			"jsdoc/require-returns": "off",
			"jsdoc/require-param-description": "off",
			"jsdoc/require-param-type": "off",
			"jsdoc/no-bad-blocks": [
				"error",
				{
					ignore: ["__PURE__"],
				},
			],
		},
	},
	{
		files: ["**/*.{ts,mts,cts,tsx}"],
		rules: {
			"func-style": [
				"error",
				"declaration",
				{ allowArrowFunctions: true },
			],
			"no-undefined": "off",
			"jsdoc/require-param": "off",
			"jsdoc/require-returns-type": "off",
		},
	},
]);
