# Agent Skills <AiBadge />

[Skills.sh](https://www.skills.sh/) 是开放的 Agent Skills 生态目录，通过 `npx skills add <owner/repo>` 即可为 AI Agent 安装可复用的流程知识。

## 文档目录

- [优秀 Skill 写法总结](./优秀skill写法) — 从排行榜头部 Skill 提炼的编写方法论
- [Superpowers 工作流](./superpowers) — obra/superpowers 全套开发流程 Skill 详解
- [Superpowers 源码结构](./superpowers-源码结构) — 仓库目录、Hook 注入与 Skill 文件组织
- [开源项目架构梳理](./开源项目架构梳理) — 2026 活跃 Agent 生态分层、高 Star 排行与技术架构

## 快速安装

```bash
# 安装 Superpowers（开发流程）
npx skills add obra/superpowers

# 安装 Anthropic 官方 Skill 合集
npx skills add anthropics/skills

# 安装 Vercel Agent Skills
npx skills add vercel-labs/agent-skills
```

## 存储位置

| 类型 | 路径 | 作用域 |
| ------ | ------ | -------- |
| 个人 Skill | `~/.cursor/skills/` 或 `~/.agents/skills/` | 所有项目可用 |
| 项目 Skill | `.cursor/skills/` | 随仓库共享 |

每个 Skill 是一个目录，核心文件为 `SKILL.md`。
