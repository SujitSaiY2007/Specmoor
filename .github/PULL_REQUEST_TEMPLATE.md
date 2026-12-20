## What changes

<!-- One change per pull request. Describe what a user sees differently. -->

## Why

<!-- Link the issue if there is one: Fixes #123 -->

## How it was tested

- [ ] `npm test` passes
- [ ] `forge lint` passes (if `manifest.yml` changed)
- [ ] Tried on a development site (say which surfaces)

## Checklist

- [ ] Runs on Atlassian: no egress, external service, paid API or API key added
- [ ] Usage: if this polls, schedules or queries, the extra SQL requests per hour are estimated here against `docs/usage.md`
- [ ] Anything shown to a person is checked against their own access
- [ ] Logic in `src/lib/` has tests; a bug fix has a test that fails without it
- [ ] README, docs and UI wording still match what the code does
