// 背景執行緒：算沙灘和海面的貼圖，不佔用畫面
import { landPix, seaPix } from './land.js?v=2';
const all = g => { for (;;) { const r = g.next(); if (r.done) return r.value } };
onmessage = e => { const [s] = all(seaPix()); postMessage({ sea: s }, [s.buffer]); const [d, sd] = all(landPix(e.data.small, e.data.sd)); postMessage({ land: d, sd }, [d.buffer]) };