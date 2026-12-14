---
description: End-to-end matrix testing, regression prevention, IME/edge-case checks, and README hygiene for web and software development.
---

# Software & Web Verification Guardrail

1. **Matrix Testing Before Claiming "Fixed"**:
   - Never report a UI, API, or filter/sort bug as fixed after testing only one default view.
   - Explicitly test the **full interaction matrix** (e.g., every filter tag × every sort option × pagination first/next click × data refresh) and verify all required fields (e.g., historical low, rating, price, image) remain visible across every combination.

2. **Check Real-World Edge Cases**:
   - Always test boundary data (0-price / limited-time free items, DLCs, missing fields, timezone alignment between DB and UI) and **Traditional Chinese IME input** (`compositionstart` / `compositionend` so typing Bopomofo never triggers premature filtering or breaks character composition).

3. **Verify Automations End-to-End**:
   - For scheduled jobs, webhooks, or GitHub Actions syncs, verify an actual end-to-end execution (and check logs/timestamps) rather than assuming the config file works.

4. **Keep Documentation Synchronized**:
   - After any user-facing feature change, cleanup, or architecture convergence, verify and update `README.md` so it accurately reflects the current codebase.
