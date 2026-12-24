# 個人作品集首頁

網址：https://lag-master.github.io

一張可以坐下來逛的立體工作桌：打開筆電看作品，點穿越機看飛行影片，拿起遙控器自己飛。

## 檔案

| 檔案 | 內容 |
|---|---|
| `content.js` | **所有內容**：名字、介紹、網站作品、影片、彩蛋、聯絡方式。平常只需要改這個 |
| `img/` | 作品截圖。`desk.jpg` 是分享連結時的預覽圖 |
| `index.html`、`style.css`、`app.js`、`check.js` | 版面、樣式與互動功能 |
| `robots.txt`、`sitemap.xml` | 給搜尋引擎看的網站清單 |

立體畫面使用 [three.js](https://threejs.org/) 0.160（MIT 授權），從 jsDelivr 載入。

## 新增作品或影片

1. 網站作品：截圖（建議 16:10）上傳到 `img/`，在 `content.js` 的 `works` 複製一段資料來改。
2. 影片：先上傳到 YouTube（可設為「不公開」），再把網址填進 `videos` 或 `fpv`。影片不要直接放進 GitHub。
3. 改完內容後，把 `index.html` 裡 `content.js?v=1` 的數字加 1，訪客才會馬上看到新版。