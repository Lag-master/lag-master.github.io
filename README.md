# 個人作品集首頁

網址:https://lag-master.github.io

## 檔案

| 檔案 | 內容 |
|---|---|
| `content.js` | **首頁所有內容**:名字、介紹、作品清單、影片清單。平常只需要改這個 |
| `index.html` | 首頁的版面與樣式 |
| `img/` | 作品展示圖 |
| `robots.txt`、`sitemap.xml` | 給搜尋引擎看的網站清單。新增作品網站時,在 `sitemap.xml` 多加一行它的網址 |

## 新增一個作品

1. 作品本身另外建一個公開儲存庫,開啟 Pages,網址會是 `lag-master.github.io/儲存庫名稱/`。
2. 準備一張展示圖(建議 1200×750),上傳到這裡的 `img/`。
3. 在 `content.js` 的 `works` 裡複製一段作品資料,改掉標題、說明、圖片檔名與網址。

## 新增影片

影片先上傳到 YouTube(可設為「不公開」),再把網址填進 `content.js` 的 `videos`。
影片不要直接放進 GitHub(單一檔案上限 100MB)。
