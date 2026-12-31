"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Wish } from "@/lib/wishes";

export default function WishPage() {
  const { token } = useParams<{ token: string }>();
  const [wish, setWish] = useState<Wish | null>(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  useEffect(() => { fetch(`/api/wishes/${token}`).then(async (r) => r.ok ? setWish(await r.json()) : setError((await r.json()).error)).catch(() => setError("This wish could not be loaded.")); }, [token]);
  if (error) return <main className="story error-story"><p>✳</p><h1>{error}</h1><a href="/">Make a new wish</a></main>;
  if (!wish) return <main className="story loading-story"><span className="lantern">♡</span><p>Unfolding something special…</p></main>;
  const scenes = [
    <><p className="kicker">A LITTLE MORE PERSONAL</p><p className="from">FROM {wish.senderName.toUpperCase()}</p><h1>Happy New Year,<br /><em>{wish.recipientName}.</em></h1><p className="story-copy">{wish.intro}</p></>,
    <><span className="lantern">♡</span><p className="kicker">A LIGHT FOR THE YEAR AHEAD</p><h2>Somewhere between<br />everyday moments<br />is a little magic.</h2></>,
    <><p className="kicker">A NOTE FOR YOU</p><h2>{wish.letter}</h2><p className="signature">With love,<br /><strong>{wish.senderName}</strong></p>{wish.ps && <p className="ps">P.S. {wish.ps}</p>}</>,
    <><p className="kicker">WHAT I PROMISE YOU IN {wish.year}</p><div className="promise-list">{wish.promises.map((promise, index) => <article className="promise" key={promise}><b>0{index + 1}</b><span>{promise}</span></article>)}</div></>,
    <><p className="kicker">MORE OF THESE, IN {wish.year}</p><div className="photo-stack">{wish.photos.length ? wish.photos.map((photo, index) => <img src={photo} alt={`${wish.recipientName} memory ${index + 1}`} key={photo} />) : <div className="photo-placeholder">Your memories will glow here.</div>}</div></>,
    <><p className="kicker">EVERY WISH, EVERY PROMISE,<br />EVERY DREAM, EVERY MOMENT…</p><h2>…and they all lead<br /><em>back to you.</em></h2></>,
    <><p className="kicker">A NEW PAGE</p><h1>You are my<br /><em>{wish.year}.</em></h1><p className="story-copy">{wish.finalMessage}</p><p className="made">Made with love by {wish.senderName} ✳</p><a className="story-link" href="/">Create your own wish</a></>,
  ];
  return <main className="story"><div className="story-orb orb-a" /><div className="story-orb orb-b" /><section className="scene" key={step}>{scenes[step]}</section><div className="story-controls"><span>{String(step + 1).padStart(2, "0")} / {String(scenes.length).padStart(2, "0")}</span>{step < scenes.length - 1 ? <button onClick={() => setStep(step + 1)}>Continue <span>↗</span></button> : <button onClick={() => setStep(0)}>Experience again <span>↻</span></button>}</div></main>;
}
