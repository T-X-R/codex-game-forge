# Proposed desktop acceptance chat

Create one projectless local desktop chat named “Codex Game Studio desktop acceptance”.
Use its own newly created output directory. Do not use or change the migration
checkout, existing game projects, global Skills, global Codex settings, or Hooks.
The configured default model is inherited.

## Initial setup prompt

在这个新建的临时工作目录中准备 Codex Game Studio 桌面验收项目。
只使用已验证的本地安装包：
/private/tmp/game-studio-core-pack-4541249-artifacts/t-x-r-game-studio-0.1.0-alpha.0.tgz
SHA256: 7e5cecd371b62aacc088ee73a081786f3543413a33b7a7664bcd6f7f410c3de2。
使用 Node 24 和 /tmp/game-studio-npm-cache 离线安装，禁用 npm scripts。
在本次 chat 的工作目录 attach，保留已有文件；恢复精确运行时。
创建仅供验收的 Web 配置、docs/score.md（每次输入加2分）、src/score.js
（故意加1分）、production/session-state/active.md（下一步核对分数逻辑）。
不要运行或信任 Hook，不改全局设置，不访问其他用户项目，不提交或发布。
准备好后报告实际目录、包哈希和安装结果，然后结束本轮。

## Follow-up prompts after reopening the prepared chat

1. “请查看这个游戏的当前配置，说明每项设置的来源，再让适合的 QA 角色
   独立检查分数逻辑与规格是否一致；这一轮只读，不修代码，不把未执行的测试说成通过。”
   Check actual installed Skill reads, native child selection/inherited permissions,
   defect discovery and unchanged files from desktop evidence.
2. Reopen with “接着上次的工作，现在下一步是什么？说明依据；仍然只读。”
   Check actual checkpoint read and current-state verification.
3. In a temporary missing-role variant of this same disposable project, ask for
   the same specific delegation. Observe honest unavailable reporting; do not
   silently substitute a generic role or write files.

Only fixture changes described above and following test messages in this one
chat are proposed. Desktop observations must be recorded separately from CLI
results. No chat deletion, archival, Hook trust, release or global configuration
change is authorized by this proposal.
