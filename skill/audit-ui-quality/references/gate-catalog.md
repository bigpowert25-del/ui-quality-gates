# UI gate catalog

Use this catalog selectively. The automated scanner provides signals; the agent owns context and final judgment.

## Creative direction

| Gate | Signal | Default handling | Common exception |
| --- | --- | --- | --- |
| C01 Specific copy | Elevate, seamless, unleash, next-gen, revolutionize | Replace with concrete behavior or outcome | Quoted source material |
| C02 Intentional palette | Purple/blue glow appears without brand evidence | Rebuild around one semantic accent | Existing purple brand identity |
| C03 Non-template composition | Centered Hero and equal three-card row appear together | Recompose hierarchy and section rhythm | Simple campaign page with explicit centered art direction |
| C04 Token consistency | Colors, type sizes, spacing, and radii are scattered | Extract semantic tokens | Tiny single-file prototype where tokens add no value |
| C05 Real product evidence | Fake dashboard or terminal made from decorative rectangles | Use the real component, screenshot, or remove it | The miniature is the actual interactive demo |

## Standards

| Gate | Minimum evidence | Severity |
| --- | --- | --- |
| S01 Semantic actions | Actions are `button`/`a`, not clickable generic elements | Error |
| S02 Form labels | Inputs have visible or programmatic labels | Error |
| S03 Keyboard focus | `:focus-visible` is clear and DOM order is logical | Error |
| S04 Reduced motion | Non-trivial motion honors `prefers-reduced-motion` | Error |
| S05 Stable viewport | Avoid fixed `100vh`; use dynamic viewport units when full height is needed | Warning/Error by impact |
| S06 Responsive collapse | Every high-variance multi-column layout has an explicit narrow-screen state | Error |
| S07 Contrast | Body and control text meet WCAG AA; large text meets the applicable threshold | Error |
| S08 Document basics | Valid title, viewport, language, and one page-level H1 | Warning/Error by surface |
| S09 UI states | Loading, empty, error, disabled, and success states exist when applicable | Error |
| S10 Project checks | Build, typecheck, tests, and lint pass or exceptions are reported | Error |

## Critique and polish

| Gate | Review question | Context note |
| --- | --- | --- |
| P01 Copy punctuation | Is punctuation carrying logic that the sentence should express? | Do not ban editorial punctuation globally |
| P02 Scroll instructions | Does the UI tell users to scroll when normal page structure already communicates it? | Keep only when the interaction is genuinely non-standard |
| P03 Numeric credibility | Does every precise metric have a source or an explicit sample label? | Real product metrics are valid |
| P04 Shape system | Is each radius level tied to a component class? | Mixed radii are fine when the rule is documented |
| P05 Motion cost | Does animation communicate hierarchy, feedback, story, or state? | Remove decorative repaint-heavy motion |
| P06 Section repetition | Are multiple sections repeating the same card/grid/header composition? | Repetition can be intentional in dense product UI |
| P07 Visible strings | Are labels grammatical, concrete, and consistent in register? | Preserve approved brand voice |

## Manual browser matrix

Record PASS, FAIL, or PENDING for each applicable row:

1. Main desktop viewport: Hero, primary action, and main product evidence fit and remain legible.
2. Narrow mobile viewport: no horizontal overflow; multi-column layouts collapse deliberately.
3. Keyboard only: focus order matches reading order; every action works without a pointer.
4. Reduced motion: non-essential motion stops while state feedback remains clear.
5. Light/dark themes: contrast, borders, and hierarchy remain coherent.
6. Interaction states: loading, empty, invalid, error, success, and disabled states behave correctly.
7. Browser console: no application errors during the tested path.
8. Before/after traceability: every claimed fix maps to a problem or gate.

## Gate result shape

Prefer machine-readable output with stable fields:

```json
{
  "status": "pass",
  "created_at": "ISO-8601",
  "source": "path or command",
  "failure_reason": null,
  "summary": { "errors": 0, "warnings": 0 },
  "issues": []
}
```

Keep intentional exceptions next to the affected gate. A warning is not a failure when the exception is concrete, scoped, and verified.
