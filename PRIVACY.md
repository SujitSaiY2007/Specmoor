# Specmoor privacy policy

**Effective date:** 20 December 2026

Specmoor is a free Atlassian Forge app for Jira and Confluence, built for Atlassian Codegeist 2026. This policy explains what data the app processes, where it is kept, and how you control it. It applies to the Specmoor app and to this repository. It does not cover Atlassian's own products, which are governed by the [Atlassian Privacy Policy](https://www.atlassian.com/legal/privacy-policy).

## Summary

- Specmoor **runs on Atlassian**. It declares no external network access (no egress), so it cannot send your data anywhere outside Atlassian's platform.
- It uses **no external AI or language model**, no analytics, no tracking, no cookies and no advertising.
- Everything it stores is in the app's **Forge SQL** database, hosted by Atlassian and covered by Forge data residency.
- It is **free**. There are no paid tiers, no payment details and no account to create.
- The Specmoor team has **no access** to the data in your site. We cannot see, export or sell it.

## Who is responsible

Specmoor is published by the Specmoor team (GitHub: [SujitSaiY2007/Specmoor](https://github.com/SujitSaiY2007/Specmoor)). Because all data stays in Atlassian's infrastructure, inside your site's installation, your organization stays in control of it. Atlassian hosts and processes it for the app on the Forge platform.

## What Specmoor stores

Specmoor only stores data about the Jira work items whose context it locks, and only what it needs for the Done check.

| Data | What it contains | Why |
|---|---|---|
| **Lock and pins** | The Confluence page sections, parent epic, linked work items and acceptance criteria a work item depends on: their ID, version, SHA-256 hash and the text at that version. | To know exactly which version of the spec the work was built on. |
| **Detected changes** | The difference between the pinned text and the current text, and how a person resolved it (outcome, note and an optional pull request or test reference). | To flag a changed spec and record the human decision about it. |
| **Receipts** | Which sections were handed to a coding agent (by the name the agent gives, such as "Rovo" or "Claude Code") or acknowledged by a person, and at which version. | To check that the agent's latest read matches the lock. |
| **Relied-on sentences** | Up to three spec sentences an agent records as the basis of its work. | To explain which sentence a spec change broke. |
| **Event log** | A hash-chained record of the events above, each with a timestamp and the Atlassian account ID or agent name that caused it. | To give a tamper-evident history of the work item's context. |

**Personal data.** The only personal data Specmoor stores is the **Atlassian account ID** of the person who caused an event, and any personal data a person types into a resolution note. It does not store names, email addresses, avatars or IP addresses.

## What Specmoor reads

Specmoor reads Jira work items and Confluence pages through Atlassian's APIs, using the scopes listed in [`manifest.yml`](manifest.yml). Content shown to a person is checked against that person's own access first, so nobody sees a page section or a work item through Specmoor that they could not already open.

## What Specmoor sends

When a spec change opens on a work item, Specmoor can ask **Jira** to email the item's assignee and watchers through Jira's own notification service. The email gives counts and a link to the work item and never quotes the spec text. Jira sends it; Specmoor never sees the recipients' email addresses. The app owner can turn this off with the Forge variable `SPECMOOR_EMAIL=off`.

Nothing else leaves the Atlassian platform. Specmoor does not sell, rent, share or analyse your data.

## Coding agents and MCP

A coding agent can read context through the Specmoor Rovo agent or, if a site admin enables it, through Atlassian's MCP endpoint for the app. Those requests pass through Atlassian and are checked against the caller's own access where a user consent entry exists; otherwise they fall back to the access a site admin granted the app when enabling MCP (see the README's permission model). What the agent does with the context it receives is governed by that agent's provider, not by Specmoor.

## Where data is kept

All data is stored in Forge SQL, part of Forge hosted storage. Atlassian applies [Forge data residency](https://developer.atlassian.com/platform/forge/data-residency) to Forge SQL, so the data follows your site's data residency region where your plan supports it. Atlassian's [security practices](https://www.atlassian.com/trust/security) protect it at rest and in transit.

## Retention and deletion

- Data is kept for as long as the app is installed, so the history behind a work item stays verifiable.
- **Reset lock** in the Specmoor panel permanently deletes the lock, pins, changes, receipts, relied-on sentences and event log for that work item. Any person who can edit the work item can use it.
- **Uninstalling** the app removes its access. Atlassian deletes Forge hosted storage after uninstall under its own Forge data retention policy.
- For any other deletion request, contact us as below and we will help your site admin find and remove the data.

## Your rights

Depending on where you live (for example under the GDPR or the CCPA), you may have the right to access, correct, delete or restrict the processing of your personal data. Because Specmoor's data lives inside your organization's Atlassian site, your site admin can act on most requests directly. We will help with any request we receive.

## Children

Specmoor is a workplace tool and is not directed at children under 16.

## Changes to this policy

We will update the effective date above when this policy changes, and record the change in this repository's history.

## Contact

Open an issue at [github.com/SujitSaiY2007/Specmoor/issues](https://github.com/SujitSaiY2007/Specmoor/issues). For anything you would rather not post in public, use the private channel in [SECURITY.md](SECURITY.md).
