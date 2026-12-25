/* =========================================================
   網站的內容都在這個檔案。改文字、加作品、加影片都只要改這裡。
   注意：每個項目之間要有逗號，文字前後要有單引號 '。
   ========================================================= */
window.SITE = {

  // 名字（筆電桌布上的大字）與介紹（「關於我」視窗）
  name: 'Lag-master',
  intro: '從金門來的影像人，待過攝影棚、副控室和劇場後台，也會自己做網站和系統。這裡放我參與過的作品。',
  // 關於我視窗：motto 是一句話，about 是下面的段落（rows 是左右兩欄的表，text 是一段文字）
  motto: '不斷挑戰自我，才能無所畏懼。',
  about: [
    { title: '經歷', rows: [
      ['2026 至今', '大學單位的影片製作技術人員'],
      ['2025–2026', '電視台主控工程師：Live 節目播出、頻道監播'],
      ['2023', '電視節目部實習：上字幕、短影音剪輯、攝影助理'],
      ['2022–2025', '傳播學院器材中心工讀：器材教學、副控室課程助教'],
      ['2022–2023', '系學會副會長，獲社團評鑑特優獎']
    ] },
    { title: '會用的工具', rows: [
      ['攝影', 'Sony A7S3、A6700，Canon C100 MKII，RED Komodo 6K'],
      ['副控', 'Panasonic AV-UHS500 切換台，Behringer X32 混音器'],
      ['後製', 'Premiere Pro、Lightroom'],
      ['飛行', '無人機普通操作證']
    ] },
    { title: '學歷', text: '輔仁大學影像傳播學系畢業。' }
  ],

  // ---- 網站作品（筆電桌面的「網站作品」，像瀏覽器一樣開分頁）：越上面的越先出現 ----
  // link 是 lag-master.github.io 底下的網站，會直接在裡面打開，內容永遠是最新版。
  // 其他網址的網站要另外設定才能嵌入，沒設定時會改放 shots 的截圖。
  works: [
    {
      title: '空間求助系統',
      desc: '攝影棚、錄音間和教室遇到問題，掃門口的 QR code 就能求助。辦公電腦立刻變紅響鈴，按「我去處理」，現場也看得到有人要來了。資料皆為虛構，手機頁和辦公頁都能操作。',
      tags: ['Google Apps Script', 'Google 試算表'],
      year: '2026',
      link: 'https://lag-master.github.io/Space-Help-Request-System/',
      shots: [{ img: 'img/space-help.jpg', text: '手機送出求助，辦公頁立刻變紅' }]
    },
    {
      title: '遠距教學評核查詢系統',
      desc: '讓各學院自己查到遠距課程的評核結果、意見和公告。管理員上傳評核表、直接在網頁上修改，系統會自動算出免評期限和獎勵資格。資料皆為虛構，每個畫面都能操作。',
      tags: ['Google Apps Script', 'Google 試算表'],
      year: '2026',
      link: 'https://lag-master.github.io/Distance-Learning-Course-Evaluation-System/',
      // 第一張是封面（圖片放在 img 資料夾）
      shots: [{ img: 'img/distance.jpg', text: '整套系統攤成一張地圖' }]
    }
    // 新增作品時，在上一個 } 後面加逗號，再複製一段 { ... } 貼在這裡
  ],

  // ---- 展演作品（筆電桌面的「展演作品」，像售票網站）：越上面的越先出現 ----
  // days 是可以選的日期，types 是票種；seats: true 的票要選座位。youtube 是撕票入場後播放的影片。
  // kind 是類別標籤，color 是票的顏色。有主視覺海報時，加一行 img: 'img/檔名.jpg' 就會換掉影片截圖。
  // 之後想補的內容，加上去就會多一個分頁，沒寫的不會出現：
  //   photos: [{ img: 'img/劇照1.jpg', text: '圖說' }, 'img/劇照2.jpg'],      劇照
  //   credits: [['導演', '名字'], ['製作人', '名字']],                      演職人員
  //   links: [{ name: '新聞報導', url: 'https://…' }],                       相關連結
  // desc、did、role、days、youtube 也都可以先不寫。
  shows: [
    {
      title: 'Last One', kind: '畢業展', sub: '輔大影傳第 27 屆畢業成果展', year: '2025', short: '5/23–25', place: '華山文創園區',
      color: '#24408e', color2: '#ffd34d',
      desc: '第 27 屆的畢業作品一次攤開：劇情片、動畫、MV、電視專題、實境節目和新媒體。靜態展在華山東2C館，影片在光點華山電影館放映。',
      role: '總召、財務、器材組長',
      did: '帶領 63 位參展者和 48 位志工，把 19 件作品搬進華山。三天的展覽與放映，超過 5,000 人次參與。',
      days: [{ name: '5/23（五）', code: '0523' }, { name: '5/24（六）', code: '0524' }, { name: '5/25（日）', code: '0525' }],
      types: [{ name: '靜態展', place: '東2C館' }, { name: '影廳放映', place: '光點華山電影館 A TWO廳', seats: true, front: '銀幕' }],
      film: '展期回顧', length: '2 分 35 秒', youtube: 'https://www.youtube.com/watch?v=kqwZliaQ0Z8',
      link: 'https://www.instagram.com/lastone_fjcuca27', linkText: '看畢展的 Instagram'
    },
    {
      title: '怪物 Le Monstre', kind: '劇場', sub: '輔大影傳第 28 屆劇場公演', year: '2023', short: '12/14–15', place: '輔仁大學傳播學院 思恒廳',
      color: '#a3232d', color2: '#8fd3c8',
      desc: '改編自雅歌塔．克里斯多夫的劇本。以鳥類為信仰的部落，某天夜裡在陷阱中發現一隻未知的「怪物」，原本安樂的日子從此變了調。',
      role: '行銷影像組組員',
      did: '負責推廣兩天的公演，吸引校內外約 400 人次進場。',
      days: [{ name: '12/14（四）', code: '1214' }, { name: '12/15（五）', code: '1215' }],
      seats: true,
      film: '全劇錄影', length: '1 小時 35 分', youtube: 'https://www.youtube.com/watch?v=6zFsVe9QNR0'
    }
    // 新增展演時，在上一個 } 後面加逗號，再複製一段 { ... } 貼在這裡
  ],

  // ---- 影音作品（筆電桌面的「影音作品」，像剪輯軟體）----
  // tracks 是軌道由上到下的順序，每一軌是一種類型；沒有影片的類型不會出現。
  tracks: ['實境節目', '活動紀錄', '紀錄片'],

  // youtube 填影片網址，不公開的影片也可以。date 決定時間線上的先後，type 決定放在哪一軌。
  // nodes 是「解構」頁的節點：name 是名稱，from 是接在哪些節點後面，text 是說明，也可以加 img。
  // text 留空的節點，線上不會顯示。
  videos: [
    {
      title: '友情方成四 Just 4 Fun',
      desc: '四位素不相識的男生，兩位台灣人、兩位外國人，一起走一趟兩天的旅行。擔任攝影與 DIT（拍攝現場的檔案管理）。',
      type: '實境節目',
      date: '2025-02',
      length: '59:18',
      youtube: 'https://www.youtube.com/watch?v=-xtezJU-TS0'
    },
    {
      title: '2023 輔仁大學水上運動會',
      desc: '輔仁大學影像傳播學系「進階影音節目企劃與製作」課程作品，2023。擔任後製。',
      type: '實境節目',
      date: '2023-06',
      length: '13:57',
      youtube: 'https://www.youtube.com/watch?v=RMTmJQGXrEA',
      nodes: [
        { name: '節目企劃', text: '' },
        { name: '岸上攝影', from: ['節目企劃'], text: '' },
        { name: '水下攝影', from: ['節目企劃'], text: '' },
        { name: '導播與收音', from: ['節目企劃'], text: '' },
        { name: '剪輯構思', from: ['岸上攝影', '水下攝影', '導播與收音'], text: '' },
        { name: '成品', from: ['剪輯構思'], text: '片長 13 分 57 秒。我在後製組。' }
      ]
    },
    {
      title: '一心一意',
      desc: '輔仁大學影像傳播學系 錄創B班第六組作品，2022。擔任場記與共同剪輯。',
      type: '紀錄片',
      date: '2022-06',
      length: '6:18',
      youtube: 'https://www.youtube.com/watch?v=xXsUYPmdkko',
      nodes: [
        { name: '題材', text: '' },
        { name: '企劃', from: ['題材'], text: '' },
        { name: '拍攝', from: ['企劃'], text: '' },
        { name: '場記', from: ['企劃'], text: '我在現場擔任場記。' },
        { name: '剪輯構思', from: ['拍攝', '場記'], text: '' },
        { name: '成品', from: ['剪輯構思'], text: '片長 6 分 18 秒，由我和一位組員共同剪輯。' }
      ]
    }
    // 新增影片時，在上一個 } 後面加逗號，再複製一段 { ... } 貼在這裡
  ],

  // ---- 穿越機影片（點桌上的穿越機後播放，只播第一支）----
  fpv: [
    // { title: '影片標題', desc: '在哪裡飛的', youtube: 'https://www.youtube.com/watch?v=xxxxxxxxxxx' }
  ],

  // ---- 自由探索時，飛近景點會跳出的介紹（id 對應場景裡的位置，不要改；名稱和文字可以改）----
  places: [
    { id: 'cafe', name: '海邊咖啡廳', text: '你的工作桌就在這扇長窗裡。白灰泥牆、雪松木格柵和清水模，深深的屋簷上種了一片草，晚上格柵會透出暖光。' },
    { id: 'tank', name: '沉睡戰車', text: '原型在金門歐厝沙灘，是一輛美製 M18 地獄貓驅逐戰車，據說曾經當作靶車。退潮時才會從沙裡露出來。' },
    { id: 'rails', name: '軌條砦', text: '把鐵軌斜插在水泥座上，成排朝向海面，用來阻擋登陸的船艇。金門的沙灘上還留著很多。' },
    { id: 'bunker', name: '岬角碉堡', text: '射口對著海面，頂上長滿了草。金門海岸線留有許多這樣的軍事據點。' },
    { id: 'granite', name: '花崗岩岬角', text: '金門島以花崗片麻岩為主，海浪把岬角磨成一顆顆渾圓的大石頭。' },
    { id: 'reef', name: '黑色礁石', text: '退潮後才看得到的平緩礁石，被海水染成深色，和淺黃的沙灘對比很明顯。' },
    { id: 'woods', name: '木麻黃防風林', text: '金門風大沙多，木麻黃是早年造林的主要樹種，在沙丘後面擋風固沙。' },
    { id: 'hill', name: '花崗岩山丘', text: '金門最高的太武山，就是一整座裸露的花崗岩。這座小丘照著它的樣子做，飛到山頂可以看見整座島。' },
    { id: 'village', name: '古厝聚落', text: '紅磚牆、花崗石牆基，屋脊兩端像燕子尾巴一樣翹起來，是金門常見的閩南古厝。晚上窗戶會亮燈。' },
    { id: 'islands', name: '海平面上的島', text: '金門離對岸很近，天氣好的時候，從海邊就看得到遠方的陸地和小島。' }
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