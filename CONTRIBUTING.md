# Contributing to Specmoor

Thanks for your interest in Specmoor. Bug reports, ideas and pull requests are all welcome. This guide explains how to set up the app, the rules the code follows, and how changes get merged.

By taking part you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

> **Codegeist 2026 judging (5 January to 3 February 2027).** Judges test the production deployment, so we do not deploy production during judging unless something is broken. Pull requests are still welcome and will be merged and deployed after judging.

## Ways to help

- **Report a bug** with the [bug report form](https://github.com/SujitSaiY2007/Specmoor/issues/new?template=bug_report.yml).
- **Suggest a feature** with the [feature request form](https://github.com/SujitSaiY2007/Specmoor/issues/new?template=feature_request.yml).
- **Report a security issue privately**, never in a public issue. See [SECURITY.md](SECURITY.md).
- **Improve the docs**: the README, the testing steps and [docs/usage.md](docs/usage.md).

## Set up

You need Node.js 22 or 24, the Forge CLI 16.1 or later, and an Atlassian developer account.

```sh
git clone https://github.com/SujitSaiY2007/Specmoor.git
cd Specmoor
npm install
npm test
```

To run the app on your own site:

```sh
forge register        # gives your copy its own app ID; do not commit the changed app.id
forge deploy
forge install --site <your-site>.atlassian.net --product Jira
forge install --site <your-site>.atlassian.net --product Confluence
```

`forge site provision` creates a 90-day developer site with Jira, Confluence and Rovo. Use `forge tunnel` for fast local iteration and `forge logs -e development --since 15m` for logs.

## Project layout

| Path | What is in it |
|---|---|
| `manifest.yml` | Forge modules, scopes, functions and runtime |
| `src/lib/` | Pure logic with no Forge calls: section splitting, hashing, word diff, classification, the Done gate, the event hash chain, the lockfile and the evaluation set. Unit-tested. |
| `src/services/` | Lock capture, change detection, receipts, the event log, Ship check and the sample. Talks to Jira, Confluence and Forge SQL. |
| `src/handlers/` | Forge entry points (triggers, validator, resolvers, Rovo actions and MCP tools) mapped onto services |
| `src/db/` | Forge SQL schema, migrations and queries |
| `src/frontend/` | UI Kit screens: issue panel, Ship check, Confluence byline and the guide |
| `test/` | Node test runner suites for `src/lib/` |
| `docs/` | Usage budget, brand assets and Devpost submission text |

## Rules every change follows

These keep Specmoor free, private and honest. A pull request that breaks one will not be merged.

1. **Runs on Atlassian.** No egress, remote backends or external fetch in `manifest.yml`. Data never leaves the Atlassian platform. Check with `forge eligibility`.
2. **Free to build and run.** No paid services, no Forge LLM calls, no external paid APIs, no API keys.
3. **Stay inside the free allowance.** Forge SQL, functions and storage are metered per app, per month, across every environment. A change that polls, schedules or queries must include an estimate of the extra requests per hour in the pull request, measured against [docs/usage.md](docs/usage.md), and update that file if the numbers change.
4. **Respect the viewer's access.** Anything shown to a person is checked against that person's Jira and Confluence access. Rovo and MCP inputs are untrusted: validate them, and take identity from the Forge context only.
5. **Logic goes in `src/lib/` with tests.** Keep Forge calls in `src/services/` and `src/handlers/`. Every bug fix comes with a test that fails without it. If you change classification or the Done gate, update the evaluation set too.
6. **Use bound SQL parameters.** Never build SQL from request values. Schema changes are new, numbered migrations in `src/db/schema.js`; never edit a migration that has shipped.
7. **Say only what is true.** Wording in the UI, README and docs must match what the code does. MCP is pull-based. A receipt shows what an agent was given, not that its code follows it. The event log is tamper-evident, not signed.

## Code style

- Modern JavaScript (ES modules), two-space indent, single quotes, semicolons. See `.editorconfig`.
- Small, named functions. Comments explain why, not what.
- UI text is plain and short, in sentence case, and uses Atlassian's terms: "work item", "space", "page".

## Pull requests

1. Fork the repository and create a branch from `main`.
2. Make your change, with tests.
3. Run `npm test` (all tests must pass) and, if you changed `manifest.yml`, `forge lint`.
4. Open a pull request and fill in the template. Keep it to one change; describe what a user sees differently.
5. CI runs the tests on every pull request. A maintainer reviews and merges with a squash commit.

Write commit messages in the imperative mood, for example "Show the broken sentence in the Steward's answer".

## Licence

Specmoor is released under the [MIT licence](LICENSE). By contributing, you agree that your contributions are licensed under the same terms.
