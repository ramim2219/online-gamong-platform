import type { Ref } from "react";

// Game Over card for the bus game, drawn with the same pictures as its menu.
const IMG = "/games/bus-driving-3d/menu";

const CSS = `
.bgo{position:absolute;inset:0;z-index:40;container-type:size;display:flex;overflow:auto;color:#fff;text-align:center;
  font-family:"Trebuchet MS",system-ui,sans-serif;background:linear-gradient(#000a,#000c),url(${IMG}/menu_bg.jpg) center/cover}
.bgo-card{margin:auto;box-sizing:border-box;width:min(92cqw,430px);display:flex;flex-direction:column;align-items:center;gap:min(2.6cqh,14px);
  border:clamp(12px,3cqmin,28px) solid transparent;border-image:url(${IMG}/panel.png) 90 fill stretch;padding:4px 8px 16px}
.bgo h2{margin:0;font-size:clamp(20px,8cqmin,40px);font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:#ffc457;text-shadow:0 3px 6px #000}
.bgo-new{margin:0;font-weight:800;color:#ffe08a}
.bgo-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;align-self:stretch}
.bgo-stat{background:#15181ce6;border:3px solid #b9bfc6;border-bottom-color:#ffae2b;border-radius:12px;padding:min(1.8cqh,10px) 4px}
.bgo-stat span{display:block;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#cbd5e1}
.bgo-stat strong{display:block;font-size:clamp(18px,7cqmin,32px);font-variant-numeric:tabular-nums}
.bgo button{cursor:pointer;border:0;color:#fff;width:min(100%,250px);aspect-ratio:3.6;flex:none;padding:0 8px 4px;
  background:url(${IMG}/button.png) center/100% 100% no-repeat;font:700 clamp(13px,3.6cqmin,19px) "Trebuchet MS",system-ui,sans-serif;
  letter-spacing:.06em;text-transform:uppercase;text-shadow:0 2px 3px #000;transition:transform .12s,filter .12s}
.bgo button:hover,.bgo button:focus{background-image:url(${IMG}/button_hover.png);transform:scale(1.05);outline:none;filter:drop-shadow(0 0 10px #ffae2b99)}
.bgo button:active{transform:scale(.97)}
`;

interface BusGameOverProps {
  rootRef?: Ref<HTMLDivElement>;
  score: number;
  best: number;
  isNewBest?: boolean;
  onPlayAgain: () => void;
  onExitFullscreen?: () => void;
}

export default function BusGameOver({
  rootRef,
  score,
  best,
  isNewBest,
  onPlayAgain,
  onExitFullscreen,
}: BusGameOverProps) {
  return (
    <div className="bgo" ref={rootRef}>
      <style>{CSS}</style>
      <div className="bgo-card">
        <h2>Game Over</h2>
        {isNewBest && <p className="bgo-new">NEW HIGH SCORE!</p>}
        <div className="bgo-stats">
          <div className="bgo-stat">
            <span>Score</span>
            <strong>{score}</strong>
          </div>
          <div className="bgo-stat">
            <span>Best</span>
            <strong>{best}</strong>
          </div>
        </div>
        <button type="button" onClick={onPlayAgain}>
          Play Again
        </button>
        {onExitFullscreen && (
          <button type="button" onClick={onExitFullscreen}>
            Exit Fullscreen
          </button>
        )}
      </div>
    </div>
  );
}
