---
name: audit-ui-quality
description: "Audit, improve, and gate web UI quality through three sequential passes: creative direction, standards checks, and critique/polish. Use automatically when users ask to make a webpage or app look better, remove AI 味 or template-like design, review/audit frontend UI, establish UI quality gates, run pre-release visual checks, create before/after evidence, or say phrases such as 页面不好看, 高级一点, 审一下 UI, 三轮打磨, 上线前验收, or 做质量门禁. In audit-only requests, report evidence without modifying files; in build/improve requests, implement scoped fixes and verify them. Do not use for pure backend work, a single explicitly scoped color/copy tweak with no quality review, native mobile image concepts, or non-web artifacts owned by another skill."
---

# Audit UI Quality

Turn subjective UI feedback into a runnable three-pass review with explicit evidence. Preserve the project's brand, behavior, scope, and authorization boundaries.

## Decide the operating mode

Infer the mode from the request before changing files:

- **Audit only:** Inspect, reproduce, and report. Do not implement fixes unless asked.
- **Improve/build:** Audit first, then implement fixes, run the page, and verify the result.
- **Gate setup:** Add repeatable checks, failure thresholds, evidence artifacts, and manual acceptance steps.

Honor project and global `AGENTS.md` files. Never expand the write scope merely because a visual improvement would be useful.

## Establish the baseline

1. Inspect the existing stack, routes, design tokens, assets, brand constraints, and current behavior.
2. Run the project's existing start, lint, test, and build commands when available.
3. Capture a before screenshot at the main desktop viewport. Add mobile and dark-mode baselines when relevant.
4. Record concrete problems with file/selector evidence. Separate facts from preferences.
5. Read [references/gate-catalog.md](references/gate-catalog.md) for the applicable gates. Do not apply every aesthetic warning blindly.

## Run the three passes in order

### Creative direction

State one line covering page kind, audience, intended feeling, and implementation mode. Set deliberate variance, motion, and density levels when the project lacks an existing direction.

If an installed design-routing or domain design Skill clearly applies, use only the smallest relevant combination for this pass and follow its instructions. Do not load several design Skills as a substitute for making a decision.

Check for contextual template signals:

- generic AI marketing copy;
- default purple glow without brand justification;
- centered Hero plus equal feature cards;
- inconsistent palette, type, radii, or spacing;
- fake product previews and decorative data;
- layout repetition that obscures hierarchy.

In improve/build mode, implement the chosen direction before starting the standards pass.

### Standards checks

Run project-native checks first. Then run the bundled scanner as a deterministic supplement:

```bash
node <skill-directory>/scripts/scan-ui.mjs <frontend-root>
node <skill-directory>/scripts/scan-ui.mjs <frontend-root> --strict --json
```

Treat scanner output as evidence, not absolute design truth. Fix errors. Review warnings against the brand and request, documenting intentional exceptions.

Verify at least:

- semantic actions and form labels;
- visible keyboard focus and logical DOM order;
- text/button contrast;
- reduced-motion handling;
- stable viewport units and responsive collapse;
- loading, empty, error, and success states when the UI has state;
- project build/test/lint success.

### Critique and polish

Re-open the real page and review it as a skeptical design critic:

1. Compare before and after at desktop and mobile widths.
2. Re-read every visible string. Remove vague copy, fake precision, decorative instructions, and unclear labels.
3. Remove motion or decoration that does not communicate hierarchy, feedback, story, or state.
4. Check light/dark themes and reduced motion when supported.
5. Check the browser console and interaction states.
6. Re-run automated gates after every material fix.

Stop only when remaining exceptions are explicit and justified.

## Deliver evidence

For improve/build or gate-setup requests, do not return only a plan. Deliver the runnable implementation plus:

- a problem list mapped to fixes;
- before/after screenshots or equivalent reproducible evidence;
- automated gate output and exact commands;
- a manual QA checklist with recorded results;
- README/run instructions;
- an honest list of anything still pending.

Never fabricate a pass. If a browser, device, or accessibility path cannot be exercised, mark it pending and explain the exact manual check.

## Control false positives

- Preserve intentional brand colors, editorial punctuation, asymmetric layouts, and domain conventions.
- Do not reject gradients, purple, serif type, or animation merely because they exist. Reject them only when context, consistency, accessibility, or performance makes them a problem.
- Do not rewrite information architecture, routes, analytics hooks, legal text, or form field names without authorization.
- Do not create before/after copies by overwriting user originals. Prefer screenshots, version-control diffs, or scoped artifact directories.

Read [references/trigger-matrix.md](references/trigger-matrix.md) only when tuning the Skill's implicit triggers or checking false positives.
