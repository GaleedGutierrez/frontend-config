/**
 * Each preset, resolved by TypeScript from a project that extends it: the
 * path aliases must resolve from the project, and each preset must keep its
 * own compiler options.
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import ts from 'typescript';
import { afterAll, describe, expect, it } from 'vitest';

const PACKAGE = path.join(import.meta.dirname, '..');
const projects: string[] = [];

/**
 * Resolves the tsconfig of a throwaway project that extends a preset.
 * @param preset - The preset's file name, such as `astro.json`.
 * @returns The project folder and its resolved compiler options.
 */
const resolvePreset = (
	preset: string,
): { project: string; options: ts.CompilerOptions } => {
	const project = mkdtempSync(path.join(tmpdir(), 'galeed-tsconfig-'));

	projects.push(project);
	// eslint-disable-next-line security/detect-non-literal-fs-filename -- a fresh temporary folder this test made
	writeFileSync(
		path.join(project, 'tsconfig.json'),
		JSON.stringify({ extends: path.join(PACKAGE, preset) }),
	);
	// eslint-disable-next-line security/detect-non-literal-fs-filename -- a fresh temporary folder this test made
	writeFileSync(path.join(project, 'index.ts'), 'export {};\n');

	const parsed = ts.getParsedCommandLineOfConfigFile(
		path.join(project, 'tsconfig.json'),
		{},
		{
			...ts.sys,
			onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
				throw new Error(
					ts.flattenDiagnosticMessageText(
						diagnostic.messageText,
						'\n',
					),
				);
			},
		},
	);

	if (!parsed) {
		throw new Error(`${preset} did not resolve`);
	}

	return { project, options: parsed.options };
};

/**
 * Where an alias points, with forward slashes.
 * @param options - Resolved compiler options.
 * @param alias - The alias, such as `@/*`.
 * @returns Its targets.
 */
const aliasOf = (options: ts.CompilerOptions, alias: string): string[] =>
	// eslint-disable-next-line security/detect-object-injection -- the alias is a literal from this file
	(options.paths?.[alias] ?? []).map((target) =>
		target.replaceAll('\\', '/'),
	);

/**
 * A folder with forward slashes.
 * @param folder - The folder.
 * @returns The same path, with forward slashes.
 */
const slashed = (folder: string): string => folder.replaceAll('\\', '/');

afterAll(() => {
	for (const project of projects) {
		rmSync(project, { recursive: true, force: true });
	}
});

describe('astro.json', () => {
	it('keeps Astro strict, the base checks and the aliases', () => {
		const { project, options } = resolvePreset('astro.json');

		// From astro/tsconfigs/base, which react.json doesn't extend.
		expect(options.jsx).toBe(ts.JsxEmit.Preserve);
		expect(options.resolveJsonModule).toBe(true);
		expect(options.noUncheckedIndexedAccess).toBe(true);
		expect(aliasOf(options, '@/*')).toStrictEqual([
			`${slashed(project)}/src/*`,
		]);
	});
});

describe('react.json', () => {
	it('sets the Vite bundler options, the base checks and the aliases', () => {
		const { project, options } = resolvePreset('react.json');

		expect(options.jsx).toBe(ts.JsxEmit.ReactJSX);
		expect(options.moduleResolution).toBe(ts.ModuleResolutionKind.Bundler);
		expect(options.types).toStrictEqual(['vite/client']);
		expect(options.noUncheckedIndexedAccess).toBe(true);
		expect(aliasOf(options, '@components/*')).toStrictEqual([
			`${slashed(project)}/src/components/*`,
		]);
	});
});
