# Superpowers 源代码结构解析 <AiBadge />

本文基于 [obra/superpowers](https://github.com/obra/superpowers) v5.0.7 源码（Cursor 插件缓存路径：`~/.cursor/plugins/cache/cursor-public/superpowers/`），展开其仓库目录、多平台适配层、Hook 注入机制，以及 `skills/` 内部的文件组织模式。

## 设计哲学：零依赖插件

Superpowers **不是**一个带 npm 依赖的应用，而是一个**纯 Markdown + 少量脚本**的跨平台 Agent 插件包：

- 核心资产是 `skills/` 下的 `SKILL.md`（行为塑造文档）
- 运行时逻辑极少：`hooks/session-start`（bash）、`brainstorming/scripts/server.cjs`（零依赖 Node HTTP/WS 服务）
- `AGENTS.md` 明确拒绝引入第三方依赖（除非是为新 harness 增加支持）

> Skill 不是散文，而是塑造 Agent 行为的「代码」——修改 Skill 需要 adversarial 压力测试和 before/after eval。

## 仓库总览

```text
superpowers/                          # v5.0.7
├── skills/                           # ★ 核心：14 个 Skill 目录
├── hooks/                            # ★ 会话启动时注入 using-superpowers
├── agents/                           # Subagent 定义（code-reviewer）
├── commands/                         # 已废弃的 slash 命令（指向 Skill）
├── docs/                             # 项目文档 + 自举的 spec/plan 样例
├── tests/                            # 各 harness 与组件的集成测试
│
├── .cursor-plugin/plugin.json        # Cursor 插件清单
├── .claude-plugin/                   # Claude Code 官方插件市场
├── .opencode/plugins/superpowers.js  # OpenCode JS 插件
├── .codex/INSTALL.md                 # Codex 手动安装指引
├── gemini-extension.json             # Gemini CLI 扩展
│
├── hooks.json                        # Claude Code Hook 配置
├── hooks-cursor.json                 # Cursor Hook 配置
├── package.json                      # 仅 name/version，main 指向 opencode
├── AGENTS.md / CLAUDE.md             # 贡献者指南（含 Agent 警告）
└── README.md
```

### 三类资产的关系

```mermaid
flowchart TB
    subgraph runtime [运行时注入层]
        Hook[hooks/session-start]
        OpenCode[.opencode/plugins/superpowers.js]
    end

    subgraph content [内容层]
        Skills[skills/*/SKILL.md]
        Prompts[*-prompt.md]
        Refs[references/*.md]
        Scripts[scripts/]
    end

    subgraph orchestration [编排层]
        Agents[agents/code-reviewer.md]
        Commands[commands/*.md 已废弃]
    end

    Hook -->|注入全文| UsingSP[using-superpowers/SKILL.md]
    OpenCode -->|system prompt transform| UsingSP
    Skills -->|引用| Prompts
    Skills -->|渐进披露| Refs
    Skills -->|工具| Scripts
    Skills -->|派发| Agents
```

## 多平台适配层

Superpowers 同一套 `skills/` 通过不同入口文件注册到各 Agent 平台：

| 平台 | 入口文件 | 注册内容 |
| ------ | ---------- | ---------- |
| **Cursor** | `.cursor-plugin/plugin.json` | `skills`、`agents`、`commands`、`hooks` 路径 |
| **Claude Code** | `.claude-plugin/plugin.json` + `hooks/hooks.json` | 同上 + 官方 marketplace |
| **OpenCode** | `.opencode/plugins/superpowers.js` | JS 插件：config hook + system prompt transform |
| **Gemini CLI** | `gemini-extension.json` | `contextFileName: GEMINI.md` |
| **Codex** | `.codex/INSTALL.md` | 手动安装说明 |
| **GitHub Copilot** | marketplace + `hooks.json` | 复用 Claude 插件格式 |

### Cursor 插件清单

```json
{
  "name": "superpowers",
  "skills": "./skills/",
  "agents": "./agents/",
  "commands": "./commands/",
  "hooks": "./hooks/hooks-cursor.json"
}
```

Cursor 读取此 JSON，将 `skills/` 下每个含 `SKILL.md` 的子目录注册为可发现 Skill；`agents/` 注册为 Subagent；`hooks-cursor.json` 绑定会话 Hook。

### OpenCode 插件（唯一「真」JS 运行时）

`superpowers.js` 做两件事：

1. **config hook** — 自动把 `skills/` 目录注册到 OpenCode 配置
2. **system prompt transform** — 读取 `using-superpowers/SKILL.md`，剥离 frontmatter 后注入 `<EXTREMELY_IMPORTANT>` 块，并附带工具名映射（`TodoWrite` → `todowrite` 等）

这与 Cursor 的 `session-start` Hook 异曲同工，但实现路径不同。

## Hook 系统：会话启动注入

### 配置文件

**Cursor**（`hooks/hooks-cursor.json`）：

```json
{
  "version": 1,
  "hooks": {
    "sessionStart": [{ "command": "./hooks/session-start" }]
  }
}
```

**Claude Code**（`hooks/hooks.json`）：

```json
{
  "hooks": {
    "SessionStart": [{
      "matcher": "startup|clear|compact",
      "hooks": [{ "type": "command", "command": ".../run-hook.cmd session-start" }]
    }]
  }
}
```

### `session-start` 脚本逻辑

1. 定位 `PLUGIN_ROOT`（脚本所在目录的上级）
2. 检测遗留目录 `~/.config/superpowers/skills`，若存在则生成迁移警告
3. **读取** `skills/using-superpowers/SKILL.md` 全文
4. JSON 转义后包装为 `<EXTREMELY_IMPORTANT>` 上下文块
5. 按平台输出不同 JSON 字段：
   - Cursor → `additional_context`
   - Claude Code → `hookSpecificOutput.additionalContext`
   - Copilot CLI / 其他 → `additionalContext`（SDK 标准）

这意味着 **`using-superpowers` 在每次新会话时自动全文注入**，不依赖 Agent 主动 invoke——这是元技能能被强制执行的关键机制。

### 跨平台 polyglot 包装

`hooks/run-hook.cmd` 是一个 **cmd + bash 双模式**脚本：

- Windows：找 Git Bash 执行无扩展名的 hook 脚本
- Unix：直接 `exec bash`
- Hook 脚本**故意不用 `.sh` 后缀**，避免 Claude Code Windows 自动 prepend `bash` 的干扰

## `skills/` 目录：14 个 Skill 的文件组织

每个 Skill 是一个平级目录，**必须**含 `SKILL.md`。附属文件按用途分为以下几类：

### 文件类型 taxonomy

| 类型 | 命名模式 | 用途 | 示例 |
| ------ | ---------- | ------ | ------ |
| **主技能** | `SKILL.md` | 流程、铁律、checklist | 所有目录 |
| **Subagent 提示词** | `*-prompt.md` | 派发给 subagent 的精确指令模板 | `implementer-prompt.md` |
| **渐进披露参考** | `*.md`（非 SKILL） | 重型技术文档，按需读取 | `root-cause-tracing.md` |
| **压力测试用例** | `test-pressure-*.md` | writing-skills 方法论的红队测试 | `systematic-debugging/` |
| **学术测试** | `test-academic.md` | 验证 Agent 是否理解规则 | `systematic-debugging/` |
| **创建日志** | `CREATION-LOG.md` | 记录 TDD 写 Skill 的过程 | `systematic-debugging/` |
| **可执行脚本** | `scripts/`、`*.sh`、`*.js` | 工具而非叙述 | `find-polluter.sh`、`render-graphs.js` |
| **代码示例** | `*.ts` | 可改编的参考实现 | `condition-based-waiting-example.ts` |
| **平台适配** | `references/*.md` | 不同 CLI 的工具映射 | `using-superpowers/references/` |

### 各 Skill 目录明细

#### 元技能

| 目录 | SKILL.md 行数 | 附属文件 |
| ------ | --------------- | ---------- |
| `using-superpowers/` | 117 | `references/copilot-tools.md`, `codex-tools.md`, `gemini-tools.md` |
| `writing-skills/` | 655 | `anthropic-best-practices.md`, `testing-skills-with-subagents.md`, `persuasion-principles.md`, `render-graphs.js`, `graphviz-conventions.dot`, `examples/` |

`writing-skills` 是仓库中最大的 Skill，自身就是「如何写 Skill」的参考实现，包含完整的 TDD-for-docs 方法论。

#### 设计 / 计划

| 目录 | SKILL.md 行数 | 附属文件 |
| ------ | --------------- | ---------- |
| `brainstorming/` | 164 | `visual-companion.md`, `spec-document-reviewer-prompt.md`, `scripts/`（零依赖 HTTP+WS 服务） |
| `writing-plans/` | 152 | `plan-document-reviewer-prompt.md` |

`brainstorming/scripts/` 是仓库中**唯一有实质运行时**的 Skill 附属：

```text
scripts/
├── server.cjs          # 零依赖 Node：HTTP + WebSocket（RFC 6455 手写实现）
├── helper.js           # 页面生成辅助
├── frame-template.html # Visual Companion 页面模板
├── start-server.sh
└── stop-server.sh
```

用于 Visual Companion：在浏览器中展示 mockup、架构图等视觉内容。

#### 执行 / 协作

| 目录 | SKILL.md 行数 | 附属文件 |
| ------ | --------------- | ---------- |
| `subagent-driven-development/` | 277 | `implementer-prompt.md`, `spec-reviewer-prompt.md`, `code-quality-reviewer-prompt.md` |
| `executing-plans/` | 70 | — |
| `dispatching-parallel-agents/` | 182 | — |
| `using-git-worktrees/` | 218 | — |
| `finishing-a-development-branch/` | 200 | — |
| `requesting-code-review/` | 105 | `code-reviewer.md` |
| `receiving-code-review/` | 213 | — |

`subagent-driven-development` 是编排最复杂的 Skill：主 `SKILL.md` 含两个 Graphviz 流程图（何时使用 + 每任务循环），三个 `*-prompt.md` 分别给 implementer、spec reviewer、quality reviewer。

#### 纪律

| 目录 | SKILL.md 行数 | 附属文件 |
| ------ | --------------- | ---------- |
| `test-driven-development/` | 371 | `testing-anti-patterns.md` |
| `systematic-debugging/` | 296 | `root-cause-tracing.md`, `defense-in-depth.md`, `condition-based-waiting.md`, `find-polluter.sh`, `test-pressure-{1,2,3}.md`, `CREATION-LOG.md` |
| `verification-before-completion/` | 139 | — |

`systematic-debugging` 展示了「Skill 套件」模式：主 Skill 是 4 阶段流程，子技术拆为独立 `.md` 按需加载；`test-pressure-*.md` 是 writing-skills 方法论产出的红队测试用例。

### SKILL.md 内部结构模式

以纪律类 `test-driven-development` 为例，典型章节顺序：

```text
frontmatter (name + description)
→ Overview (核心原则 1 句)
→ When to Use / Exceptions
→ The Iron Law (代码块)
→ Red-Green-Refactor (Graphviz 流程图)
→ 分步说明 + Good/Bad 代码对比
→ Red Flags 表
→ 合理化借口表
```

以编排类 `subagent-driven-development` 为例：

```text
frontmatter
→ Overview (为什么用 subagent)
→ When to Use (决策流程图：vs executing-plans)
→ The Process (每任务循环流程图)
→ Model Selection (成本优化指引)
→ 逐步指令 + REQUIRED SUB-SKILL 引用
→ implementer/spec/quality prompt 模板引用
```

## `agents/` — 全局 Subagent 定义

```text
agents/
└── code-reviewer.md    # 高级代码审查 Agent
```

与 `skills/requesting-code-review/code-reviewer.md`（Skill 内嵌的审查提示）不同，`agents/code-reviewer.md` 是**插件级 Subagent**，带 frontmatter：

```yaml
---
name: code-reviewer
description: |
  Use this agent when a major project step has been completed...
model: inherit
---
```

Cursor 将其注册为可 `Task` 派发的独立 Agent。审查维度：Plan Alignment → Code Quality → Architecture → Documentation → Issue Classification（Critical / Important / Suggestions）。

## `commands/` — 已废弃的 Slash 命令

```text
commands/
├── brainstorm.md      # → 引导使用 superpowers:brainstorming
├── write-plan.md      # → 引导使用 superpowers:writing-plans
└── execute-plan.md    # → 引导使用 superpowers:executing-plans
```

每个文件只有一行废弃说明。Superpowers 从「命令驱动」迁移到「Skill 自动触发」——保留这些文件是为了向后兼容旧用户输入 `/brainstorm` 的场景。

## `docs/` — 自举文档

Superpowers **用自己的流程开发自己**：

```text
docs/
├── superpowers/
│   ├── specs/          # brainstorming 产出的设计文档
│   │   ├── 2026-01-22-document-review-system-design.md
│   │   ├── 2026-02-19-visual-brainstorming-refactor-design.md
│   │   └── ...
│   └── plans/          # writing-plans 产出的实现计划
│       ├── 2026-01-22-document-review-system.md
│       └── ...
├── plans/              # 更早的内部计划
├── README.codex.md
├── README.opencode.md
├── testing.md
└── windows/polyglot-hooks.md
```

`docs/superpowers/specs/` 和 `docs/superpowers/plans/` 的路径被写死在 `brainstorming` 和 `writing-plans` Skill 中，用户项目也应沿用此约定。

## `tests/` — 测试布局

```text
tests/
├── opencode/               # OpenCode 插件加载、工具、优先级
├── brainstorm-server/      # server.cjs 的 Node 单元测试（HTTP/WS 协议）
├── subagent-driven-dev/    # 端到端：svelte-todo 样例 design + plan
├── explicit-invocation/    # Skill 显式调用行为
├── skill-triggering/       # Skill 自动触发行为
├── claude-code/            # Claude Code 专用
└── copilot/                # Copilot CLI 专用
```

测试哲学与 Skill 一致：不只测脚本能跑，还测 **Agent 是否在压力下遵守 Skill**（见 `docs/testing.md`）。

## 运行时数据流（Cursor）

```mermaid
sequenceDiagram
    participant User
    participant Cursor
    participant Hook as session-start
    participant Agent
    participant Skills as skills/

    User->>Cursor: 新建会话
    Cursor->>Hook: sessionStart 事件
    Hook->>Hook: 读取 using-superpowers/SKILL.md
    Hook->>Cursor: additional_context JSON
    Cursor->>Agent: 注入 EXTREMELY_IMPORTANT 块

    User->>Agent: "帮我实现 XX 功能"
    Agent->>Agent: 检查适用 Skill（1% 规则）
    Agent->>Skills: invoke brainstorming
    Skills-->>Agent: 设计流程 + HARD-GATE
    Agent->>Skills: invoke writing-plans
    Agent->>Skills: invoke subagent-driven-development
    Agent->>Skills: 派发 implementer-prompt.md
    Agent->>Skills: invoke test-driven-development
    Agent->>Skills: invoke verification-before-completion
```

## 编写自己 Skill 时可借鉴的结构

从 Superpowers 源码可提炼出一套**插件级 Skill 仓库模板**：

```text
my-plugin/
├── .cursor-plugin/plugin.json   # 声明 skills/agents/hooks 路径
├── hooks/
│   ├── hooks-cursor.json
│   └── session-start            # 可选：注入你的 meta-skill
├── skills/
│   └── my-skill/
│       ├── SKILL.md             # 必需
│       ├── *-prompt.md          # 若需派发 subagent
│       └── reference.md         # 若正文超 500 行
├── agents/                      # 可选：插件级 subagent
└── tests/                       # 压力场景 + 集成测试
```

关键设计决策：

1. **一个 meta-skill + session hook 全文注入** — 确保 Agent 知道要用 Skill
2. **description 只写触发条件** — 正文才写流程（CSO 原则）
3. **纪律 Skill 用 Iron Law + 借口表** — 不靠 Agent「自觉」
4. **编排 Skill 用 HARD-GATE + 终端状态** — 防止跳步
5. **Subagent 提示词独立文件** — 主 Skill 协调，prompt 文件执行
6. **零依赖优先** — 脚本能 bash 就不引入 npm 包

## 版本与发布

- 当前版本：**5.0.7**（`package.json`、各 `plugin.json` 同步）
- 版本 bump 脚本：`scripts/bump-version.sh` + `.version-bump.json`
- Cursor 用户通过插件市场更新：`/add-plugin superpowers` 或 marketplace 自动拉取

## 延伸阅读

- [Superpowers 工作流](./superpowers) — 14 个 Skill 的职责与流水线
- [优秀 Skill 写法总结](./优秀skill写法) — 从头部 Skill 提炼的编写方法论
- [GitHub 仓库](https://github.com/obra/superpowers)
- [skills.sh 页面](https://www.skills.sh/obra/superpowers)
