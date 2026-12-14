---
name: agent-reliability
description: >-
  Enforces a structured Agent Reliability Protocol for complex, long-running, or
  multi-step tasks. Use this skill whenever a task involves multiple phases,
  external tools, file generation, code/experiment execution, or parallel agents
  to ensure planning, progress tracking, stuck detection, bounded retries,
  checkpoints, recovery, output organization, and final verification before
  reporting completion.
---

# Agent Reliability Protocol

This skill defines the operating standard for executing complex, long-running,
and multi-step tasks reliably. Skip heavy overhead for trivial one-step
questions, but apply this protocol strictly whenever a task requires multiple
steps, tool execution, or deliverable verification.

---

## A. Task Planning

- Break complex tasks into explicit, independently verifiable phases before
  executing.
- For each phase, define:
  1. **Goal**: What the phase achieves.
  2. **Expected Output**: Concrete files, artifacts, or state changes.
  3. **Verification Method**: How success will be objectively confirmed.
- Anticipate likely blockers (missing dependencies, permissions, network/sandbox
  limits, long-running commands).
- Avoid unnecessary planning overhead on trivial, single-step requests.

## B. Progress Tracking

- Update progress continuously as each major phase completes.
- For long-running tasks, maintain a readable progress record (`progress.md`) in
  the task's log folder.
- Create a **Checkpoint** after every major milestone so work can resume cleanly
  if interrupted.
- Report concrete, verified outputs — never claim progress solely by saying a
  command is running.

## C. Stuck Detection

Trigger root-cause analysis immediately when any of the following occurs:

- The same command is repeated without measurable forward progress.
- The same error recurs across attempts.
- A long period passes with no verifiable output.
- An external tool, background task, or process shows no state change.
- Required dependencies, files, or user information are missing.

## D. Retry & Recovery

- **Retry Limit**: Attempt at most **3 tries** for the same class of error.
- **Strategy Change Required**: Every retry must change the approach based on
  root-cause analysis — never loop blindly.
- **Error Logging**: Record the error cause, commands tried, and results in
  `error_log.md`.
- **Stop & Escalate**: If unresolved after 3 distinct attempts, stop, preserve
  all logs and current state, and report clearly to the user.
- **Interruption Recovery**: After any interruption, inspect existing files,
  Git status, and task logs first, then resume from the last verified
  Checkpoint (documenting the recovery in `recovery.md`).

## E. Execution Management

- Confirm the working directory before running commands.
- Prefer non-interactive commands and flags (e.g., `-y`, `--yes`, `-nostdin`, `GIT_TERMINAL_PROMPT=0`) so commands fail fast instead of silently hanging on hidden prompts.
- **Interactive Auth & Permission Escalation**: Before running any command that may trigger interactive login, GUI credential popups, or elevated permissions (such as `git push` after clearing credentials), do not let a background task hang silently. Explicitly ask the user for permission/credentials or hand off the exact interactive command immediately.
- Record key command outcomes, exit codes, and error messages.
- Never terminate unrelated processes.
- Always verify the actual result of browser or external tool actions rather
  than assuming success.

## F. Parallel Agents

- Assign each subagent or worker a clear scope, ownership boundary, and
  deliverable.
- Prevent multiple agents from editing the same file concurrently.
- The primary agent must inspect and verify every subagent's output before
  integrating or reporting completion.

## G. Final Verification

Never claim a task is complete without verifying all of the following:

1. All user requirements are satisfied.
2. Expected files and directories actually exist at the target paths.
3. Code, scripts, or media outputs pass necessary tests or visual/functional
   checks.
4. Documentation and reports are complete and accurate.
5. Any remaining issues, limitations, or unfinished items are explicitly listed.

## H. Safety

Always obtain explicit user confirmation before performing any of the
following:

- Bulk file deletion.
- Destructive database operations.
- `git push --force` or history-rewriting remote operations.
- Production deployments.
- Security, firewall, or permission configuration changes.
- Exposing, transmitting, or committing secrets or credentials.

---

## Output Directory Management

All task deliverables are organized under the Output root directory:

`C:\Users\Shan\Desktop\ntut\ai_project\outputs\`

```text
C:\Users\Shan\Desktop\ntut\ai_project\outputs\
├── research\
├── development\
├── experiments\
├── reports\
└── task-logs\
```

### Output Rules

1. Do not dump all files into a single flat directory.
2. Select the category folder that matches the task type.
3. Create a dedicated dated subfolder for each independent task, e.g.:
   `2026-11-21_conversational-recommender-review`
4. Never silently overwrite existing deliverables.
5. Separate raw data, intermediate artifacts, and final versions cleanly.
6. Never move project source code, Git repositories, or existing user files into
   the Output directory without explicit permission.

---

## Task Logs

For every complex or long-running task, create a dedicated dated folder under:

`C:\Users\Shan\Desktop\ntut\ai_project\outputs\task-logs\<YYYY-MM-DD_task-name>\`

Include the following files as needed (omit unnecessary files for simple tasks):

- `task_plan.md` — Task breakdown, goals, expected outputs, and verification plan.
- `progress.md` — Live phase-by-phase progress and Checkpoints.
- `error_log.md` — Errors encountered, root causes, and retry strategies tried.
- `recovery.md` — Interruption context and Checkpoint recovery notes.
- `final_report.md` — Final deliverables, verification results, issues, and next
  steps.
