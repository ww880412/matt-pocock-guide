<div align="center">

# Matt Pocock · Engineering Workflows

**Give your Agent's next step a state and a reason.**

Bring engineering methods, task state, and key decisions into Codex, Claude Code, and Devin CLI, with separate releases and acceptance for each host.

[简体中文](README.md) · **English**

[Website](https://ww880412.github.io/matt-pocock-guide/index.en.html) · [Architecture](https://ww880412.github.io/matt-pocock-guide/architecture.en.html) · [User guide](https://ww880412.github.io/matt-pocock-guide/guide.en.html) · [Download for Codex](https://ww880412.github.io/matt-pocock-guide/downloads/matt-pocock-codex.zip) · [Download for Devin](https://ww880412.github.io/matt-pocock-guide/downloads/matt-pocock-devin.zip) · [Download for Claude Code](https://ww880412.github.io/matt-pocock-guide/downloads/matt-pocock-claude.zip)

</div>

---

## Turn a request into a traceable engineering process

Long tasks need more than conversation history. They need a current route, unresolved requirements, human decisions, and a record of state changes. Matt organizes these into a task **Harness**: the model makes professional judgments, code checks verifiable rules, and people retain control over goals and authorization.

```text
Discuss → Specify → Break down tasks → Implement & verify → Review
           Task state, requirements, and decisions persist throughout
```

| What you need | What Matt provides |
| --- | --- |
| Take an idea through implementation | Five engineering routes connecting discussion, specifications, tasks, implementation, and review |
| Perform one focused action | 44 released Codex capabilities, with direct invocation and task-based recommendations |
| Resume a long task | Session events, source verification, and recovery rules that distinguish active and terminal states |
| Get a human decision when needed | Native question association and answer provenance checks; no model-supplied answers |
| Preserve the method's context | Declared procedures and supporting resources, loaded and checked against fixed versions |

## Explore the architecture in motion

**[Open the interactive Archify diagram →](https://ww880412.github.io/matt-pocock-guide/harness-map.en.html)**

Explore **control flow / state flow / answer provenance** through guided chapters, node focus, zoom, light and dark themes, and image exports. The interactive viewer runs on GitHub Pages. Animation illustrates authored relationships, not live execution telemetry. The website, guide, architecture and interactive diagrams are available in Chinese and English, with a language choice that persists across pages.

The [architecture page](https://ww880412.github.io/matt-pocock-guide/architecture.en.html) explains three concrete design problems: recovering stale state, isolating late answers, and redelivering a procedure after its state change has already been recorded.


## Downloads and setup

| Host | Version | Package and instructions |
| --- | --- | --- |
| Codex | `0.1.0-native.36+codex.20261213071000` | [ZIP · SHA-256 · Setup](https://ww880412.github.io/matt-pocock-guide/releases.en.html?host=codex) |
| Claude Code | `0.1.14` | [ZIP · SHA-256 · Setup](https://ww880412.github.io/matt-pocock-guide/releases.en.html?host=claude) |
| Devin CLI | `0.1.15+devin.20261213` | [ZIP · SHA-256 · Setup](https://ww880412.github.io/matt-pocock-guide/releases.en.html?host=devin) |

These packages include Task State SDK 0.6.5 and 44 capabilities. You need Node.js and a working host account. Devin questions require an interactive TTY. Use one Codex variant at a time.

1. Review [local data and removal](https://ww880412.github.io/matt-pocock-guide/guide.en.html#control). Verify the ZIP and inspect its manifest, MCP and hooks. Back up state and stop old processes before an upgrade.
2. Choose your host above. Follow its installation steps and review trust separately. In a new session, verify the active path and version. A response to `status` alone does not identify the loaded release.
3. Try [adding and resuming a requirement](https://ww880412.github.io/matt-pocock-guide/guide.en.html#first-task). Check both IDs before leaving. Return to the same session to see what still needs evidence.

## Release notes · 2026-12-13

You can [cancel one requirement](https://ww880412.github.io/matt-pocock-guide/releases.en.html#changes) without clearing other work. The standalone Codex CLI, Claude Code and Devin CLI were tested for resume and single cancellation. Codex Desktop’s bundled process was tested for document review. Automatic Desktop recovery and native pagination remain unverified.

## Credits

The engineering methods come from Matt Pocock’s skills and the workflows draw on Pi Matt. See [sources and scope](https://ww880412.github.io/matt-pocock-guide/index.en.html#sources). Each ZIP carries its own license notices.
