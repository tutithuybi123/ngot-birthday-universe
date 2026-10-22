# Comment guard provenance

The five runtime/package files in this folder are unchanged copies of the installed checker at `C:/Users/Tu/.codex/harness/harness_guardrails`, copied on 22/10/2026. Local canonical CI uses that installed checker. GitHub CI installs this directory's pinned TypeScript parser and runs this identical checker against the PR/push base.

Run `python tools/comment-guard/check.py --repo . --base BASE` after `npm ci --prefix tools/comment-guard --ignore-scripts`. Prose/assets are skipped by the checker's explicit classification. Code comments, missing parser support and unknown code types fail closed. This is comment-policy coverage, not behavioral or visual verification. TypeScript checking and behavioral tests run separately.

Changes to these files are verification-control changes requiring Manager review. Global hooks can be bypassed, and mandatory server merge checks require repository rules; this workflow alone does not establish branch protection.
