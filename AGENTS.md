# Code Exploration: HARD RULE — Graphs First

**This project has TWO knowledge graphs and you MUST use them BEFORE any manual file search. Zero exceptions for "I think the graph won't help" — try first, fall back only after trying.**

- **graphify** — `graphify-out/` directory + `graphify` CLI via Bash
- **code-review-graph** — `mcp__code-review-graph__*` MCP tools

## Forbidden by default for ANY exploration

`find`, `grep`, `rg`, `fd`, `ls`-to-discover, `Glob`, `Grep`, `Read`-to-discover-what-exists, Bash-piped searches. Allowed only when:

1. The user explicitly authorizes it ("just grep it", "use find", "skip the graph"), OR
2. Graph tools were ACTUALLY tried for this question and returned no useful signal, OR
3. You already have a known file path from the graph and just need to Read it.

**This applies to NON-CODE files too** — CSS, configs, JSON, docs, env files, anything in the repo. Do NOT pre-decide "the graph doesn't index CSS, so I'll just `find` it." That rationalization is the exact failure mode this rule prevents. Try the graph first; fall back only after it actually fails for this specific question.

## Default workflow for ANY exploration

In ONE message, fire BOTH in parallel:

- **graphify**: Read `graphify-out/GRAPH_REPORT.md` (or `graphify-out/wiki/index.md` if it exists), OR run `graphify query "..."` / `graphify explain "..."` / `graphify path "A" "B"` via Bash
- **code-review-graph**: Call `mcp__code-review-graph__semantic_search_nodes` or `query_graph` with relevant keywords

## Discovering vs. Reading

- **Reading** a file at a known path → use Read directly. Fine.
- **Discovering** what files/symbols exist or where to look → graphs first, always.

## Tool reference (code-review-graph)

| Tool | Use when |
|------|----------|
| `detect_changes` | Reviewing code changes — gives risk-scored analysis |
| `get_review_context` | Need source snippets for review — token-efficient |
| `get_impact_radius` | Understanding blast radius of a change |
| `get_affected_flows` | Finding which execution paths are impacted |
| `query_graph` | Tracing callers, callees, imports, tests, dependencies |
| `semantic_search_nodes` | Finding functions/classes by name or keyword |
| `get_architecture_overview` | Understanding high-level codebase structure |
| `refactor_tool` | Planning renames, finding dead code |

## After modifying files

Run `graphify update .` to keep graphify current (AST-only, no API cost). The code-review-graph MCP auto-updates via hooks.
