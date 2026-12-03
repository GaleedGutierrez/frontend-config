---
'@galeedgutierrez/frontend-config': patch
---

Lighthouse CI warns on `bf-cache` instead of failing: Partytown's service
worker sometimes evicts a page from the back/forward cache, which Chrome rates
"Not actionable".
