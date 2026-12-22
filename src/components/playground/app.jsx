import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { flushSync } from "react-dom";
import Alert from "./components/alert";
import CrashAlert from "./components/crash-alert";
import Footer from "./components/footer";
import CodeEditor from "./components/code-editor";
import { Linter } from "eslint/universal";
import Unicode from "./utils/unicode";
import Configuration from "./components/configuration";
import Split from "react-split";
import debounce from "./utils/debounce";
import AlertsActionBar from "./components/alerts-action-bar";
import LanguageSwitcher from "./components/language-switcher";
import "./scss/split-pane.scss";
import * as typeScriptESLintParser from "@typescript-eslint/parser";
import rulesMeta, {
	cssRulesMeta,
	jsonRulesMeta,
	markdownRulesMeta,
} from "virtual:eslint-rules-meta";
import css from "@eslint/css";
import markdown from "@eslint/markdown";
import json from "@eslint/json";

const BOM = "\uFEFF";

import { DEFAULT_TEXTS } from "./utils/constants";
import { LANGUAGE_META } from "./utils/constants";

const linter = new Linter();

const getDefaultOptions = (metaData, pluginName) => ({
	rules: Object.entries(metaData).reduce((result, [ruleId, meta]) => {
		if (meta.docs.recommended && ruleId !== "use-baseline") {
			const qualifiedRuleId = pluginName
				? `${pluginName}/${ruleId}`
				: ruleId;

			result[qualifiedRuleId] = ["error"];
		}
		return result;
	}, {}),
});

const fillOptionsDefaults = options => ({
	rules: {},
	...options,
	languageOptions: {
		...options.languageOptions,
		parserOptions: {
			ecmaFeatures: {},
			...options.languageOptions?.parserOptions,
		},
	},
});

const convertLegacyOptionsToFlatConfig = options => {
	const isFlatConfig = !options.env && !options.parserOptions;
	if (isFlatConfig) {
		/**
		 * Move `sourceType` from `languageOptions.parserOptions` to `languageOptions`.
		 * This is a fix for previous links using the `@typescript-eslint/parser`.
		 * @see https://github.com/eslint/eslint.org/issues/891
		 */
		if (options.languageOptions?.parserOptions?.sourceType !== void 0) {
			options.languageOptions.sourceType =
				options.languageOptions.parserOptions.sourceType;
			delete options.languageOptions.parserOptions.sourceType;
		}

		return options;
	}

	// eslint-disable-next-line no-unused-vars -- `env` is discarded as it doesn't exist in flat config
	const { env, parserOptions, ...flatConfigOptions } = options;

	if (parserOptions) {
		const { ecmaFeatures, ...restParserOptions } = parserOptions;

		flatConfigOptions.languageOptions = restParserOptions;

		/*
		 * Normalize ecmaVersion to support links with configs generated
		 * by the old demo (https://archive.eslint.org/demo)
		 */
		if (
			typeof parserOptions.ecmaVersion === "number" &&
			parserOptions.ecmaVersion >= 6 &&
			parserOptions.ecmaVersion < 2015
		) {
			flatConfigOptions.languageOptions.ecmaVersion =
				parserOptions.ecmaVersion + 2009;
		}

		if (ecmaFeatures) {
			flatConfigOptions.languageOptions.parserOptions = { ecmaFeatures };
		}
	}

	return flatConfigOptions;
};

const getUrlState = () => {
	try {
		const urlState = JSON.parse(
			Unicode.decodeFromBase64(window.location.hash.replace(/^#/u, "")),
		);
		let text = urlState.text;
		let options = urlState.options ?? {};
		let language = urlState.language;

		if (typeof language === "undefined") {
			if (
				options.languageOptions?.parser === "@typescript-eslint/parser"
			) {
				language = "typescript";
				text = { typescript: text };
				options = { typescript: options };
			} else {
				language = "javascript";
				text = { javascript: text };
				options = { javascript: options };
			}
		} else {
			if (typeof text !== "object") {
				text = { [language]: text };
				options = { [language]: options };
			}
		}

		if (!text || !language || typeof text[language] === "undefined") {
			return null;
		}

		return { text, options, language };
	} catch {
		return null;
	}
};

const getLocalStorageState = () => {
	try {
		const localStorageState = JSON.parse(
			window.localStorage.getItem("linterDemoState") || "{}",
		);

		let text = localStorageState.text;
		let options = localStorageState.options ?? {};
		let language = localStorageState.language;

		if (typeof language === "undefined") {
			if (
				options.languageOptions?.parser === "@typescript-eslint/parser"
			) {
				language = "typescript";
				text = { typescript: text };
				options = { typescript: options };
			} else {
				language = "javascript";
				text = { javascript: text };
				options = { javascript: options };
			}
		}

		if (!text || !language || typeof text[language] === "undefined") {
			return null;
		}

		return {
			text,
			options,
			language,
		};
	} catch {
		return null;
	}
};

const hasLocalStorage = () => {
	try {
		window.localStorage.setItem("localStorageTest", "foo");
		window.localStorage.removeItem("localStorageTest");
		return true;
	} catch {
		return false;
	}
};

const applyFix = (text, fix) => {
	const bomOffset = text.startsWith(BOM) ? 1 : 0;
	const start = fix.range[0] + bomOffset;
	const end = fix.range[1] + bomOffset;

	return `${text.slice(0, start)}${fix.text}${text.slice(end)}`;
};

const rulesMetaObj = {
	javascript: rulesMeta,
	typescript: rulesMeta,
	css: cssRulesMeta,
	json: jsonRulesMeta,
	markdown: markdownRulesMeta,
};

const buildDefaultOptions = language => {
	const { pluginName, plugin, parser, languageId } = LANGUAGE_META[language];
	const options = fillOptionsDefaults(
		getDefaultOptions(rulesMetaObj[language], pluginName),
	);

	if (parser) {
		options.languageOptions = {
			...options.languageOptions,
			parser: "@typescript-eslint/parser",
		};
	}

	if (plugin) {
		options.plugins = pluginName;
	}

	if (languageId) {
		options.language = languageId;
	}

	if (language === "typescript") {
		options.languageOptions.parserOptions.ecmaFeatures = { jsx: true };
	}

	return options;
};

const defaultOptionsByLanguage = Object.fromEntries(
	Object.keys(rulesMetaObj).map(language => [
		language,
		buildDefaultOptions(language),
	]),
);

const App = () => {
	let initialText,
		initialOptions,
		initialLanguage = "javascript";
	const editorRef = useRef(null);

	const initialState = getUrlState() || getLocalStorageState();

	if (initialState) {
		initialText = initialState.text;
		initialOptions = Object.fromEntries(
			Object.entries(initialState.options).map(([language, options]) => [
				language,
				fillOptionsDefaults(convertLegacyOptionsToFlatConfig(options)),
			]),
		);
		initialLanguage = initialState.language || "javascript";
	} else {
		initialText = { javascript: DEFAULT_TEXTS.javascript };
		initialOptions = {
			javascript: fillOptionsDefaults(getDefaultOptions(rulesMeta)),
		};
	}

	const [texts, setTexts] = useState({
		...DEFAULT_TEXTS,
		...initialText,
	});
	const [initialOptionsByLanguage, setInitialOptionsByLanguage] = useState({
		...defaultOptionsByLanguage,
		...initialOptions,
	});
	const [fix, setFix] = useState(false);
	const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage);
	const text = texts[selectedLanguage];

	const [ruleMetaData, setRuleMetaData] = useState(
		rulesMetaObj[selectedLanguage],
	);
	const pluginMap = { css, json, markdown };

	const enabledPlugins = !(
		selectedLanguage === "javascript" || selectedLanguage === "typescript"
	);

	const ruleNames = Object.keys(ruleMetaData).filter(
		ruleName => ruleName !== "use-baseline",
	);
	const ruleNamesWithPluginName = ruleNames.map(ruleName =>
		enabledPlugins ? `${selectedLanguage}/${ruleName}` : ruleName,
	);

	const options = initialOptionsByLanguage[selectedLanguage];

	// In some cases, Linter modifies `languageOptions`, so we'll deep-clone them
	const optionsForLinter = {
		...options,
		languageOptions: {
			...options.languageOptions,
			...(options?.languageOptions.parser ===
				"@typescript-eslint/parser" && {
				parser: typeScriptESLintParser,
			}),
			parserOptions: {
				...options.languageOptions.parserOptions,
				ecmaFeatures: {
					...options.languageOptions.parserOptions.ecmaFeatures,
				},
			},
		},
		...(options.plugins && {
			plugins: { [selectedLanguage]: pluginMap[options.plugins] },
		}),
	};

	const lint = () => {
		try {
			const { messages, output } = linter.verifyAndFix(
				text,
				optionsForLinter,
				{ fix },
			);
			let fatalMessage;

			if (messages && messages.length > 0 && messages[0].fatal) {
				fatalMessage = messages[0];
			}

			return {
				messages,
				output,
				fatalMessage,
			};
		} catch (error) {
			if (error.message.includes('Key "rules":')) {
				return {
					messages: [],
					output: text,
					validationError: error,
				};
			}

			return {
				messages: [],
				output: text,
				crashError: error,
			};
		}
	};

	const storeState = useCallback(
		({ newText, newOptions, newLanguage }) => {
			const serializedState = JSON.stringify({
				text: newText || texts,
				options: newOptions || initialOptionsByLanguage,
				language: newLanguage || selectedLanguage,
			});

			if (hasLocalStorage()) {
				window.localStorage.setItem("linterDemoState", serializedState);
			}

			const url = new URL(location);

			url.hash = Unicode.encodeToBase64(serializedState);
			history.replaceState(null, null, url);
		},
		[texts, initialOptionsByLanguage, selectedLanguage],
	);

	const { messages, output, fatalMessage, crashError, validationError } =
		lint();
	const isInvalidAutofix = fatalMessage && text !== output;

	const onFix = message => {
		if (message.fix) {
			const fixedCode = applyFix(text, message.fix);

			setTexts(prev => ({ ...prev, [selectedLanguage]: fixedCode }));
			storeState({
				newText: { ...texts, [selectedLanguage]: fixedCode },
			});
		}
	};

	const onFixAll = () => {
		const hasFixableMessages = messages.some(message => message.fix);
		if (!hasFixableMessages) {
			return;
		}

		const result = linter.verifyAndFix(text, optionsForLinter, {
			fix: true,
		});
		setTexts(prev => ({ ...prev, [selectedLanguage]: result.output }));
		storeState({
			newText: { ...texts, [selectedLanguage]: result.output },
		});
	};

	const onPositionClick = message => {
		if (editorRef.current) {
			editorRef.current.scrollToPosition(
				message.line,
				message.column - 1,
			);
		}
	};

	const updateOptions = newOptions => {
		setInitialOptionsByLanguage(prev => ({
			...prev,
			[selectedLanguage]: newOptions,
		}));
		storeState({
			newOptions: {
				...initialOptionsByLanguage,
				[selectedLanguage]: newOptions,
			},
			newText: { ...texts },
		});
	};
	const [showConfigMenu, setShowConfigMenu] = useState(false);
	const [isConfigHidden, setIsConfigHidden] = useState(
		window.matchMedia("(min-width: 1023px)").matches,
	);

	useEffect(() => {
		const mq = window.matchMedia("(min-width: 1023px)");

		const ConfigToggler = () => {
			setIsConfigHidden(mq.matches);
		};

		mq.addEventListener("change", ConfigToggler);

		return () => mq.removeEventListener("change", ConfigToggler);
	}, []);

	// Please do not remove `flushSync`: https://github.com/eslint/eslint.org/pull/745
	const debouncedOnUpdate = useMemo(
		() =>
			debounce(
				value =>
					flushSync(() => {
						setFix(false);
						setTexts(prev => ({
							...prev,
							[selectedLanguage]: value,
						}));
						storeState({
							newText: { ...texts, [selectedLanguage]: value },
						});
					}),
				400,
			),
		[storeState, selectedLanguage, texts],
	);

	const [rulesWithInvalidConfigs, setRulesWithInvalidConfigs] = useState(
		new Set([]),
	);

	const hasMultipleFixMessages =
		messages.filter(message => message.fix).length > 1;
	const hasMultipleDisableMessages =
		messages.filter(message => options.rules[message.ruleId]).length > 1;

	const [selectedRules, setSelectedRules] = useState([]);

	const changeRulesDataWithLanguage = language => {
		setRuleMetaData(rulesMetaObj[language]);
		storeState({
			newLanguage: language,
			newText: { ...texts },
			newOptions: { ...initialOptionsByLanguage },
		});
		setSelectedRules([]);
	};

	const currentUrl = useMemo(
		() => window.location.href,
		[texts, initialOptionsByLanguage, selectedLanguage],
	);

	return (
		<div className="playground-wrapper">
			<div className="playground__config-and-footer">
				<section
					className="playground__config"
					aria-labelledby="playground__config-toggle"
				>
					<LanguageSwitcher
						selectedLanguage={selectedLanguage}
						setSelectedLanguage={setSelectedLanguage}
						changeRulesDataWithLanguage={
							changeRulesDataWithLanguage
						}
					/>
					<button
						className="playground__config-toggle"
						id="playground__config-toggle"
						onClick={() => {
							setShowConfigMenu(value => !value);
						}}
						aria-expanded={showConfigMenu}
						hidden={isConfigHidden}
					>
						<span>Configuration</span>
						<svg
							width="20"
							height="20"
							viewBox="20 20 60 60"
							aria-hidden="true"
							focusable="false"
						>
							<path
								id="ham-top"
								d="M30,37 L70,37 Z"
								stroke="currentColor"
							></path>
							<path
								id="ham-middle"
								d="M30,50 L70,50 Z"
								stroke="currentColor"
							></path>
							<path
								id="ham-bottom"
								d="M30,63 L70,63 Z"
								stroke="currentColor"
							></path>
						</svg>
					</button>
					<span className="visually-hidden" id="infobox">
						Changing configurations will apply the selected changes
						to the playground.
					</span>
					<div
						className="playground__config-options"
						id="playground__config-options"
						data-open={isConfigHidden ? true : showConfigMenu}
					>
						<Configuration
							errors={messages}
							initialOptions={fillOptionsDefaults(
								getDefaultOptions(ruleMetaData),
							)}
							ruleNames={ruleNamesWithPluginName}
							options={options}
							onUpdate={updateOptions}
							rulesMeta={ruleMetaData}
							validationError={validationError}
							eslintVersion={linter.version}
							rulesWithInvalidConfigs={rulesWithInvalidConfigs}
							setRulesWithInvalidConfigs={
								setRulesWithInvalidConfigs
							}
							selectedLanguage={selectedLanguage}
							defaultOptionsByLanguage={defaultOptionsByLanguage}
							selectedRules={selectedRules}
							setSelectedRules={setSelectedRules}
							currentUrl={currentUrl}
						/>
						<Footer />
					</div>
				</section>
			</div>

			<div className="playground__main">
				<Split
					className="resizable__container"
					direction="vertical"
					minSize={180}
					gutterAlign="start"
				>
					<main
						className="playground__editor"
						id="playground-main"
						aria-label="Editor"
					>
						<CodeEditor
							ref={editorRef}
							tabIndex="0"
							codeValue={text}
							eslintInstance={linter}
							eslintOptions={optionsForLinter}
							onUpdate={debouncedOnUpdate}
							selectedLanguage={selectedLanguage}
						/>
					</main>
					<section
						className="playground__console"
						aria-labelledby="playground__console-label"
					>
						{/* <div className="playground__console-announcements visually-hidden" aria-live="polite" aria-atomic="true">
                        2 warnings and 1 error logged to the console.
                    </div> */}

						{isInvalidAutofix && (
							<Alert
								type="error"
								text={`Invalid autofix! ${fatalMessage.message}`}
							/>
						)}
						{crashError && <CrashAlert error={crashError} />}
						{validationError && (
							<Alert
								type="error"
								text={validationError.message}
							/>
						)}
						{(hasMultipleFixMessages ||
							hasMultipleDisableMessages) && (
							<AlertsActionBar
								messages={messages}
								options={options}
								setRulesWithInvalidConfigs={
									setRulesWithInvalidConfigs
								}
								onFixAll={onFixAll}
								onUpdate={updateOptions}
								hasMultipleFixMessages={hasMultipleFixMessages}
								hasMultipleDisableMessages={
									hasMultipleDisableMessages
								}
							/>
						)}
						{messages.length > 0 &&
							messages.map(message => (
								<Alert
									key={`${message.ruleId}:${message.line}:${message.column}`}
									type={
										message.severity === 2
											? "error"
											: "warning"
									}
									message={message}
									options={options}
									rulesWithInvalidConfigs={
										rulesWithInvalidConfigs
									}
									setRulesWithInvalidConfigs={
										setRulesWithInvalidConfigs
									}
									onFix={onFix}
									onUpdate={updateOptions}
									onPositionClick={onPositionClick}
								/>
							))}
					</section>
				</Split>
			</div>
		</div>
	);
};

export default App;
