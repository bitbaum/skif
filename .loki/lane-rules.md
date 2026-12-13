# Lane rules

## Kits (first step of every batch)

Before any other change, bump every @bitbaum/* dependency to its latest published version (pnpm up '@bitbaum/*' --latest; keep ranges as ^x.y.z), commit it as the FIRST commit of the batch's single PR, run verify, and mention the version changes in the PR body. Never open a separate PR just for kits unless this is a kit-bump lane (title 'chore(kits): bump to <accountkit version>'). If verify fails after the bump, fix forward in the same PR or write the blocker to RESULTS.
