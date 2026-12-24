# 心理測驗：真心版（不含語音）

從 `lovesick-union-quiz` 複製出來的版本：結果頁沒有語音，改放「升級真心解鎖祝福」和「2027 立即續約真金工友」兩顆按鈕。

純靜態網頁（HTML + CSS + JS），不需要後端，可以直接放上 GitHub Pages。

## 檔案說明

| 檔案 | 用途 |
|---|---|
| `quiz-data.js` | **題目與結果都在這裡改**（標題、題目、選項、結果文字、兩顆按鈕的連結） |
| `index.html` / `style.css` / `app.js` | 頁面、樣式、流程邏輯，一般不用動 |

## 怎麼換成自己的內容

1. 按鈕在 `quiz-data.js`：`unlock` 點了會跳出提示（`popup`），`renew` 會開啟升級連結（`url`）
2. 各行動員的小語在 `results` 的 `message`
3. 計分方式：每個選項的 `types` 列出要加分的行動員，選到就各加 1 分，最高分的就是結果。第 5 題是決勝題，只在前四題同分時才拿來比，還是同分就隨機挑一位。其他設定（複選、全選、彈跳視窗）說明寫在 `quiz-data.js` 最上面。

## 發佈到 GitHub Pages

1. 在 GitHub 建一個新的 repository（設為 Public）
2. 把這個資料夾裡的所有檔案上傳到 repository 根目錄
3. 進入 repository 的 **Settings → Pages**
4. Source 選 **Deploy from a branch**，Branch 選 `main`、資料夾選 `/ (root)`，按 Save
5. 等 1～2 分鐘，網址會是 `https://你的帳號.github.io/repository名稱/`

## 作答統計（Google 試算表）

匿名記錄每次作答的時間、五題選了什麼、抽到誰、有沒有按升級和續約，不記個人資料。

1. 開一份新的 Google 試算表，選「擴充功能 → Apps Script」
2. 把 `tools/stats.gs` 的內容全部貼上並存檔，執行一次 `setup`（會要求授權）
3. 「部署 → 新增部署作業 → 網頁應用程式」：執行身分選「我」、存取權選「所有人」
4. 把得到的 `/exec` 網址貼到 `quiz-data.js` 的 `statsUrl`；清空就停止統計

之後改了 `tools/stats.gs`：整份重貼、存檔、再執行一次 `setup`，然後「部署 → 管理部署作業 → 編輯（鉛筆）→ 版本選「新版本」→ 部署」，網址不會變。

## 本機預覽

在這個資料夾執行：

```
python -m http.server 8767
```

然後開 http://localhost:8767
