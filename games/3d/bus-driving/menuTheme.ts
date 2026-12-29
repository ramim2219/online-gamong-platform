// Menu design. The pictures are in public/games/bus-driving-3d/menu/.
const IMG = "/games/bus-driving-3d/menu";

export const MENU_CSS = `
.bm{position:absolute;inset:0;container-type:size;pointer-events:none;z-index:20;color:#fff;
  font:600 15px "Trebuchet MS",system-ui,sans-serif}
.bm [hidden]{display:none!important}
.bm .btn{pointer-events:auto;cursor:pointer;border:0;padding:0 8px 4px;color:#fff;aspect-ratio:3.3;width:clamp(110px,22cqw,270px);
  background:url(${IMG}/button.png) center/100% 100% no-repeat;font:700 clamp(12px,1.8cqw,21px) "Trebuchet MS",system-ui,sans-serif;
  letter-spacing:.06em;text-transform:uppercase;text-shadow:0 2px 3px #000;transition:transform .12s,filter .12s}
.bm .btn:hover,.bm .btn:focus{background-image:url(${IMG}/button_hover.png);transform:scale(1.05);outline:none;
  filter:drop-shadow(0 0 10px #ffae2b99)}
.bm .btn:active{transform:scale(.97)}
.bm-score,.bm-pause{position:absolute;top:10px}
.bm-score{left:10px;padding:8px 18px;font-size:20px;font-variant-numeric:tabular-nums;background:#15181ce6;
  border:3px solid #b9bfc6;border-bottom-color:#ffae2b;border-radius:10px}
.bm .btn.bm-pause{right:10px;width:clamp(100px,11cqw,150px)}
.bm-home{position:absolute;inset:0;z-index:2;pointer-events:auto;
  background:linear-gradient(90deg,#000c,#0005 40%,#0001),url(${IMG}/menu_bg.jpg) center/cover}
.bm-logo{position:absolute;top:3cqh;left:50%;transform:translateX(-50%);width:min(66cqw,760px);max-height:18cqh;object-fit:contain}
.bm-list{position:absolute;left:5cqw;top:23cqh;bottom:3cqh;display:flex;flex-direction:column;justify-content:center;gap:1.6cqh}
.bm-list .btn{width:min(27cqw,49cqh,300px);min-width:130px}
.bm-pausebox,.bm-sheet{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);pointer-events:auto;box-sizing:border-box;
  border:clamp(14px,3.4cqmin,30px) solid transparent;border-image:url(${IMG}/panel.png) 90 fill stretch}
.bm-pausebox{z-index:3;max-height:96%;overflow:auto;padding:6px;display:grid;grid-template-columns:auto auto;gap:8px;text-align:center}
.bm-pausebox h2{grid-column:1/-1;margin:0;font-size:clamp(15px,2.4cqw,26px)}
.bm-sheet{z-index:4;width:min(94%,760px);height:min(94%,540px);padding:4px 10px;display:flex;flex-direction:column;align-items:center;gap:8px}
.bm-sheet h2{margin:0;color:#ffc457;font-size:clamp(16px,2.8cqw,28px)}
.bm-body{flex:1;align-self:stretch;overflow:auto;line-height:1.5;font-weight:400;font-size:clamp(12px,1.6cqw,17px);touch-action:pan-y}
.bm-body h3{margin:10px 0 2px;color:#ffc457}
.bm-body p{margin:0 0 4px}
.bm-sheet .btn{width:clamp(110px,18cqw,190px);flex:none}
`;
