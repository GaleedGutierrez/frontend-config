# @galeedgutierrez/frontend-config

## 0.2.1

### Patch Changes

- 945cc6c: Lighthouse CI warns on `bf-cache` instead of failing: Partytown's service
  worker sometimes evicts a page from the back/forward cache, which Chrome rates
  "Not actionable".

## 0.2.0

### Minor Changes

- f883400: Stylelint allows container query units (`cqw`, `cqh`, `cqi`, `cqb`, `cqmin`,
  `cqmax`), so a component can size itself from its container instead of the
  viewport.

## 0.1.1

### Patch Changes

- 8bc6c32: `purgeCss` keeps every `@keyframes`. PurgeCSS only read animation names from
  rules with a selector, so it deleted keyframes named inside a nested `@media` or
  `@supports`, and those animations ran with no keyframes.
