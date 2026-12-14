---
trigger: always_on
---

# Interactive Auth & Permission Escalation Guardrail

1. **Fail Fast on Hidden Prompts**: Never run commands that may silently hang waiting for hidden stdin or GUI credential popups in a background terminal. Use non-interactive flags where supported (e.g., `GIT_TERMINAL_PROMPT=0`, `-y`, `--yes`, `-nostdin`).
2. **Proactive Permission & Auth Handoff**: Before running any command that requires interactive browser login, OS credential popups, or elevated user permissions (such as `git push` after clearing credentials), explicitly ask the user for permission or hand off the exact command for them to run in their interactive terminal.
3. **No Silent Background Stalls**: If a command unexpectedly backgrounds while awaiting authentication or user input, cancel it immediately and notify the user instead of waiting indefinitely.
