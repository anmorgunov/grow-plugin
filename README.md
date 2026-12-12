# Grow for Claude Code and Codex

Let your personal agent help organize your Grow projects, tasks, arcs, and calendar, or review historical tracked-time summaries. Timer controls and time-entry writes are always forbidden.

Requires macOS, Node.js 22 or newer, a Grow account, and Claude Code or Codex with plugin support. Both agents install the same skills and HTTP client from this repository.

## Install

In Claude Code:

```text
/plugin marketplace add anmorgunov/grow-plugin
/plugin install grow-planning@grow
```

From a shell, the equivalent is `claude plugin marketplace add anmorgunov/grow-plugin` followed by `claude plugin install grow-planning@grow`. Restart Claude Code or run `/reload-plugins`, then ask to connect your Grow account. The skills appear as `/grow-planning:setup`, `/grow-planning:planning`, `/grow-planning:analytics`, and `/grow-planning:update`.

In Codex:

```sh
codex plugin marketplace add anmorgunov/grow-plugin
codex plugin add grow-planning@grow
```

Open a fresh Codex conversation, select Grow, and ask to connect your account.

In Grow Settings, create a personal-agent connection, choose its permissions, and copy the one-time key. Follow the setup skill to save it using the hidden macOS Keychain prompt. Never paste a key into chat. Claude Code and Codex share the same Keychain credential and saved connection, so connecting once is enough for both.

## Update

Ask “hey bro, can we update Grow?” to use the update skill. It refreshes the existing public Git marketplace and verifies the installed package while preserving your selected connection and Keychain credential. If your older plugin does not know this workflow, give your agent `https://github.com/anmorgunov/grow-plugin` and ask it to follow these instructions.

In Claude Code, for an existing `grow` marketplace from this repository:

```sh
claude plugin marketplace list --json
claude plugin list --json
claude plugin marketplace update grow --json
claude plugin update grow-planning@grow --scope user --json
claude plugin list --json
```

Use the scope shown for the installed plugin. Restart Claude Code or run `/reload-plugins` to load the updated skills.

In Codex, for an existing `grow` Git marketplace from this repository:

```sh
codex plugin marketplace list --json
codex plugin list --marketplace grow --json
codex plugin marketplace upgrade grow --json
codex plugin list --marketplace grow --json
```

Check the marketplace source first, inspect refresh errors, and verify the installed version and cached manifest. Keep `grow` explicit so other marketplaces are not refreshed. An isolated synthetic Git marketplace test on Codex CLI 0.162.1 confirmed that refresh also updated the installed plugin from 0.2.1 to 0.2.2; no separate install was needed. If your host refreshes the catalog but leaves an existing enabled installation behind, run `codex plugin add grow-planning@grow --json` and verify its installed version and path again. A disabled installation should remain disabled.

Open a fresh Codex conversation and select Grow to load updated skills. For ChatGPT desktop local-marketplace installs, restart the app and test in a new chat; see [official OpenAI packaging guidance](https://developers.openai.com/plugins/build/plugins).

After verification on either host, the agent can run the newly installed Grow CLI's `capabilities` command with the existing credential and no environment override. Package updates and server capabilities are checked separately. Requests report the installed manifest version in `X-Grow-Plugin-Version`; a server update advisory prompts the agent to offer this workflow, without automatically refreshing or retrying commands. Successful command receipts remain valid, and uncertain writes must be recovered with their original mutation ID and input before updating.

If your agent's plugin commands are unavailable, update Claude Code or Codex first. A missing marketplace, local-checkout source, or different repository needs an explicit installation/source decision; do not remove it automatically or claim that a public Git refresh completed. Updating does not require uninstalling, forgetting credentials, reconnecting, or switching environments. Missing or expired credentials remain a separate setup issue.

## Try it

- “Review my projects. Which ones look ready to complete or move to the backlog?”
- “What did I work on last week?”
- “Help me make these task names more actionable.”
- “Help me plan my week.”

The connection permissions determine what the agent can read or change. Task completion, cancellation, and deferral have a separate permission. Revoke access at any time in Grow Settings.

## Local development

To try a checkout in Claude Code, either load it for one session with `claude --plugin-dir ./plugins/grow-planning`, or register the checkout as the `grow` marketplace with `claude plugin marketplace add "$PWD"` and install `grow-planning@grow`. For Codex, use `codex plugin marketplace add "$PWD"`. Remove an existing `grow` marketplace that points elsewhere first.

Use the setup skill with `--connection local --port PORT` to connect to a local server. Local and production credentials are separate. Production uses `https://grow.ischemist.com`; local connections use loopback only.

## Contributing

```sh
npm test
```

This repository owns the standalone plugin package, skills, and dependency-free HTTP client. The Grow application and API are maintained separately. No app source, database dumps, or credentials belong here. The plugin uses Grow’s versioned planning HTTP API; it does not run an MCP server or background scheduler.

One package, `plugins/grow-planning`, serves both agents: its `skills/` and `scripts/` are shared. Each agent reads its own manifest and catalog:

| Agent | Plugin manifest | Marketplace catalog |
| --- | --- | --- |
| Codex | `plugins/grow-planning/plugin.json` | `.agents/plugins/marketplace.json` |
| Claude Code | `plugins/grow-planning/.claude-plugin/plugin.json` | `.claude-plugin/marketplace.json` |

When publishing package changes, bump the version in both plugin manifests so hosts refresh their cached installation; `npm test` fails if the two manifests disagree on name, version, or description. Run `claude plugin validate .` to check the Claude Code catalog and `claude plugin validate ./plugins/grow-planning` to check its plugin manifest and skills.
