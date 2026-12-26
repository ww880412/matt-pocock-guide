<div align="center">

# Matt Pocock · 工程工作流

**让 Agent 的下一步，有状态，有依据。**

将工程方法、任务状态与关键决定，接入 Codex、Claude Code 与 Devin CLI 的工作过程；各宿主分别发布和验收。

**简体中文** · [English](README.en.md)

[产品主页](https://ww880412.github.io/matt-pocock-guide/) · [架构设计](https://ww880412.github.io/matt-pocock-guide/architecture.html) · [使用指南](https://ww880412.github.io/matt-pocock-guide/guide.html) · [下载 Codex 插件](https://ww880412.github.io/matt-pocock-guide/downloads/matt-pocock-codex.zip) · [下载 Devin 插件](https://ww880412.github.io/matt-pocock-guide/downloads/matt-pocock-devin.zip) · [下载 Claude 插件](https://ww880412.github.io/matt-pocock-guide/downloads/matt-pocock-claude.zip)

</div>

---

## 从一句需求，到可追踪的工程过程

长任务需要保留的不只是聊天上下文，还有当前路线、尚未解决的要求、人的关键选择，以及已经发生过的状态变化。Matt 把这些信息组织为任务自己的 **Harness**：模型负责专业判断，程序检查可验证的规则，人保留目标与授权。

```text
讨论需求 → 写出规格 → 拆解任务 → 实现与验证 → 评审
              任务状态、要求与关键答复贯穿过程
```

| 你需要做的事 | Matt 提供的支撑 |
| --- | --- |
| 把想法推进到实现 | 五条工程路线，连接讨论、规格、任务、实现与评审 |
| 只完成一个明确动作 | Codex 已发布 44 项能力，支持独立调用和任务推荐 |
| 中断后继续长任务 | 会话事件、来源核对与恢复规则，区分进行中和终态 |
| 在关键位置让人决定 | 原生问题关联与答复来源核验，不接受模型代填答案 |
| 保留方法的完整上下文 | 按声明加载方法正文与支撑资料，校验固定资源 |

## 看懂架构，也看见流向

**[打开 Archify 动态架构图 →](https://ww880412.github.io/matt-pocock-guide/harness-map.html)**

选择 **控制流 / 状态流 / 答复凭据流**，逐步播放章节；支持节点聚焦、缩放、浅深主题与图像导出。动画说明图中关系，不是实时执行日志。

[架构设计页](https://ww880412.github.io/matt-pocock-guide/architecture.html)进一步解释三个真实设计问题：旧状态如何恢复、迟到答案如何隔离、状态已写入但正文未送达时如何补送。


## 下载与安装

| 工具 | 版本 | 下载和说明 |
| --- | --- | --- |
| Codex | `0.1.0-native.38+codex.20261225103700` | [ZIP · SHA-256 · 安装](https://ww880412.github.io/matt-pocock-guide/releases.html?host=codex) |
| Claude Code | `0.1.15` | [ZIP · SHA-256 · 安装](https://ww880412.github.io/matt-pocock-guide/releases.html?host=claude) |
| Devin CLI | `0.1.16+devin.20261213` | [ZIP · SHA-256 · 安装](https://ww880412.github.io/matt-pocock-guide/releases.html?host=devin) |

Codex 升级至 Task State SDK 0.7.0，新会话使用 SQLite，旧会话沿用原日志。Claude Code 和 Devin CLI 保持 SDK 0.6.6。三端各有 44 项能力。请准备好 Node.js 和可用的宿主账号。Devin 问答需要交互终端，Codex 同时只启用一个变体。

1. 先看[本地数据与退出方式](https://ww880412.github.io/matt-pocock-guide/guide.html#control)，校验 ZIP，检查清单、MCP 和 hooks。升级前备份状态并退出旧进程。
2. 从上表选择工具，按对应步骤安装并单独确认信任。在新会话中核对实际加载路径与版本，只有 `status` 响应还无法判断升级是否成功。
3. 试一次[追加任务和恢复原会话](https://ww880412.github.io/matt-pocock-guide/guide.html#first-task)。离开前确认两项要求都已登记，重开原会话后检查哪些还缺证据。

## 版本说明 · 2026-12-25

本版会[逐项核对追加任务](https://ww880412.github.io/matt-pocock-guide/releases.html#changes)。仅在证据中提到任务编号，任务仍保留在待办里。用 status 查看待核对项。原生 Desktop 窗口的真人翻页仍未验证。

## 方法与来源

工程方法来自 Matt Pocock 的 skills，工作流参考 Pi Matt。详见[来源与采用范围](https://ww880412.github.io/matt-pocock-guide/index.html#sources)。各下载包保留对应许可与来源说明。
