# 🪵 SmartFridge｜深色木紋・智慧食材辨識與真實食譜搜尋

透過多模態 AI 辨識冰箱中的食材照片，並結合 **Google Search Grounding** 檢索網路上真實存在的家常食譜與影音教學（支援 **台灣文字食譜網站**、**YouTube** 與 **Bilibili** 做菜頻道），解決日常煮飯「不知道要煮什麼」與「AI 憑空亂編食譜」的痛點。

## ✨ 主要功能
- **深色木紋質感介面**：以純 CSS 繪製胡桃木紋背景與琥珀金點綴，免外部圖片、載入快速。
- **圖片食材辨識**：上傳食材照片即可自動條列辨識結果，模糊品項會主動標註不確定。
- **多平台真實食譜檢索**：可自由勾選優先搜尋「台灣食譜網站（愛料理、楊桃美食網等）」、「YouTube 料理教學」與「Bilibili（B站）做菜頻道」。
- **缺漏配料提示 & 一鍵複製**：清楚區分現有食材與尚缺配料，並提供一鍵複製分析結果。
- **金鑰安全設計**：API Key 由使用者於前端瀏覽器輸入，不會寫死於公開程式碼中。

## 📁 檔案結構
```text
smart_fridge/
├── index.html          # 網頁主介面
├── README.md           # 專案說明文件
└── assets/
    ├── style.css       # 深色木紋質感樣式表
    └── app.js          # Gemini API 串接與搜尋邏輯
```

## 🚀 部署至 GitHub Pages
1. 在 GitHub 建立一個 Public Repository（例如 `smart-fridge`）。
2. 將本資料夾內的所有檔案（`index.html`、`README.md`、`assets/`）上傳至 Repository。
3. 前往 **Settings → Pages**，在 Branch 選擇 `main` / `/(root)` 後按 **Save**。
4. 等待約 1 分鐘即可取得公開 Demo 網址：`https://<你的帳號>.github.io/<專案名稱>/`。
