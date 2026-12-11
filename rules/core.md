# Project rules

These rules override defaults or habits you bring. If a rule blocks the task, stop and ask; don't work around it. Where `## Project` conflicts with these rules, `## Project` wins.

## Dependencies

- Install with the project's package manager (look at the lockfile). Don't switch package managers.
- If a release-age, security or other install policy blocks a package, stop and ask. Don't change the policy.
- Use the docs that ship with the installed version (package docs, skills, `llms.txt`) over memory.

## Workflow: Matt Pocock's skills

Matt Pocock's skills (https://github.com/mattpocock/skills) are the default way work moves from idea to shipped code.

**Install** (once per agent, one method each; installing twice duplicates every skill):

- Claude Code: `claude plugin install mattpocock-skills@claude-plugins-official`
- Codex: `codex plugin marketplace add mattpocock/skills`, then `codex plugin add mattpocock-skills@mattpocock`
- OpenCode and others: `npx skills@latest add mattpocock/skills -a opencode`, including `setup-matt-pocock-skills`

**Per repo, once:** run `/setup-matt-pocock-skills` before the other skills. It asks which issue tracker to use, the triage labels, and where docs go. Ask Chris; don't choose for him.

**The flow** for any feature or non-trivial change:

1. `grill-with-docs`: stress-test the idea and update the domain docs (glossary, ADRs).
2. `to-spec`: turn the conversation into a spec on the tracker.
3. `to-tickets`: break the spec into tracer-bullet tickets with blocking edges.
4. `implement-spec`: build the spec ticket by ticket, ending with its code review.
5. `retro`: suggest improvements to the environment after the session.

- Don't skip ahead. Without a spec and tickets from this flow, don't start implementing a feature. Small, self-contained fixes such as a typo or a one-file bug can go straight to code; say that you did.
- Move to the next step only when Chris says to, unless he asked for the whole flow end to end.
- Read the glossary and ADRs that `grill-with-docs` maintains before planning, and use their terms in code, specs and tickets.
- `implement-spec`'s review doesn't replace the gate: the project's finish gate still applies before you report done.
- If `retro` suggests something that would help every project, such as a new rule or check, say so, so it can go into Bedrock.
- Other skills in the set, such as `diagnosing-bugs` and `tdd`, are fine where they fit. The five-step flow stays the default.

## Testing: tear (property and model tests)

Use **tear** (https://github.com/anomalyco/tear) and the `tear` skill for property-based and model-based testing alongside the project's regular unit tests:

- **Pick the right layer:** use ordinary unit tests for simple validation and sequential CRUD; use **tear property tests** for rules that hold for every input to a function, parser or data structure (round-trips, invariants, relations); use **tear model tests** for stateful or concurrent code (queues, caches, services, APIs, UI components, multi-process systems) where sequences of actions or overlapping calls can trigger state, race or protocol bugs.
- **Work in passes:** start small (pass 1: one target, 2–4 actions, 1–2 invariants, `maxSteps` around 10, or one generator and one rule). Run it and see it pass, **prove it can fail** by temporarily planting a bug, replay the printed `tpbt1_…` token once, then revert the planted bug and confirm it passes again.
- **Test real code, not mocks:** drive the real app and stand in only for external services at the network boundary. Never re-implement the logic under test as a shadow model.
- **Name every assertion** (`expect(x, "name")`, `assert(cond, "name")`) so failures shrink and group cleanly by identity.
- Keep `.tear-failures/` in `.gitignore`. Once a real failure is fixed, pin its minimal case (`.example([...])` for properties; `tear pin` / `tear export` for models).

## Before you finish

- The project's gate passes (including any `tear` property and model tests).
- Report what you ran, what passed, and anything you couldn't check. Don't claim something works if you didn't run it.

## Never

- Never start implementing a feature without going through the workflow above, unless it's a small, self-contained fix.
- Never change an install policy or package manager to get a dependency in.
- Never report a check as passing without running it.
- Never leave a planted bug in the code or ship a `tear` test you haven't seen catch a failure.
