# Superpowers 工作流 <AiBadge />

[obra/superpowers](https://www.skills.sh/obra/superpowers) 是 skills.sh 上最受欢迎的**开发流程 Skill 套件**之一（14 个 Skill，累计 180 万+ 安装）。它把「资深工程师的工作习惯」编码成 Agent 可执行的纪律与流程，是优秀 Skill 设计的标杆案例。

```bash
npx skills add obra/superpowers
```

## 设计理念

Superpowers 解决的核心问题：**Agent 默认会走捷径**——跳过设计直接写代码、猜 bug 原因、未验证就宣称完成。每个 Skill 都用铁律、分阶段门禁和合理化借口表来对抗这种倾向。

### 指令优先级

```text
1. 用户显式指令（AGENTS.md、直接请求）  ← 最高
2. Superpowers Skills
3. 默认系统提示                          ← 最低
```

### Skill 类型

| 类型 | 刚性 | 代表 Skill |
| ------ | ------ | ------------ |
| 刚性（Rigid） | 必须严格执行，不可变通 | TDD、systematic-debugging |
| 柔性（Flexible） | 原则可随上下文调整 | brainstorming 中的 YAGNI |

## 完整 Skill 清单

| Skill | 安装量 | 触发时机 |
| ------- | -------- | ---------- |
| [brainstorming](https://www.skills.sh/obra/superpowers/brainstorming) | 231K+ | 任何创意/功能开发**之前** |
| [systematic-debugging](https://www.skills.sh/obra/superpowers/systematic-debugging) | 151K+ | 遇到 bug、测试失败、异常行为**之前提修复** |
| [using-superpowers](https://www.skills.sh/obra/superpowers/using-superpowers) | 150K+ | **每次对话开始** |
| [writing-plans](https://www.skills.sh/obra/superpowers/writing-plans) | 150K+ | 有 spec/需求的多步任务，**动手写代码之前** |
| [requesting-code-review](https://www.skills.sh/obra/superpowers/requesting-code-review) | 135K+ | 完成功能后请求审查 |
| [test-driven-development](https://www.skills.sh/obra/superpowers/test-driven-development) | 133K+ | 实现功能/修 bug，**写实现代码之前** |
| [executing-plans](https://www.skills.sh/obra/superpowers/executing-plans) | 123K+ | 按 written plan 逐步执行 |
| [subagent-driven-development](https://www.skills.sh/obra/superpowers/subagent-driven-development) | 116K+ | 计划中独立任务用 subagent 执行 |
| [verification-before-completion](https://www.skills.sh/obra/superpowers/verification-before-completion) | 114K+ | 宣称完成/修复/通过**之前** |
| [receiving-code-review](https://www.skills.sh/obra/superpowers/receiving-code-review) | 110K+ | 收到 code review 反馈时 |
| [writing-skills](https://www.skills.sh/obra/superpowers/writing-skills) | 109K+ | 创建/编辑/验证 Skill |
| [dispatching-parallel-agents](https://www.skills.sh/obra/superpowers/dispatching-parallel-agents) | 107K+ | 2+ 独立任务可并行时 |
| [using-git-worktrees](https://www.skills.sh/obra/superpowers/using-git-worktrees) | 107K+ | 需要隔离分支开发时 |
| [finishing-a-development-branch](https://www.skills.sh/obra/superpowers/finishing-a-development-branch) | 105K+ | 实现完成、测试通过后收尾 |

## 标准开发流水线

Superpowers 把软件开发拆成一条有门禁的流水线：

```text
用户请求
    │
    ▼
using-superpowers ──→ 检查是否有适用 Skill（1% 可能也要检查）
    │
    ▼
brainstorming ──→ 探索需求 → 2-3 方案 → 设计 → 用户批准
    │              输出: docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md
    ▼
writing-plans ──→  bite-sized 任务计划（每步 2-5 分钟）
    │              输出: docs/superpowers/plans/YYYY-MM-DD-<feature>.md
    ▼
using-git-worktrees ──→ 隔离 worktree（可选但推荐）
    │
    ▼
subagent-driven-development / executing-plans
    │              每个任务:
    │              ├─ test-driven-development（先写失败测试）
    │              ├─ 最小实现
    │              └─ verification-before-completion
    ▼
requesting-code-review ──→ 两阶段审查（spec 合规 → 代码质量）
    │
    ▼
finishing-a-development-branch ──→ merge / PR / 清理
```

### 关键门禁（HARD-GATE）

**brainstorming** 规定：

> 在用户批准设计之前，禁止调用任何实现 Skill、写代码、搭脚手架。

**brainstorming 的终端状态**只有一个出口：

> 只能调用 `writing-plans`，不能跳到 frontend-design 或其他实现 Skill。

## 核心 Skill 深度解析

### 1. using-superpowers — 元技能

每次对话的入口 Skill。核心规则：

- 有 1% 可能适用就要 invoke Skill
- 先流程 Skill（brainstorming、debugging），再领域 Skill（frontend-design）
- 用 Red Flags 表识别自己的合理化借口

```text
"这只是个简单问题" → 问题也是任务，要检查 Skill
"我先看看代码"     → Skill 告诉你 HOW 去探索，先检查
"我记得这个 Skill"  → Skill 会演进，要读最新版
```

### 2. brainstorming — 设计门禁

9 步 checklist（必须按序完成）：

1. 探索项目上下文
2. 提供 Visual Companion（如涉及视觉，单独一条消息询问）
3. 逐个澄清问题（一次只问一个）
4. 提出 2-3 种方案 + 权衡
5. 分节呈现设计，每节后征求批准
6. 写入 spec 文档
7. Spec 自检（占位符、矛盾、范围、歧义）
8. 用户审阅 spec
9. 调用 `writing-plans`

设计原则：YAGNI、小单元清晰边界、遵循现有代码模式。

### 3. writing-plans — 实现计划

计划假设执行者**零项目上下文**。每个任务粒度 2-5 分钟：

```text
- [ ] 写失败测试
- [ ] 确认测试失败
- [ ] 写最小实现
- [ ] 确认测试通过
- [ ] 提交
```

计划头部模板：

```markdown
# [Feature] Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development

**Goal:** [一句话]
**Architecture:** [2-3 句]
**Tech Stack:** [关键技术]
```

### 4. test-driven-development — 编码纪律

铁律：

```text
NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST
```

先写了代码？**删除，重来。** 没有例外：

- 不要「保留作参考」
- 不要「边写测试边改」
- 删除就是删除

Red-Green-Refactor 循环用流程图固化，防止跳过「验证失败」步骤。

### 5. systematic-debugging — 调试纪律

铁律：

```text
NO FIXES WITHOUT ROOT CAUSE INVESTIGATION FIRST
```

四阶段（每阶段完成前禁止进入下一阶段）：

1. **根因调查** — 读错误信息、复现、查近期变更、加诊断日志
2. **假设形成** — 基于证据，不是猜测
3. **最小验证** — 用最小改动验证假设
4. **修复 + 回归** — 在根因处修复，加回归测试

特别强调：**时间压力下更要系统化**，因为猜测保证返工。

### 6. verification-before-completion — 完成门禁

铁律：

```text
NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE
```

Gate Function（5 步，跳任何一步 = 撒谎）：

1. **IDENTIFY** — 什么命令能证明这个声明？
2. **RUN** — 执行完整命令（新鲜的）
3. **READ** — 读完整输出、检查 exit code
4. **VERIFY** — 输出是否支持声明？
5. **ONLY THEN** — 做出声明

禁止在验证前说 "Done!"、"Perfect!"、"Great!"。

### 7. subagent-driven-development — 并行执行

每个独立任务：

1. 派发 implementer subagent
2. Spec 合规审查
3. 代码质量审查
4. 合并结果

适合大计划中可独立验证的任务块。

### 8. writing-skills — 写 Skill 的方法论

**写 Skill = 对流程文档做 TDD。**

- RED：无 Skill 时跑压力场景，记录 Agent 的借口
- GREEN：写最小 Skill 堵住借口
- REFACTOR：发现新借口 → 补充 → 重测

description 只写触发条件的原因（CSO）在此 Skill 中有详细实测说明。

## Superpowers 的 Skill 设计模式总结

从这些 Skill 中可以提炼出可复用的设计模式：

### 模式 1：Iron Law + 精神条款

```markdown
**Violating the letter of the rules is violating the spirit of the rules.**
```

一句话封死「我遵循了精神但没遵循字面」的借口。

### 模式 2：合理化借口表

| 借口 | 现实 |
| ------ | ------ |
| "太简单不需要测试" | 简单代码也会坏，测试只要 30 秒 |
| "这次例外" | 例外就是惯例的开始 |

### 模式 3：HARD-GATE 标签

```xml
<HARD-GATE>
Do NOT write any code until the user has approved the design.
</HARD-GATE>
```

用 XML 标签让 Agent 无法忽视硬性阻断。

### 模式 4：终端状态约束

明确定义 Skill 结束后的**唯一合法出口**：

> brainstorming 结束后只能调用 writing-plans

防止 Agent 跳过中间步骤。

### 模式 5：交叉引用不用 @

```markdown
✅ **REQUIRED SUB-SKILL:** Use superpowers:test-driven-development
❌ @skills/testing/test-driven-development/SKILL.md  # 强制加载，烧上下文
```

### 模式 6：产出物路径约定

| 阶段 | 输出路径 |
| ------ | ---------- |
| 设计 | `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md` |
| 计划 | `docs/superpowers/plans/YYYY-MM-DD-<feature>.md` |

固定路径让 Agent 和人都知道去哪找文档。

## 如何在项目中启用

### Cursor

Superpowers 通常通过 Cursor 插件缓存安装。也可手动：

```bash
npx skills add obra/superpowers
```

Skill 会安装到 `~/.cursor/skills/` 或项目的 `.cursor/skills/`。

### 推荐搭配

| 场景 | Superpowers Skill | 搭配领域 Skill |
| ------ | ------------------- | ---------------- |
| 新功能开发 | brainstorming → writing-plans → TDD | vercel-react-best-practices |
| 修 bug | systematic-debugging → TDD | — |
| UI 开发 | brainstorming → TDD | frontend-design |
| 写新 Skill | writing-skills | skill-creator（anthropics） |
| 收尾 | verification-before-completion → finishing-a-development-branch | requesting-code-review |

## 与 skills.sh 生态的关系

Superpowers 在 [Agent workflows](https://www.skills.sh/topic/agent-workflows) 主题中排名第一梯队，与以下 Skill 形成互补：

- **vercel-labs/skills** 的 `find-skills` — 在会话中发现并安装新 Skill
- **anthropics/skills** 的 `skill-creator` — 带评测迭代的 Skill 创建工具
- **mattpocock/skills** 的 `tdd`、`diagnose` — 更轻量的单点流程 Skill

Superpowers 的独特价值在于**完整流水线 + 门禁设计**，而非单个技术点。如果你要为自己的团队写 Skill，建议先安装 Superpowers 跑一轮完整流程，再参考 [优秀 Skill 写法总结](./优秀skill写法) 编写领域专属 Skill。

深入源码可参考 [Superpowers 源代码结构解析](./superpowers-源码结构)。
