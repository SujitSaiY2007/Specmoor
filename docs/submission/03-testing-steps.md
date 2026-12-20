# Testing steps for judges (Devpost field, final)

Use the production installation link from the Devpost submission. You need a Jira site (any plan, free works) with Confluence on the same site for the sample spec page. Rovo is optional. Demo video: https://youtu.be/wizz1fV-s70

**1. Install and open (about a minute)**
1. Open the installation link, pick your site, and install Specmoor for Jira and for Confluence.
2. In any company-managed Jira project, open **Apps, Specmoor Ship check**. If it shows a Jira 404 right after install, wait a minute and reload.
3. Select **Create sample**. It makes a "Checkout spec" Confluence page in your first space and three work items: one built on the whole spec, one on its *Refunds* section, one on *Receipts*. If it says there is no Confluence space, create one and select it again.

**2. Play the demo (one click, about a minute)**
Select **Play the demo**. On a fresh sample it runs nine steps and shows what each really returned: a coding agent reads the spec and records what its code relies on, the product manager changes the refund window from 30 to 14 days, Specmoor flags only the work built on that section (word diff, the broken sentence, Done readiness, email result), explains what to redo, a developer resolves it as Code updated while Done stays blocked, the agent catches up and `verify-lock` says current, a cosmetic edit changes nothing, the blocked item is refused or flagged at Done while the ready one moves, and the event log chain and evaluation results close it. Select **Open (key)** at the top of the demo card to see the same story in its Specmoor panel.

**3. Step by step with the guide (about ten minutes, optional)**
The **Guide** card on the right of Ship check shows one step at a time and follows you to the work item and the Confluence byline: create sample, agent reads (**Ask the Steward to read it**, or **Run the sample agent** without Rovo), **Change the spec**, see what changed, **Resolve** (Done stays Blocked), agent catches up (Ready), **Make a cosmetic edit**, **Move (key) to Done**, **Check the proof** (hash chain verified, evaluation 12/12, 14/14, 12/12, 8/8). Ship check, **Run evaluation** runs the same evaluation set on its own.

**4. Done enforcement (optional, Jira admin)**
Ship check, **Have Jira enforce Done (optional)** lists the steps to add the **Specmoor - context reviewed** validator to the Done transition. Then a move to Done on a Blocked item is refused with Specmoor's reason. Without it, the move is recorded in the event log and flagged red on Ship check and in the work item sidebar (Jira does not let apps attach validators themselves).

**5. A real coding agent over MCP (optional, about five minutes)**
1. A site admin opens **Atlassian Administration, Apps, Sites, (your site), Connected apps, Specmoor** and turns on **Expose tools to MCP-compatible apps**. If that fails with "not allowed to expose its tools" (a known Atlassian issue for Jira plus Confluence apps), disconnect Confluence for the app, switch the tools off and on, then reconnect Confluence.
2. Endpoint: `https://mcp.atlassian.com/forge/5cfa5ab9-e8a2-44f3-8c44-5840338619ee`
3. Run `npx @modelcontextprotocol/inspector` (needs Node). Set **Transport Type** to **Streamable HTTP**, paste the endpoint into **URL**, select **Connect** and approve the Atlassian sign-in.
4. On **Tools**, select **List Tools**: seven Specmoor tools.
5. On Ship check select **Start again on a fresh sample** (or use a sample item that no agent has read yet), then run `get-context-pack` with `issueKey` = that work item's key and `agentName` = `Claude Code`.
6. Select **Change the spec** in the guide (30 to 14 days).
7. Run `get-context-delta`, then `verify-lock`, with the same values. The delta shows the word diff and `verify-lock` says current.
8. On the work item, select **Refresh** on the Specmoor panel: the receipts from *Claude Code* are listed and Done readiness follows them.
Claude Code, Cursor or any MCP client works the same way with that endpoint.

**Notes**
- Email alerts need outgoing mail on in the site's Jira settings. Otherwise Ship check shows "Email alerts: Off on this site" and everything else works.
- With Rovo on your site, the **Specmoor Steward** buttons play the coding agent instead of the sample agent. If a Steward button does nothing, open Rovo, choose **Specmoor Steward** and type the prompt shown under the buttons.
- Full guide and troubleshooting: README on GitHub, https://github.com/SujitSaiY2007/Specmoor
