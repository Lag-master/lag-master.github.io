// 內容或程式載入失敗時，顯示備用說明與作品連結
addEventListener('error', e => {
  if (!(e.target instanceof HTMLImageElement)) document.getElementById('err').hidden = false;
}, true);