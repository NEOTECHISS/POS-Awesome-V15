import { describe, expect, it } from "vitest";

import { isBenignGlobalError } from "../src/posapp/utils/errorReporting";

const MINIFIED_DESK_STACK =
	"TypeError: Cannot read properties of undefined (reading 'offsetWidth')\n" +
	"    at Wi.remove_last_divider (https://wafrat.cloud.neotec.ai/assets/frappe/dist/js/desk.bundle.AXED4X3Z.js:1284:4229)\n" +
	"    at https://wafrat.cloud.neotec.ai/assets/frappe/dist/js/desk.bundle.AXED4X3Z.js:1284:4113";

describe("isBenignGlobalError", () => {
	it("suppresses the legacy shortcut resize error from the minified desk bundle", () => {
		expect(
			isBenignGlobalError(
				undefined,
				"Uncaught TypeError: Cannot read properties of undefined (reading 'offsetWidth')",
				"https://wafrat.cloud.neotec.ai/assets/frappe/dist/js/desk.bundle.AXED4X3Z.js",
				MINIFIED_DESK_STACK,
			),
		).toBe(true);
	});

	it("derives the stack from an Error instance", () => {
		const error = new Error(
			"Cannot read properties of undefined (reading 'offsetWidth')",
		);
		error.stack = MINIFIED_DESK_STACK;

		expect(isBenignGlobalError(error)).toBe(true);
	});

	it("still matches the unminified developer-mode variants", () => {
		expect(isBenignGlobalError(undefined, "remove_last_divider failed")).toBe(
			true,
		);
		expect(
			isBenignGlobalError(
				undefined,
				"Cannot read properties of undefined (reading 'offsetWidth')",
				"/assets/frappe/js/frappe/views/workspace/blocks/shortcut.js",
			),
		).toBe(true);
	});

	it("does not classify unrelated client errors as benign", () => {
		expect(
			isBenignGlobalError(
				new Error("Network request failed"),
				"Network request failed",
				"/assets/posawesome/dist/js/posawesome.js",
				"Error: Network request failed\n    at fetchItems (posawesome.js:1:2)",
			),
		).toBe(false);
	});
});
