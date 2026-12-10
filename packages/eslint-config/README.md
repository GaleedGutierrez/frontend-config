# @galeedgutierrez/eslint-config

The ESLint flat config of every project: JavaScript, type-checked TypeScript
(`strictTypeChecked` + `stylisticTypeChecked`), Astro, JSON, YAML, Vitest
(`tests/`) and Playwright (`tests/e2e/`), plus React with the `react` option.
Prettier formats; this only turns off the rules that fight it.

```sh
npm install --save-dev @galeedgutierrez/eslint-config eslint typescript
```

```js
// eslint.config.js
import { galeed } from "@galeedgutierrez/eslint-config";

export default galeed({ tsconfigRootDir: import.meta.dirname });
```

## Options

- `tsconfigRootDir` (required): where the project's tsconfig.json is, for the
  type-checked rules.
- `ignores` (default `[]`): extra globs to ignore, on top of `dist`, `build`,
  `coverage`, the test reports, `.astro`, `.agents` and `.claude`.
- `react` (default `false`): lint React. See [React](#react).

## React

```js
export default galeed({ tsconfigRootDir: import.meta.dirname, react: true });
```

- Components (`.tsx`, `.jsx`) get [@eslint-react](https://eslint-react.xyz)'s
  strict preset, type-checked for `.tsx`. It carries the Rules of Hooks and the
  React Compiler rules, so `eslint-plugin-react-hooks` isn't added: it would
  report everything twice. Class components are an error.
- Fast Refresh: `react-refresh/only-export-components`.
- The JSX style rules come from `@stylistic` (`jsx-shorthand-boolean`,
  `jsx-shorthand-fragment`, one prop per line when multiline…), in line with
  Prettier.
- Unit tests (`tests/`, not `tests/e2e/`) get Testing Library's React rules.

`eslint-plugin-react` doesn't support ESLint 10, so the earlier commented React
block moved to @eslint-react. Its rules without a successor were left out:
`boolean-prop-naming`, `destructuring-assignment`,
`function-component-definition`, `jsx-handler-names`, `jsx-no-bind`,
`no-this-in-sfc`, `no-typos`, the prop-types rules (TypeScript checks props) and
the class component rules (`no-class-component` replaces them). `@stylistic`
dropped `jsx-props-no-multi-spaces` (Prettier spaces props) and
`jsx-sort-props`.

## Project rules

The result is a plain config array: add a project's own rules after it.

```js
export default [
  ...galeed({ tsconfigRootDir: import.meta.dirname }),
  {
    files: ["src/scripts/theme.ts"],
    rules: { "unicorn/dom-node-dataset": "off" },
  },
];
```

## Notes

- Every disable comment needs a `-- reason`, and one that no longer suppresses
  anything fails the lint.
- `unicorn/filename-case` names files and folders: camelCase or PascalCase, with
  folders checked only below `src/` and the test folders (`test`, `tests`,
  `cypress`, `puppeteer`, `playwright`). Pages under `src/pages/` are routes, so
  their files are kebab-case (`my-projects.astro`), their folders unchecked and
  dynamic routes (`[slug].astro`) skipped.
- Don't use Astro's shorthand attributes (`<h2 {id}>`): they crash the
  `jsx-a11y-x` rules. Write `id={id}`.
