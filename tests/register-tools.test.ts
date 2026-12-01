import assert from "node:assert/strict";
import test from "node:test";
import { createReadTool, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { registerTools } from "../src/register-tools.ts";

function register(deps: Parameters<typeof registerTools>[1]) {
	const registered: { name: string; outputSchema?: object }[] = [];
	const pi = { registerTool: (definition: { name: string; outputSchema?: object }) => registered.push(definition) };
	registerTools(pi as unknown as ExtensionAPI, deps);
	return registered;
}

const deps = (overrides: Partial<Parameters<typeof registerTools>[1]> = {}) => ({
	getRuntime: () => null,
	isFeatureEnabled: () => false,
	agentToolsDisabledText: () => "",
	registerBuiltInReadEnhancement: true,
	registerBuiltInGrepEnhancement: false,
	...overrides,
});

test("read override keeps the built-in output schema for codemode", () => {
	const read = register(deps()).find((definition) => definition.name === "read");
	assert.ok(read, "the read override is registered");
	// Without the schema codemode resolves an image read to its text note only, without the image.
	assert.deepEqual(read.outputSchema, createReadTool(process.cwd()).outputSchema);
});

test("read override is not registered when the enhancement is off", () => {
	assert.equal(register(deps({ registerBuiltInReadEnhancement: false })).find((definition) => definition.name === "read"), undefined);
});
