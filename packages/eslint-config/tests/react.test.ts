/**
 * The `react` option: off by default, so Astro projects lint as before; on, it
 * adds the React rules to components and Testing Library to unit tests.
 */
import { ESLint } from 'eslint';
import { describe, expect, it } from 'vitest';

import { galeed } from '../index.js';

const cwd = import.meta.dirname;

/**
 * An ESLint instance on the shared config alone.
 * @param isReact - The `react` option, or undefined to leave it out.
 * @returns The instance.
 */
const eslintWith = (isReact?: boolean): ESLint =>
	new ESLint({
		cwd,
		overrideConfigFile: true,
		overrideConfig: galeed({
			tsconfigRootDir: cwd,
			...(isReact !== undefined && { react: isReact }),
		}),
	});

/**
 * The names of the rules a file gets, from one plugin.
 * @param eslint - The instance.
 * @param file - A path relative to `cwd`.
 * @param prefix - The plugin's rule prefix.
 * @returns The rule names.
 */
const rulesOf = async (
	eslint: ESLint,
	file: string,
	prefix: string,
): Promise<string[]> => {
	const config = (await eslint.calculateConfigForFile(file)) as {
		rules: Record<string, unknown>;
	};

	return Object.keys(config.rules).filter((rule) => rule.startsWith(prefix));
};

const LIST_WITH_INDEX_KEYS = [
	'export const List = ({ items }) => (',
	'\t<ul>',
	'\t\t{items.map((item, index) => (',
	'\t\t\t<li key={index}>{item}</li>',
	'\t\t))}',
	'\t</ul>',
	');',
	'',
].join('\n');

describe('react option', () => {
	it('leaves React rules out by default', async () => {
		const eslint = eslintWith();

		await expect(
			rulesOf(eslint, 'src/app.tsx', '@eslint-react/'),
		).resolves.toStrictEqual([]);
		await expect(
			rulesOf(eslint, 'tests/app.test.tsx', 'testing-library/'),
		).resolves.toStrictEqual([]);
	});

	it('adds the React and Fast Refresh rules to components', async () => {
		const eslint = eslintWith(true);

		await expect(
			rulesOf(eslint, 'src/app.tsx', '@eslint-react/'),
		).resolves.toContain('@eslint-react/rules-of-hooks');
		await expect(
			rulesOf(eslint, 'src/app.jsx', '@eslint-react/'),
		).resolves.toContain('@eslint-react/no-class-component');
		await expect(
			rulesOf(eslint, 'src/app.tsx', 'react-refresh/'),
		).resolves.toStrictEqual(['react-refresh/only-export-components']);
	});

	it('reports an index used as a key', async () => {
		const [result] = await eslintWith(true).lintText(LIST_WITH_INDEX_KEYS, {
			filePath: `${cwd}/src/list.jsx`,
		});

		expect(result?.messages.map(({ ruleId }) => ruleId)).toContain(
			'@eslint-react/no-array-index-key',
		);
	});

	it('adds Testing Library to unit tests, not end-to-end tests', async () => {
		const eslint = eslintWith(true);

		await expect(
			rulesOf(eslint, 'tests/app.test.tsx', 'testing-library/'),
		).resolves.toContain('testing-library/prefer-screen-queries');
		await expect(
			rulesOf(eslint, 'tests/e2e/app.spec.ts', 'testing-library/'),
		).resolves.toStrictEqual([]);
		await expect(
			rulesOf(eslint, 'tests/e2e/app.spec.tsx', 'testing-library/'),
		).resolves.toStrictEqual([]);
	});

	it('keeps rules that need type information to .tsx', async () => {
		const eslint = eslintWith(true);

		await expect(
			rulesOf(eslint, 'src/app.tsx', '@eslint-react/'),
		).resolves.toContain('@eslint-react/no-unused-props');
		await expect(
			rulesOf(eslint, 'src/app.jsx', '@eslint-react/'),
		).resolves.not.toContain('@eslint-react/no-unused-props');
	});

	// ESLint checks that every configured rule exists only when it lints, so a
	// rule a plugin renames or drops fails here instead of in a project.
	it.each(['src/app.tsx', 'src/app.jsx', 'tests/app.test.tsx'])(
		'configures only rules that exist, in %s',
		async (file) => {
			await expect(
				eslintWith(true).lintText('export {};\n', {
					filePath: `${cwd}/${file}`,
				}),
			).resolves.toHaveLength(1);
		},
	);
});
