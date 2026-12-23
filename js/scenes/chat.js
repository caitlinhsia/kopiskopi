// Group Chat: the lyrics as a phone you're texting on, and it never sits
// still. Verses open threads with different people (both sides sing, with
// typing dots, typos, receipts, tapbacks, voice notes and cover photos), or
// scroll the inbox and push in on a contact whose name IS the line before
// opening it. Choruses go to the group chat, everyone firing lines at once,
// or the phone locks and the lines buzz in as notifications. The camera
// drifts, tilts and zooms into whatever matters, and on wide screens the
// loud lines echo big beside the phone. Now and then it leaves Messages
// for a contact card, a call ringing in, a shared playlist or the camera
// roll, each with the line in it.
import { el, css, anim, rand, pick, chance, shuffle, clamp, sequencer, svg, fitRows, fontReady, useFonts, songBits, paper, tape, tornPath, cutPath } from './lib.js';
import { coversFor, GRADES } from './art.js';

css('chat', `
.sc-chat { overflow: hidden; display: grid; place-items: center; font-family: -apple-system, 'SF Pro Text', 'Inter Tight', 'Helvetica Neue', Arial, sans-serif;
  background: radial-gradient(ellipse 70% 55% at 50% 0%, rgba(255,222,180,.2), transparent 70%), radial-gradient(ellipse at 50% 40%, color-mix(in srgb, var(--accent) 30%, #0d0b0c), #040304 72%); }
.sc-chat .desk { position: absolute; left: -10%; right: -10%; bottom: -30%; height: 60%; background: radial-gradient(ellipse at 50% 0%, rgba(255,255,255,.06), transparent 60%); transform: perspective(800px) rotateX(60deg); }
.sc-chat .phone { position: relative; width: var(--w); height: var(--h); border-radius: calc(var(--w) * .14); padding: calc(var(--w) * .028);
  background: linear-gradient(145deg, #3a3a3e, #121214 40%, #2a2a2e);
  box-shadow: 0 0 0 1px #4a4a50, inset 0 0 0 2px #0a0a0b, 0 calc(var(--w) * .1) calc(var(--w) * .25) rgba(0,0,0,.75), 0 calc(var(--w) * .02) calc(var(--w) * .04) rgba(0,0,0,.5),
    0 0 60px color-mix(in srgb, var(--accent) 12%, transparent); }
/* the glow that swells with the beat: its own layer, so only its opacity changes each frame */
.sc-chat .phone > .glow { position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; opacity: 0; will-change: opacity;
  box-shadow: 0 0 160px color-mix(in srgb, var(--accent) 42%, transparent); }
.sc-chat .sbtn { position: absolute; width: 3px; background: #2a2a2e; border-radius: 2px; }
.sc-chat .screen { position: relative; height: 100%; border-radius: calc(var(--w) * .115); overflow: hidden; background: #000; display: flex; flex-direction: column; --fs: calc(var(--w) * .066); font-size: var(--fs); }
.sc-chat .shine { position: absolute; inset: 0; pointer-events: none; z-index: 9; background: linear-gradient(125deg, rgba(255,255,255,.07), transparent 30%, transparent 70%, rgba(255,255,255,.03)); }
.sc-chat .island { position: absolute; top: calc(var(--w) * .03); left: 50%; width: 32%; height: calc(var(--w) * .085); background: #000; border-radius: 99px; translate: -50% 0; z-index: 8; }
.sc-chat .sbar { z-index: 8 !important; display: flex; justify-content: space-between; align-items: center; padding: calc(var(--w) * .035) calc(var(--w) * .09) 0; height: calc(var(--w) * .14); align-items: flex-start; color: #fff; font-weight: 600; font-size: calc(var(--w) * .04); position: relative; z-index: 7; }
.sc-chat .sbar svg { height: calc(var(--w) * .033); fill: #fff; }
.sc-chat .sbar .r { display: flex; gap: calc(var(--w) * .014); align-items: center; }
.sc-chat .head { position: relative; z-index: 6; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: calc(var(--w) * .01) calc(var(--w) * .035) calc(var(--w) * .025);
  background: rgba(22,22,24,.94); border-bottom: 1px solid rgba(255,255,255,.08); }
.sc-chat .back { display: flex; align-items: center; gap: 4px; color: #14a3a0; font-size: calc(var(--w) * .042); }
.sc-chat .back svg { height: calc(var(--w) * .05); stroke: #14a3a0; fill: none; stroke-width: 2.6; stroke-linecap: round; stroke-linejoin: round; }
.sc-chat .back b { background: #0b6f6d; color: #fff; border-radius: 99px; padding: 0 .45em; font-size: .8em; font-weight: 600; line-height: 1.5; }
.sc-chat .mid { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.sc-chat .avatar { width: calc(var(--w) * .13); aspect-ratio: 1; border-radius: 50%; background: #555 center / cover; box-shadow: 0 0 0 1px rgba(255,255,255,.08); display: grid; place-items: center; color: #fff; font-weight: 600; font-size: calc(var(--w) * .05); letter-spacing: -.02em; }
.sc-chat .who { color: #fff; font-size: calc(var(--w) * .032); display: flex; align-items: center; gap: 2px; white-space: nowrap; max-width: 40vw; overflow: hidden; text-overflow: ellipsis; }
.sc-chat .who svg { height: .8em; stroke: #8e8e93; fill: none; stroke-width: 3; }
.sc-chat .cam { justify-self: end; height: calc(var(--w) * .055); stroke: #14a3a0; fill: none; stroke-width: 1.8; stroke-linejoin: round; }
.sc-chat .lists { position: relative; flex: 1; min-height: 0; }
.sc-chat .list { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: flex-end; padding: 0 calc(var(--w) * .04) calc(var(--w) * .02); overflow: hidden; }
.sc-chat .row { display: flex; flex-direction: column; margin-top: calc(var(--w) * .012); }
.sc-chat .row.new { margin-top: calc(var(--w) * .035); }
.sc-chat .row.me { align-items: flex-end; } .sc-chat .row.in { align-items: flex-start; }
.sc-chat .msg { position: relative; max-width: 76%; padding: .38em .7em .42em; border-radius: 1.05em; line-height: 1.26; letter-spacing: -.012em; word-wrap: break-word; }
.sc-chat .in .msg { background: #262629; color: #fff; }
.sc-chat .me .msg { background: linear-gradient(#0e7f7c, #0b6f6d); background-attachment: fixed; color: #fff; }
.sc-chat .msg.tail::before, .sc-chat .msg.tail::after { content: ''; position: absolute; bottom: 0; height: 1.05em; }
.sc-chat .me .msg.tail::before { right: -.42em; width: 1em; background: #0b6f6d; border-bottom-left-radius: .9em .7em; }
.sc-chat .me .msg.tail::after { right: -.68em; width: .68em; background: #000; border-bottom-left-radius: .55em; }
.sc-chat .in .msg.tail::before { left: -.42em; width: 1em; background: #262629; border-bottom-right-radius: .9em .7em; }
.sc-chat .in .msg.tail::after { left: -.68em; width: .68em; background: #000; border-bottom-right-radius: .55em; }
.sc-chat .msg.kk-lyric { display: block; overflow: visible; text-align: left; }
.sc-chat .msg .lw { display: inline; white-space: normal; transition: opacity .2s; }
.sc-chat .msg .lw.wait { opacity: 0; transform: translateY(.18em) scale(.92); }
.sc-chat .msg.lead { font-size: 1.3em; font-weight: 600; letter-spacing: -.02em; line-height: 1.16; max-width: 84%; }
.sc-chat .msg.lead.f-hand { font-size: 1.62em; } .sc-chat .msg.lead.f-type { font-weight: 400; } .sc-chat .msg.lead.f-serif { font-weight: 600; }
.sc-chat .msg.was { opacity: .5; transition: opacity .6s; }
.sc-chat .msg.old.pic { width: 46%; }
.sc-chat .msg.big { background: none !important; font-size: 2.4em; padding: 0; line-height: 1.1; }
.sc-chat .msg.big::before, .sc-chat .msg.big::after { display: none; }
.sc-chat .msg.pic { padding: 0; overflow: hidden; width: 58%; aspect-ratio: 1; background-color: #222 !important; background-size: cover; background-position: center; border-radius: 1em; }
.sc-chat .stamp { align-self: center; color: #8e8e93; font-size: .62em; margin: 1.1em 0 .3em; } .sc-chat .stamp b { font-weight: 600; }
.sc-chat .rcpt { color: #8e8e93; font-size: .58em; margin: .25em .2em 0; }
.sc-chat .tap { position: absolute; top: -1.05em; display: grid; place-items: center; width: 1.7em; height: 1.45em; border-radius: 99px; background: #3a3a3c; border: 2.5px solid #000; color: #fff; font-weight: 800; font-size: .72em; }
.sc-chat .in .tap { right: -1.1em; } .sc-chat .me .tap { left: -1.1em; background: #0b6f6d; }
.sc-chat .tap svg { width: 62%; height: 62%; fill: currentColor; }
.sc-chat .tap.heart { color: #ff375f; } .sc-chat .me .tap.heart { color: #fff; }
.sc-chat .dots { display: flex; gap: .26em; padding: .62em .8em; }
.sc-chat .dots i { width: .42em; height: .42em; border-radius: 50%; background: #8e8e93; animation: chat-dot 1.2s infinite; }
.sc-chat .dots i:nth-child(2) { animation-delay: .16s; } .sc-chat .dots i:nth-child(3) { animation-delay: .32s; }
@keyframes chat-dot { 0%, 60%, 100% { opacity: .35; transform: none; } 30% { opacity: 1; transform: translateY(-.12em); } }
.sc-chat .voice { display: flex; align-items: center; gap: .45em; padding: .5em .75em; min-width: 9em; }
.sc-chat .voice svg.pl { width: .9em; height: .9em; fill: #fff; flex: none; }
.sc-chat .voice .bars { display: flex; align-items: center; gap: .1em; height: 1.3em; flex: 1; }
.sc-chat .voice .bars i { width: .14em; border-radius: 1em; background: rgba(255,255,255,.38); }
.sc-chat .voice .bars i.on { background: #fff; }
.sc-chat .voice span { font-size: .6em; font-variant-numeric: tabular-nums; opacity: .8; }
.sc-chat .compose { position: relative; z-index: 6; display: flex; align-items: center; gap: calc(var(--w) * .022); padding: calc(var(--w) * .02) calc(var(--w) * .035) calc(var(--w) * .03); background: rgba(22,22,24,.96); }
.sc-chat .plus { width: calc(var(--w) * .075); aspect-ratio: 1; border-radius: 50%; background: #2c2c2e; display: grid; place-items: center; flex: none; }
.sc-chat .plus svg { width: 50%; stroke: #a1a1a6; stroke-width: 2.4; stroke-linecap: round; }
.sc-chat .fld { flex: 1; display: flex; align-items: center; min-height: calc(var(--w) * .085); border: 1px solid #3a3a3c; border-radius: 99px; padding: calc(var(--w) * .012) calc(var(--w) * .012) calc(var(--w) * .012) calc(var(--w) * .035); color: #fff; font-size: .8em; gap: 6px; }
.sc-chat .fld .t { flex: 1; min-width: 0; line-height: 1.25; }
.sc-chat .fld .t:empty::before { content: 'Message'; color: #6b6b70; }
.sc-chat .fld .caret { display: inline-block; width: 2px; height: 1.05em; background: #14a3a0; vertical-align: -.15em; margin-left: 1px; animation: chat-caret 1s steps(1) infinite; }
@keyframes chat-caret { 50% { opacity: 0; } }
.sc-chat .send { width: calc(var(--w) * .066); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; flex: none; transition: background .15s, transform .15s; }
.sc-chat .send svg { width: 56%; stroke: #8e8e93; fill: none; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; }
.sc-chat .send.ready { background: #0b6f6d; } .sc-chat .send.ready svg { stroke: #fff; }
.sc-chat .kb { position: relative; z-index: 6; height: 0; overflow: hidden; background: #2b2b2d; transition: height .32s cubic-bezier(.2,.8,.2,1); }
.sc-chat.typing .kb { height: var(--kbh); }
.sc-chat .kb .rows { padding: calc(var(--w) * .025) calc(var(--w) * .01); display: flex; flex-direction: column; gap: calc(var(--w) * .025); }
.sc-chat .kb .r { display: flex; justify-content: center; gap: calc(var(--w) * .013); }
.sc-chat .kb i { font-style: normal; width: calc(var(--w) * .081); height: calc(var(--w) * .105); border-radius: 5px; background: #6b6b6f; color: #fff; display: grid; place-items: center; font-size: calc(var(--w) * .045); box-shadow: 0 1px 0 #111; transition: background .08s, transform .08s; }
.sc-chat .kb i.w { width: auto; flex: 1; max-width: 50%; font-size: calc(var(--w) * .036); }
.sc-chat .kb i.f { background: #4a4a4d; width: calc(var(--w) * .12); }
.sc-chat .kb i.hit { background: #a5a5aa; transform: translateY(-14%) scale(1.15); }
.sc-chat .home { height: 4px; width: 34%; margin: calc(var(--w) * .02) auto calc(var(--w) * .02); border-radius: 9px; background: #fff; opacity: .85; }
.sc-chat .phone { transition: translate 1.4s cubic-bezier(.22,1,.36,1), rotate 1.4s cubic-bezier(.22,1,.36,1), scale 1.4s cubic-bezier(.22,1,.36,1), transform-origin 1.4s cubic-bezier(.22,1,.36,1); }
.sc-chat .me .msg.sms { background: linear-gradient(#36c95a, #2bb24c); } .sc-chat .me .msg.sms.tail::before { background: #2bb24c; }
.sc-chat .msg .lw.hero:not(.wait) { font-style: italic; }
.sc-chat .msg.f-round { font-family: 'Fredoka', sans-serif; font-weight: 500; letter-spacing: 0; }
.sc-chat .msg.f-serif { font-family: 'Playfair Display', serif; font-style: italic; letter-spacing: 0; }
.sc-chat .msg.ink .lw.wait { filter: blur(.28em); opacity: .9; }
.sc-chat .msg.ink .lw { transition: filter .5s, opacity .2s; }
.sc-chat .fx { align-self: center; font-size: .5em; color: #8e8e93; margin-top: .3em; }
@media (prefers-reduced-motion: reduce) { .sc-chat .kb { transition: none; } .sc-chat .dots i { animation: none; opacity: .7; } }

.sc-chat .thread { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; background: #000; }
.sc-chat .from { color: #8e8e93; font-size: .58em; margin: 0 0 .2em .95em; font-weight: 500; }
.sc-chat .row.in.grp { padding-left: 1.55em; position: relative; }
.sc-chat .row.in.grp .mini { position: absolute; left: 0; bottom: 0; width: 1.3em; aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; font-size: .62em; font-weight: 700; color: #fff; }
.sc-chat .ib { position: absolute; left: 0; right: 0; bottom: 0; top: calc(var(--w) * .14); z-index: 6; background: #000; display: flex; flex-direction: column; color: #fff; }
.sc-chat .ib-top { display: flex; justify-content: space-between; padding: calc(var(--w) * .01) calc(var(--w) * .05); color: #14a3a0; font-size: .72em; }
.sc-chat .ib h2 { margin: .1em 0 .25em; padding: 0 calc(var(--w) * .05); font-size: 1.45em; font-weight: 700; letter-spacing: -.02em; }
.sc-chat .ib-search { margin: 0 calc(var(--w) * .05) .5em; padding: .32em .6em; border-radius: .6em; background: #1c1c1e; color: #6b6b70; font-size: .7em; }
.sc-chat .ib-rows { position: relative; flex: 1; overflow: hidden; }
.sc-chat .ib-track { position: absolute; left: 0; right: 0; top: 0; }
.sc-chat .ib-row { position: relative; display: grid; grid-template-columns: auto 1fr; gap: .55em; align-items: center; padding: .5em calc(var(--w) * .05) .5em calc(var(--w) * .065); transition: background .25s; }
.sc-chat .ib-row::after { content: ''; position: absolute; left: calc(var(--w) * .2); right: 0; bottom: 0; height: 1px; background: rgba(255,255,255,.09); }
.sc-chat .ib-row .avatar { width: calc(var(--w) * .12); }
.sc-chat .ib-row.unread::before { content: ''; position: absolute; left: calc(var(--w) * .018); top: 50%; width: .42em; height: .42em; margin-top: -.21em; border-radius: 50%; background: #14a3a0; }
.sc-chat .ib-txt { min-width: 0; }
.sc-chat .ib-l1 { display: flex; justify-content: space-between; gap: .4em; align-items: baseline; }
.sc-chat .ib-name { font-weight: 600; font-size: .8em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-chat .ib-time { color: #8e8e93; font-size: .6em; flex: none; }
.sc-chat .ib-prev { color: #8e8e93; font-size: .68em; line-height: 1.25; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.sc-chat .ib-row.star { background: #1c1c1e; }
.sc-chat .ib-row.star .ib-name { white-space: normal; font-size: .95em; line-height: 1.15; }
.sc-chat .ib-row.star .ib-prev { color: #d1d1d6; -webkit-line-clamp: 3; }
.sc-chat .ib-row.star.tap { background: #2c2c2e; }
.sc-chat .ib-row .lw.wait { opacity: 0; }
.sc-chat .lock { position: absolute; inset: 0; z-index: 7; overflow: hidden; color: #fff; display: flex; flex-direction: column; align-items: center; }
.sc-chat .lk-bg { position: absolute; inset: -10%; background: #222 center / cover; filter: blur(10px) saturate(1.3) brightness(.62); transform: scale(1.1); }
.sc-chat .lk-dim { position: absolute; inset: 0; background: linear-gradient(rgba(0,0,0,.12), rgba(0,0,0,.05) 40%, rgba(0,0,0,.45)); }
.sc-chat .lk-date { position: relative; margin-top: calc(var(--w) * .2); font-size: .74em; font-weight: 600; opacity: .9; }
.sc-chat .lk-time { position: relative; font-size: 3.6em; font-weight: 700; line-height: 1; letter-spacing: -.03em; font-family: 'Inter Tight', -apple-system, sans-serif; text-shadow: 0 2px 20px rgba(0,0,0,.25); }
.sc-chat .lk-notes { position: relative; width: 92%; margin-top: auto; margin-bottom: calc(var(--w) * .32); display: flex; flex-direction: column; gap: .35em; }
.sc-chat .note { display: grid; grid-template-columns: auto 1fr; gap: .5em; padding: .55em .65em; border-radius: 1em; background: rgba(48,48,52,.62); backdrop-filter: blur(18px) saturate(1.4); -webkit-backdrop-filter: blur(18px) saturate(1.4); box-shadow: 0 4px 18px rgba(0,0,0,.25); font-size: .8em; transform-origin: 50% 0; transition: scale .4s, opacity .4s, margin .4s; }
.sc-chat .note .ic { width: 1.9em; aspect-ratio: 1; border-radius: .48em; background: linear-gradient(#5ff777, #23c43f); display: grid; place-items: center; }
.sc-chat .note .ic svg { width: 64%; fill: #fff; }
.sc-chat .note .nh { display: flex; justify-content: space-between; gap: .4em; font-weight: 600; font-size: .86em; }
.sc-chat .note .nh span { color: rgba(255,255,255,.55); font-weight: 400; flex: none; }
.sc-chat .note .nb { line-height: 1.24; margin-top: .08em; }
.sc-chat .note.lyr .nb { font-size: 1.42em; font-weight: 600; line-height: 1.16; letter-spacing: -.01em; margin-top: .18em; } /* the line, not the chatter around it, reads first */
/* a lyric on the lock screen: the clock steps back and the line is the biggest thing on the phone */
.sc-chat .lk-time, .sc-chat .lk-date { transition: font-size .5s cubic-bezier(.3,.8,.2,1), opacity .5s; }
.sc-chat .lock:has(.note.lyr) .lk-time { font-size: 2.3em; opacity: .85; }
.sc-chat .lock:has(.note.lyr) .lk-date { opacity: .6; }
.sc-chat .lock:has(.note.lyr) .lk-notes { width: 94%; margin-bottom: calc(var(--w) * .26); }
.sc-chat .note.lyr { padding: .7em .8em .8em; }
.sc-chat .lock .note.lyr .nb { font-size: 2em; line-height: 1.1; text-wrap: balance; }
.sc-chat .note.lyr .nb > b { display: block; font-size: .6em; font-weight: 600; opacity: .7; margin-bottom: .1em; }
.sc-chat .note .nb .lw.wait { opacity: 0; }
.sc-chat .note.old { opacity: .55; scale: .95; }
.sc-chat .note { position: relative; z-index: 3; }
.sc-chat .note.old { z-index: 2; }
/* the stack behind: only its edge peeks out under the one above, its words hidden so they never show through */
.sc-chat .note.older { z-index: 1; opacity: .3; scale: .9; margin-top: -2.6em; }
.sc-chat .note.older > * { visibility: hidden; }
.sc-chat .lk-foot { position: absolute; left: 10%; right: 10%; bottom: calc(var(--w) * .09); display: flex; justify-content: space-between; }
.sc-chat .lk-foot i { width: calc(var(--w) * .12); aspect-ratio: 1; border-radius: 50%; background: rgba(40,40,44,.55); backdrop-filter: blur(10px); }
.sc-chat .lk-bar { position: absolute; bottom: calc(var(--w) * .025); left: 33%; width: 34%; height: 4px; border-radius: 9px; background: #fff; }
.sc-chat .lock.dark .lk-bg, .sc-chat .lock.dark .lk-dim, .sc-chat .lock.dark > *:not(.lk-black) { opacity: 0; }
.sc-chat .lk-black { position: absolute; inset: 0; background: #000; opacity: 0; transition: opacity .5s; pointer-events: none; }
.sc-chat .lock.dark .lk-black { opacity: 1; }
.sc-chat .echo { position: absolute; z-index: 0; font: 400 40px / .95 'Archivo Black', sans-serif; text-transform: uppercase; letter-spacing: -.02em; color: transparent; -webkit-text-stroke: 1.5px color-mix(in srgb, var(--accent) 70%, #fff); opacity: .0; pointer-events: none; }
.sc-chat .echo .lw { transition: color .25s, opacity .16s; } .sc-chat .echo .lw.wait { opacity: 0; } .sc-chat .echo .lw:not(.wait) { color: color-mix(in srgb, var(--accent) 45%, transparent); }
.sc-chat .phone { z-index: 1; }
@media (prefers-reduced-motion: reduce) { .sc-chat .phone { transition: none; } .sc-chat .note { transition: none; } }

.sc-chat .kb .sug { display: flex; height: calc(var(--w) * .085); align-items: center; border-bottom: 1px solid rgba(255,255,255,.06); }
.sc-chat .kb .sug span { flex: 1; text-align: center; color: #fff; font-size: calc(var(--w) * .038); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding: .2em 4px; border-radius: 6px; transition: background .1s; }
.sc-chat .kb .sug span + span { border-left: 1px solid rgba(255,255,255,.12); }
.sc-chat .kb .sug span.hit { background: #6b6b6f; }
.sc-chat .kb .emo { display: none; grid-template-columns: repeat(8, 1fr); gap: calc(var(--w) * .012); padding: calc(var(--w) * .02) calc(var(--w) * .03); }
.sc-chat .kb .emo i { width: auto; height: calc(var(--w) * .09); background: none; box-shadow: none; font-size: calc(var(--w) * .062); border-radius: 8px; }
.sc-chat .kb .emo i.hit { background: #5a5a5e; transform: scale(1.35); }
.sc-chat .kb .emo b { grid-column: 1 / -1; font-size: calc(var(--w) * .03); font-weight: 600; color: #8e8e93; text-transform: uppercase; letter-spacing: .04em; }
.sc-chat.emoji .kb .rows { display: none; } .sc-chat.emoji .kb .emo { display: grid; }
.sc-chat .qt { max-width: 70%; font-size: .66em; color: #c7c7cc; padding: .35em .7em; border-radius: .9em; border: 1px solid #3a3a3c; margin-bottom: .2em; line-height: 1.25; opacity: .85; }
.sc-chat .qt::before { content: '↩ '; color: #8e8e93; }
.sc-chat .msg.link { padding: 0; overflow: hidden; width: 66%; background: #262629 !important; border-radius: 1em; }
.sc-chat .msg.link .im { aspect-ratio: 1.9; background: #333 center / cover; }
.sc-chat .msg.link .lt { padding: .45em .7em .55em; }
.sc-chat .msg.link .lt b { display: block; font-size: .78em; line-height: 1.2; font-weight: 600; }
.sc-chat .msg.link .lt span { color: #8e8e93; font-size: .6em; }
.sc-chat .avatar.emo { font-size: calc(var(--w) * .07); }
.sc-chat .ib-pins { display: grid; grid-template-columns: repeat(3, 1fr); gap: .6em .3em; padding: .4em calc(var(--w) * .05) .5em; }
.sc-chat .pin { display: flex; flex-direction: column; align-items: center; gap: .25em; position: relative; min-width: 0; }
.sc-chat .pin .avatar { width: calc(var(--w) * .17); font-size: calc(var(--w) * .065); }
.sc-chat .pin > span { font-size: .56em; color: #d1d1d6; max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-chat .pin .bub { position: absolute; top: -.5em; left: 50%; max-width: 110%; background: #3a3a3c; color: #fff; font-size: .48em; padding: .2em .5em; border-radius: .8em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-chat .pin .badge { position: absolute; top: 0; right: 16%; width: .55em; height: .55em; border-radius: 50%; background: #14a3a0; border: 2px solid #000; }
.sc-chat .app { position: absolute; inset: 0; z-index: 6; background: #000; color: #fff; display: flex; flex-direction: column; overflow: hidden; padding-top: calc(var(--w) * .14); }
.sc-chat .app .lw.wait { opacity: 0; }
.sc-chat .ap-top { display: flex; justify-content: space-between; padding: .2em calc(var(--w) * .05); color: #14a3a0; font-size: .72em; }
.sc-chat .app.card { background: linear-gradient(#2c2c30, #000 45%); }
.sc-chat .cd-av { align-self: center; width: calc(var(--w) * .28); aspect-ratio: 1; border-radius: 50%; background: #555 center / cover; display: grid; place-items: center; font-size: calc(var(--w) * .11); font-weight: 600; margin-top: .2em; box-shadow: 0 6px 24px rgba(0,0,0,.4); flex: none; }
.sc-chat .cd-name { text-align: center; font-size: 1.3em; font-weight: 700; letter-spacing: -.02em; line-height: 1.12; padding: .3em .6em .1em; }
.sc-chat .cd-sub { text-align: center; color: #8e8e93; font-size: .62em; }
.sc-chat .cd-acts { display: flex; justify-content: center; gap: .45em; padding: .6em .5em; }
.sc-chat .cd-acts div { width: 21%; background: #1c1c1e; border-radius: .7em; padding: .45em 0 .35em; display: flex; flex-direction: column; align-items: center; gap: .2em; color: #14a3a0; font-size: .52em; }
.sc-chat .cd-acts svg { width: 1.9em; height: 1.9em; fill: #14a3a0; }
.sc-chat .cd-f { margin: 0 calc(var(--w) * .05) .4em; background: #1c1c1e; border-radius: .7em; padding: .42em .7em; transition: box-shadow .25s; }
.sc-chat .cd-f small { display: block; color: #8e8e93; font-size: .56em; margin-bottom: .12em; }
.sc-chat .cd-f div { font-size: .76em; line-height: 1.25; }
.sc-chat .cd-f.lyr div { font-size: .95em; font-weight: 600; }
.sc-chat .cd-f.on { box-shadow: inset 0 0 0 1.5px #14a3a0; }
.sc-chat .app.call { background: #111; align-items: center; text-align: center; }
.sc-chat .cl-bg { position: absolute; inset: -10%; background: #333 center / cover; filter: blur(22px) brightness(.42) saturate(1.3); transform: scale(1.1); }
.sc-chat .app.call > *:not(.cl-bg) { position: relative; }
.sc-chat .cl-kind { margin-top: 1em; font-size: .66em; color: rgba(255,255,255,.72); font-variant-numeric: tabular-nums; }
.sc-chat .cl-name { font-weight: 500; letter-spacing: -.02em; line-height: 1.1; padding: .2em .5em; }
.sc-chat .cl-sub { font-size: .66em; color: rgba(255,255,255,.65); line-height: 1.3; }
.sc-chat .cl-av { width: calc(var(--w) * .22); aspect-ratio: 1; border-radius: 50%; background: #555 center / cover; margin-top: .8em; display: grid; place-items: center; font-weight: 600; font-size: calc(var(--w) * .085); }
.sc-chat .cl-mini { display: flex; gap: 30%; justify-content: center; width: 100%; margin-top: auto; font-size: .56em; }
.sc-chat .cl-mini div { display: flex; flex-direction: column; align-items: center; gap: .3em; }
.sc-chat .cl-mini i { width: 2.6em; height: 2.6em; border-radius: 50%; background: rgba(255,255,255,.18); display: grid; place-items: center; font-style: normal; font-size: 1.1em; }
.sc-chat .cl-btns { display: flex; justify-content: space-around; width: 86%; margin: 1em 0 calc(var(--w) * .2); }
.sc-chat .cl-btns div { display: flex; flex-direction: column; align-items: center; gap: .3em; font-size: .56em; }
.sc-chat .cl-btns b { width: calc(var(--w) * .17); aspect-ratio: 1; border-radius: 50%; display: grid; place-items: center; }
.sc-chat .cl-btns svg { width: 46%; fill: #fff; }
.sc-chat .cl-btns .no b { background: #ff3b30; } .sc-chat .cl-btns .no svg { transform: rotate(135deg); }
.sc-chat .cl-btns .yes b { background: #30d158; animation: chat-ring 1.1s ease-in-out infinite; }
@keyframes chat-ring { 0%, 100% { box-shadow: 0 0 0 0 rgba(48,209,88,.6); } 50% { box-shadow: 0 0 0 .6em rgba(48,209,88,0); } }
.sc-chat .app.call.live .yes, .sc-chat .app.call.live .cl-mini { display: none; } .sc-chat .app.call.live .cl-btns { justify-content: center; }
.sc-chat .app.plist { background: linear-gradient(color-mix(in srgb, var(--accent) 45%, #121212), #121212 42%); padding-left: calc(var(--w) * .05); padding-right: calc(var(--w) * .05); }
.sc-chat .pl-hd { display: flex; gap: .7em; align-items: flex-end; margin: .5em 0 .6em; }
.sc-chat .pl-art { width: 36%; aspect-ratio: 1; display: grid; grid-template-columns: 1fr 1fr; box-shadow: 0 8px 24px rgba(0,0,0,.5); flex: none; overflow: hidden; }
.sc-chat .pl-art i { background: #333 center / cover; }
.sc-chat .pl-hd h4 { margin: 0; font-size: 1.05em; line-height: 1.1; font-weight: 800; letter-spacing: -.02em; }
.sc-chat .pl-hd small { display: block; color: rgba(255,255,255,.65); font-size: .56em; margin-top: .3em; }
.sc-chat .pl-ctl { display: flex; align-items: center; justify-content: space-between; margin-bottom: .4em; color: #b3b3b3; font-size: .7em; }
.sc-chat .pl-ctl b { width: 2.4em; height: 2.4em; border-radius: 50%; background: color-mix(in srgb, var(--accent) 80%, #fff); display: grid; place-items: center; color: #000; }
.sc-chat .pl-row { display: grid; grid-template-columns: auto 1fr auto; gap: .55em; align-items: center; padding: .3em 0; }
.sc-chat .pl-row > i { width: 2.3em; aspect-ratio: 1; background: #333 center / cover; border-radius: 3px; }
.sc-chat .pl-row b { display: block; font-weight: 500; font-size: .74em; line-height: 1.2; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-chat .pl-row .pl-sub { color: #a7a7a7; font-size: .56em; }
.sc-chat .pl-row em { font-style: normal; color: #a7a7a7; font-size: .56em; }
.sc-chat .pl-row.now { background: rgba(255,255,255,.07); border-radius: .4em; margin: .2em -.4em 0; padding: .4em; }
.sc-chat .pl-row.now b { color: color-mix(in srgb, var(--accent) 60%, #fff); white-space: normal; font-size: .95em; font-weight: 700; }
.sc-chat .eqi { display: inline-flex; gap: 2px; align-items: flex-end; height: .9em; margin-right: .35em; vertical-align: -.1em; color: color-mix(in srgb, var(--accent) 60%, #fff); }
.sc-chat .eqi u { width: 3px; background: currentColor; text-decoration: none; animation: chat-eq .8s ease-in-out infinite; }
.sc-chat .eqi u:nth-child(2) { animation-delay: -.3s; } .sc-chat .eqi u:nth-child(3) { animation-delay: -.55s; }
@keyframes chat-eq { 0%, 100% { height: 25%; } 50% { height: 100%; } }
.sc-chat .ph-hd { display: flex; justify-content: space-between; align-items: baseline; padding: .2em calc(var(--w) * .04) .4em; }
.sc-chat .ph-hd b { font-size: 1.2em; font-weight: 700; } .sc-chat .ph-hd span { color: #14a3a0; font-size: .66em; }
.sc-chat .ph-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; }
.sc-chat .ph-grid i { aspect-ratio: 1; background: #222 center / cover; transition: outline-color .2s; outline: 3px solid transparent; outline-offset: -3px; }
.sc-chat .ph-grid i.on { outline-color: #14a3a0; }
.sc-chat .ph-view { position: absolute; inset: 0; background: #000; display: flex; flex-direction: column; justify-content: center; padding-top: calc(var(--w) * .14); }
.sc-chat .ph-img { width: 100%; aspect-ratio: 1; background: #222 center / cover; }
.sc-chat .ph-cap { padding: .7em calc(var(--w) * .06); font-size: 1em; line-height: 1.25; font-weight: 500; }
.sc-chat .ph-cap small { display: block; color: #8e8e93; font-size: .56em; margin-bottom: .3em; font-weight: 400; }
.sc-chat .ph-meta { position: absolute; top: calc(var(--w) * .16); left: 0; right: 0; text-align: center; font-size: .6em; color: #d1d1d6; }
.sc-chat .echo.solid { -webkit-text-stroke: 0; } .sc-chat .echo.solid .lw.wait { color: rgba(255,255,255,.42); } .sc-chat .echo.solid .lw:not(.wait) { color: #fff; }
.sc-chat .echo.tint { -webkit-text-stroke: 0; } .sc-chat .echo.tint .lw.wait { color: rgba(255,255,255,.42); } .sc-chat .echo.tint .lw:not(.wait) { color: color-mix(in srgb, var(--accent) 70%, #fff); }
.sc-chat .echo.shadow { -webkit-text-stroke: 0; } .sc-chat .echo.shadow .lw.wait { color: rgba(255,255,255,.42); } .sc-chat .echo.shadow .lw:not(.wait) { color: #fff; text-shadow: .06em .06em 0 color-mix(in srgb, var(--accent) 80%, #000); }
@media (prefers-reduced-motion: reduce) { .sc-chat .cl-btns .yes b, .sc-chat .eqi u { animation: none; } }
`);


const INK = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><filter id="i"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.9"/></filter><rect width="100%" height="100%" filter="url(#i)"/></svg>')}")`;
const SCRAPS = ['#1f8a86', '#d6336c', '#e8b73a', '#efe6d2', '#2f4fa8', '#f2c9b8', '#141414'];

// the collage: the phone is black card mounted on cut newsprint and taped to a
// board, with torn scraps of colour and the cover around it; the screen stays crisp
css('chat-collage', `
.sc-chat { background: #221b15; }
.sc-chat .ground { position: absolute; inset: 0; --c: #2a2119; }
.sc-chat .desk, .sc-chat .shine, .sc-chat .sbtn { display: none; }
.sc-chat .scraps { position: absolute; inset: 0; pointer-events: none; }
.sc-chat .kk-paperwrap { position: absolute; }
.sc-chat .scrap { transition: translate 1.6s cubic-bezier(.22,1,.36,1), rotate 1.6s cubic-bezier(.22,1,.36,1), opacity .45s; }
.sc-chat .scrap.away, .sc-chat .scraps .kk-tape.away { opacity: 0; }
.sc-chat .scrap .kk-paper { background-size: cover, 220px, 300px; background-position: center; }
.sc-chat .scrap.pic .kk-paper::before { content: ''; position: absolute; inset: 5%; background: var(--img) center / cover; } /* a glossy colour print with a white border */
.sc-chat .scrap.pic .kk-paper { background: #f4f1ea; } .sc-chat .scrap.pic .kk-paper::after { content: ''; position: absolute; inset: 5%; background: linear-gradient(125deg, rgba(255,255,255,.22), transparent 38%); pointer-events: none; }
.sc-chat .scrap .word { position: absolute; left: 8%; bottom: 10%; font: 400 clamp(14px, 2.4vmin, 26px) / 1 'Special Elite', 'Courier New', monospace; color: #1a1714; letter-spacing: .02em; }
.sc-chat .phone { background: none; box-shadow: none; border-radius: 0; }
.sc-chat .mount { filter: none; }
.sc-chat .mount .kk-paper { border-radius: 2.6% 2% 3% 2.4% / 1.6% 2% 1.8% 2.2%; box-shadow: 0 .4vmin .8vmin rgba(10,6,2,.42), 0 1.6vmin 3vmin rgba(10,6,2,.28); }
.sc-chat .mount { position: absolute; inset: -4.5% -8% -4.5% -8%; z-index: -1; }
.sc-chat .mount .kk-paper { background-color: #ece3cf; }
.sc-chat .mount .ruled { position: absolute; inset: 6% 7%; background: repeating-linear-gradient(transparent 0 calc(var(--w) * .07), rgba(31,138,134,.22) calc(var(--w) * .07) calc(var(--w) * .074)); }
.sc-chat .mount .scr { position: absolute; font: 400 calc(var(--w) * .07) / 1 'Permanent Marker', cursive; color: #d6336c; rotate: -8deg; white-space: nowrap; }
.sc-chat .body { position: absolute; inset: 0; z-index: -1; border-radius: 16% 13% 15% 14% / 7.6% 7% 7.4% 7.8%; --c: #161413; }
.sc-chat .body::after { content: ''; position: absolute; inset: 1.4%; border-radius: inherit; border: 1px dashed rgba(236,227,207,.16); }
.sc-chat .phone > .kk-tape { z-index: 3; }
.sc-chat .mount, .sc-chat .phone > .kk-tape { display: none; } /* the phone lies on the desk itself: no paper mount, no tape */
.sc-chat .screen { box-shadow: 0 0 0 calc(var(--w) * .006) #050505; }
.sc-chat .note { backdrop-filter: none; -webkit-backdrop-filter: none; background: rgba(38,38,42,.9); box-shadow: none; }
.sc-chat .lk-foot i { backdrop-filter: none; background: rgba(30,30,34,.7); }
.sc-chat .ripple { position: absolute; z-index: 11; width: calc(var(--w) * .13); aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; background: rgba(255,255,255,.35); pointer-events: none; }
.sc-chat .msg.f-hand { font-family: 'Caveat', cursive; font-weight: 700; font-size: 1.32em; line-height: 1.02; letter-spacing: 0; }
.sc-chat .msg.f-type { font-family: 'Special Elite', 'Courier New', monospace; letter-spacing: 0; }
.sc-chat .echo { -webkit-text-stroke: 1.5px #efe6d2; }
.sc-chat .echo .lw:not(.wait) { color: color-mix(in srgb, var(--accent) 55%, #efe6d2); }
.sc-chat .echo.t-ransom, .sc-chat .echo.t-cutout, .sc-chat .echo.t-strip, .sc-chat .echo.t-stamp, .sc-chat .echo.t-marker { -webkit-text-stroke: 0; }
.sc-chat .echo.t-ransom .lw, .sc-chat .echo.t-cutout .lw, .sc-chat .echo.t-strip .lw { display: inline-block; padding: .05em .16em .02em; margin: .09em .06em; background: var(--bg); color: var(--fg); rotate: var(--r); clip-path: var(--cp); transition: opacity .2s, translate .3s cubic-bezier(.3,1.4,.5,1); }
.sc-chat .echo.t-ransom .lw.wait, .sc-chat .echo.t-cutout .lw.wait, .sc-chat .echo.t-strip .lw.wait { opacity: 0; translate: 0 .12em; color: var(--fg); }
.sc-chat .echo.t-ransom .lw:not(.wait), .sc-chat .echo.t-cutout .lw:not(.wait), .sc-chat .echo.t-strip .lw:not(.wait) { color: var(--fg); }
.sc-chat .echo.t-strip .lw { padding: .12em .3em .06em; margin: .12em .05em; }
.sc-chat .echo.t-stamp { color: #e0473c; }
.sc-chat .echo.t-stamp .in { display: inline-block; border: .07em solid currentColor; border-radius: .08em; padding: .12em .22em .06em; -webkit-mask: ${INK} 0 0 / 160px; mask: ${INK} 0 0 / 160px; }
.sc-chat .echo.t-stamp .lw { transition: opacity .12s; } .sc-chat .echo.t-stamp .lw.wait { opacity: 0; color: currentColor; } .sc-chat .echo.t-stamp .lw:not(.wait) { color: currentColor; }
.sc-chat .echo.t-marker .lw.wait { color: rgba(239,230,210,.42); } .sc-chat .echo.t-marker .lw:not(.wait) { color: var(--mk); }
.sc-chat .hs { position: absolute; inset: 0; z-index: 7; overflow: hidden; color: #fff; display: flex; flex-direction: column; padding: calc(var(--w) * .16) calc(var(--w) * .05) 0; gap: calc(var(--w) * .04); }
.sc-chat .hs-bg { position: absolute; inset: -10%; background: #2a2a2a center / cover; filter: saturate(1.25) brightness(.6) blur(3px); transform: scale(1.08); z-index: -1; }
.sc-chat .hs-w { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--w) * .04); }
.sc-chat .wg { border-radius: 1.1em; padding: .55em .7em; min-height: calc(var(--w) * .38); display: flex; flex-direction: column; font-size: .72em; line-height: 1.15; overflow: hidden; position: relative; }
.sc-chat .wg small { font-size: .74em; font-weight: 600; opacity: .8; text-transform: uppercase; letter-spacing: .04em; }
.sc-chat .wg.wide { grid-column: 1 / -1; min-height: calc(var(--w) * .3); }
.sc-chat .wg.weather { background: linear-gradient(#3d7bd9, #1f4fa0); } .sc-chat .wg.weather b { font-size: 2.6em; font-weight: 300; line-height: 1; margin-top: auto; }
.sc-chat .wg.cal { background: #fff; color: #111; } .sc-chat .wg.cal small { color: #e0473c; opacity: 1; } .sc-chat .wg.cal .d { font-size: 2.2em; font-weight: 300; line-height: 1; }
.sc-chat .wg.cal .ev { margin-top: auto; border-left: .22em solid #d6336c; padding-left: .4em; font-weight: 600; }
.sc-chat .wg.notes { background: #f7e27a; color: #2a220a; } .sc-chat .wg.notes small { color: #9a7a0a; opacity: 1; } .sc-chat .wg.notes .nt { font-weight: 600; margin-top: .3em; }
.sc-chat .wg.music { background: #1d1d1f; flex-direction: row; gap: .6em; align-items: center; }
.sc-chat .wg.music i { width: 34%; aspect-ratio: 1; border-radius: .5em; background: #444 center / cover; flex: none; }
.sc-chat .wg.music .mt b { display: block; font-size: 1.05em; } .sc-chat .wg.music .mt span { opacity: .65; }
.sc-chat .wg .lw.wait { opacity: 0; }
.sc-chat .wg.lyr { box-shadow: 0 0 0 .14em #fff; }
.sc-chat .wg.lyr .big { font-size: 1.5em; font-weight: 700; line-height: 1.08; letter-spacing: -.01em; }
.sc-chat .hs-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: calc(var(--w) * .045) calc(var(--w) * .03); }
.sc-chat .ap { display: flex; flex-direction: column; align-items: center; gap: .25em; min-width: 0; position: relative; }
.sc-chat .ap i { width: 82%; aspect-ratio: 1; border-radius: 23%; display: grid; place-items: center; font: 700 calc(var(--w) * .07) / 1 'Archivo Black', sans-serif; font-style: normal; color: #fff;
  background-image: linear-gradient(180deg, rgba(255,255,255,.22), rgba(255,255,255,0) 55%, rgba(0,0,0,.12)) !important; box-shadow: inset 0 0 0 .5px rgba(255,255,255,.18), 0 1px 3px rgba(0,0,0,.25); }
.sc-chat .ap i svg { width: 58%; height: 58%; fill: none; stroke: #fff; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.sc-chat .ap i svg .f { fill: #fff; stroke: none; }
.sc-chat .ap span { font-size: .5em; max-width: 112%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 3px rgba(0,0,0,.5); }
.sc-chat .ap span.lw { font-weight: 700; font-size: .6em; transition: opacity .2s, color .2s; } .sc-chat .ap span.lw.wait { opacity: 0; }
.sc-chat .ap span.lw:not(.wait) { color: #f7e27a; }
.sc-chat .ap u { position: absolute; top: -.25em; right: 2%; min-width: 1.3em; height: 1.3em; border-radius: 99px; background: #ff3b30; color: #fff; font-size: .5em; font-weight: 700; text-decoration: none; display: grid; place-items: center; padding: 0 .3em; }
.sc-chat .hs-dock { margin-top: auto; margin-bottom: calc(var(--w) * .05); padding: calc(var(--w) * .03); border-radius: 1.4em; background: rgba(255,255,255,.2); display: grid; grid-template-columns: repeat(4, 1fr); }
.sc-chat .hs-dock span { display: none; }
.sc-chat .ct { position: absolute; inset: 0; padding-top: calc(var(--w) * .14); background: #000; display: flex; flex-direction: column; }
.sc-chat .ct h2 { margin: .1em 0 .2em; padding: 0 calc(var(--w) * .05); font-size: 1.45em; font-weight: 700; }
.sc-chat .ct-rows { position: relative; flex: 1; overflow: hidden; }
.sc-chat .ct-track { position: absolute; left: 0; right: 0; top: 0; }
.sc-chat .ct-sec { padding: .15em calc(var(--w) * .05); font-size: .6em; font-weight: 700; color: #8e8e93; background: #111; }
.sc-chat .ct-row { padding: .5em calc(var(--w) * .05); font-size: .8em; border-bottom: 1px solid rgba(255,255,255,.08); transition: background .2s; }
.sc-chat .ct-row b { font-weight: 700; }
.sc-chat .ct-row.star { font-size: 1.05em; font-weight: 600; line-height: 1.15; background: #1c1c1e; }
.sc-chat .ct-row.hit { background: #3a3a3c; }
.sc-chat .ct-abc { position: absolute; right: 1%; top: 18%; bottom: 8%; display: flex; flex-direction: column; justify-content: space-between; font-size: .42em; color: #14a3a0; font-weight: 600; }
.sc-chat .ct-card { position: absolute; inset: 0; background: linear-gradient(#2c2c30, #000 50%); display: flex; flex-direction: column; align-items: center; padding-top: calc(var(--w) * .2); text-align: center; }
.sc-chat .ct-card .cd-name { font-size: 1.5em; }
.sc-chat .ct-card .cd-acts { align-self: stretch; }
.sc-chat .ct-card .cd-f { align-self: stretch; text-align: left; }
.sc-chat .cd-pics .strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: .25em; margin-top: .25em; }
.sc-chat .cd-pics .strip i { aspect-ratio: 1; border-radius: .35em; background: #333 center / cover no-repeat; }
@media (prefers-reduced-motion: reduce) { .sc-chat .scrap { transition: none; } }
`);

const TAPS = {
  heart: 'M12 21s-7.5-4.6-9.6-9.2C1 8.6 3 5 6.5 5c2.1 0 3.5 1.2 5.5 3.2C14 6.2 15.4 5 17.5 5 21 5 23 8.6 21.6 11.8 19.5 16.4 12 21 12 21z',
  thumb: 'M2 10h4v11H2zM8 21h9.5c1 0 1.8-.7 2-1.6l1.4-7A2 2 0 0 0 19 10h-5.2l.8-4c.2-1.1-.6-2-1.6-2L8 10z',
};
const BUBBLE_ICON = 'M12 3C6.5 3 2 6.7 2 11.2c0 2.6 1.5 4.9 3.8 6.4L5 21l4-2.1c.9.2 1.9.3 3 .3 5.5 0 10-3.7 10-8.2S17.5 3 12 3z';
const TAP_TEXT = ['!!', 'HA', '?'];
// Everything people say, every name and every group comes from the song: its title, artist, album,
// words and lines. dressFromSong() rebuilds these whenever the track changes.
let ASIDES = [], PEOPLE = [], DRAFTS = [], GROUPS = [], SCRAP_WORDS = [], FILLERS = [], ABC = [];
const cap = (w) => w.replace(/^\p{L}/u, (c) => c.toUpperCase());
function dressFromSong(ctx) {
  const b = songBits(ctx);
  const ph = b.phrases.map((x) => x.toLowerCase());
  const words = b.words.length ? b.words : b.title.split(/\s+/);
  ASIDES = [...ph.slice(0, 10), ...ph.slice(0, 6).map((x) => `“${x}” 😭`), `${b.title.toLowerCase()} on repeat`, `the new ${b.first} 🎧`, `${b.album.toLowerCase()} >>>`, `${ph[0] || b.title.toLowerCase()} again`];
  PEOPLE = [...new Set([b.artist, b.title, b.album, ...words.map(cap), ...ph.slice(0, 4).map(cap)])].filter((x) => x.length <= 22);
  DRAFTS = ph.map((x) => x.split(/\s+/).slice(0, 2).join(' ')).slice(0, 8);
  GROUPS = [`${b.title} 🎧`, `${b.first} fan club`, `${b.album} listening party`, `${cap(words[0] || b.title)} 🎤`];
  SCRAP_WORDS = [b.title, b.first, ...words.slice(0, 8).map((w) => w.toLowerCase())];
  FILLERS = words.slice(0, 10).map((w) => w.toLowerCase());
  ABC = [...new Set(ph.map(cap).concat(words.map(cap)))];
}
dressFromSong(null);
const EMOJI_AV = ['🐸', '🌸', '🦋', '🍜', '🐱', '🌙', '🎧', '🍓', '🐶', '☕', '🌻', '👽'];
const EMO = ['😂', '😭', '❤️', '🔥', '😍', '🥹', '✨', '🖤', '😱', '🎤', '🫶', '💀', '🙃', '😤', '🥲', '👀', '💃', '🎧', '🌙', '💔', '🤍', '🙌', '🌧️', '💅'];
const EMO_FOR = { love: ['❤️', '😍', '🫶', '🥹'], cry: ['😭', '🥲', '💔'], fire: ['🔥', '💃'], shake: ['😱', '💀'], dream: ['✨', '🌙'], dark: ['🖤', '🌧️'], break: ['💔', '😤'] };
const ECHO_FACES = [
  { fam: "'Archivo Black'", w: 400, upper: true, cls: '', lh: 0.95 },
  { fam: "'Instrument Serif'", w: 400, italic: true, cls: 'solid', lh: 0.95 },
  { fam: "'Bodoni Moda'", w: 800, italic: true, cls: 'tint', lh: 1 },
  { fam: "'Unbounded'", w: 800, cls: '', lh: 1 },
  { fam: "'DM Serif Display'", w: 400, cls: 'shadow', lh: 1 },
  { fam: "'Oswald'", w: 600, upper: true, cls: 'tint', lh: 1.02 },
  { fam: "'Playfair Display'", w: 900, italic: true, cls: 'shadow', lh: 1.08 },
];
const ECHO_TREATS = ['face', 'face', 'ransom', 'cutout', 'strip', 'stamp', 'marker'];
const TREAT_FACE = {
  ransom: { fam: "'Archivo Black'", w: 400, lh: 1.32 },
  cutout: { fam: "'Anton'", w: 400, upper: true, lh: 1.22 },
  strip: { fam: "'Special Elite'", w: 400, lh: 1.5 },
  stamp: { fam: "'Black Ops One'", w: 400, upper: true, lh: 1.08 },
  marker: { fam: "'Permanent Marker'", w: 400, lh: 1.05 },
};
const RANSOM_FACES = ["'Archivo Black'", "'Abril Fatface'", "'Special Elite'", "'Anton'", "'Bodoni Moda'", "'DM Serif Display'", "'Playfair Display'", "'Oswald'"];
const PATHS = {
  phone: 'M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z',
  msg: 'M12 3C6.5 3 2 6.7 2 11.2c0 2.6 1.5 4.9 3.8 6.4L5 21l4-2.1c.9.2 1.9.3 3 .3 5.5 0 10-3.7 10-8.2S17.5 3 12 3z',
  video: 'M3 7h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zm14 4 6-4v10l-6-4z',
  mail: 'M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2v.4l8 5.2 8-5.2V7z',
};
const COLORS = [['#ff9f0a', '#ff6b00'], ['#30d158', '#0a9f3a'], ['#64d2ff', '#14a3a0'], ['#bf5af2', '#7d2ae8'], ['#ff375f', '#c2124a'], ['#ffd60a', '#e0a800'], ['#8e8e93', '#48484a'], ['#5e5ce6', '#3634a3']];
const SENDER_COLORS = ['#ff9f0a', '#30d158', '#64d2ff', '#bf5af2', '#ff6482'];
const TYPOS = { a: 's', e: 'r', i: 'o', o: 'p', s: 'a', t: 'y', n: 'm', r: 't', l: 'k', u: 'i' };
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const typo = (w) => { const i = Math.floor(rand(1, w.length)); const c = w[i]?.toLowerCase(); return TYPOS[c] ? w.slice(0, i) + TYPOS[c] + w.slice(i + 1) : w + w.slice(-1); };
const icon = (parent, cls, d, view = '0 0 24 24') => { const s = svg('svg', { class: cls, viewBox: view }, parent); svg('path', { d }, s); return s; };
const initials = (n) => n.replace(/[^\p{L}\s]/gu, '').trim().split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() || '★';

// lyric word spans inside any element, with the hero word marked
function words(parent, line, wait) {
  const spans = [];
  line.words.forEach((w, i) => {
    if (i) parent.appendChild(document.createTextNode(' '));
    const kw = line.kw?.[i];
    spans.push(el('span', 'lw' + (wait && i > 0 ? ' wait' : '') + (kw ? ` kw kw-${kw}` : ''), parent, w));
  });
  let h = line.keywords?.[0]?.index ?? -1;
  if (h < 0 && line.words.length >= 3) line.words.forEach((w, i) => { if (w.length >= 5 && (h < 0 || w.length > line.words[h].length)) h = i; });
  spans[h]?.classList.add('hero');
  return spans;
}

export default function chat(root, ctx) {
  let dressed = null;
  root.classList.add('sc-chat');
  fontReady('Archivo Black', 400); // the echo is measured in it
  el('div', 'ground kk-paper', root);
  const scrapLayer = el('div', 'scraps', root);
  const echo = el('div', 'echo', root);
  const NO_ECHO = true; // the line lives on the phone; nothing is echoed beside it
  const phone = el('div', 'phone', root);
  const glow = el('div', 'glow', phone);
  let glowAt = -1;
  const mount = paper(phone, { cls: 'mount', color: '#ece3cf', cut: false });
  el('div', 'ruled', mount.sheet);
  const scrawl = el('div', 'scr', mount);
  el('div', 'body kk-paper', phone);
  const screen = el('div', 'screen', phone);
  tape(phone, { x: 8, y: 2, rot: -32, w: 'calc(var(--w) * .34)' });
  tape(phone, { x: 92, y: 97.5, rot: -28, w: 'calc(var(--w) * .34)' });
  if (chance(0.5)) tape(phone, { x: 94, y: 4, rot: 38, w: 'calc(var(--w) * .26)' });

  el('div', 'island', screen);
  el('div', 'shine', screen);
  const status = el('div', 'sbar', screen);
  const clock = el('span', null, status);
  const sr = el('span', 'r', status);
  sr.innerHTML = '<svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>'
    + '<svg viewBox="0 0 16 12"><path d="M8 11.5 5.6 9a3.4 3.4 0 0 1 4.8 0zM3.4 6.8a6.6 6.6 0 0 1 9.2 0l-1.4 1.4a4.6 4.6 0 0 0-6.4 0zM1 4.4a10 10 0 0 1 14 0l-1.4 1.4a8 8 0 0 0-11.2 0z"/></svg>'
    + '<svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3" fill="none" stroke="#fff" stroke-opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="1.6"/><rect x="24.5" y="4" width="1.6" height="4" rx=".8" fill-opacity=".45"/></svg>';

  // ---- the thread: header, one message list per contact, compose bar, keyboard
  const thread = el('div', 'thread', screen);
  const head = el('div', 'head', thread);
  const back = el('div', 'back', head);
  icon(back, '', 'M15 5l-7 7 7 7');
  const unread = el('b', null, back, String(Math.floor(rand(3, 40))));
  const mid = el('div', 'mid', head);
  const avatar = el('div', 'avatar', mid);
  const who = el('div', 'who', mid);
  const whoName = el('span', null, who);
  icon(who, '', 'M9 5l7 7-7 7');
  icon(head, 'cam', 'M2.5 7.5h12a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 1 15V9a1.5 1.5 0 0 1 1.5-1.5zM16 11l6-3.5v9L16 13z');
  const lists = el('div', 'lists', thread);
  const compose = el('div', 'compose', thread);
  icon(el('div', 'plus', compose), '', 'M12 5v14M5 12h14');
  const field = el('div', 'fld', compose);
  const ftext = el('span', 't', field);
  const send = el('div', 'send', field);
  icon(send, '', 'M12 19V5M6 11l6-6 6 6');
  const kb = el('div', 'kb', thread);
  const rows = el('div', 'rows', kb);
  const keyEl = {};
  let keyBk = null;
  KEYS.forEach((r, i) => {
    const row = el('div', 'r', rows);
    if (i === 2) el('i', 'f', row, '⇧');
    for (const c of r) keyEl[c] = el('i', null, row, c);
    if (i === 2) keyBk = el('i', 'f', row, '⌫');
  });
  // the predictive bar over the keys, and the emoji panel
  const sugBar = el('div', 'sug');
  kb.insertBefore(sugBar, rows);
  const sugs = [0, 1, 2].map(() => el('span', null, sugBar));
  const setSug = (a, b, c) => { sugs[0].textContent = a; sugs[1].textContent = b; sugs[2].textContent = c; };
  setSug('I', 'the', 'ok');
  const emoPanel = el('div', 'emo', kb);
  el('b', null, emoPanel, 'Frequently used');
  const emoEl = {};
  EMO.forEach((e) => { emoEl[e] = el('i', null, emoPanel, e); });
  const r4 = el('div', 'r', rows);
  el('i', 'f', r4, '123');
  keyEl[' '] = el('i', 'w', r4, 'space');
  el('i', 'f', r4, 'return');
  el('div', 'home', thread);

  // ---- the inbox
  const ib = el('div', 'ib', screen);
  const ibTop = el('div', 'ib-top', ib); el('span', null, ibTop, 'Edit'); el('span', null, ibTop, '✎');
  el('h2', null, ib, 'Messages');
  el('div', 'ib-search', ib, '⌕  Search');
  const pins = el('div', 'ib-pins', ib);
  const ibRows = el('div', 'ib-rows', ib);
  const ibTrack = el('div', 'ib-track', ibRows);

  // ---- other apps: contact card, a call, a shared playlist, the camera roll
  const app = el('div', 'app', screen);

  // ---- the home screen, reached by swiping up from the lock screen
  const hs = el('div', 'hs', screen);

  // ---- the lock screen
  const lock = el('div', 'lock', screen);
  const lkBg = el('div', 'lk-bg', lock);
  el('div', 'lk-dim', lock);
  const lkDate = el('div', 'lk-date', lock);
  const lkTime = el('div', 'lk-time', lock);
  const notes = el('div', 'lk-notes', lock);
  const foot = el('div', 'lk-foot', lock); el('i', null, foot); el('i', null, foot);
  el('div', 'lk-bar', lock);
  el('div', 'lk-black', lock);

  const seq = sequencer();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let covers = [], current = null, rcpt = null, voice = null, saidIdx = -1;
  let contacts = [], C = null, view = 'thread', mode = null, modeLines = 0, lastChorus = null, starContact = null, noteFrom = null;
  let paused = false, history = [];
  let appContact = null, lastApp = null, facesReady = false, lastTreat = null, homeTarget = null;
  useFonts('Instrument+Serif:ital@0;1', 'Bodoni+Moda:ital,wght@0,800;1,800', 'Unbounded:wght@800', 'DM+Serif+Display', 'Oswald:wght@600', 'Playfair+Display:ital,wght@1,900', 'Black+Ops+One', 'Special+Elite', 'Permanent+Marker', 'Caveat:wght@700', 'Anton', 'Abril+Fatface')
    .then(() => Promise.all(ECHO_FACES.map((f) => fontReady(f.fam, f.w)))).then(() => { facesReady = true; });
  const sent = new Map();
  const timeNow = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  // a believable earlier time: today a little while ago, other days at any sensible hour
  const DAYS = ['Today', 'Yesterday', 'Saturday', 'Thursday', 'Sunday'];
  const usedDays = [];
  const pastStamp = () => {
    const free = DAYS.filter((x) => !usedDays.includes(x));
    const day = pick(free.length ? free : DAYS);
    usedDays.push(day); if (usedDays.length > 3) usedDays.shift();
    const d = new Date();
    if (day === 'Today') d.setMinutes(d.getMinutes() - Math.floor(rand(6, 170)));
    else d.setHours(Math.floor(rand(8, 24)), Math.floor(rand(0, 60)));
    return [day, d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })];
  };
  const tick = () => {
    const d = new Date();
    clock.textContent = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/i, '');
    lkTime.textContent = clock.textContent;
    lkDate.textContent = d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' });
  };
  tick();

  // timers on the song's clock, so pausing freezes typing mid-word
  const tq = { t: 0, q: [] };
  const later = (fn, ms) => { tq.q.push({ at: tq.t + ms / 1000, fn }); };
  const wait = (ms) => new Promise((r) => later(r, ms));
  const runDue = (dt) => {
    tq.t += dt;
    const due = tq.q.filter((j) => j.at <= tq.t).sort((a, b) => a.at - b.at);
    if (!due.length) return;
    tq.q = tq.q.filter((j) => j.at > tq.t);
    due.forEach((j) => { try { j.fn(); } catch (e) { console.error(e); } });
  };
  const held = new Set(); // animations frozen by a pause
  const A = (e, frames, opts) => { const a = anim(e, frames, opts); if (paused) { a.pause(); held.add(a); } return a; };

  let PW = 0, PH = 0;
  function size() {
    const W = root.clientWidth, H = root.clientHeight;
    const tall = W < H;
    const h = tall ? Math.min(H * 0.97, W * 2.1) : H * 0.97;
    const w = tall ? Math.min(W * 0.96, h * 0.48) : Math.min(h * 0.5, W * 0.6);
    PW = w; PH = h;
    phone.style.setProperty('--w', w + 'px');
    phone.style.setProperty('--h', h + 'px');
    root.style.setProperty('--kbh', Math.round(w * 0.65) + 'px');
  }
  size();
  const ro = new ResizeObserver(size);
  ro.observe(root);
  const isTall = () => root.clientWidth < root.clientHeight;

  // ---- camera: drift, or zoom in on a point of the screen (fractions of the phone)
  function camera(focus) {
    if (reduce) return;
    const tall = isTall();
    if (focus) {
      // a lean, not a close-up: the whole phone stays in shot, so on a laptop (where it nearly fills the height) it barely grows
      const fit = Math.max(1, (root.clientHeight * 0.97) / (PH || 1));
      const s = Math.min(1.22, fit, tall ? focus.zoomTall ?? 1.12 : focus.zoom ?? 1.4);
      phone.style.transformOrigin = `${focus.x * 100}% ${focus.y * 100}%`;
      phone.style.scale = s.toFixed(3);
      const tx = tall ? 0 : (0.5 - focus.x) * PW + (NO_ECHO ? 0 : focus.dx || 0) * root.clientWidth;
      // pull the point toward the middle, but never so far that the phone's edge shows
      const H = root.clientHeight, top0 = (H - PH) / 2;
      const lo = H * 0.99 - top0 - focus.y * PH - (1 - focus.y) * PH * s;
      const hi = H * 0.01 - top0 - focus.y * PH * (1 - s);
      const ty = clamp((0.5 - focus.y) * PH * (tall ? 0.6 : 1), Math.min(lo, hi), Math.max(lo, hi));
      phone.style.translate = `${tx.toFixed(1)}px ${ty.toFixed(1)}px`;
      phone.style.rotate = (tall ? rand(-1, 1) : rand(-3, 3)).toFixed(1) + 'deg';
      return;
    }
    phone.style.transformOrigin = '50% 50%';
    phone.style.rotate = (tall ? rand(-1.5, 1.5) : rand(-5, 4)).toFixed(1) + 'deg';
    phone.style.translate = tall ? `${rand(-1, 1).toFixed(1)}% ${rand(-1, 1).toFixed(1)}%` : `${rand(-22, 22).toFixed(1)}% ${rand(0, 2).toFixed(1)}%`;
    phone.style.scale = (tall ? 1 : rand(0.94, 1.04)).toFixed(3);
  }
  function buzz() {
    if (reduce) return;
    A(phone, [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ transform: i === 0 || i === 8 ? 'none' : `translateX(${i % 2 ? -0.35 : 0.35}%)` })), { duration: 360, easing: 'linear', fill: 'none' });
  }

  // ---- taps: no hand, just the press: a soft ripple where the screen is touched
  function ripple(x, y) {
    if (reduce) return;
    const r = el('div', 'ripple', phone);
    r.style.left = (x * 100) + '%'; r.style.top = (y * 100) + '%';
    A(r, [{ transform: 'scale(.3)', opacity: 0.55 }, { transform: 'scale(1.1)', opacity: 0 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }).finished.then(() => r.remove(), () => r.remove());
  }
  // where an element sits on the phone, as fractions of the phone
  function spot(node) {
    const pr = phone.getBoundingClientRect(), nr = node.getBoundingClientRect();
    if (!pr.width) return { x: 0.5, y: 0.5 };
    return { x: clamp((nr.left + nr.width / 2 - pr.left) / pr.width, 0.05, 0.95), y: clamp((nr.top + nr.height / 2 - pr.top) / pr.height, 0.05, 0.97) };
  }
  // a tap on the element after a beat: the ripple, then done()
  function tapOn(node, alive, done, lead = 420) {
    if (!node?.isConnected || reduce) { done?.(); return; }
    later(() => {
      if (!alive() || !node.isConnected) return;
      const t = spot(node);
      ripple(t.x, t.y);
      done?.();
    }, lead);
  }

  // ---- the board around the phone: torn scraps of colour and the cover, reshuffled at seams
  let scraps = [];
  function layScraps() {
    scrapLayer.textContent = '';
    scraps = [];
    // only real things on the desk: a couple of printed photos, no coloured paper squares
    const n = 0; // the phone alone on the desk: loose prints only crowded it
    const cols = shuffle(SCRAPS.slice());
    for (let i = 0; i < n; i++) {
      const pic = i < 2 && imgsNow().length;
      const w = paper(scrapLayer, { cls: 'scrap' + (pic ? ' pic' : ''), color: pic ? '#efe6d2' : cols[i % cols.length], torn: pick(['trbl', 'tb', 'rl', 'trl', 'brl']), dots: !pic && chance(0.4) ? 0.3 : 0 });
      if (pic) w.sheet.style.setProperty('--img', `url("${pick(imgsNow())}")`);
      const left = i % 2 ? rand(55, 92) : rand(-8, 30), top = rand(-10, 85);
      Object.assign(w.style, { left: left + '%', top: top + '%', width: rand(14, 30) + 'vmax', height: rand(9, 22) + 'vmax', rotate: rand(-14, 14).toFixed(1) + 'deg' });
      if (!pic && chance(0.35) && cols[i % cols.length] === '#efe6d2') el('div', 'word', w.sheet, pick(SCRAP_WORDS));
      scraps.push(w);
    }
    // the tape holds a scrap down at its top edge (loose on the table it landed on the phone's screen)

  }
  function shiftScraps() {
    if (reduce) return;
    scraps.forEach((w) => { w.style.translate = `${rand(-4, 4).toFixed(1)}vmin ${rand(-4, 4).toFixed(1)}vmin`; w.style.rotate = (parseFloat(w.style.rotate) + rand(-5, 5)).toFixed(1) + 'deg'; });
  }

  // ---- contacts
  function avatarOf(node, c) {
    const img = c.group ? null : c.art || c.photo;
    node.classList.toggle('emo', !!c.emo && !c.group && !img);
    node.textContent = c.group ? c.members.slice(0, 2).map((m) => m.ini[0]).join('') : img ? '' : c.emo || c.ini;
    node.style.backgroundImage = img ? `url("${img}")` : `linear-gradient(${c.col[0]}, ${c.col[1]})`;
  }
  // some people have a photo or an emoji for a face
  const face = (c) => { if (!c.group && !c.art) { if (chance(0.2)) c.emo = pick(EMOJI_AV); else if (covers.length && chance(0.18)) c.photo = pick(covers); } return c; };
  function makeContact(name, { group = false, art = null } = {}) {
    const c = { name, ini: initials(name), col: pick(COLORS), group, art, list: el('div', 'list', lists), lastSide: null, lastRow: null, lastBubble: null, lastFrom: null, members: [] };
    c.list.style.display = 'none';
    if (group) c.members = PEOPLE.filter(() => chance(0.4)).slice(0, 4).concat(pick(PEOPLE)).slice(0, 4).map((n, i) => ({ name: n, ini: initials(n), color: SENDER_COLORS[i % SENDER_COLORS.length] }));
    if (group && c.members.length < 3) c.members = ['Mei', 'Jun', 'Priya'].map((n, i) => ({ name: n, ini: initials(n), color: SENDER_COLORS[i] }));
    face(c);
    contacts.push(c);
    // old threads nobody's looking at any more leave the DOM
    while (contacts.length > 14) { const i = contacts.findIndex((k) => k !== C && k !== c && !k.group && k !== noteFrom && k !== appContact && k !== starContact); if (i < 0) break; contacts[i].list.remove(); contacts.splice(i, 1); }
    return c;
  }
  function freshContact() {
    const used = new Set(contacts.map((c) => c.name));
    const n = PEOPLE.find((p) => !used.has(p) && chance(0.5)) || PEOPLE.find((p) => !used.has(p)) || pick(PEOPLE);
    return makeContact(n);
  }
  function seedThread(c) {
    // an opened thread has a bit of history already
    if (c.list.children.length) return;
    const s = el('div', 'stamp', c.list); { const [dy, tm] = pastStamp(); s.innerHTML = `<b>${dy}</b> ${tm}`; }
    const k = Math.floor(rand(4, 7));
    const used = new Set();
    let extras = 0, side = chance(0.5) ? 'me' : 'in';
    for (let i = 0; i < k; i++) {
      if (i && chance(0.55)) side = side === 'me' ? 'in' : 'me';
      if (i === 3 && chance(0.6)) { const st = el('div', 'stamp', c.list); st.innerHTML = `<b>Today</b> ${timeNow()}`; }
      const r = el('div', `row ${side} new`, c.list);
      if (c.group && side === 'in') { const m = pick(c.members); el('div', 'from', r, m.name); r.classList.add('grp'); }
      const roll = Math.random();
      const img = covers.length ? pick(covers) : ctx.track?.artUrl;
      if (extras < 2 && roll < 0.16 && img) {
        // a photo someone sent earlier
        const ph = el('div', 'msg pic old', r); ph.style.backgroundImage = `url("${img}")`; extras++;
      } else if (extras < 2 && roll < 0.3) {
        // an old voice note, already played
        const v = el('div', 'msg tail voice old', r);
        icon(v, 'pl', 'M7 4.5v15l12.5-7.5z');
        const bars = el('div', 'bars', v);
        for (let j = 0; j < 22; j++) el('i', null, bars).style.height = `${Math.round(22 + 70 * Math.abs(Math.sin(j * 2.3 + k) * Math.cos(j * 0.7)))}%`;
        el('span', null, v, `0:${String(Math.floor(rand(4, 48))).padStart(2, '0')}`); extras++;
      } else {
        // old chatter; never a lyric, so the song's lines only ever appear once, as they're sung
        let t = pick(ASIDES); for (let n = 0; n < 6 && used.has(t); n++) t = pick(ASIDES);
        used.add(t);
        const m = el('div', 'msg tail', r, t);
        if (chance(0.18)) { const tp = el('div', 'tap heart', m); icon(tp, 'h', 'M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.4 5c2 0 3.4 1.1 4.1 2.3h3C14.2 6.1 15.6 5 17.6 5 21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z'); }
      }
    }
    c.lastSide = null; c.lastRow = null;
  }
  function openContact(c, how = 'slide') {
    const prev = C;
    C = c;
    seedThread(c);
    whoName.textContent = c.name;
    avatarOf(avatar, c);
    unread.textContent = String(Math.floor(rand(2, 30)));
    contacts.forEach((k) => (k.list.style.display = k === c ? '' : 'none'));
    if (!reduce && prev && prev !== c && how === 'slide') A(thread, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }

  // ---- views
  function show(v) {
    if (v === view) return;
    const was = view;
    view = v;
    root.classList.remove('typing');
    if (v === 'lock') {
      lock.style.display = '';
      lock.classList.remove('dark');
      if (!reduce) A(lock, [{ opacity: 0, transform: 'scale(1.06)' }, { opacity: 1, transform: 'scale(1.04)', offset: 0.3 }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else if (was === 'lock') {
      if (reduce) lock.style.display = 'none';
      else A(lock, [{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)' }).finished.then(() => { if (view !== 'lock') lock.style.display = 'none'; }, () => {});
    }
    if (v === 'app') {
      app.style.display = '';
      if (!reduce) A(app, [{ transform: 'translateY(6%) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else if (was === 'app') {
      if (reduce) app.style.display = 'none';
      else A(app, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.94)', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => { if (view !== 'app') app.style.display = 'none'; }, () => {});
    }
    if (v === 'home') {
      hs.style.display = '';
      if (!reduce && was !== 'lock') A(hs, [{ transform: 'scale(1.12)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else if (was === 'home') {
      // an app opening: the home screen pushes past the camera
      if (reduce) hs.style.display = 'none';
      else A(hs, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.25)', opacity: 0 }], { duration: 220, easing: 'cubic-bezier(.4,0,.2,1)' }).finished.then(() => { if (view !== 'home') hs.style.display = 'none'; }, () => {});
    }
    if (v === 'inbox') {
      ib.style.display = '';
      // opaque almost at once, then the slide: two screens never read through each other for long
      if (!reduce && was === 'thread') A(ib, [{ transform: 'translateX(-30%)', opacity: 0 }, { transform: 'translateX(-22%)', opacity: 1, offset: 0.25 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
    } else if (was === 'inbox') {
      if (reduce) ib.style.display = 'none';
      else A(ib, [{ transform: 'none', opacity: 1 }, { transform: 'translateX(-12%)', opacity: 0 }], { duration: 200, easing: 'cubic-bezier(.4,0,.6,1)' }).finished.then(() => { if (view !== 'inbox') ib.style.display = 'none'; }, () => {});
    }
  }
  ib.style.display = 'none';
  lock.style.display = 'none';
  app.style.display = 'none';
  hs.style.display = 'none';

  // ---- thread messages
  function slideList(h) { if (!reduce && h) A(C.list, [{ transform: `translateY(${h}px)` }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
  function push(node) {
    const before = C.list.scrollHeight;
    C.list.appendChild(node);
    slideList(C.list.scrollHeight - before);
    while (C.list.children.length > 26) C.list.firstChild.remove();
  }
  function row(side, from = null) {
    if (C.lastSide === side && C.lastFrom === from && C.lastRow?.isConnected) { C.lastBubble?.classList.remove('tail'); return C.lastRow; }
    const r = el('div', `row ${side} new`);
    if (from) {
      r.classList.add('grp');
      const f = el('div', 'from', r, from.name); f.style.color = from.color;
      const m = el('span', 'mini', r, from.ini); m.style.background = from.color;
    }
    push(r);
    C.lastSide = side; C.lastRow = r; C.lastFrom = from;
    return r;
  }
  function bubble(side, text, { big = false, line = null, effect = null, from = null, quote = null } = {}) {
    const r = row(side, from);
    const face = !line || big ? '' : pick(['', '', '', ' f-round', ' f-serif', ' f-hand', ' f-type']);
    const sms = side === 'me' && chance(0.12) ? ' sms' : '';
    const b = el('div', `msg tail kk-lyric${big ? ' big' : ''}${line && !big ? ' lead' : ''}${face}${sms}${effect === 'ink' ? ' ink' : ''}`);
    if (line) root.querySelectorAll('.msg.lead:not(.was)').forEach((o) => o.classList.add('was'));
    // a repeated line moves down to now: its older copy leaves the thread, so a line is only ever in one place
    if (line) C.list.querySelectorAll('.msg.kk-lyric').forEach((o) => { if (o.textContent.trim() === line.text.trim()) { const orow = o.closest('.row'); if (orow && orow.querySelectorAll('.msg').length <= 1) orow.remove(); else o.remove(); } });
    const spans = line ? words(b, line, line.wordTimes?.length || effect === 'ink') : (b.textContent = text, []);
    const before = C.list.scrollHeight;
    r.insertBefore(b, r.querySelector('.mini'));
    // a long line never outgrows the thread: its first words would slide up under the contact header
    if (line && C.list.clientHeight) {
      const lim = C.list.clientHeight * (big ? 0.6 : 0.5);
      let fs = parseFloat(getComputedStyle(b).fontSize), n = 0;
      while (b.offsetHeight > lim && n++ < 8) { fs *= 0.9; b.style.fontSize = fs + 'px'; }
    }
    if (quote) r.insertBefore(el('div', 'qt', null, quote), b);
    slideList(C.list.scrollHeight - before);
    if (!reduce) {
      b.style.transformOrigin = side === 'me' ? '100% 100%' : '0 100%';
      const E = {
        slam: [[{ transform: 'scale(2.4) translateY(-40%)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1, offset: 0.55 }, { transform: 'scale(1.03)', offset: 0.75 }, { transform: 'none', opacity: 1 }], 520],
        loud: [[{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.6)', opacity: 1, offset: 0.35 }, { transform: 'scale(1.6) rotate(-3deg)', offset: 0.45 }, { transform: 'scale(1.6) rotate(3deg)', offset: 0.55 }, { transform: 'scale(1.6) rotate(-2deg)', offset: 0.65 }, { transform: 'none', opacity: 1 }], 1100],
        gentle: [[{ transform: 'scale(.35)', opacity: 0, filter: 'blur(4px)' }, { transform: 'scale(.55)', opacity: 1, filter: 'blur(0)', offset: 0.4 }, { transform: 'none', opacity: 1, filter: 'blur(0)' }], 1600],
        pop: [[{ transform: 'scale(.6) translateY(30%)', opacity: 0 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.65 }, { transform: 'none', opacity: 1 }], 340],
      };
      const [frames, ms] = E[effect] || E.pop;
      A(b, frames, { duration: ms, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'backwards' });
    }
    if (effect && effect !== 'pop') el('div', 'fx', r, `Sent with ${effect === 'ink' ? 'Invisible Ink' : effect[0].toUpperCase() + effect.slice(1)}`);
    C.lastBubble = b;
    return { b, spans };
  }
  function tapback(b, side) {
    if (!b?.isConnected || b.querySelector('.tap')) return;
    const kind = pick(['heart', 'heart', 'thumb', 'text']);
    const t = el('span', 'tap' + (kind === 'heart' ? ' heart' : ''), b);
    if (kind === 'text') t.textContent = pick(TAP_TEXT);
    else icon(t, '', TAPS[kind]);
    if (side === 'me') t.style.background = '#3a3a3c';
    if (!reduce) A(t, [{ transform: 'scale(0)' }, { transform: 'scale(1.35)', offset: 0.6 }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  }
  function receipt(text) { rcpt?.remove(); rcpt = el('div', 'rcpt', null, text); C.lastRow?.appendChild(rcpt); }
  function press(c) {
    const k = keyEl[c.toLowerCase()];
    if (!k) return;
    k.classList.add('hit');
    later(() => k.classList.remove('hit'), 90);
  }
  function clearCompose() {
    ftext.textContent = '';
    field.querySelectorAll('.caret').forEach((c) => c.remove());
    send.classList.remove('ready');
    root.classList.remove('typing', 'emoji');
    setSug('I', 'the', 'ok');
  }
  async function typeIn(text, alive, budget, onBeat = false, quick = false) {
    root.classList.add('typing');
    ftext.textContent = '';
    const caret = el('span', 'caret', field);
    field.insertBefore(caret, send);
    const cps = Math.max(onBeat ? 24 : 14, Math.min(quick ? 140 : 55, text.length / (budget / 1000)));
    const ws = text.split(' ');
    const typoAt = !quick && text.length > 10 && chance(0.4) ? Math.floor(rand(0, ws.length)) : -1;
    let typed = '', cur = ws[0] || '';
    // the bar over the keys guesses the word being typed
    const guess = (s) => { const part = s.split(' ').pop(); setSug(part ? `“${part}”` : pick(FILLERS), pick(FILLERS), pick(FILLERS)); };
    const key = async (s) => { ftext.textContent = s; press(s.slice(-1)); send.classList.add('ready'); guess(s); await wait((1000 / cps) * rand(0.5, 1.5)); };
    for (let w = 0; w < ws.length; w++) {
      // a timed line: each word is typed as it's sung, never ahead and never trailing a whole line behind
      if (onBeat) { let n = 0; while (saidIdx < w - 0 && saidIdx >= -1 && n++ < 120) { if (!alive()) return false; await wait(25); } }
      cur = ws[w];
      const word = (w ? ' ' : '') + ws[w];
      // a long word: two letters in, the suggestion gets tapped
      if (!quick && w !== typoAt && ws[w].length >= 5 && chance(0.35)) {
        const pre = typed + (w ? ' ' : '') + ws[w].slice(0, 2);
        for (let k = typed.length; k < pre.length; k++) { if (!alive()) return false; await key(pre.slice(0, k + 1)); }
        sugs[1].textContent = ws[w];
        sugs[1].classList.add('hit');
        await wait(180);
        sugs[1].classList.remove('hit');
        if (!alive()) return false;
        typed += word;
        ftext.textContent = typed;
        setSug(pick(FILLERS), pick(FILLERS), pick(FILLERS));
        await wait(90);
        continue;
      }
      if (w === typoAt && ws[w].length > 2) {
        const bad = typed + (w ? ' ' : '') + typo(ws[w]);
        for (let k = typed.length; k < bad.length; k++) { if (!alive()) return false; await key(bad.slice(0, k + 1)); }
        await wait(280);
        while (ftext.textContent.length > typed.length) { if (!alive()) return false; ftext.textContent = ftext.textContent.slice(0, -1); await wait(40); }
      }
      const target = typed + word;
      for (let k = ftext.textContent.length; k < target.length; k++) { if (!alive()) return false; await key(target.slice(0, k + 1)); }
      typed = target;
    }
    caret.remove();
    return alive();
  }
  // a draft typed and then thought better of
  async function erase(alive) {
    while (ftext.textContent.length) {
      if (!alive()) return false;
      ftext.textContent = ftext.textContent.slice(0, -1);
      keyBk?.classList.add('hit'); later(() => keyBk?.classList.remove('hit'), 30);
      await wait(38);
    }
    send.classList.remove('ready');
    return alive();
  }
  const emojiFor = (line) => { const k = line?.keywords?.find((x) => EMO_FOR[x.kind]); return pick(k ? EMO_FOR[k.kind] : ['🎤', '😂', '🙌', '👀', '🎧', '💅']); };
  // straight after a loud line: the emoji keyboard, one tapped, sent big
  async function emojiSend(alive, line, side = 'me', from = null) {
    if (!alive()) return;
    const e = emojiFor(line);
    if (side === 'me') {
      root.classList.add('typing', 'emoji');
      await wait(480);
      if (!alive()) return;
      emoEl[e]?.classList.add('hit');
      await wait(200);
      emoEl[e]?.classList.remove('hit');
      root.classList.remove('typing');
      later(() => root.classList.remove('emoji'), 400);
    } else if (!(await theyType(alive, 300, from))) return;
    if (alive()) bubble(side, e, { big: true, from });
  }
  // a pasted link with a preview card
  function linkCard(side, from = null) {
    const r = row(side, from);
    const b = el('div', 'msg link');
    const before = C.list.scrollHeight;
    r.insertBefore(b, r.querySelector('.mini'));
    const im = el('div', 'im', b);
    const img = covers.length ? pick(covers) : ctx.track?.artUrl;
    im.style.backgroundImage = img ? `url("${img}")` : `linear-gradient(${pick(COLORS).join(',')})`;
    if (img) im.style.filter = pick(Object.values(GRADES));
    const lt = el('div', 'lt', b);
    el('b', null, lt, ctx.track?.name ? `${ctx.track.name} · ${songBits(ctx).artist}` : 'listen to this');
    el('span', null, lt, pick(['kopi.fm', 'listen.kopi.fm', 'kopiskopi.app/s/' + Math.random().toString(36).slice(2, 7)]));
    slideList(C.list.scrollHeight - before);
    C.lastBubble = null;
    if (!reduce) A(b, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.3,1.3,.5,1)' });
  }
  async function theyType(alive, ms, from = null) {
    const r = row('in', from);
    const d = el('div', 'msg tail dots');
    r.insertBefore(d, r.querySelector('.mini'));
    el('i', null, d); el('i', null, d); el('i', null, d);
    await wait(ms);
    d.remove();
    if (!r.querySelector('.msg')) { r.remove(); C.lastSide = null; C.lastRow = null; C.lastFrom = null; }
    else { C.lastBubble = [...r.querySelectorAll('.msg')].pop(); C.lastBubble?.classList.add('tail'); }
    return alive();
  }
  function fx(line) {
    if (line.isChorus && !line.prevLine?.isChorus) return 'slam';
    if (line.keywords?.some((k) => k.kind === 'shake' || k.kind === 'fire' || k.kind === 'break') || /!$/.test(line.text)) return 'loud';
    if (line.keywords?.some((k) => k.kind === 'cry' || k.kind === 'dream' || k.kind === 'dark')) return pick(['gentle', 'ink']);
    return chance(0.12) ? pick(['gentle', 'ink', 'slam']) : 'pop';
  }

  const clearScraps = () => scrapLayer.querySelectorAll('.away').forEach((w) => w.classList.remove('away'));
  // ---- the big echo of the line beside the phone (wide screens, louder lines)
  let echoSpans = [];
  let echoN = 0;
  function setEcho(line) {
    echoSpans = [];
    const hide = () => {
      clearScraps();
      if (!echo.getAnimations().length && echo.style.opacity === '0') return;
      echo.getAnimations().forEach((a) => a.cancel());
      echo.style.opacity = '0';
      if (!reduce && echo.textContent) A(echo, [{ opacity: 0.95 }, { opacity: 0 }], { duration: 400, fill: 'none' });
    };
    // the phone carries the line on its own: no second copy of the words beside it
    if (NO_ECHO || reduce || isTall() || !line || line.isGap) return hide();
    // the phone has drifted one way; the words fill the space on the other side
    const W = root.clientWidth, H = root.clientHeight;
    const tr = phone.style.translate || '0px';
    const raw = parseFloat(tr) || 0;
    const tx = tr.trim().split(/\s+/)[0].endsWith('%') ? (raw / 100) * PW : raw;
    const sc = parseFloat(phone.style.scale) || 1;
    const room = (W - PW * sc) / 2 + Math.abs(tx) - W * 0.07 - PW * sc * 0.1; // clear of the paper mount and its tape
    if (room < 170) return hide();
    // a different treatment each time, never the same twice running: the display
    // faces, ransom-note scraps, cut-out letters, typed label strips, a rubber stamp, marker
    const pool = facesReady ? ECHO_TREATS.filter((t) => t !== lastTreat) : ['face'];
    const treat = pick(pool);
    lastTreat = treat;
    const f = treat === 'face' ? (facesReady ? pick(ECHO_FACES) : ECHO_FACES[0]) : TREAT_FACE[treat];
    const pad = treat === 'face' || treat === 'marker' ? 1 : 0.86;
    const fit = fitRows(f.upper ? line.text.toUpperCase() : line.text, { family: f.fam, weight: f.w, maxWidth: room * pad, maxHeight: H * 0.7, maxSize: Math.min(treat === 'stamp' ? 90 : 130, H * 0.2), minSize: 20, lineHeight: f.lh });
    if (fit.size < 30) return hide();
    echo.getAnimations().forEach((a) => a.cancel());
    echo.textContent = '';
    echo.className = 'echo' + (treat === 'face' ? (f.cls ? ' ' + f.cls : '') : ' t-' + treat);
    const holder = treat === 'stamp' ? el('span', 'in', echo) : echo;
    echoSpans = words(holder, line, !!line.wordTimes?.length);
    if (treat === 'ransom') echoSpans.forEach((sp) => {
      const bg = pick(SCRAPS);
      const fam = pick(RANSOM_FACES);
      sp.style.cssText = `--bg:${bg};--fg:${bg === '#efe6d2' || bg === '#e8b73a' || bg === '#f2c9b8' ? '#1a1714' : '#f7f1e3'};--r:${rand(-6, 6).toFixed(1)}deg;--cp:${cutPath(3)};font-family:${fam};`;
    });
    if (treat === 'cutout') { const bg = pick(['#d6336c', '#1f8a86', '#2f4fa8', '#141414']); echoSpans.forEach((sp, i) => { sp.style.cssText = `--bg:${bg};--fg:#f7f1e3;--r:${(i % 2 ? 1 : -1) * rand(0.5, 3).toFixed(1)}deg;--cp:${tornPath('tb', 7, 9)};`; }); }
    if (treat === 'strip') echoSpans.forEach((sp) => { sp.style.cssText = `--bg:#f4efe2;--fg:#1a1714;--r:${rand(-1.5, 1.5).toFixed(1)}deg;--cp:${tornPath('rl', 3, 12)};`; });
    if (treat === 'marker') echo.style.setProperty('--mk', pick(['#e8b73a', '#efe6d2', '#f08fb0', '#7fd6cf']));
    const left = tx > 0;
    const blockH = fit.rows.length * fit.size * f.lh;
    Object.assign(echo.style, { width: room + 'px', left: left ? '4%' : 'auto', right: left ? 'auto' : '4%', top: rand(H * 0.06, Math.max(H * 0.06, H * 0.86 - blockH)) + 'px', textAlign: left ? 'left' : 'right',
      font: `${f.italic ? 'italic ' : ''}${f.w} ${fit.size}px / ${f.lh} ${f.fam}`, textTransform: f.upper ? 'uppercase' : 'none', rotate: (treat === 'stamp' ? rand(-9, -3) : chance(0.4) ? rand(-3, 3) : 0).toFixed(1) + 'deg' });
    // the rendered words can wrap taller than the measure (word gaps, scrap padding): shrink until the block is on screen
    const keepOn = () => {
      let fs = parseFloat(echo.style.fontSize) || fit.size;
      const tooBig = () => echo.offsetTop + echo.scrollHeight > H * 0.95 || echo.scrollWidth > room + 2;
      for (let i = 0; i < 18 && fs > 18 && tooBig(); i++) {
        fs *= 0.92;
        echo.style.fontSize = fs + 'px';
        if (echo.offsetTop + echo.scrollHeight > H * 0.95) echo.style.top = Math.max(H * 0.04, H * 0.95 - echo.scrollHeight) + 'px';
      }
    };
    keepOn();
    { const mine = echoN + 1; document.fonts?.ready.then(() => { if (mine === echoN) keepOn(); }); later(() => { if (mine === echoN) keepOn(); }, 300); }
    echo.style.opacity = '0.95';
    // nothing sits under the words: scraps they would land on step aside
    clearScraps();
    const mine = ++echoN;
    const dodge = () => {
      if (mine !== echoN || echo.style.opacity === '0') return;
      const er = echo.getBoundingClientRect(), gap = 12;
      scrapLayer.querySelectorAll('.scrap, .kk-tape').forEach((w) => {
        const r = w.getBoundingClientRect();
        if (r.right > er.left - gap && r.left < er.right + gap && r.bottom > er.top - gap && r.top < er.bottom + gap) w.classList.add('away');
      });
    };
    dodge();
    // scraps still gliding to a new spot are measured where they are now: look again once they land
    later(dodge, 700); later(dodge, 1700);
    if (treat === 'stamp') A(echo, [{ opacity: 0, transform: 'scale(1.5)' }, { opacity: 0.95, transform: 'scale(.97)', offset: 0.6 }, { opacity: 0.95, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.5,0,.6,1)', fill: 'none' });
    else A(echo, [{ opacity: 0, transform: `translateY(${rand(10, 30)}px)` }, { opacity: 0.95, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'none' });
  }

  // ---- lock-screen notifications
  function notify(line, from, text) {
    // a new lyric clears the last one: the lock screen carries one line at a time, the rest are friends
    if (line) notes.querySelectorAll('.note.lyr').forEach((x) => x.remove());
    const n = el('div', 'note' + (line ? ' lyr' : ''));
    icon(el('div', 'ic', n), '', BUBBLE_ICON);
    const body = el('div', null, n);
    const nh = el('div', 'nh', body);
    el('b', null, nh, from.name);
    el('span', null, nh, 'now');
    const nb = el('div', 'nb', body);
    if (from.group) el('b', null, nb, pick(from.members).name + ': ');
    const spans = line ? words(nb, line, !!line.wordTimes?.length) : (nb.textContent = text || '🎤 Audio Message', []);
    notes.prepend(n);
    [...notes.children].forEach((x, i) => { x.classList.toggle('old', i === 1); x.classList.toggle('older', i >= 2); if (i > 3) x.remove(); });
    if (!reduce) A(n, [{ transform: 'translateY(-60%) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,1.2,.4,1)' });
    buzz();
    noteFrom = from;
    return spans;
  }

  // ---- inbox: scroll, land on the contact whose name is the line, tap it
  function inboxRow(c, prev, time, unreadDot) {
    const r = el('div', 'ib-row' + (unreadDot ? ' unread' : ''), ibTrack);
    avatarOf(el('div', 'avatar', r), c);
    const t = el('div', 'ib-txt', r);
    const l1 = el('div', 'ib-l1', t);
    const nm = el('div', 'ib-name', l1, c.name);
    el('div', 'ib-time', l1, time);
    const pv = el('div', 'ib-prev', t, prev);
    return { r, nm, pv };
  }
  function buildInbox(line, alive) {
    ibTrack.textContent = '';
    ibTrack.style.transform = '';
    // pinned chats across the top, one of them mid-reply
    pins.textContent = '';
    const np = isTall() ? 3 : 6;
    shuffle(PEOPLE.slice()).slice(0, np).forEach((n, i) => {
      const c = face({ name: n, ini: initials(n), col: pick(COLORS), group: false });
      const p = el('div', 'pin', pins);
      avatarOf(el('div', 'avatar', p), c);
      el('span', null, p, n);
      if (i === 1) el('div', 'bub', p, history.length > 2 && chance(0.5) ? pick(history.slice(0, -2)) : pick(ASIDES));
      if (i === np - 1 && chance(0.6)) el('i', 'badge', p);
    });
    const times = ['now', '9:41 PM', '8:02 PM', 'Yesterday', 'Yesterday', 'Sunday', 'Saturday', 'Friday', 'Thursday', '12/1/26', '11/28/26', '11/20/26', '11/2/26', '10/30/26'];
    const asName = line.text.length <= 34;
    const star = asName ? makeContact(line.text) : freshContact();
    star.lyric = asName;
    const n = isTall() ? 12 : 13;
    const at = Math.floor(rand(5, 9));
    let starRow = null, spans = [];
    // every row a different person, every preview different: an inbox never repeats itself like that
    const names = shuffle(PEOPLE.filter((x) => x !== star.name)), groups = shuffle([...GROUPS]);
    const asides = shuffle(ASIDES.slice());
    const past0 = shuffle(history.slice(0, -2));
    for (let i = 0; i < n; i++) {
      if (i === at) {
        starRow = inboxRow(star, '', times[Math.min(i, times.length - 1)], true);
        starRow.r.classList.add('star');
        if (asName) { starRow.nm.textContent = ''; spans = words(starRow.nm, line, !!line.wordTimes?.length); starRow.pv.textContent = pick(ASIDES); }
        else { starRow.pv.textContent = ''; spans = words(starRow.pv, line, !!line.wordTimes?.length); }
        continue;
      }
      const c = face({ name: (i % 5 === 3 && groups.length ? groups.pop() : names.pop()) || pick(PEOPLE), col: pick(COLORS), group: false });
      c.ini = initials(c.name);
      inboxRow(c, past0.length && chance(0.45) ? past0.pop() : asides.pop() || pick(ASIDES), times[Math.min(i, times.length - 1)], i < 2 && chance(0.5));
    }
    starContact = star;
    // scroll so the star row ends up a little above the middle
    const target = starRow.r.offsetTop - ibRows.clientHeight * 0.38 + starRow.r.offsetHeight / 2;
    const dur = reduce ? 0 : 900;
    if (dur) A(ibTrack, [{ transform: 'translateY(0)' }, { transform: `translateY(${-target * 1.08}px)`, offset: 0.8 }, { transform: `translateY(${-target}px)` }], { duration: dur, easing: 'cubic-bezier(.3,.7,.3,1)' });
    else ibTrack.style.transform = `translateY(${-target}px)`;
    // then the camera pushes in on it, and it gets tapped
    later(() => {
      if (!alive()) return;
      // where the row sits on the phone, measured in the phone's own layout
      const y = (starRow.r.offsetTop - target + ibRows.offsetTop + ib.offsetTop + starRow.r.offsetHeight / 2 + PW * 0.028) / (PH || 1);
      camera({ x: 0.5, y: clamp(y, 0.2, 0.8), zoom: 1.55, zoomTall: 1.14 });
    }, dur * 0.7);
    later(() => { if (alive()) tapOn(starRow.r, alive, () => starRow.r.classList.add('tap')); }, Math.max(dur + 300, (line.duration || 2000) * 0.7));
    return spans;
  }


  // ---- other apps, one line each, then back into Messages with that person
  const wt = (line) => !!line.wordTimes?.length;
  const imgsNow = () => (covers.length ? covers : ctx.track?.artUrl ? [ctx.track.artUrl] : []);
  const grades = Object.values(GRADES);
  function paint(node, imgs) {
    if (imgs.length) {
      node.style.backgroundImage = `url("${pick(imgs)}")`;
      node.style.filter = pick(grades);
      node.style.backgroundSize = rand(100, 210).toFixed(0) + '%';
      node.style.backgroundPosition = `${rand(0, 100).toFixed(0)}% ${rand(0, 100).toFixed(0)}%`;
    } else node.style.backgroundImage = `linear-gradient(${rand(0, 360).toFixed(0)}deg, ${pick(COLORS).join(',')})`;
  }
  // zoom onto an element of the app screen
  function focusOn(node, zoom = 1.5, zoomTall = 1.12) {
    let y = node.offsetHeight / 2, n = node;
    while (n && n !== app) { y += n.offsetTop; n = n.offsetParent; }
    camera({ x: 0.5, y: clamp((y + PW * 0.028) / (PH || 1), 0.2, 0.8), zoom, zoomTall });
  }
  const someone = () => { const pool = contacts.filter((k) => !k.group && !k.lyric); return pool.length && chance(0.5) ? pick(pool) : freshContact(); };

  function appCard(line, alive) {
    const c = freshContact();
    const field = line.text.length <= 26 && chance(0.45) ? 'name' : line.text.length <= 44 && chance(0.4) ? 'ringtone' : 'notes';
    app.className = 'app card';
    const top = el('div', 'ap-top', app); el('span', null, top, '‹ Contacts'); el('span', null, top, 'Edit');
    avatarOf(el('div', 'avatar cd-av', app), c);
    const nm = el('div', 'cd-name', app);
    let spans = [], target = nm;
    if (field === 'name') { spans = words(nm, line, wt(line)); c.name = line.text; c.lyric = true; } else nm.textContent = c.name;
    el('div', 'cd-sub', app, pick(['mobile', 'iPhone', `“${pick(ASIDES.slice(0, 6))}”`]));
    const acts = el('div', 'cd-acts', app);
    [['message', 'msg'], ['call', 'phone'], ['video', 'video'], ['mail', 'mail']].forEach(([t, k]) => { const a = el('div', null, acts); icon(a, '', PATHS[k]); el('span', null, a, t); });
    const fieldRow = (label, isLyric, text) => {
      const f = el('div', 'cd-f' + (isLyric ? ' lyr' : ''), app);
      el('small', null, f, label);
      const v = el('div', null, f);
      if (isLyric) { spans = words(v, line, wt(line)); target = f; } else v.textContent = text;
      return f;
    };
    fieldRow('mobile', false, `+65 9${Math.floor(rand(100, 999))} ${Math.floor(rand(1000, 9999))}`);
    fieldRow('ringtone', field === 'ringtone', pick(['Default', 'Radar', 'Opening', 'Chimes', ctx.track?.name || 'Default']));
    fieldRow('notes', field === 'notes', pick(ASIDES));
    if (!isTall()) fieldRow('birthday', false, pick(['3 June', '14 February', '29 October', '1 January']));
    later(() => { if (alive()) focusOn(target, 1.16, 1); }, reduce ? 0 : 450); // a light lean: the name at the top stays in frame
    if (field !== 'name') later(() => { if (alive()) target.classList.add('on'); }, Math.max(700, (line.duration || 2000) * 0.6));
    appContact = c;
    return spans;
  }

  function appCall(line, alive) {
    const c = someone();
    app.className = 'app call';
    const bg = el('div', 'cl-bg', app);
    const imgs = imgsNow();
    bg.style.backgroundImage = imgs.length ? `url("${pick(imgs)}")` : `linear-gradient(${c.col[0]}, ${c.col[1]})`;
    const kind = el('div', 'cl-kind', app, pick(['FaceTime Video…', 'FaceTime Audio…', 'mobile', 'calling…']));
    const nm = el('div', 'cl-name', app);
    let spans;
    // short lines are the caller ID; long ones come under the name
    if (line.text.length <= 44) {
      spans = words(nm, line, wt(line));
      nm.style.fontSize = (line.text.length <= 16 ? 2.1 : line.text.length <= 28 ? 1.6 : 1.25) + 'em';
      el('div', 'cl-sub', app, `${c.name} · mobile`);
    } else {
      nm.textContent = c.name; nm.style.fontSize = '1.8em';
      const sub = el('div', 'cl-sub', app);
      Object.assign(sub.style, { fontSize: '.9em', color: '#fff', padding: '0 .8em' });
      spans = words(sub, line, wt(line));
    }
    avatarOf(el('div', 'avatar cl-av', app), c);
    const mini = el('div', 'cl-mini', app);
    [['⏰', 'Remind Me'], ['💬', 'Message']].forEach(([i, t]) => { const d = el('div', null, mini); el('i', null, d, i); el('span', null, d, t); });
    const btns = el('div', 'cl-btns', app);
    const no = el('div', 'no', btns); icon(el('b', null, no), '', PATHS.phone); const noL = el('span', null, no, 'Decline');
    const yes = el('div', 'yes', btns); const yb = el('b', null, yes); icon(yb, '', PATHS.phone); el('span', null, yes, 'Accept');
    const ring = (k) => { if (!alive() || app.classList.contains('live')) return; buzz(); if (k < 9) later(() => ring(k + 1), 1150); };
    ring(0);
    // the whole call screen stays in frame, buttons and all: lean in only as far as the height allows
    const fit = (root.clientHeight * 0.96) / (PH || 1);
    camera({ x: 0.5, y: 0.5, zoom: clamp(fit, 0.9, 1.2), zoomTall: clamp(fit, 0.9, 1.04), dx: chance(0.5) ? -0.1 : 0.1 });
    // picked up partway through, and the call timer runs
    later(() => {
      if (!alive()) return;
      tapOn(yb, alive, () => { if (!reduce) A(yb, [{ transform: 'none' }, { transform: 'scale(.82)' }, { transform: 'none' }], { duration: 240 }); }, 300);
      later(() => {
        if (!alive()) return;
        app.classList.add('live'); noL.textContent = 'End';
        let t = 0;
        const tickCall = () => { if (!alive()) return; kind.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; t++; later(tickCall, 1000); };
        tickCall();
      }, reduce ? 240 : 600);
    }, Math.max(700, (line.duration || 2000) * 0.4));
    appContact = c;
    return spans;
  }

  function appPlaylist(line, alive) {
    const c = someone();
    app.className = 'app plist';
    const imgs = imgsNow();
    const hd = el('div', 'pl-hd', app);
    const art = el('div', 'pl-art', hd);
    for (let i = 0; i < 4; i++) paint(el('i', null, art), imgs);
    const tx = el('div', null, hd);
    el('h4', null, tx, pick(GROUPS));
    el('small', null, tx, `${c.name} · ${Math.floor(rand(12, 60))} songs, ${Math.floor(rand(1, 4))} hr ${Math.floor(rand(1, 59))} min`);
    const ctl = el('div', 'pl-ctl', app); el('span', null, ctl, '♡   ⤓   ⋯'); el('b', null, ctl, '▶');
    const past = history.slice(0, -1).slice(-5);
    const titles = past.length >= 3 ? past : past.concat(shuffle(ASIDES.slice()).slice(0, 4 - past.length));
    const artist = songBits(ctx).artist;
    const plRow = (now) => {
      const r = el('div', 'pl-row' + (now ? ' now' : ''), app);
      paint(el('i', null, r), imgs);
      const t = el('div', null, r);
      const b = el('b', null, t);
      const sub = el('span', 'pl-sub', t);
      if (now) { const eq = el('span', 'eqi', sub); el('u', null, eq); el('u', null, eq); el('u', null, eq); sub.append(`added by ${c.name}`); }
      else sub.textContent = artist;
      el('em', null, r, now ? '⋯' : `${Math.floor(rand(2, 4))}:${String(Math.floor(rand(0, 59))).padStart(2, '0')}`);
      return { r, b };
    };
    titles.forEach((t) => { plRow(false).b.textContent = t; });
    const now = plRow(true);
    const spans = words(now.b, line, wt(line));
    if (!reduce) A(now.r, [{ transform: 'translateX(40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.9,.3,1)' });
    later(() => { if (alive()) focusOn(now.r, 1.45, 1.1); }, reduce ? 0 : 500);
    appContact = c;
    return spans;
  }

  function appPhotos(line, alive) {
    const c = C && !C.lyric && !C.group ? C : someone();
    app.className = 'app photos';
    const imgs = imgsNow();
    const hd = el('div', 'ph-hd', app); el('b', null, hd, 'Recents'); el('span', null, hd, 'Select');
    const grid = el('div', 'ph-grid', app);
    const n = isTall() ? 15 : 18;
    const cells = Array.from({ length: n }, () => { const t = el('i', null, grid); paint(t, imgs); return t; });
    const cell = cells[Math.floor(rand(3, n - 3))];
    const view = el('div', 'ph-view', app);
    view.style.display = 'none';
    el('div', 'ph-meta', view, pastStamp().join('  '));
    const img = el('div', 'ph-img', view);
    ['backgroundImage', 'filter', 'backgroundSize', 'backgroundPosition'].forEach((k) => { img.style[k] = cell.style[k]; });
    const cap = el('div', 'ph-cap', view);
    el('small', null, cap, pick(['Caption', `Shared with ${c.name}`, 'Memories', 'Favourites ♡']));
    const spans = words(el('div', null, cap), line, wt(line));
    camera(null);
    later(() => { if (alive()) cell.classList.add('on'); }, reduce ? 0 : 300);
    later(() => {
      if (!alive()) return;
      view.style.display = '';
      if (reduce) return;
      view.style.transformOrigin = `${((cell.offsetLeft + cell.offsetWidth / 2) / app.clientWidth * 100).toFixed(1)}% ${((grid.offsetTop + cell.offsetTop + cell.offsetHeight / 2) / app.clientHeight * 100).toFixed(1)}%`;
      A(view, [{ transform: 'scale(.25)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: 'cubic-bezier(.2,.9,.3,1)' });
    }, reduce ? 0 : Math.min(800, (line.duration || 2000) * 0.25));
    appContact = c;
    return spans;
  }

  // Contacts: the alphabet scrolls by, the person named after the line gets tapped, their card opens
  function appContacts(line, alive) {
    app.className = 'app';
    const ct = el('div', 'ct', app);
    const top = el('div', 'ap-top', ct); el('span', null, top, 'Lists'); el('span', null, top, '+');
    el('h2', null, ct, 'Contacts');
    el('div', 'ib-search', ct, '⌕  Search');
    const rowsEl = el('div', 'ct-rows', ct);
    const track = el('div', 'ct-track', rowsEl);
    const abc = el('div', 'ct-abc', ct);
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'.split('').forEach((ch, i) => { if (i % 2 === 0 || !isTall()) el('span', null, abc, ch); });
    const asName = line.text.length <= 36;
    const c = asName ? makeContact(line.text) : freshContact();
    c.lyric = asName;
    const starName = c.name;
    const names = shuffle(PEOPLE.concat(ABC)).map((n) => n.replace(/[^\p{L}\s()]/gu, '').trim()).filter((n, i, a) => n && n !== starName && a.indexOf(n) === i).slice(0, 22);
    const all = names.map((n) => ({ n, star: false })).concat([{ n: starName, star: true }]);
    all.sort((a, b) => a.n.localeCompare(b.n, undefined, { sensitivity: 'base' }));
    let sec = '', starRow = null, spans = [];
    for (const it of all) {
      const L = (it.n.match(/\p{L}/u)?.[0] || '#').toUpperCase();
      if (L !== sec) { sec = L; el('div', 'ct-sec', track, L); }
      const r = el('div', 'ct-row' + (it.star ? ' star' : ''), track);
      if (it.star) { starRow = r; if (asName) spans = words(r, line, wt(line)); else r.textContent = it.n; }
      else { const parts = it.n.split(' '); r.append(parts.slice(0, -1).join(' ') + (parts.length > 1 ? ' ' : '')); el('b', null, r, parts.slice(-1)[0]); }
    }
    const target = Math.max(0, starRow.offsetTop - rowsEl.clientHeight * 0.4);
    const dur = reduce ? 0 : 700;
    if (dur) A(track, [{ transform: 'translateY(0)' }, { transform: `translateY(${-target * 1.06}px)`, offset: 0.82 }, { transform: `translateY(${-target}px)` }], { duration: dur, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'forwards' });
    else track.style.transform = `translateY(${-target}px)`;
    later(() => { if (alive()) focusOn(starRow, 1.4, 1.08); }, dur * 0.8);
    later(() => {
      if (!alive()) return;
      tapOn(starRow, alive, () => {
        starRow.classList.add('hit');
        later(() => {
          if (!alive()) return;
          // the card slides in, the name carried over with however much has been sung
          const card = el('div', 'ct-card', ct);
          avatarOf(el('div', 'avatar cd-av', card), c);
          const nm = el('div', 'cd-name', card);
          const sung = spans.filter((x) => !x.classList.contains('wait')).length;
          if (asName) {
            const cs = words(nm, line, wt(line));
            cs.forEach((x, i) => i < sung && x.classList.remove('wait'));
            if (current && current.spans === spans) current.spans = cs;
          } else nm.textContent = starName;
          el('div', 'cd-sub', card, pick(['mobile', 'iPhone', 'home', 'work']));
          const acts = el('div', 'cd-acts', card);
          [['message', 'msg'], ['call', 'phone'], ['video', 'video'], ['mail', 'mail']].forEach(([t, k]) => { const a = el('div', null, acts); icon(a, '', PATHS[k]); el('span', null, a, t); });
          // a real contact page below the buttons: number, shared photos, a note
          const f1 = el('div', 'cd-f', card); el('small', null, f1, pick(['mobile', 'iPhone'])); el('div', null, f1, `+65 9${Math.floor(rand(100, 999))} ${Math.floor(rand(1000, 9999))}`);
          const shots = covers.length ? covers : ctx.track?.artUrl ? [ctx.track.artUrl] : [];
          if (shots.length) {
            const f2 = el('div', 'cd-f cd-pics', card); el('small', null, f2, `Photos · ${Math.floor(rand(12, 240))}`);
            const strip = el('div', 'strip', f2);
            for (let j = 0; j < 4; j++) { const t = el('i', null, strip); t.style.backgroundImage = `url("${shots[j % shots.length]}")`; t.style.backgroundPosition = `${[50, 20, 80, 35][j]}% ${[50, 30, 70, 60][j]}%`; t.style.backgroundSize = `${[100, 180, 220, 150][j]}%`; }
          }
          const f3 = el('div', 'cd-f', card); el('small', null, f3, 'notes'); el('div', null, f3, pick(ASIDES.slice(0, 8)));
          if (!reduce) A(card, [{ transform: 'translateX(100%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
          camera({ x: 0.5, y: 0.34, zoom: 1.35, zoomTall: 1.06 });
          // and the message button gets tapped, so the next line opens their thread
          later(() => { if (alive()) tapOn(acts.firstChild, alive, null, 300); }, 420);
        }, 140);
      }, 320);
    }, Math.max(dur + 150, (line.duration || 2000) * 0.25));
    appContact = c;
    return spans;
  }

  // the home screen: the line is a calendar event, a note, the city on the weather,
  // the song on the music widget, or spelled out a word per app across the grid
  const APPS = [['Phone', '#30d158', 'P'], ['Mail', '#14a3a0', 'M'], ['Music', '#ff375f', '♪'], ['Photos', '#ff9f0a', '✿'], ['Camera', '#636366', 'C'], ['Maps', '#30b0c7', 'M'], ['Notes', '#e8b73a', 'N'], ['Clock', '#1c1c1e', '◷'],
    ['Weather', '#3d7bd9', 'W'], ['Calendar', '#e0473c', '31'], ['Wallet', '#141414', 'W'], ['Podcasts', '#9b51e0', 'P'], ['Settings', '#8e8e93', '⚙'], ['Books', '#ff9f0a', 'B'], ['Health', '#ff375f', '♥'], ['Files', '#14a3a0', 'F']];
  // each app's mark as a line drawing on its tile (a letter on a coloured square reads as a placeholder)
  const ICONS = {
    Phone: '<path d="M6.6 3.6l2.6.4 1.2 3.4-1.9 1.4a11 11 0 0 0 6.7 6.7l1.4-1.9 3.4 1.2.4 2.6c-.2 1.3-1.3 2.3-2.6 2.3A15.9 15.9 0 0 1 4.3 6.2c0-1.3 1-2.4 2.3-2.6z" class="f"/>',
    Mail: '<rect x="3" y="5.5" width="18" height="13" rx="2.4"/><path d="M3.8 7l8.2 6 8.2-6"/>',
    Music: '<path d="M9 17.5V6.2l10-2v11.3"/><circle cx="6.8" cy="17.6" r="2.4" class="f"/><circle cx="16.8" cy="15.6" r="2.4" class="f"/>',
    Photos: '<g opacity=".95"><ellipse cx="12" cy="6.6" rx="2.6" ry="3.8" class="f"/><ellipse cx="12" cy="17.4" rx="2.6" ry="3.8" class="f" opacity=".7"/><ellipse cx="6.6" cy="12" rx="3.8" ry="2.6" class="f" opacity=".85"/><ellipse cx="17.4" cy="12" rx="3.8" ry="2.6" class="f" opacity=".6"/></g>',
    Camera: '<path d="M4 8.5h3.2L8.8 6h6.4l1.6 2.5H20v10H4z"/><circle cx="12" cy="13.2" r="3.3"/>',
    Maps: '<path d="M12 21s-6-5.6-6-10.4a6 6 0 0 1 12 0C18 15.4 12 21 12 21z"/><circle cx="12" cy="10.4" r="2.2" class="f"/>',
    Notes: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.2 8.5h7.6M8.2 12h7.6M8.2 15.5h5"/>',
    Clock: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.2V12l3.2 2"/>',
    Weather: '<circle cx="9" cy="9" r="3.2"/><path d="M9 3v1.4M3 9h1.4M4.8 4.8l1 1M13.2 4.8l-1 1"/><path d="M8.5 19h9a3.3 3.3 0 0 0 0-6.6 4.8 4.8 0 0 0-9.1 1.4A2.6 2.6 0 0 0 8.5 19z" class="f"/>',
    Calendar: '<rect x="4" y="5" width="16" height="15" rx="2.4"/><path d="M4 9.5h16M8.5 3.4v3M15.5 3.4v3"/>',
    Wallet: '<rect x="3.5" y="6" width="17" height="12.5" rx="2.4"/><path d="M3.5 10h17"/><rect x="14" y="12.6" width="4" height="2.6" rx="1" class="f"/>',
    Podcasts: '<circle cx="12" cy="10" r="2.4" class="f"/><path d="M12 13.5v6.5M7.4 14.8a6.5 6.5 0 1 1 9.2 0M5 17.2a9.6 9.6 0 1 1 14 0"/>',
    Settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.4M12 18.1v2.4M3.5 12h2.4M18.1 12h2.4M6 6l1.7 1.7M16.3 16.3L18 18M6 18l1.7-1.7M16.3 7.7L18 6"/>',
    Books: '<path d="M4 5.5c2.6-1 5.4-1 8 .8 2.6-1.8 5.4-1.8 8-.8v13c-2.6-1-5.4-1-8 .8-2.6-1.8-5.4-1.8-8-.8z"/><path d="M12 6.3v13"/>',
    Health: '<path d="M12 19.5s-7-4.3-7-9.4A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.1c0 5.1-7 9.4-7 9.4z" class="f"/>',
    Files: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    Messages: '<path d="M12 4.5c4.7 0 8.5 3 8.5 6.8s-3.8 6.8-8.5 6.8c-1 0-1.9-.1-2.8-.4L5 19.4l1.2-3.4A6.4 6.4 0 0 1 3.5 11.3C3.5 7.5 7.3 4.5 12 4.5z" class="f"/>',
    Safari: '<circle cx="12" cy="12" r="8.2"/><path d="M15.6 8.4l-2.2 5-5 2.2 2.2-5z" class="f"/>',
  };
  const appIcon = (a, name, col) => { const ic = el('i', null, a); ic.style.backgroundColor = col; ic.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`; return ic; };
  function buildHome(line, alive) {
    hs.textContent = '';
    const bg = el('div', 'hs-bg', hs);
    const imgs = imgsNow();
    bg.style.backgroundImage = imgs.length ? `url("${pick(imgs)}")` : `linear-gradient(${pick(COLORS).join(',')})`;
    const tall = isTall();
    const where = line.isGap ? 'none' : line.words.length >= 2 && line.words.length <= 8 && chance(0.3) ? 'apps' : pick(line.text.length <= 22 ? ['event', 'note', 'weather', 'music'] : ['event', 'note', 'music']);
    let spans = [], focus = null;
    const wrow = el('div', 'hs-w', hs);
    const d = new Date();
    // the widgets
    const kinds = shuffle(['weather', 'cal', 'notes', 'music']);
    const want = { event: 'cal', note: 'notes', weather: 'weather', music: 'music' }[where];
    const pickW = want ? [want].concat(kinds.filter((k) => k !== want)).slice(0, 2) : kinds.slice(0, 2);
    pickW.forEach((k, i) => {
      const lyr = k === want;
      const w = el('div', `wg ${k}${lyr ? ' lyr' : ''}${k === 'music' || lyr ? ' wide' : ''}`, wrow); // the widget holding the line spans the row, so it isn't one word per row
      if (lyr) focus = w;
      if (k === 'weather') {
        const city = el('small', null, w); if (lyr) { city.className = 'big'; city.style.textTransform = 'none'; spans = words(city, line, wt(line)); } else city.textContent = pick(PEOPLE.slice(3, 8).length ? PEOPLE.slice(3, 8) : PEOPLE);
        el('b', null, w, Math.floor(rand(18, 33)) + '°');
        el('span', null, w, pick(['Thunderstorms', 'Mostly Cloudy', 'Clear', 'Showers', 'Haze']));
      } else if (k === 'cal') {
        el('small', null, w, d.toLocaleDateString([], { weekday: 'long' }));
        el('div', 'd', w, String(d.getDate()));
        const ev = el('div', 'ev', w);
        if (lyr) { ev.classList.add('big'); spans = words(ev, line, wt(line)); } else ev.textContent = pick(SCRAP_WORDS.slice(0, 2).map((x) => x + ' 9pm').concat(GROUPS.slice(0, 2)));
      } else if (k === 'notes') {
        el('small', null, w, 'Notes');
        const nt = el('div', 'nt', w);
        if (lyr) { nt.classList.add('big'); spans = words(nt, line, wt(line)); } else nt.textContent = history.length > 1 ? pick(history.slice(0, -1)) : pick(ASIDES);
      } else {
        paint(el('i', null, w), imgs);
        const mt = el('div', 'mt', w);
        const b = el('b', null, mt);
        if (lyr) { b.classList.add('big'); spans = words(b, line, wt(line)); } else b.textContent = ctx.track?.name || 'Now Playing';
        el('span', null, mt, (ctx.track?.artists ? songBits(ctx).artist : 'Music'));
      }
      if (k === 'music' && i === 0) wrow.appendChild(w);
    });
    // the grid of apps, with badges; sometimes the line, a word per app
    const grid = el('div', 'hs-grid', hs);
    const n = tall ? 12 : 8;
    const appsUse = shuffle(APPS.slice()).slice(0, n);
    const slots = where === 'apps' ? Math.min(line.words.length, n) : 0;
    const lw = where === 'apps' ? words(document.createElement('div'), line, wt(line)) : [];
    appsUse.forEach(([name, col, glyph], i) => {
      const a = el('div', 'ap', grid);
      appIcon(a, name, col);
      if (i < slots) { a.appendChild(lw[i]); if (i === slots - 1 && line.words.length > n) lw[i].textContent = line.words.slice(n - 1).join(' '); }
      else el('span', null, a, name);
      if (chance(0.22)) el('u', null, a, String(Math.floor(rand(1, 24))));
    });
    if (where === 'apps') { spans = lw.slice(0, slots); for (let k = slots; k < lw.length; k++) spans.push(lw[slots - 1]); focus = grid; }
    // the dock, Messages with a badge on it
    const dock = el('div', 'hs-dock', hs);
    let msgs = null;
    [['Phone', '#30d158', 'P'], ['Messages', '#30d158', '✉'], ['Safari', '#14a3a0', 'S'], ['Music', '#ff375f', '♪']].forEach(([name, col, glyph]) => {
      const a = el('div', 'ap', dock);
      appIcon(a, name, col);
      el('span', null, a, name);
      if (name === 'Messages') { msgs = a; el('u', null, a, String(Math.floor(rand(2, 30)))); }
    });
    homeTarget = msgs;
    if (focus) later(() => { if (alive()) focusOnHome(focus); }, reduce ? 0 : 520);
    else camera(null);
    return spans;
  }
  function focusOnHome(node) {
    let y = node.offsetHeight / 2, n = node;
    while (n && n !== hs) { y += n.offsetTop; n = n.offsetParent; }
    camera({ x: 0.5, y: clamp((y + PW * 0.028) / (PH || 1), 0.22, 0.78), zoom: 1.4, zoomTall: 1.08 });
  }

  function buildApp(line, alive) {
    // the contacts flow carries the line as a person's name, so it only takes lines short enough to be one
    const kinds = ['card', 'call', 'playlist', 'photos', 'contacts', 'contacts'].filter((k) => k !== lastApp && (k !== 'contacts' || line.text.length <= 36));
    const kind = pick(kinds);
    lastApp = kind;
    app.textContent = '';
    app.style.transform = '';
    if (view === 'app' && !reduce) A(app, [{ opacity: 0, transform: 'translateX(8%)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    return { card: appCard, call: appCall, playlist: appPlaylist, photos: appPhotos, contacts: appContacts }[kind](line, alive);
  }

  // ---- modes: what the phone is doing for this stretch of the song
  function chooseMode(line) {
    const chorus = !!line.isChorus;
    const seam = mode === null || (!line.isGap && lastChorus !== null && chorus !== lastChorus);
    if (!line.isGap) lastChorus = chorus;
    if (seam) {
      modeLines = 0;
      if (mode === null && ctx.mashup) return chorus ? 'group' : 'thread'; // in a mashup, open straight on a chat
      if (chorus) return chance(0.3) ? 'lock' : 'group';
      return mode === null ? pick(['thread', 'inbox', 'lock', 'app', 'home']) : pick(['inbox', 'inbox', 'thread', 'lock', 'app', 'app', 'home']);
    }
    if (line.isGap) return mode === 'home' ? 'home' : chance(0.45) ? 'lock' : mode === 'inbox' || mode === 'app' ? 'thread' : mode;
    if (mode === 'inbox') return 'thread';
    if (mode === 'home') return modeLines >= 2 || chance(0.6) ? 'thread' : 'home';
    if (mode === 'app') return chance(0.2) ? 'app' : 'thread';
    if (mode === 'lock' && modeLines >= (chorus ? 4 : 2) && chance(0.6)) return 'unlock';
    if (mode === 'thread' && modeLines >= 3 && chance(0.4)) return pick(['inbox', 'switch', 'lock', 'app', 'app', 'home']);
    if (mode === 'group' && modeLines >= 5 && chance(0.25)) return 'lock';
    if (mode === 'group' && modeLines >= 3 && chance(0.15)) return 'app';
    return mode;
  }

  // inside Hi-Fi's phone there's no zoom onto a contact, so the inbox would leave the line as a tiny preview
  const embedded = !!root.closest?.('.sc-hifi');
  async function onLine(line) {
    const alive = seq.next();
    if (voice) voice.dead = true;
    voice = null; current = null;
    clearCompose();
    let next = chooseMode(line);
    if (embedded && next === 'inbox') next = mode === 'thread' ? 'switch' : 'thread';
    const prevMode = mode;

    // ---- moving between modes
    if (next !== mode && mode !== null && !line.isGap) shiftScraps();
    if (next === 'unlock' && chance(0.5)) next = 'home';
    if (next === 'unlock') { next = 'thread'; openContact(noteFrom || C || freshContact(), 'none'); }
    else if (next === 'thread' && prevMode === 'home') openContact(noteFrom && chance(0.5) ? noteFrom : freshContact(), 'none');
    else if (next === 'switch') { next = 'thread'; openContact(freshContact()); }
    else if (next === 'thread' && prevMode === 'inbox' && starContact) openContact(starContact, 'slide');
    else if (next === 'thread' && prevMode === 'app' && appContact) openContact(appContact, 'slide');
    else if (next === 'thread' && prevMode !== 'thread') { if (prevMode === 'lock' && noteFrom) openContact(noteFrom, 'none'); else openContact(freshContact()); }
    else if (next === 'group' && (prevMode !== 'group' || !C?.group)) openContact(contacts.find((c) => c.group) || makeContact(pick(GROUPS), { group: true }), prevMode === 'thread' ? 'slide' : 'none');
    if (next !== mode) { mode = next; modeLines = 0; }
    modeLines++;
    // back out of a thread with a tap on the back arrow before the inbox shows
    const viaBack = mode === 'inbox' && (prevMode === 'thread' || prevMode === 'group') && !reduce;
    if (viaBack) tapOn(back, alive, () => { if (alive()) show('inbox'); }, 320);
    else show(mode === 'group' ? 'thread' : mode);
    if (!line.isGap) { history.push(line.text); if (history.length > 30) history.shift(); }

    // ---- lock screen: each line is a notification, the phone buzzes on the table
    if (mode === 'lock') {
      if (line.isGap) { lock.classList.add('dark'); later(() => { if (alive()) lock.classList.remove('dark'); }, Math.min(1400, line.duration * 0.5)); }
      const pool = contacts.filter((c) => !c.lyric && !c.group);
      const from = line.isChorus && chance(0.5) ? (contacts.find((c) => c.group) || makeContact(pick(GROUPS), { group: true })) : chance(0.5) && pool.length ? pick(pool) : freshContact();
      const spans = notify(line.isGap ? null : line, from);
      current = { spans };
      camera({ x: 0.5, y: 0.5, zoom: 1.12, zoomTall: 1.04, dx: chance(0.5) ? -0.12 : 0.12 });
      setEcho(line.isChorus ? line : null);
      if (!line.wordTimes?.length) spans.forEach((s) => s.classList.remove('wait'));
      return;
    }

    // ---- the home screen: the line's in a widget or across the apps, then Messages gets tapped
    if (mode === 'home') {
      const spans = buildHome(line, alive);
      current = { spans };
      setEcho(line.isChorus ? line : null);
      if (!line.wordTimes?.length) spans.forEach((s) => s.classList.remove('wait'));
      if (!line.isGap && homeTarget) {
        // pull back so the dock is in frame, then Messages gets tapped
        later(() => { if (alive()) camera({ x: 0.5, y: 0.62, zoom: 1.12, zoomTall: 1.02 }); }, Math.max(900, (line.duration || 2000) * 0.6));
        later(() => { if (alive()) tapOn(homeTarget, alive); }, Math.max(1300, (line.duration || 2000) * 0.6 + 450));
      }
      return;
    }

    // ---- another app: a contact card, a call, a playlist, the camera roll
    if (mode === 'app') {
      const spans = buildApp(line, alive);
      current = { spans };
      setEcho(line.isChorus ? line : null);
      if (!line.wordTimes?.length) spans.forEach((s) => s.classList.remove('wait'));
      return;
    }

    // ---- inbox: scroll to the contact named after the line
    if (mode === 'inbox') {
      if (viaBack) { await wait(380); if (!alive()) return; }
      camera(null);
      const spans = buildInbox(line, alive);
      current = { spans };
      setEcho(null);
      if (!line.wordTimes?.length) spans.forEach((s) => s.classList.remove('wait'));
      return;
    }

    // ---- a thread (one person) or the group chat
    camera(mode === 'group' && !isTall() && chance(0.5) ? { x: 0.5, y: 0.7, zoom: 1.22, zoomTall: 1, dx: chance(0.5) ? -0.14 : 0.14 } : null);
    setEcho(line.isChorus || line.keywords?.length ? line : null);
    if (C.list.children.length && chance(0.12)) { const s = el('div', 'stamp'); s.innerHTML = `<b>Today</b> ${timeNow()}`; push(s); C.lastSide = null; }

    if (line.isGap) {
      const side = C.lastSide === 'me' ? 'me' : 'in';
      const r = row(side, side === 'in' && C.group ? pick(C.members) : null);
      const b = el('div', 'msg tail voice');
      r.insertBefore(b, r.querySelector('.mini'));
      icon(b, 'pl', 'M7 4.5v15l12.5-7.5z');
      const bars = el('div', 'bars', b);
      const barEls = Array.from({ length: 26 }, (_, i) => { const x = el('i', null, bars); x.style.height = `${Math.round(20 + 80 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)))}%`; return x; });
      el('span', null, b, `0:${String(Math.min(59, Math.max(1, Math.round(line.duration / 1000)))).padStart(2, '0')}`);
      C.lastBubble = b;
      voice = { bars: barEls, dead: false };
      return;
    }

    const big = line.text.length <= 4 || /^[\p{Extended_Pictographic}\s]+$/u.test(line.text);
    const mine = mode === 'group' ? chance(0.25) : line.isChorus ? chance(0.6) : chance(0.42);
    const from = mode === 'group' && !mine ? pick(C.members.filter((m) => m !== C.lastFrom).length ? C.members.filter((m) => m !== C.lastFrom) : C.members) : null;

    // the chorus arriving sometimes comes with a photo of the cover
    if (line.isChorus && !line.prevLine?.isChorus && (covers.length || ctx.track?.artUrl) && chance(0.5)) {
      const r = row(mine ? 'me' : 'in', from);
      const p = el('div', 'msg pic');
      r.insertBefore(p, r.querySelector('.mini'));
      p.style.backgroundImage = `url("${pick(covers.length ? covers : [ctx.track.artUrl])}")`;
      C.lastBubble = null;
      push(document.createComment('p'));
      if (!reduce) A(p, [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.3,1.3,.5,1)' });
      await wait(Math.min(600, line.duration * 0.18));
      if (!alive()) return;
    }

    const quote = history.length > 5 && chance(mine ? 0.1 : 0.18) ? pick(history.slice(0, -3)) : null;
    if (mine) {
      let budget = Math.min(line.duration * 0.45, 1900);
      // sometimes a draft goes in first and gets deleted
      if (!line.wordTimes?.length && budget > 1300 && chance(0.18)) { // never ahead of a timed line: it would start the lyric late
        if (!(await typeIn(pick(DRAFTS), alive, 450))) return;
        await wait(240);
        if (!(await erase(alive))) return;
        budget = Math.max(600, budget - 750);
      }
      // typed out quickly in the lead-in, then sent: the line is a big bubble by the time it's sung,
      // and its words light as they're sung (typing word by word with the vocal kept it tiny in the field all line)
      const timed = !!line.wordTimes?.length;
      if (!(await typeIn(line.text, alive, timed ? Math.min(budget, 520) : budget, false, timed))) return;
      clearCompose();
      const m = bubble('me', line.text, { big, line, effect: fx(line), quote });
      if (timed) m.spans.forEach((x, i) => x.classList.toggle('wait', i > Math.max(0, saidIdx)));
      else m.spans.forEach((x) => x.classList.remove('wait'));
      if (((line.isChorus && !line.prevLine?.isChorus) || line.keywords?.length) && chance(0.35)) later(() => emojiSend(alive, line), 350);
      else if (!line.isChorus && line.duration > 2500 && chance(0.1)) later(() => { if (alive()) linkCard('me'); }, 500);
      current = m;
      sent.set(line.text, m.b);
      receipt(C.group ? 'Delivered' : 'Delivered');
      later(() => { if (alive() && rcpt?.isConnected) rcpt.textContent = C.group ? `Read by ${C.members.length}` : `Read ${timeNow()}`; }, Math.min(1600, line.duration * 0.6));
      if (line.duration > 3500 && !line.nextLine?.isChorus && chance(0.3)) {
        later(async () => {
          if (!alive()) return;
          const f = C.group ? pick(C.members) : null;
          if (!(await theyType(alive, 650, f))) return;
          const a = bubble('in', pick(ASIDES), { from: f });
          if (chance(0.4)) later(() => tapback(a.b, 'in'), 500);
        }, line.duration * 0.45);
      }
    } else {
      if (!(await theyType(alive, Math.min(line.duration * 0.12, 420), from))) return; // dots only for a beat: the lyric bubble is up while it's sung
      rcpt?.remove(); rcpt = null;
      const m = bubble('in', line.text, { big, line, effect: fx(line), from, quote });
      m.spans.forEach((x, i) => i <= saidIdx && x.classList.remove('wait'));
      current = m;
      sent.set(line.text, m.b);
      if (mode === 'group' && line.isChorus && chance(0.25)) later(() => emojiSend(alive, line, 'in', pick(C.members.filter((x) => x !== from)) || null), rand(500, 1000));
      else if (!line.isChorus && line.duration > 2500 && chance(0.1)) later(() => { if (alive()) linkCard('in', from); }, 600);
      if (mode === 'group' && chance(0.45)) later(() => { if (alive()) tapback(m.b, 'in'); }, rand(400, 1100));
      else if (line.isChorus && chance(0.35)) later(() => tapback(m.b, 'in'), rand(500, 1300));
    }
    if (line.keywords?.length && chance(0.3)) later(() => tapback(current?.b, mine ? 'me' : 'in'), 900);
    if (!line.wordTimes?.length) current?.spans.forEach((s) => s.classList.remove('wait'));
  }

  function reset() {
    tq.q.length = 0;
    contacts.forEach((c) => c.list.remove());
    contacts = []; C = null; mode = null; modeLines = 0; lastChorus = null; starContact = null; noteFrom = null; history = [];
    sent.clear(); rcpt = null; voice = null; current = null;
    notes.textContent = ''; ibTrack.textContent = '';
    view = 'thread'; lock.style.display = 'none'; ib.style.display = 'none'; app.style.display = 'none'; app.textContent = '';
    hs.style.display = 'none'; hs.textContent = ''; homeTarget = null; lastTreat = null;
    layScraps();
    scrawl.textContent = pick([ctx.track?.name ? ctx.track.name.slice(0, 22) : 'side A', 'call me', 'for later', 'xx', 'replay']);
    Object.assign(scrawl.style, { top: '0.4%', left: rand(18, 46) + '%' });
    appContact = null; lastApp = null; pins.textContent = '';
    echo.getAnimations().forEach((a) => a.cancel());
    echo.style.opacity = '0';
    clearCompose();
    openContact(makeContact(songBits(ctx).artist, { art: ctx.track?.artUrl || null }), 'none');
    // before the first line: the phone's locked on the table and buzzing with friends going on about this song
    show('lock');
    camera({ x: 0.5, y: 0.5, zoom: 1.12, zoomTall: 1.03 });
    const song = ctx.track?.name ? `“${ctx.track.name}”` : 'this song';
    const chatter = shuffle([`ok ${song} is so good`, 'are you listening to this rn', 'you up?', `🎧 sent you ${song}`, 'this one is about you lol', 'PLAY IT LOUD']);
    notify(null, freshContact(), chatter[0]);
    later(() => { if (view === 'lock' && mode === null) notify(null, freshContact(), chatter[1]); }, 1300);
    later(() => { if (view === 'lock' && mode === null) notify(null, contacts.find((c) => c.group) || makeContact(pick(GROUPS), { group: true }), chatter[2]); }, 2800);
  }
  reset();

  return {
    meta: 'none',
    onTick({ beat, p, dt }) {
      runDue(dt || 0);
      // whatever is showing the line now has every word sung so far lit, however late it arrived
      if (current?.spans && saidIdx >= 0) for (let i = 0; i <= saidIdx && i < current.spans.length; i++) current.spans[i].classList.remove('wait');
      const gv = Math.round(beat.energy * 0.6 * 20) / 20;
      if (gv !== glowAt) { glowAt = gv; glow.style.opacity = gv; }
      if (voice && !voice.dead) {
        const on = Math.floor(p * voice.bars.length);
        voice.bars.forEach((b, i) => b.classList.toggle('on', i < on));
      }
    },
    onWord({ index }) {
      saidIdx = index;
      current?.spans.forEach((s, i) => i <= index && s.classList.remove('wait'));
      echoSpans.forEach((s, i) => i <= index && s.classList.remove('wait'));
    },
    onTrack(track) {
      dressFromSong(ctx);
      covers = [];
      coversFor(track).then((c) => { covers = c; lkBg.style.backgroundImage = `url("${c[0] || track.artUrl}")`; });
      lkBg.style.backgroundImage = track.artUrl ? `url("${track.artUrl}")` : '';
      reset();
      tick();
    },
    onLine(l) { if (dressed !== ctx.song) { dressed = ctx.song; dressFromSong(ctx); } saidIdx = -1; return onLine(l); },
    onReset() { reset(); },
    onPause(p) {
      paused = p;
      if (p) root.getAnimations({ subtree: true }).forEach((a) => { if (a.playState === 'running') { a.pause(); held.add(a); } });
      else { held.forEach((a) => { try { a.play(); } catch {} }); held.clear(); }
    },
    destroy() { seq.cancel(); ro.disconnect(); tq.q.length = 0; },
  };
}
