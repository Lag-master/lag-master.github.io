// 內容或程式載入失敗時，顯示備用說明與作品連結；程式載入前先放一張底圖
document.documentElement.classList.add('loading');
addEventListener('error', e => {
  if (!(e.target instanceof HTMLImageElement)) document.getElementById('err').hidden = false;
}, true);