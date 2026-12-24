/* =========================================================
   網站的內容都在這個檔案。改文字、加作品、加影片都只要改這裡。
   注意：每個項目之間要有逗號，文字前後要有單引號 '。
   ========================================================= */
window.SITE = {

  // 名字（筆電桌布上的大字）與介紹（「關於我」視窗）
  name: 'Lag-master',
  intro: '網站與系統作品、影音創作的展示空間。',

  // ---- 網站作品：越上面的越先出現 ----
  works: [
    {
      title: '遠距教學評核查詢系統',
      desc: '用 Google 試算表做成的校務查詢系統。各學院登入查自己的評核結果，管理員在網頁上編輯、上傳與計算獎勵。',
      tags: ['Google Apps Script', 'Google 試算表'],
      year: '2026',
      link: 'https://lag-master.github.io/Distance-Learning-Course-Evaluation-System/',
      // 截圖與說明，第一張是封面（圖片放在 img 資料夾）
      shots: [
        { img: 'img/cover.jpg', text: '整套系統攤成一張地圖' },
        { img: 'img/s1.jpg', text: '各學院用自己的帳號登入' },
        { img: 'img/s2.jpg', text: '只看得到自己學院的評核結果' },
        { img: 'img/a2.jpg', text: '管理員直接在網頁上編輯' },
        { img: 'img/a3.jpg', text: '改錯了，20 秒內可以復原' },
        { img: 'img/u2.jpg', text: '上傳 Excel，先檢查再寫入' },
        { img: 'img/a5.jpg', text: '自動算出符合獎勵的課程' }
      ]
    }
    // 新增作品時，在上一個 } 後面加逗號，再複製一段 { ... } 貼在這裡
  ],

  // ---- 影音作品（筆電桌面的「影音作品」）。youtube 填影片網址，不公開的影片也可以 ----
  videos: [
    {
      title: '2023 輔仁大學水上運動會',
      desc: '輔仁大學影像傳播學系「進階影音節目企劃與製作」課程作品，2023。',
      youtube: 'https://www.youtube.com/watch?v=RMTmJQGXrEA'
    },
    {
      title: '一心一意',
      desc: '輔仁大學影像傳播學系 錄創B班第六組作品，2022。擔任場記與共同剪輯。',
      youtube: 'https://www.youtube.com/watch?v=xXsUYPmdkko'
    }
    // 新增影片時，在上一個 } 後面加逗號，再複製一段 { ... } 貼在這裡
  ],

  // ---- 穿越機影片（點桌上的穿越機後播放，只播第一支）----
  fpv: [
    // { title: '影片標題', desc: '在哪裡飛的', youtube: 'https://www.youtube.com/watch?v=xxxxxxxxxxx' }
  ],

  // ---- 桌巾底下的彩蛋：可以再加 img: 'img/檔名.jpg' 或 youtube: '影片網址' ----
  egg: {
    title: '你掀到彩蛋了！',
    text: '這裡之後會放幕後花絮和小作品。'
  },

  // ---- 聯絡方式：會出現在「關於我」，所有人都看得到，不想放就留空 ----
  contacts: [
    // { name: 'Email', text: 'name@example.com', link: 'mailto:name@example.com' }
  ]
};