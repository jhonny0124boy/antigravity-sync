# Antigravity Sync（跨設備規則、Skills 與全域設定同步）

這個儲存庫用來同步你在 **Google Antigravity** 累積的全域規則、`/learn` 護欄規則（Guardrails）與自訂 Skills，讓新電腦一裝好就能延續一致的 AI 行為與工作流程。

---

## 目錄結構

```text
antigravity-sync/
├── global/
│   └── GEMINI.md              # 全域規則（Global Agent Reliability Rules）
├── rules/                     # /learn 產生的 4 份專案護欄規則
│   ├── critical-design-guardrail.md
│   ├── interactive-auth-guardrail.md
│   ├── software-verification-guardrail.md
│   └── word-pptx-engineering-hygiene.md
├── skills/                    # 4 個實測常用／核心自訂 Skills
├── scripts/
│   ├── backup-from-local.ps1  # 從本機最新設定備份回此 Repo
│   └── restore-to-local.ps1   # 在新電腦還原設定並註冊 skills.json
├── plugins-manifest.json      # 已安裝的 4 個 Plugins 清單（不含憑證）
├── .gitignore                 # 排除憑證、Token、本機 .db 對話紀錄
└── README.md
```

### 刻意「不同步」的敏感與本機檔案

以下檔案已在 `.gitignore` 中排除，請勿手動加入 Git：

- `config.json`、`*auth*.json`、`token.json`、`*oauth*`、`*credentials*`（各 Plugin 的 OAuth 登入憑證）
- `*.db`、`*.db-*`、`*.pb`、`*.pbtxt`（本機 SQLite 對話紀錄與索引，跨機同步容易鎖死或因本機路徑不同而出錯）
- `node_modules/`、`__pycache__/`

---

## 已收錄內容清單

### 1. 全域規則（`global/GEMINI.md`）

- **Global Agent Reliability Rules**：要求在非瑣碎任務啟用 `agent-reliability`（先規劃、追蹤進度與 Checkpoint、偵測卡住、最多重試 3 次、中斷恢復、完成前驗證、危險操作先確認）。

### 2. `/learn` 護欄規則（`rules/`）

| 規則檔案 | 觸發模式 | 主要用途 |
| --- | --- | --- |
| `critical-design-guardrail.md` | 依描述觸發 | 學術研究、論文寫作與簡報設計的批判性思考、範圍邊界與零捏造護欄 |
| `interactive-auth-guardrail.md` | `always_on` | 防止背景終端機因隱藏密碼／登入視窗卡死，遇到需互動驗證時先提示使用者 |
| `software-verification-guardrail.md` | 依描述觸發 | 軟體／網頁修復前的全矩陣測試、中文輸入法（IME）邊界檢查與 README 同步 |
| `word-pptx-engineering-hygiene.md` | 依描述觸發 | Word COM 無鎖定編輯、目錄／圖表目錄頁碼驗證、視覺優先簡報規範 |

### 3. 自訂 Skills（`skills/`，共 4 個）

- `agent-reliability`：長任務規劃、Checkpoint 與防卡死協議（被全域 `GEMINI.md` 直接點名引用）
- `presentation-mastery`：PowerPoint 規劃、產生、轉圖驗證與修復
- `academic-paper-mastery`：論文精讀、架構拆解、公式與實驗比較
- `ui-ux-pro-max`：UI/UX 設計系統、配色、字體與圖表規範

> 註：其餘 16 個未實際使用或功能重疊的 Skills（`frontend-design` 與 Superpowers 套件 15 個）已從目前版本移除；若日後需要，可隨時從 Git 初始 commit `df5d680` 找回。

### 4. Plugins 清單（`plugins-manifest.json`）

換新電腦後，請在 Antigravity 的 **Plugins Manager** 重新啟用並登入以下 4 個外掛：
- `chrome-devtools-plugin`
- `gdrive`
- `gemini-api`
- `vercel-plugin`

---

## 如何把這份 Repo 推上私人 GitHub

> 建議建立為 **Private（私人）** Repository，避免暴露個人研究或工作習慣。

1. 在 GitHub 上建立一個新的 Private repo（例如 `antigravity-sync`，先不要勾選自動建立 README）。
2. 在你的互動式終端機進入 `antigravity-sync` 目錄後執行：

```powershell
cd c:\Users\Shan\Desktop\ntut\ai_project\antigravity-sync
git add .
git commit -m "Initial Antigravity rules and skills sync"
git branch -M main
git remote add origin https://github.com/<你的帳號>/antigravity-sync.git
git push -u origin main
```

> 若執行時需要 GitHub 登入驗證，請直接在你自己的互動式 PowerShell 視窗完成，避免在背景工具中卡在憑證彈窗（若腳本環境需要快速失敗，可設定 `GIT_TERMINAL_PROMPT=0`）。

---

## 如何在新電腦還原

1. Clone 你的私人 Repo 到新電腦（例如 `C:\Users\Shan\antigravity-sync`）：

```powershell
git clone https://github.com/<你的帳號>/antigravity-sync.git
cd antigravity-sync
```

2. 先用 `-DryRun` 預覽會異動哪些本機檔案：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\restore-to-local.ps1 -DryRun
```

3. 確認無誤後正式執行還原（腳本會先自動備份原本的 `GEMINI.md` 與 `skills.json`）：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\restore-to-local.ps1
```

- 如果你希望同時把 `rules/*.md` 複製到某個特定專案的 `.agents/rules/`，可加上 `-WorkspaceRoot` 參數：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\restore-to-local.ps1 -WorkspaceRoot "C:\path\to\your-project"
```

4. 打開 Antigravity 的 **Plugins Manager**，重新安裝並登入 `plugins-manifest.json` 列的 4 個 Plugins。

---

## 日常更新同步（在這台電腦新增 `/learn` 或 Skill 後）

在原本電腦執行備份腳本並推上 GitHub：

```powershell
cd c:\Users\Shan\Desktop\ntut\ai_project\antigravity-sync
powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\backup-from-local.ps1
git add .
git commit -m "Sync updated rules and skills"
git push
```

到其他電腦執行 `git pull`（如果有改到 `global/GEMINI.md` 或 `rules/`，再跑一次 `restore-to-local.ps1` 即可）。

---

## 進階技巧：用 `exclude` 暫時停用特定 Skill

Antigravity 會在每次對話開頭注入所有已註冊 Skill 的名稱與簡介（Progressive Disclosure）。如果你日後有某個 Skill 想暫時停用、又不想刪掉檔案，可以編輯 `%USERPROFILE%\.gemini\config\skills.json`，加上 `exclude` 陣列：

```json
{
  "entries": [
    {
      "path": "C:/Users/Shan/Desktop/ntut/ai_project/antigravity-sync/skills",
      "exclude": [
        "<skill-folder-name>"
      ]
    }
  ]
}
```
