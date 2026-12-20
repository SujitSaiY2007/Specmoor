# Security policy

We take the security of Specmoor and of the Jira and Confluence data it touches seriously. Thank you for helping keep it safe.

## Supported versions

Specmoor is a Forge app, so every installation runs the version deployed to its environment. Only the **latest production deployment** of the `main` branch receives security fixes.

| Version | Supported |
|---|---|
| Latest production deployment (`main`) | ✅ |
| Development and staging environments, older deployments | ❌ |

## Reporting a vulnerability

**Please do not report security issues in public GitHub issues, discussions or pull requests.**

Report privately through GitHub: open the repository's **Security** tab and select **[Report a vulnerability](https://github.com/SujitSaiY2007/Specmoor/security/advisories/new)**. Include:

- what the issue is and the impact you expect (for example, a user seeing a page section they cannot open);
- the steps to reproduce it, on a site and work item you control;
- the Forge environment and, if you know it, the module or MCP tool involved.

If that form is not available to you, open a public issue that says only "Security contact request", with no details, and we will reply with a private way to share them.

### What to expect

| Step | Target |
|---|---|
| Acknowledge your report | within 3 business days |
| Confirm or decline the issue, with a severity | within 7 business days |
| Fix a critical or high severity issue | within 14 days of confirmation |
| Fix a medium or low severity issue | in the next planned production deployment |

We rate severity with [CVSS](https://www.first.org/cvss/) and keep you updated until the issue is closed. Once a fix is deployed we publish a GitHub security advisory and, if you wish, credit you by name. Specmoor is a free, unfunded project, so we cannot offer a bug bounty.

## Scope

**In scope**

- The Specmoor source code in this repository and the app built from it.
- Data exposure across Atlassian permissions, for example content shown to someone who cannot open it in Jira or Confluence.
- Bypassing the Done gate or the workflow validator without a recorded human resolution.
- Changing, reordering or removing event log entries without **Verify log** detecting it.
- Injection through Rovo action or MCP tool inputs.

**Out of scope**

- Vulnerabilities in Atlassian products or the Forge platform itself. Report those to Atlassian through its [vulnerability reporting page](https://www.atlassian.com/trust/security/report-a-vulnerability).
- Behaviour of third-party coding agents or MCP clients after they receive context.
- Denial of service, load testing, social engineering and physical attacks.
- Findings that need a compromised Atlassian admin account or device.

## Safe harbour

We will not take legal action against research that follows this policy: test only on sites and data you own, stop and report as soon as you find an issue, do not access or keep other people's data, and give us reasonable time to fix the issue before you disclose it.

## How Specmoor is built to be secure

- **Runs on Atlassian.** All code runs in Forge functions and all data is in Forge SQL. The manifest declares no egress, no remote backends and no external fetch, so data cannot leave the Atlassian platform. Eligibility is checked with `forge eligibility`.
- **No secrets.** Specmoor has no API keys, tokens or passwords to manage. Authentication is handled by Forge. The only configuration is two non-secret Forge variables (`SPECMOOR_EMAIL`, `SPECMOOR_GUIDE`).
- **Least privilege.** The app requests only these scopes:

  | Scope | Why |
  |---|---|
  | `read:jira-work` | Read work items, links, epics and acceptance criteria to lock and check them. |
  | `write:jira-work` | Create the sample work items, post the Steward's comment when asked, and move sample items in the demo. |
  | `send:notification:jira` | Ask Jira to email assignees and watchers when a spec changes. |
  | `read:confluence-content.summary`, `read:page:confluence`, `read:space:confluence` | Read spec pages and sections, and find a space for the sample. |
  | `write:page:confluence` | Create and edit the one-click sample spec page only. |

- **The viewer's access first.** Locks are captured as the app, but anything shown to a person is checked against that person's own Jira and Confluence access. The Confluence byline lists only work items the viewer can open.
- **Untrusted model inputs.** Rovo action and MCP tool inputs come from a language model, so work item keys are validated and checked against the caller's access, and the caller's identity always comes from the Forge context, never from inputs.
- **Parameterised SQL.** Every query uses prepared statements with bound values; nothing from a request is concatenated into SQL.
- **Tamper evidence.** Every event stores the SHA-256 of the previous one; **Verify log** recomputes the chain and shows any event that was changed, reordered or removed. This is tamper-evident, not a signature.
- **Small supply chain.** Runtime dependencies are limited to Atlassian's `@forge/*` packages and React. Dependencies are pinned in `package-lock.json` and every pull request runs the unit tests in CI.

See also the [privacy policy](PRIVACY.md).
