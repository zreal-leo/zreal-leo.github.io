# 优秀 Skill 写法总结 <AiBadge />

本文基于 [skills.sh](https://www.skills.sh/) 排行榜头部 Skill（累计 77 万+ 安装）的共性，结合 [Anthropic skill-creator](https://www.skills.sh/anthropics/skills/skill-creator)、[Cursor create-skill](https://cursor.com) 官方指南，以及 [obra/superpowers](https://www.skills.sh/obra/superpowers) 的 `writing-skills` 实践，总结出一套可复用的编写方法论。

## 什么是 Skill

Skill 是给 AI Agent 的**流程知识**——不是一次性解决问题的记录，而是可跨项目复用的技术、模式或参考指南。

| Skill 是 | Skill 不是 |
| ---------- | ------------ |
| 可复用的技术/模式/工具参考 | 某次会话里怎么解决问题的叙事 |
| 判断何时启用的触发条件 | 项目专属约定（应放 `AGENTS.md` / `CLAUDE.md`） |
| 可用正则/脚本强制的事物的补充 | 可用自动化替代的机械约束 |

## 头部 Skill 分类与特点

### 1. 元技能（Meta Skills）— 教 Agent 如何用 Skill

代表：[find-skills](https://www.skills.sh/vercel-labs/skills)、[using-superpowers](https://www.skills.sh/obra/superpowers/using-superpowers)、[skill-creator](https://www.skills.sh/anthropics/skills/skill-creator)

特点：

- 极短、极高频加载，字数控制在 150–200 词以内
- 用「铁律」和 Red Flags 表堵住 Agent 的合理化借口
- description 只写**何时触发**，不写流程摘要

### 2. 流程纪律 Skill（Discipline）— 强制工作流

代表：[test-driven-development](https://www.skills.sh/obra/superpowers/test-driven-development)、[systematic-debugging](https://www.skills.sh/obra/superpowers/systematic-debugging)、[verification-before-completion](https://www.skills.sh/obra/superpowers/verification-before-completion)

特点：

- 开篇即 **Iron Law**（铁律），用大写代码块强调
- 分阶段 checklist，每阶段完成前禁止进入下一阶段
- 附带「合理化借口 → 现实」对照表
- 用 Graphviz 流程图表达**容易提前退出的循环**（如 TDD 的 Red-Green-Refactor）

### 3. 领域最佳实践 Skill（Domain）— 注入专业知识

代表：[frontend-design](https://www.skills.sh/anthropics/skills/frontend-design)（56 万+ 安装）、[vercel-react-best-practices](https://www.skills.sh/vercel-labs/agent-skills/vercel-react-best-practices)、[supabase-postgres-best-practices](https://www.skills.sh/supabase/agent-skills/supabase-postgres-best-practices)

特点：

- 先「设计思考」再写代码（Purpose / Tone / Constraints / Differentiation）
- 明确列出**要避免的反模式**（如 AI slop 美学、滥用 Inter 字体）
- 一个高质量示例胜过五个平庸的多语言示例

### 4. 编排 Skill（Orchestration）— 串联其他 Skill

代表：[brainstorming](https://www.skills.sh/obra/superpowers/brainstorming)、[writing-plans](https://www.skills.sh/obra/superpowers/writing-plans)、[subagent-driven-development](https://www.skills.sh/obra/superpowers/subagent-driven-development)

特点：

- 用 `<HARD-GATE>` 标签硬性阻断越权行为
- 明确「终端状态」：本 Skill 结束后**只能**调用哪个下游 Skill
- 交叉引用用 `**REQUIRED SUB-SKILL:** superpowers:xxx`，不用 `@` 强制加载

## SKILL.md 标准结构

```text
skill-name/
├── SKILL.md              # 必需 — 主指令（建议 < 500 行）
├── reference.md          # 可选 — 重型参考（API、语法）
├── examples.md           # 可选 — 使用示例
└── scripts/              # 可选 — 可执行工具脚本
```

### Frontmatter（YAML）

```yaml
---
name: my-skill-name          # 小写+连字符，≤64 字符
description: Use when ...    # 第三人称，只写触发条件，≤1024 字符
---
```

### 正文推荐章节

```markdown
# Skill 名称

## Overview
1–2 句话说明核心原则。

## When to Use / When NOT to Use
症状、场景、例外。

## The Iron Law（纪律类 Skill）
不可违反的规则。

## 分步流程 / Checklist
有序步骤，带 checkbox。

## Quick Reference
表格或 bullet，便于扫描。

## Common Mistakes / Red Flags
错误模式 + 修复方式。

## Additional Resources
链接到 reference.md（仅一层深度）。
```

## Description 写法：最关键的一行

Agent 靠 `description` 决定是否加载 Skill。这是 **Claude Search Optimization (CSO)** 的核心。

### 黄金规则

1. **以 `Use when` 开头**，只描述触发条件，不摘要流程
2. **第三人称**（会注入 system prompt）
3. 包含**具体症状、错误信息、工具名**等可搜索关键词
4. 技术无关的 Skill 用问题描述，不用语言特定 API

### 正反例

```yaml
# ❌ 摘要了工作流 — Agent 可能只跟 description 走，跳过正文
description: Use for TDD - write test first, watch it fail, write minimal code

# ❌ 太抽象
description: Helps with debugging

# ✅ 只写何时触发
description: Use when encountering any bug, test failure, or unexpected behavior, before proposing fixes

# ✅ 含具体症状
description: Use when tests have race conditions, timing dependencies, or pass/fail inconsistently
```

> **陷阱**：description 若写了流程摘要，Agent 会把 description 当捷径，跳过 SKILL.md 正文里的流程图和分阶段要求。这是 superpowers `writing-skills` 用实测验证过的。

## 七大编写原则

### 1. 简洁优先（Token Efficiency）

上下文窗口要与对话历史、其他 Skill 共享。默认假设 Agent 已经足够聪明，只补充它不知道的信息。

| 类型 | 目标字数 |
| ------ | ---------- |
| 高频元技能（如 using-superpowers） | < 200 词 |
| 普通 Skill | < 500 词正文 |
| 重型参考 | 拆到独立 `reference.md` |

### 2. 渐进式披露（Progressive Disclosure）

- 核心流程放 `SKILL.md`
- API 文档、长示例放同级引用文件
- 引用深度不超过一层（SKILL.md → reference.md，不要再嵌套）

### 3. 匹配自由度（Degrees of Freedom）

| 自由度 | 适用场景 | 示例 |
| -------- | ---------- | ------ |
| 高（文字指引） | 多种正确做法 | Code Review 指南 |
| 中（模板/伪代码） | 有偏好模式 | 报告生成 |
| 低（脚本/铁律） | 易碎、需一致性 | 数据库迁移、TDD |

### 4. 纪律 Skill 要「防弹」

Agent 在压力下会找漏洞。优秀纪律 Skill 的做法：

- **Iron Law** + 明确「违反字面即违反精神」
- **合理化借口表**（Excuse → Reality）
- **Red Flags 自检清单**
- 封死每个已知漏洞（「不要保留为 reference」「删除就是删除」）

### 5. 流程图只用于决策点

用 Graphviz `dot` 表达：

- 非显而易见的分支
- 容易提前退出的循环
- A vs B 的选择

不要用于：线性步骤、代码示例、参考表格。

### 6. 一个绝佳示例胜过五个平庸示例

- 选最相关的语言
- 完整可运行、注释说明 WHY
- 来自真实场景
- 不要 5 种语言的 fill-in-the-blank 模板

### 7. 用 TDD 写 Skill（来自 writing-skills）

写 Skill 本身就是 TDD：

| TDD | 写 Skill |
| ----- | ---------- |
| 测试用例 | 压力场景（让 subagent 在无 Skill 时运行） |
| 生产代码 | SKILL.md |
| RED | 记录 Agent 的合理化借口（verbatim） |
| GREEN | 写最小 Skill 堵住这些借口 |
| REFACTOR | 发现新借口 → 补充 → 重测 |

**铁律：没有失败测试，不写 Skill。**

## 四种 Skill 类型与测试方法

| 类型 | 示例 | 测试方式 | 成功标准 |
| ------ | ------ | ---------- | ---------- |
| 纪律 | TDD、verification-before-completion | 压力场景 + 学术问答 | 最大压力下仍遵守规则 |
| 技术 | condition-based-waiting | 应用场景 + 变体 | 能正确应用到新场景 |
| 模式 | reducing-complexity | 识别 + 反例 | 知道何时/何时不用 |
| 参考 | API 文档 | 检索 + 应用 | 能找到并正确使用 |

## 反模式清单

| 反模式 | 原因 |
| -------- | ------ |
| 叙事体（「在 2025-10-03 的会话中…」） | 不可复用 |
| 多语言稀释（js/py/go 各一份） | 质量平庸、难维护 |
| description 写流程摘要 | Agent 跳过正文 |
| 流程图里写代码 | 无法复制粘贴 |
| 泛泛的 helper1/step2 标签 | 无语义 |
| Windows 路径 `scripts\helper.py` | 跨平台问题 |
| 过多选项（「可以用 A 或 B 或 C…」） | 给一个默认 + 逃生口 |
| 时效信息（「2025 年 8 月前用旧 API」） | 会过期 |

## 完整示例（精简版）

```markdown
---
name: api-error-handling
description: Use when API calls return 4xx/5xx errors, retry logic is flaky, or error responses are silently swallowed
---

# API Error Handling

## Overview

Consistent error handling prevents silent failures. Surface errors at the boundary, classify retriable vs fatal.

## The Iron Law

NO SILENT CATCH — every error must be logged, classified, or re-thrown.

## When to Use

- Adding fetch/axios calls
- Debugging intermittent API failures
- Designing retry/backoff logic

## Pattern

| Status | Action |
|--------|--------|
| 401/403 | Auth refresh or fail fast |
| 408/429/5xx | Retry with exponential backoff |
| 400/404/422 | Fail fast, surface to user |

## Example

\`\`\`typescript
async function fetchWithRetry(url: string, opts: RequestInit, maxRetries = 3) {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const res = await fetch(url, opts);
    if (res.ok) return res;
    if (![408, 429, 500, 502, 503, 504].includes(res.status)) {
      throw new ApiError(res.status, await res.text());
    }
    await sleep(2 ** attempt * 100);
  }
  throw new ApiError(503, 'Max retries exceeded');
}
\`\`\`

## Red Flags

- Empty `catch {}` blocks
- `console.log` instead of structured logging
- Retry on 400-level errors
```

## 发布前检查清单

### 核心质量

- [ ] `description` 以 `Use when` 开头，只写触发条件
- [ ] 第三人称，含可搜索关键词
- [ ] SKILL.md < 500 行
- [ ] 术语一致
- [ ] 示例具体可运行

### 结构

- [ ] 引用文件仅一层深度
- [ ] 流程有明确步骤/checklist
- [ ] 无时效性信息

### 纪律类额外项

- [ ] Iron Law 明确
- [ ] 合理化借口表
- [ ] Red Flags 清单
- [ ] 压力场景测试通过

## 参考资源

- [Skills.sh 排行榜](https://www.skills.sh/) — 发现与安装 Skill
- [Skills 文档](https://www.skills.sh/docs) — CLI 用法与徽章
- [agentskills.io 规范](https://agentskills.io/specification) — 元数据字段标准
- [obra/superpowers](https://www.skills.sh/obra/superpowers) — 开发流程 Skill 套件
- [anthropics/skills](https://www.skills.sh/anthropics/skills) — Anthropic 官方 Skill（含 skill-creator、frontend-design）
