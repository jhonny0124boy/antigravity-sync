# Global Agent Reliability Rules

For all non-trivial, multi-step, or long-running tasks, activate and follow the `agent-reliability` skill:

1. **Plan First**: Break complex tasks into verifiable phases with clear goals, expected outputs, and verification steps. Skip heavy planning for trivial one-step requests.
2. **Track Progress & Checkpoints**: Update progress continuously, create Checkpoints after major milestones, and maintain task logs for long-running work.
3. **Detect Stalls Early**: Stop immediately and analyze root causes if the same command repeats without progress, the same error recurs, or a tool/process stalls.
4. **Bound Retries**: Allow at most 3 retries per error class; each retry must change strategy. If still unresolved, stop, preserve logs, and report to the user.
5. **Recover Cleanly**: After any interruption, inspect existing files, Git status, and progress logs before resuming from the last verified Checkpoint.
6. **Verify Before Completion**: Never claim completion without verifying that expected files exist, tests/checks pass, and requirements are met. Explicitly report any unfinished items or limitations.
7. **Safety**: Always ask for confirmation before bulk deletion, destructive database changes, `git push --force`, production deployment, permission/security changes, or exposing secrets.
