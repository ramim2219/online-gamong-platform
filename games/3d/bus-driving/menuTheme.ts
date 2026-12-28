// Change the colours, roundness or font here to restyle every game button.
export const MENU_CSS = `
.bm{--accent:#ffb627;--ink:#101722;--glass:rgba(16,23,34,.88);--round:14px;
  position:absolute;inset:0;pointer-events:none;z-index:20;color:#fff;font:600 15px "Trebuchet MS",system-ui,sans-serif}
.bm-score,.bm-pause,.bm-panel{position:absolute;background:var(--glass);border:2px solid #ffffff2e;border-radius:var(--round)}
.bm-score{top:10px;left:10px;padding:8px 16px;font-size:20px;font-variant-numeric:tabular-nums}
.bm button{pointer-events:auto;cursor:pointer;font:inherit;color:var(--ink);background:var(--accent);border:0;
  border-radius:var(--round);padding:9px 16px;box-shadow:0 4px 0 #a86f00}
.bm button:active{transform:translateY(3px);box-shadow:0 1px 0 #a86f00}
.bm button:focus-visible{outline:3px solid #fff}
.bm .bm-pause{top:10px;right:10px}
.bm-panel{left:50%;top:50%;transform:translate(-50%,-50%);width:min(320px,88%);max-height:94%;overflow:auto;
  padding:14px;pointer-events:auto;display:grid;gap:10px;text-align:center;box-sizing:border-box}
.bm-panel[hidden]{display:none}
.bm-text{white-space:pre-line;line-height:1.5}
`;
