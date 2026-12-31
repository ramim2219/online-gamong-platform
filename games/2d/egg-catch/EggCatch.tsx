"use client";
import { useRef } from "react";
export default function EggCatch(){
 const frame=useRef<HTMLIFrameElement>(null);
 return <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-surface"><div className="flex justify-end p-2"><button type="button" className="rounded border px-3 py-2" onClick={()=>{void frame.current?.requestFullscreen?.().catch(()=>{});}}>Fullscreen</button></div><iframe ref={frame} src="/games/egg-catch/index.html" title="Egg Catch" allow="fullscreen; autoplay" allowFullScreen className="block w-full aspect-video border-0" /></section>;
}
