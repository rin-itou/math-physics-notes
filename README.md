# 數學與物理筆記

以公理、定義、命題的形式精簡書寫的筆記，證明引用文獻。純靜態網站，沒有建置步驟，公式用 KaTeX 顯示。

- `index.html`：首頁與載入順序
- `chapters/`：每份筆記一個檔案（`dg.js` 微分幾何、`gr.js` 廣義相對論）
- `js/app.js`：目錄、換頁、站內連結的預覽
- `css/site.css`：樣式

本機預覽：`python3 -m http.server`，再開 `http://localhost:8000`。

格式化與檢查：`npm install` 之後執行 `npm run format` 與 `npm run lint`。
