/* =========================================================
   個人首頁的內容都在這個檔案。改文字、加作品、加影片都只要改這裡。
   加一個作品或影片，時間軸就會自動多一段素材。
   注意：每個項目之間要有逗號，文字前後要有單引號 '。
   ========================================================= */
window.SITE = {

  // 名字與介紹
  name: 'Lag-master',
  intro: '網站與系統作品、影音創作的展示空間。',

  // ---- 作品：一個作品一段，越上面的越先播放 ----
  works: [
    {
      title: '遠距教學評核查詢系統',
      desc: '用 Google 試算表做成的校務查詢系統。各學院登入查自己的評核結果，管理員在網頁上編輯、上傳與計算獎勵。',
      tags: ['Google Apps Script', 'Google 試算表', '互動展示'],
      year: '2026',
      link: 'https://lag-master.github.io/eval-system/',
      // 這段素材裡依序播放的畫面與字幕（圖片放在 img 資料夾）
      shots: [
        { img: 'img/s1.jpg', text: '各學院用自己的帳號登入' },
        { img: 'img/s2.jpg', text: '只看得到自己學院的評核結果' },
        { img: 'img/a2.jpg', text: '管理員直接在網頁上編輯' },
        { img: 'img/a3.jpg', text: '改錯了，20 秒內可以復原' },
        { img: 'img/u2.jpg', text: '上傳 Excel，先檢查再寫入' },
        { img: 'img/a5.jpg', text: '自動算出符合獎勵的課程' },
        { img: 'img/cover.jpg', text: '整套系統攤成一張地圖' }
      ],
      // 「節點」頁：這個作品怎麼運作。x、y 是位置（0 到 100），to 是接到哪幾個節點
      nodes: [
        { id: 'login', name: '帳號登入', text: '每個學院一組帳號，只看得到自己的課程。', img: 'img/s1.jpg', x: 3, y: 12, to: ['page'] },
        { id: 'excel', name: 'Excel 評核表', text: '管理員一次可以上傳多個檔案，欄位順序不拘。', img: 'img/u1.jpg', x: 3, y: 62, to: ['check'] },
        { id: 'page', name: '查詢與編輯', text: '篩選、匯出、修改資料，都在同一個網頁完成。', img: 'img/s2.jpg', x: 27, y: 12, to: ['server'] },
        { id: 'check', name: '匯入檢查', text: '先列出問題和要確認的地方，按下確認才會寫入。', img: 'img/u2.jpg', x: 27, y: 62, to: ['server'] },
        { id: 'server', name: '伺服器', text: '由 Google Apps Script 執行，負責確認身分與計算，不用自己架主機。', img: 'img/cover.jpg', x: 51, y: 37, to: ['award', 'match'] },
        { id: 'award', name: '獎勵計算', text: '依評核結果、校評量和填答率，自動列出符合的課程。', img: 'img/a5.jpg', x: 76, y: 12, to: [] },
        { id: 'match', name: '課程對照', text: '課程換了代碼，也能接回以前的評核紀錄。', img: 'img/l2.jpg', x: 76, y: 62, to: [] }
      ]
    }
    // 新增作品時，在上一個 } 後面加逗號，再複製一段 { ... } 貼在這裡
  ],

  // ---- 影音：一支影片一段。youtube 填 YouTube 網址（不公開的影片也可以）----
  videos: [
    // { title: '影片標題', desc: '一句說明', youtube: 'https://www.youtube.com/watch?v=xxxxxxxxxxx', year: '2027' }
  ],

  // ---- 聯絡方式：會出現在「輸出」頁，不想放就留空 ----
  contacts: [
    // { name: 'Email', text: 'name@example.com', link: 'mailto:name@example.com' }
  ]
};
