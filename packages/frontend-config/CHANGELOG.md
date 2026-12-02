# @galeedgutierrez/frontend-config

## 0.1.1

### Patch Changes

- 8bc6c32: `purgeCss` keeps every `@keyframes`. PurgeCSS only read animation names from
  rules with a selector, so it deleted keyframes named inside a nested `@media` or
  `@supports`, and those animations ran with no keyframes.
