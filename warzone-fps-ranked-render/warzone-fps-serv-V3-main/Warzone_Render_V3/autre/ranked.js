/* ===== WARZONE RANKED 1v1 : interface, matchmaking, manches, récap, scoreboard (client) ===== */
(function () {
  "use strict";
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const notify = m => { try { showNotification(m); } catch (e) {} };
  const net = () => window.WZNet;
  const send = o => { if (net()) net().send(o); };

  /* ---------- CSS (tout est préfixé #wzrk : aucun conflit avec le jeu) ---------- */
  const style = document.createElement('style');
  style.textContent = "@property --rc{syntax:'<color>';inherits:true;initial-value:#7a5cff}\n#wzrk{--rc:#7a5cff;transition:--rc .9s}\n#wzrk *{box-sizing:border-box}\n#wzrk button{font:inherit;color:#fff;border:1px solid #ffffff22;border-radius:14px;padding:10px 18px;cursor:pointer;background:linear-gradient(180deg,#2a2a34,#17171d);font-weight:700;transition:transform .15s,filter .15s,box-shadow .15s}\n#wzrk button:hover{filter:brightness(1.3);transform:translateY(-2px)}\n#wzrk button:active{transform:translateY(0)}\n#wzrk button.big{padding:18px 54px;font-size:1.3rem;letter-spacing:.06em;text-transform:uppercase;border:0;border-radius:999px;background:linear-gradient(135deg,#00e0ff,#7a5cff);box-shadow:0 10px 34px #7a5cff77}\n#wzrk button.acc{border:0;background:linear-gradient(135deg,#ff3d81,#ff9d00);box-shadow:0 6px 20px #ff3d8155}\n#wzrk input[type=text],#wzrk select,#wzrk input[type=number]{font:inherit;background:#0d0d12;color:#fff;border:1px solid #ffffff2a;border-radius:10px;padding:9px 12px}\n#wzrk h1{margin:0;font-size:2.6rem;letter-spacing:.08em;text-transform:uppercase;font-weight:900}\n#wzrk .eyebrow{letter-spacing:.5em;font-size:.8rem;opacity:.6;text-transform:uppercase}\n#wzrk .sub{opacity:.7;font-size:.95rem}\n#wzrk .row{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}\n#wzrk .bd{width:1.45em;height:1.45em;vertical-align:-.35em;margin:0 .3em;filter:drop-shadow(0 0 .22em var(--c))}\n#wzrk .bigbadge{font-size:6.5rem;line-height:1;animation:rk_float 3.5s ease-in-out infinite}\n#wzrk .bigbadge .bd{width:1.7em;height:1.7em;margin:0;filter:drop-shadow(0 0 .3em var(--c))}\n@keyframes rk_float{50%{transform:translateY(-12px)}}\n#wzrk #lobby{position:fixed;inset:0;display:grid;place-items:center;text-align:center;color:#444}\n#wzrk .hud{position:fixed;top:14px;left:14px;display:flex;gap:10px;align-items:center;z-index:10}\n#wzrk .chip{background:#111;border:1px solid #2a2a2a;border-radius:12px;padding:8px 14px;font-weight:700}\n#wzrk #chat{position:fixed;left:14px;bottom:14px;width:min(430px,92vw);z-index:10}\n#wzrk #log{max-height:190px;overflow:auto;background:#0009;border-radius:12px 12px 0 0;padding:8px 10px;font-size:.92rem}\n#wzrk #log div{margin:3px 0}\n#wzrk #log .sys{opacity:.55;font-style:italic}\n#wzrk #chatIn{width:100%;border-radius:0 0 12px 12px}\n#wzrk #tp{position:fixed;right:14px;bottom:14px;z-index:10;background:#111;border:1px solid #2a2a2a;border-radius:12px;padding:8px 12px;max-width:300px}\n#wzrk #tp summary{cursor:pointer;font-weight:700}\n#wzrk #tp .row{justify-content:flex-start;margin-top:8px}\n#wzrk #tp button{padding:7px 10px;font-size:.85rem}\n#wzrk #toasts{position:fixed;top:14px;right:14px;z-index:200;display:flex;flex-direction:column;gap:10px;width:min(350px,92vw)}\n#wzrk .toast{position:relative;overflow:hidden;background:linear-gradient(135deg,#0e1b26,#14102a);border:1px solid #00e0ff;border-radius:18px;padding:13px 16px 18px;cursor:pointer;box-shadow:0 0 24px #00e0ff44;animation:rk_tin .3s}\n#wzrk .toast .bar{position:absolute;left:0;bottom:0;height:4px;background:linear-gradient(90deg,#00e0ff,#7a5cff);width:100%;animation:rk_shrink linear forwards}\n@keyframes rk_shrink{to{width:0}}\n@keyframes rk_tin{from{transform:translateX(40px);opacity:0}}\n#wzrk .screen{position:fixed;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:20px;z-index:50;text-align:center;padding:24px;overflow:hidden;background:#000}\n#wzrk .screen.on{display:flex}\n#wzrk .screen.th{background:transparent}\n#wzrk #bgc{position:fixed;inset:0;width:100%;height:100%;z-index:49;display:none;background:#000}\n#wzrk.rankbg #bgc{display:block}\n#wzrk .back{position:absolute;top:18px;left:18px;z-index:5}\n#wzrk .corner{position:absolute;top:18px;right:18px;z-index:5}\n#wzrk #rkName{font-size:4rem;text-shadow:0 0 34px currentColor}\n#wzrk .pips{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;max-width:640px}\n#wzrk .pip{width:42px;height:42px;border-radius:50%;border:2px solid color-mix(in srgb,var(--c) 55%,transparent);background:#ffffff0a}\n#wzrk .pip.f{border-color:var(--c);background:radial-gradient(circle at 32% 30%,#fffb,var(--c) 45%,color-mix(in srgb,var(--c) 60%,#000));box-shadow:0 0 20px var(--c)}\n#wzrk .pip.n{animation:rk_pipIn .8s}\n#wzrk .pip.shake{animation:rk_pshake .55s}\n@keyframes rk_pipIn{0%{transform:scale(.2);opacity:0}60%{transform:scale(1.6)}100%{transform:scale(1)}}\n@keyframes rk_pshake{20%{transform:translateX(-7px) rotate(-8deg)}40%{transform:translateX(7px) rotate(8deg) scale(1.15)}100%{transform:scale(.6);opacity:.2}}\n#wzrk .ap{font-size:2.4rem;font-weight:900}\n#wzrk .ap.pop2{animation:rk_pipIn .7s}\n#wzrk #s-ranks{justify-content:flex-start;padding-top:80px;overflow-y:auto}\n#wzrk .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;width:min(980px,96vw)}\n#wzrk .rc{border:1px solid color-mix(in srgb,var(--c) 70%,transparent);border-radius:28px;padding:18px 14px;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 22%,#0b0b10cc),#0b0b10cc);font-size:3rem;transition:transform .2s;backdrop-filter:blur(6px)}\n#wzrk .rc:hover{transform:translateY(-4px)}\n#wzrk .rc b{display:block;font-size:1.25rem;margin:8px 0 2px;color:var(--c)}\n#wzrk .rc .sub{font-size:.9rem}\n#wzrk .rc.me{box-shadow:0 0 30px var(--c);border-width:2px}\n#wzrk .rc.lock{opacity:.5;filter:grayscale(.55)}\n#wzrk .tag{display:inline-block;font-size:.7rem;background:var(--c);color:#000;border-radius:99px;padding:2px 10px;margin-top:6px;font-weight:800}\n#wzrk label.tg{display:flex;gap:10px;align-items:center;font-size:1.1rem}\n#wzrk label.tg input{width:20px;height:20px}\n#wzrk .radar{position:relative;width:210px;height:210px;display:grid;place-items:center;font-size:4rem}\n#wzrk .radar::before,#wzrk .radar::after{content:\"\";position:absolute;inset:0;border-radius:50%;border:2px solid var(--c);animation:rk_ping 2.2s ease-out infinite}\n#wzrk .radar::after{animation-delay:1.1s}\n@keyframes rk_ping{from{transform:scale(.35);opacity:1}to{transform:scale(1.7);opacity:0}}\n#wzrk .radar .bd{width:1.5em;height:1.5em;margin:0}\n#wzrk #srT{font-size:3rem;font-weight:900}\n#wzrk .dots::after{content:\"\";animation:rk_d 1.2s steps(4) infinite}\n@keyframes rk_d{0%{content:\"\"}25%{content:\".\"}50%{content:\"..\"}75%{content:\"...\"}}\n#wzrk #s-load .ld{width:min(560px,92vw);text-align:left;display:grid;gap:10px;font-size:1.15rem;font-weight:700}\n#wzrk #s-load .ld div{display:flex;gap:12px;align-items:center;opacity:.35;transition:opacity .3s}\n#wzrk #s-load .ld div.on{opacity:1}\n#wzrk #s-load .ld div i{width:22px;text-align:center;font-style:normal}\n#wzrk #s-load .ld div.done{opacity:.9;color:var(--rc)}\n#wzrk .ldbar{width:min(560px,92vw);height:16px;border-radius:99px;background:#ffffff18;border:1px solid #ffffff30;overflow:hidden}\n#wzrk .ldbar b{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--rc),#fff);box-shadow:0 0 18px var(--rc)}\n#wzrk #ldPct{font-size:3rem;font-weight:900}\n#wzrk #s-match{justify-content:space-between;padding:18px;background:radial-gradient(circle at 50% 110%,color-mix(in srgb,var(--rc) 28%,#000),#000 62%),#000}\n#wzrk .score{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:22px;width:min(1050px,100%)}\n#wzrk .side{display:flex;flex-direction:column;gap:10px;padding:12px 18px;border-radius:22px;background:linear-gradient(180deg,#ffffff16,#ffffff06);border:1px solid #ffffff22}\n#wzrk .side.me{align-items:flex-start;border-left:5px solid #00e0ff}\n#wzrk .side.op{align-items:flex-end;border-right:5px solid #ff4d5a}\n#wzrk .nm{font-size:1.4rem;font-weight:800}\n#wzrk .rp{display:flex;gap:9px}\n#wzrk .rp i{width:20px;height:20px;border-radius:50%;border:2px solid #ffffff55;background:#ffffff10}\n#wzrk .rp.me i.f{background:#00e0ff;border-color:#00e0ff;box-shadow:0 0 14px #00e0ff}\n#wzrk .rp.op i.f{background:#ff4d5a;border-color:#ff4d5a;box-shadow:0 0 14px #ff4d5a}\n#wzrk .mid{text-align:center}\n#wzrk .sc{font-size:4.6rem;font-weight:900;line-height:1;display:flex;gap:18px;align-items:center;justify-content:center}\n#wzrk #scMe{color:#00e0ff;text-shadow:0 0 22px #00e0ff}\n#wzrk #scOp{color:#ff4d5a;text-shadow:0 0 22px #ff4d5a}\n#wzrk .sc .sep{opacity:.4;font-size:2.4rem}\n#wzrk #mTimer{font-size:2rem;font-weight:800;margin-top:6px;font-variant-numeric:tabular-nums}\n#wzrk #mCenter{position:absolute;inset:0;display:grid;place-items:center;font-size:8rem;font-weight:900;pointer-events:none;text-shadow:0 0 40px #000;z-index:2}\n#wzrk #mCenter.win{color:#2dff8a;font-size:3.6rem}\n#wzrk #mCenter.lose{color:#ff4d5a;font-size:3.6rem}\n#wzrk #mCenter.draw{color:#ffd426;font-size:3rem}\n#wzrk .pop{animation:rk_pop .5s}\n@keyframes rk_pop{from{transform:scale(1.9);opacity:0}}\n#wzrk #wall{position:absolute;inset:0;pointer-events:none;z-index:1}\n#wzrk #wall::before,#wzrk #wall::after{content:\"\";position:absolute;top:28%;bottom:28%;width:50%;background:repeating-linear-gradient(45deg,#2c2c34 0 14px,#121216 14px 28px);border:2px solid #666;transition:transform .8s}\n#wzrk #wall::before{left:0;border-right:0}\n#wzrk #wall::after{right:0;border-left:0}\n#wzrk #wall.open::before{transform:translateX(-102%)}\n#wzrk #wall.open::after{transform:translateX(102%)}\n#wzrk .mbot{width:min(560px,100%);display:grid;grid-template-columns:1fr;gap:24px;align-items:end}\n#wzrk .hpb{height:20px;background:#15151b;border-radius:10px;overflow:hidden;position:relative;border:1px solid #ffffff22}\n#wzrk .hpb .hp{position:absolute;inset:0 auto 0 0;background:linear-gradient(90deg,#2dff8a,#00e0ff);transition:width .15s}\n#wzrk .hpb .sh{position:absolute;left:0;bottom:0;height:7px;background:#4f8cff;box-shadow:0 0 10px #4f8cff}\n#wzrk .hpb::after{content:\"\";position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 2px),#000a calc(10% - 2px) 10%)}\n#wzrk .stats{display:flex;gap:16px;margin-top:10px;font-weight:700;flex-wrap:wrap}\n#wzrk .mtest{position:absolute;right:14px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:6px;background:#0d0d12e6;border:1px solid #ffffff26;border-radius:18px;padding:10px;z-index:3;max-height:90vh;overflow:auto}\n#wzrk .mtest button{padding:6px 10px;font-size:.82rem;text-align:left}\n#wzrk .mtest hr{border:0;border-top:1px solid #ffffff22;width:100%;margin:3px 0}\n#wzrk #s-result.quake{animation:rk_quake .7s}\n@keyframes rk_quake{10%,30%,50%,70%,90%{transform:translateX(-10px)}20%,40%,60%,80%{transform:translateX(10px)}}\n#wzrk .rs-title{font-size:clamp(3rem,10vw,7.5rem);font-weight:900;letter-spacing:.06em;opacity:0;line-height:1}\n#wzrk .rs-title.slam{animation:rk_slam .9s cubic-bezier(.2,1.4,.4,1) forwards}\n@keyframes rk_slam{0%{transform:scale(3.4);opacity:0}60%{transform:scale(.92);opacity:1}100%{transform:scale(1);opacity:1}}\n#wzrk .rs-stage{opacity:0;transform:translateY(30px) scale(.9);transition:opacity .7s,transform .7s;display:flex;flex-direction:column;align-items:center;gap:14px}\n#wzrk .rs-stage.in{opacity:1;transform:none}\n#wzrk .rs-badge{font-size:8rem;line-height:1;position:relative}\n#wzrk .rs-badge .half{display:block}\n#wzrk .rs-badge .half.l{clip-path:inset(0 50% 0 0)}\n#wzrk .rs-badge .half.r{position:absolute;inset:0;clip-path:inset(0 0 0 50%)}\n#wzrk .rs-badge .crack{position:absolute;left:50%;top:-4%;bottom:-4%;width:26px;margin-left:-13px;background:#fff;box-shadow:0 0 24px #fff;clip-path:polygon(30% 0,85% 12%,15% 28%,95% 45%,10% 62%,90% 78%,35% 100%,65% 100%,10% 78%,90% 62%,5% 45%,85% 28%,15% 12%,70% 0);opacity:0}\n#wzrk .rs-badge.split{animation:rk_rumble 2.4s ease-in}\n#wzrk .rs-badge.split .crack{animation:rk_crackIn 1.4s forwards,rk_crackOut .4s 2.2s forwards}\n#wzrk .rs-badge.split .half.l{animation:rk_halfL 1.4s 2.2s cubic-bezier(.5,0,1,.7) forwards}\n#wzrk .rs-badge.split .half.r{animation:rk_halfR 1.4s 2.2s cubic-bezier(.5,0,1,.7) forwards}\n@keyframes rk_rumble{0%{transform:translateX(0)}10%{transform:translateX(-3px)}20%{transform:translateX(3px)}30%{transform:translateX(-5px)}40%{transform:translateX(5px)}50%{transform:translateX(-7px)}60%{transform:translateX(7px)}70%{transform:translateX(-10px) scale(1.04)}80%{transform:translateX(10px) scale(1.06)}90%{transform:translateX(-12px) scale(1.08)}100%{transform:translateX(0) scale(1.1);filter:brightness(2)}}\n#wzrk #s-result.quake2{animation:rk_quake2 2.4s}\n@keyframes rk_quake2{0%,100%{transform:none}20%{transform:translate(-3px,2px)}40%{transform:translate(4px,-3px)}60%{transform:translate(-6px,4px)}80%{transform:translate(8px,-5px)}90%{transform:translate(-10px,6px)}}\n#wzrk .rs-badge.glow .bd{animation:rk_glowP 1.2s ease-in-out infinite alternate}\n@keyframes rk_glowP{from{filter:drop-shadow(0 0 .2em var(--c))}to{filter:drop-shadow(0 0 .7em var(--c)) brightness(1.25)}}\n#wzrk .rs-badge.slamIn{animation:rk_slamIn 1.4s cubic-bezier(.2,1.4,.4,1)}\n@keyframes rk_crackIn{from{opacity:0;transform:scaleY(0)}to{opacity:1;transform:scaleY(1)}}\n@keyframes rk_crackOut{to{opacity:0}}\n@keyframes rk_halfL{from{transform:scale(1.1)}to{transform:translate(-220px,420px) rotate(-55deg) scale(1.1);opacity:0}}\n@keyframes rk_halfR{from{transform:scale(1.1)}to{transform:translate(220px,420px) rotate(55deg) scale(1.1);opacity:0}}\n@keyframes rk_shake2{25%{transform:translateX(-8px)}50%{transform:translateX(8px)}75%{transform:translateX(-5px)}}\n@keyframes rk_slamIn{0%{transform:scale(4);opacity:0;filter:brightness(4)}55%{transform:scale(.88);opacity:1}100%{transform:none;filter:none}}\n#wzrk .rs-badge .bd{width:1.6em;height:1.6em;margin:0;filter:drop-shadow(0 0 .3em var(--c))}\n#wzrk .rs-badge.out{animation:rk_bOut .5s forwards}\n#wzrk .rs-badge.in2{animation:rk_bIn 1.1s cubic-bezier(.2,1.5,.4,1)}\n#wzrk .rs-badge.drop{animation:rk_bDrop .6s forwards}\n#wzrk .rs-badge.rise{animation:rk_bRise .9s cubic-bezier(.2,1.2,.4,1)}\n@keyframes rk_bOut{to{transform:scale(.2) rotate(120deg);opacity:0}}\n@keyframes rk_bIn{from{transform:scale(0) rotate(-200deg);opacity:0}to{transform:none;opacity:1}}\n@keyframes rk_bDrop{to{transform:translateY(170px) rotate(25deg) scale(.7);opacity:0;filter:grayscale(1)}}\n@keyframes rk_bRise{from{transform:translateY(-220px);opacity:0}to{transform:none;opacity:1}}\n#wzrk .rs-name{font-size:2.6rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase;text-shadow:0 0 26px currentColor}\n#wzrk .rs-delta{font-size:5rem;font-weight:900;opacity:0;line-height:1;min-height:1em}\n#wzrk .rs-delta.on2{animation:rk_deltaPop 1.2s forwards}\n#wzrk .rs-delta.plus{color:#2dff8a;text-shadow:0 0 34px #2dff8a}\n#wzrk .rs-delta.minus{color:#ff4d5a;text-shadow:0 0 34px #ff4d5a}\n#wzrk .rs-delta.zero{color:#aaa;text-shadow:none}\n@keyframes rk_deltaPop{0%{transform:scale(.2) translateY(50px);opacity:0}30%{transform:scale(1.6);opacity:1}100%{transform:scale(1);opacity:1}}\n#wzrk .rs-note{font-size:1.7rem;font-weight:800;min-height:2.2em;opacity:0;transition:opacity .6s}\n#wzrk .rs-note.in{opacity:1}\n#wzrk #rsCont{opacity:0;pointer-events:none;transition:opacity .6s}\n#wzrk #rsCont.vis{opacity:1;pointer-events:auto}\n#wzrk .fx{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:4}\n#wzrk .fx .flash{position:absolute;inset:0;background:radial-gradient(circle,#fff,transparent 70%);animation:rk_flash 1s forwards}\n@keyframes rk_flash{from{opacity:.95}to{opacity:0}}\n#wzrk .fx .ring{position:absolute;left:50%;top:48%;width:80px;height:80px;margin:-40px;border-radius:50%;border:6px solid var(--fc);animation:rk_ringx 1.7s ease-out forwards;opacity:0}\n@keyframes rk_ringx{from{transform:scale(.3);opacity:1}to{transform:scale(20);opacity:0}}\n#wzrk .fx .pt{position:absolute;left:50%;top:48%;width:var(--s);height:var(--s);margin:calc(var(--s)/-2);border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,var(--fc));box-shadow:0 0 14px var(--fc);animation:rk_burst 2s cubic-bezier(.1,.8,.3,1) forwards}\n@keyframes rk_burst{from{transform:translate(0,0) scale(.4);opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(1);opacity:0}}\n#wzrk .board{display:grid;gap:12px;width:min(780px,94vw)}\n#wzrk .brow{display:grid;grid-template-columns:1fr 90px 130px;align-items:center;gap:12px;padding:14px 22px;border-radius:26px;background:linear-gradient(180deg,#ffffff1a,#ffffff08);border:1px solid #ffffff22;backdrop-filter:blur(6px);text-align:left}\n#wzrk .brow.head{background:none;border:0;opacity:.6;font-size:.8rem;letter-spacing:.15em;text-transform:uppercase;padding:0 22px;backdrop-filter:none}\n#wzrk .brow.w{border-color:var(--rc);box-shadow:0 0 34px color-mix(in srgb,var(--rc) 60%,transparent)}\n#wzrk .bn{font-size:1.4rem;font-weight:800;display:flex;align-items:center}\n#wzrk .bpts{font-size:2.3rem;font-weight:900;text-align:center}\n#wzrk .bdmg{text-align:center;font-size:1.2rem;font-weight:700}\n#wzrk{position:fixed;inset:0;z-index:99990;pointer-events:none;--rc:#7a5cff;transition:--rc .9s;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;color:#fff}\n#wzrk .screen{pointer-events:auto;z-index:50}\n#wzrk button.ffa{border:1px solid color-mix(in srgb,var(--rc) 75%,transparent);letter-spacing:.04em;text-transform:uppercase;font-size:inherit}\n#wzrk #s-search{gap:22px}\n#wzrk #s-search button{min-width:150px}\n#wzrk #mmHud{position:fixed;top:12px;left:50%;transform:translateX(-50%);width:min(760px,94vw);pointer-events:none;z-index:5}\n#wzrk #mmHud .score{width:100%;gap:14px}\n#wzrk #mmHud .sc{font-size:2.8rem}\n#wzrk #mmHud #mTimer{font-size:1.5rem;margin-top:2px}\n#wzrk #mmHud .side{padding:8px 14px;border-radius:16px;background:rgba(12,12,16,.78);backdrop-filter:none}\n#wzrk #mmHud .nm{font-size:1.1rem;display:flex;align-items:center;gap:4px}\n#wzrk #mmHud .nm .bd{width:1.3em;height:1.3em;margin:0 .2em}\n#wzrk #mmHud .mid{background:rgba(12,12,16,.78);padding:6px 18px;border-radius:16px}\n#wzrk #mCenter{position:fixed;inset:0;display:grid;place-items:center;pointer-events:none;z-index:6;font-weight:900;font-size:8rem;text-shadow:0 0 40px #000}\n#wzrk #mCenter.lose{color:#ff4d5a;font-size:3.6rem}#wzrk #mCenter.win{color:#2dff8a;font-size:3.6rem}#wzrk #mCenter.draw{color:#ffd426;font-size:3rem}\n#wzrk #mmDock{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:90;display:flex;flex-direction:column;align-items:center;gap:10px;pointer-events:none}\n#wzrk .mmc{pointer-events:auto;min-width:290px;text-align:center;padding:14px 22px 14px;border-radius:14px;background:rgba(12,12,16,.92);box-shadow:0 6px 24px rgba(0,0,0,.6);user-select:none}\n#wzrk .mmc.search{border:1px solid rgba(255,196,0,.6);border-bottom:4px solid #ffc400}\n#wzrk .mmc.found{border:1px solid rgba(45,255,138,.6);border-bottom:4px solid #2dff8a;animation:rk_tin .3s}\n#wzrk .mmt{font-weight:800;font-size:1.05rem;letter-spacing:.03em}\n#wzrk .mmt b{color:#ffc400}#wzrk .mmc.found .mmt b{color:#2dff8a}\n#wzrk .mmsub{margin-top:6px;opacity:.85;font-weight:700;display:flex;align-items:center;justify-content:center}\n#wzrk .mmsub .bd{width:1.4em;height:1.4em;margin:0 .35em}\n#wzrk .mmbar{height:4px;margin:10px 0 8px;border-radius:99px;background:#ffffff1a;overflow:hidden}\n#wzrk .mmbar i{display:block;height:100%;width:40%;background:#ffc400;border-radius:99px;animation:rk_mmslide 1.4s ease-in-out infinite alternate}\n@keyframes rk_mmslide{from{margin-left:0}to{margin-left:60%}}\n#wzrk .mmtime{font-size:1.6rem;font-weight:900;font-variant-numeric:tabular-nums}\n#wzrk .mmc button{margin-top:8px;padding:6px 18px;font-size:.85rem}\n\n#wzrk #mmPick{position:fixed;left:50%;bottom:110px;transform:translateX(-50%);z-index:7;text-align:center;pointer-events:auto;background:rgba(12,12,16,.9);border:1px solid rgba(0,170,255,.5);border-radius:14px;padding:14px 20px;box-shadow:0 6px 24px rgba(0,0,0,.6)}\n#wzrk #mmPick .pkt{font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#aaccff;margin-bottom:10px}\n#wzrk #mmPick .pkr{display:flex;gap:12px}\n#wzrk #mmPick button{min-width:130px;padding:12px 18px;font-size:1.05rem}\n#wzrk #mmPick button b{display:inline-block;background:#00aaff;color:#fff;border-radius:6px;padding:0 8px;margin-right:8px}\n#wzrk #mmPick button.sel{border:2px solid #00aaff;box-shadow:0 0 18px rgba(0,170,255,.6)}\n";
  document.head.appendChild(style);

  /* ---------- DOM ---------- */
  const R = document.createElement('div');
  R.id = 'wzrk';
  R.innerHTML = `<canvas id="bgc"></canvas>
<section class="screen th" id="s-ranked">
  <button class="back" id="rkBack">← Retour</button>
  <button class="corner" id="rkSet">⚙ Paramètres ranked</button>
  <div class="eyebrow">Ranked 1v1</div>
  <div class="bigbadge" id="rkBadge"></div>
  <h1 id="rkName"></h1>
  <div id="rkPips"></div>
  <div class="sub" id="rkExtra"></div>
  <button class="big" id="rkPlay">Jouer</button>
  <div class="row"><button id="rkAll">Tous les ranks</button></div>
</section>
<section class="screen th" id="s-ranks">
  <button class="back" id="rcBack">← Retour</button>
  <div class="eyebrow">Progression</div>
  <h1>Tous les ranks</h1>
  <div class="cards" id="cards"></div>
</section>
<section class="screen th" id="s-rkset">
  <button class="back" id="rqBack">← Retour</button>
  <div class="eyebrow">Ranked</div>
  <h1>Paramètres ranked</h1>
  <label class="tg"><input type="checkbox" id="rqShow"> Afficher mon rank à côté de mon nom</label>
</section>
<section class="screen th" id="s-search">
  <h1>Recherche d'une game<span class="dots"></span></h1>
  <div class="radar" id="srRadar"></div>
  <div id="srT">0 s</div>
  <button id="srCancel">Annuler</button>
  <button id="srFfa" class="ffa">ALLER EN FFA LE TEMPS DE TROUVER</button>
</section>
<section class="screen th" id="s-load">
  <h1>Chargement de la partie<span class="dots"></span></h1>
  <div class="radar" id="ldRadar"></div>
  <div id="ldPct">0 %</div>
  <div class="ldbar"><b id="ldBar"></b></div>
  <div class="ld" id="ldList"></div>
  <div class="sub" id="ldVs"></div>
</section>
<section class="screen th" id="s-result">
  <div class="rs-title" id="rsTitle"></div>
  <div class="rs-stage" id="rsStage">
    <div class="rs-badge" id="rsBadge"></div>
    <div class="rs-name" id="rsName"></div>
    <div id="rsPips"></div>
  </div>
  <div class="rs-delta" id="rsDelta"></div>
  <div class="rs-note" id="rsNote"></div>
  <div class="fx" id="rsFx"></div>
</section>
<section class="screen th" id="s-score">
  <div class="eyebrow">Récapitulatif</div>
  <h1 id="scTitle"></h1>
  <div class="board" id="board"></div>
  <div class="row"><button class="big" id="scQuit">Quitter</button></div>
</section>
<div id="mmHud" style="display:none">
  <div class="score">
    <div class="side me"><div class="nm" id="nmMe"></div><div class="rp me" id="rpMe"></div></div>
    <div class="mid">
      <div class="sc"><span id="scMe">0</span><span class="sep">—</span><span id="scOp">0</span></div>
      <div id="mTimer">2:00</div>
      <div class="sub" id="mRound"></div>
    </div>
    <div class="side op"><div class="nm" id="nmOp"></div><div class="rp op" id="rpOp"></div></div>
  </div>
</div>
<div id="mCenter"></div>
<div id="mmPick" style="display:none">
  <div class="pkt">Choisis ton arme</div>
  <div class="pkr">
    <button data-w="ak47"><b>1</b> AK-47</button>
    <button data-w="m4"><b>2</b> M4A1</button>
  </div>
</div>
<div id="mmDock">
  <div class="mmc search" id="mmC1" style="display:none">
    <div class="mmt">Recherche de joueurs <b>1/2</b></div>
    <div class="mmbar"><i></i></div>
    <div class="mmtime" id="mmT">0 s</div>
    <button id="mmCancel">Annuler</button>
  </div>
  <div class="mmc found" id="mmC2" style="display:none">
    <div class="mmt">Joueur trouvé <b>2/2</b></div>
    <div class="mmsub" id="mmFoundName"></div>
  </div>
</div>`;
  document.body.appendChild(R);
  const $ = s => R.querySelector(s);
  const $$ = s => [...R.querySelectorAll(s)];
  const rnd = a => a[Math.floor(Math.random() * a.length)];

  const setTheme = c => R.style.setProperty('--rc', c);

  /* ---------- fond : aurore animée ---------- */
const cv=$('#bgc'),cx=cv.getContext('2d');
let W=0,H=0,DPR=1,col=[122,92,255],fr=0;
function resize(){DPR=Math.min(window.devicePixelRatio||1,2);W=cv.width=Math.round(innerWidth*DPR);H=cv.height=Math.round(innerHeight*DPR)}
addEventListener('resize',resize);resize();
const motes=Array.from({length:120},()=>({x:Math.random(),y:Math.random(),r:Math.random()*1.9+.4,s:Math.random()*.6+.2,p:Math.random()*6.28}));
function readColor(){
  const v=getComputedStyle(R).getPropertyValue('--rc').trim();
  if(v[0]==='#'&&v.length>=7)col=[parseInt(v.slice(1,3),16),parseInt(v.slice(3,5),16),parseInt(v.slice(5,7),16)];
  else{const m=v.match(/[\d.]+/g);if(m&&m.length>=3)col=[+m[0],+m[1],+m[2]]}
}
function bgFrame(t){
  requestAnimationFrame(bgFrame);
  if(!R.classList.contains('rankbg'))return;
  if(fr++%3===0)readColor();
  const [r,g,b]=col,c=a=>`rgba(${r},${g},${b},${a})`,T=t/1000;
  cx.globalCompositeOperation='source-over';
  cx.fillStyle='#000';cx.fillRect(0,0,W,H);
  const halo=cx.createRadialGradient(W/2,H*1.05,0,W/2,H*1.05,H*.95);
  halo.addColorStop(0,c(.3));halo.addColorStop(1,c(0));
  cx.fillStyle=halo;cx.fillRect(0,0,W,H);
  cx.globalCompositeOperation='lighter';
  for(let k=0;k<4;k++){
    const base=H*(.3+k*.1),amp=H*(.06+k*.014),sp=.16+k*.06,ph=k*1.7,hgt=H*(.36-k*.04),pts=[];
    for(let x=0;x<=W+1;x+=W/64){
      pts.push([x,base+Math.sin(x/W*3.2+T*sp+ph)*amp+Math.sin(x/W*7.1-T*sp*1.3+ph*2)*amp*.45]);
    }
    cx.beginPath();cx.moveTo(pts[0][0],pts[0][1]);
    pts.forEach(p=>cx.lineTo(p[0],p[1]));
    for(let i=pts.length-1;i>=0;i--)cx.lineTo(pts[i][0],pts[i][1]+hgt);
    cx.closePath();
    const lg=cx.createLinearGradient(0,base-amp*1.5,0,base+amp*1.5+hgt);
    lg.addColorStop(0,c(0));lg.addColorStop(.14,c(.34-k*.05));lg.addColorStop(1,c(0));
    cx.fillStyle=lg;cx.fill();
    cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));
    cx.strokeStyle=c(.6-k*.1);cx.lineWidth=2*DPR;cx.shadowColor=c(.9);cx.shadowBlur=14*DPR;cx.stroke();cx.shadowBlur=0;
  }
  const lite=`${(r+255)>>1},${(g+255)>>1},${(b+255)>>1}`;
  motes.forEach(m=>{
    m.y-=m.s*.0006;if(m.y<-.02)m.y=1.02;
    const a=.25+.45*(.5+.5*Math.sin(T*1.4+m.p));
    cx.beginPath();cx.arc(m.x*W+Math.sin(T*.3+m.p)*14*DPR,m.y*H,m.r*DPR,0,6.283);
    cx.fillStyle=`rgba(${lite},${a})`;cx.fill();
  });
  cx.globalCompositeOperation='source-over';
  const v=cx.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.95);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.78)');
  cx.fillStyle=v;cx.fillRect(0,0,W,H);
}
requestAnimationFrame(bgFrame);



  /* ---------- logos SVG ---------- */
const SH='M50 4 L90 18 V50 C90 74 72 90 50 97 C28 90 10 74 10 50 V18 Z';
const IN='M50 11 L83 23 V50 C83 70 68 83 50 90 C32 83 17 70 17 50 V23 Z';
const chev=y=>`<path d="M26 ${y} L50 ${y+15} L74 ${y} V${y+12} L50 ${y+27} L26 ${y+12} Z" fill="#fff" fill-opacity=".92"/>`;
const shield=(g,st,n)=>`<path d="${SH}" fill="url(#${g})" stroke="${st}" stroke-width="3" stroke-linejoin="round"/><path d="${IN}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>${n===1?chev(36):chev(24)+chev(46)}<path d="M12 20 L50 6 L50 52 Z" fill="#fff" fill-opacity=".16"/>`;
const grad=(id,a,b,c)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const SPRITE=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
${grad('gB','#ffd0a0','#e8883a','#8a4210')}${grad('gA','#ffffff','#b8c4d4','#6d7a8c')}${grad('gE','#a6ffd0','#19c96b','#0a6b3a')}${grad('gC','#e8fcff','#4fd8ff','#1976a8')}${grad('gX','#f4d4ff','#c46bff','#6a1fd1')}${grad('gT','#fff3a8','#ffd426','#c28a00')}
<radialGradient id="gXbg"><stop offset="0" stop-color="#34105c"/><stop offset="1" stop-color="#08010f"/></radialGradient>
<radialGradient id="gXc"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#e2a8ff"/><stop offset="1" stop-color="#8a2be2"/></radialGradient>
</defs>
<symbol id="bd-bronze" viewBox="0 0 100 100">${shield('gB','#5a2e0a',1)}</symbol>
<symbol id="bd-argent" viewBox="0 0 100 100">${shield('gA','#3d4757',2)}</symbol>
<symbol id="bd-emeraude" viewBox="0 0 100 100">
 <polygon points="30,18 70,18 94,42 50,94 6,42" fill="url(#gE)" stroke="#06502a" stroke-width="3" stroke-linejoin="round"/>
 <polygon points="30,18 70,18 62,42 38,42" fill="#fff" fill-opacity=".38"/>
 <polygon points="30,18 6,42 38,42" fill="#fff" fill-opacity=".18"/>
 <path d="M6 42 H94 M38 42 L50 94 M62 42 L50 94" stroke="#fff" stroke-opacity=".5" stroke-width="2" fill="none"/>
</symbol>
<symbol id="bd-chrome" viewBox="0 0 100 100">
 <path d="M30 40 L3 26 L13 54 L30 58 Z" fill="url(#gC)" stroke="#0b4a66" stroke-width="3" stroke-linejoin="round"/>
 <path d="M70 40 L97 26 L87 54 L70 58 Z" fill="url(#gC)" stroke="#0b4a66" stroke-width="3" stroke-linejoin="round"/>
 <path d="M50 4 L72 40 L50 96 L28 40 Z" fill="url(#gC)" stroke="#0b4a66" stroke-width="3" stroke-linejoin="round"/>
 <path d="M50 4 L72 40 L50 40 Z" fill="#fff" fill-opacity=".4"/>
 <path d="M50 4 V96 M28 40 H72" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
</symbol>
<symbol id="bd-anti" viewBox="0 0 100 100">
 <circle cx="50" cy="50" r="46" fill="url(#gXbg)" stroke="#c46bff" stroke-width="3"/>
 <g fill="none" stroke="url(#gX)" stroke-width="4">
  <ellipse cx="50" cy="50" rx="42" ry="15"/><ellipse cx="50" cy="50" rx="42" ry="15" transform="rotate(60 50 50)"/><ellipse cx="50" cy="50" rx="42" ry="15" transform="rotate(120 50 50)"/>
 </g>
 <circle cx="50" cy="50" r="14" fill="url(#gXc)"/>
 <circle cx="92" cy="50" r="4.5" fill="#fff"/><circle cx="29" cy="86" r="4.5" fill="#fff"/><circle cx="29" cy="14" r="4.5" fill="#fff"/>
</symbol>
<symbol id="bd-top" viewBox="0 0 100 100">
 <circle cx="50" cy="54" r="43" fill="url(#gT)" stroke="#7a5200" stroke-width="3"/>
 <circle cx="50" cy="54" r="34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
 <path d="M22 52 L31 28 L42 43 L50 22 L58 43 L69 28 L78 52 L73 68 H27 Z" fill="#fff7cc" stroke="#7a5200" stroke-width="2.5" stroke-linejoin="round"/>
 <circle cx="31" cy="26" r="4.5" fill="#ff3d81"/><circle cx="50" cy="19" r="5" fill="#00e0ff"/><circle cx="69" cy="26" r="4.5" fill="#ff3d81"/>
 <text x="50" y="90" text-anchor="middle" font-size="22" font-weight="900" fill="#5a3a00" font-family="system-ui,sans-serif">1</text>
</symbol></svg>`;
R.insertAdjacentHTML('afterbegin',SPRITE);

  /* ---------- ranks ---------- */
const RANKS=[
 {k:'bronze',n:'Bronze',c:'#ff9a3c',max:3},
 {k:'argent',n:'Argent',c:'#cfd8e3',max:3},
 {k:'emeraude',n:'Émeraude',c:'#2dff8a',max:5},
 {k:'chrome',n:'Chrome',c:'#4fd8ff',max:10},
 {k:'anti',n:'Antimatière',c:'#c46bff',max:Infinity}];
const TOP={k:'top',n:'Top 1',c:'#ffd426'};
  let LEADER = { name: '', pts: 0 };
  let S = { name: '', tier: 0, pts: 0, showRank: true };
  let storeKey = null;
  const save = () => { if (storeKey) LS(storeKey, JSON.stringify(S)); };
  function loadFor(nameKey, name) {
    storeKey = 'wz_ranked_v3';                       // une seule clé par navigateur (le serveur Render redémarre, pas le navigateur)
    let found = null;
    try {
      const s = JSON.parse(LS(storeKey));
      if (s && s.tier >= 0 && s.tier < 5) found = s;
    } catch (e) {}
    if (!found) {                                    // reprise d'un ancien rank enregistré par instance
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k || k.indexOf('wz_ranked_v2_') !== 0) continue;
          const s = JSON.parse(localStorage.getItem(k));
          if (s && s.tier >= 0 && s.tier < 5 && (!found || s.tier * 1000 + s.pts > found.tier * 1000 + found.pts)) found = s;
        }
      } catch (e) {}
    }
    if (found) S = Object.assign({ showRank: true }, found);
    S.name = name;
    save();
  }
  const rankOf = (t, p, name) => (t === 4 && p > 0 && (p > LEADER.pts || (p === LEADER.pts && LEADER.name === name))) ? TOP : RANKS[Math.max(0, Math.min(4, t))];
  const ri = (t, p) => rankOf(t, p, S.name);
  const me = () => ri(S.tier, S.pts);
  const badge = r => `<svg class="bd" viewBox="0 0 100 100" style="--c:${r.c}"><use href="#bd-${r.k}"/></svg>`;
  function pips(t, p) {
    const r = RANKS[t];
    if (t === 4) return `<div class="ap" style="color:${ri(t, p).c}">${p} points d'antimatière</div>`;
    let h = `<div class="pips" style="--c:${r.c}">`;
    for (let i = 0; i < r.max; i++) h += `<span class="pip${i < p ? ' f' : ''}"></span>`;
    return h + `</div><div class="sub" style="margin-top:8px">${p} / ${r.max}</div>`;
  }

  /* ---------- pseudo + rank en haut à gauche (existant dans le jeu : conservé) ---------- */
  const chip = document.getElementById('wz-idchip');
  function updateHud() {
    const nm = (net() && net().name && net().name()) || window.WZ_NAME || S.name || '';
    if (nm) S.name = nm;
    if (chip) chip.innerHTML = (S.showRank ? badge(me()) : '') + `<span>${esc(S.name || '...')}</span>`;
  }
  setInterval(updateHud, 2000);

  /* ---------- écrans plein écran ---------- */
  let cur = null;
  function setBlock(on) {
    const settingsEl = document.getElementById('settings-menu'), instr = document.getElementById('instructions');
    if (on) {
      isSettingsOpen = true;
      try { window.wzResetInput(); } catch (e) {}
      try { document.exitPointerLock(); } catch (e) {}
      if (settingsEl) settingsEl.style.display = 'none';
      if (instr) instr.style.display = 'none';
    } else {
      isSettingsOpen = false;
      try { window.wzRelock(); } catch (e) {}
      setTimeout(() => {
        const ins = document.getElementById('instructions');
        if (!document.pointerLockElement && !isDead && !cur && ins) ins.style.display = 'block';
      }, 900);
    }
  }
  function show(id, color) {
    const was = cur;
    $$('.screen').forEach(s => s.classList.toggle('on', s.id === id));
    cur = id || null;
    if (id) setTheme(color || me().c);
    R.classList.toggle('rankbg', !!id && $('#' + id).classList.contains('th'));
    if (!!was !== !!cur) setBlock(!!cur);
    updateDock();
  }

  function renderRanked() {
    const r = me();
    $('#rkBadge').innerHTML = badge(r);
    $('#rkName').textContent = r.n; $('#rkName').style.color = r.c;
    $('#rkPips').innerHTML = pips(S.tier, S.pts);
    $('#rkExtra').textContent = (S.tier === 4 && LEADER.name) ? `Top 1 actuel : ${LEADER.name} (${LEADER.pts} pts). Dépasse-le pour prendre la place.` : '';
    $('#rkPlay').textContent = SRCH ? 'Voir le matchmaking' : 'Jouer';
  }
  function renderRanks() {
    const ci = me() === TOP ? 5 : S.tier, all = [...RANKS, TOP];
    $('#cards').innerHTML = all.map((r, i) => {
      const sub = i < 4 ? r.max + ' points pour monter' : i === 4 ? 'Points illimités' : "Le plus de points d'antimatière";
      return `<div class="rc${i === ci ? ' me' : ''}${i > ci ? ' lock' : ''}" style="--c:${r.c}">${badge(r)}<b>${r.n}</b><span class="sub">${sub}</span>${i === ci ? '<br><span class="tag">TON RANK</span>' : ''}</div>`;
    }).join('');
  }
  function openMenu() {
    if (M) { notify('Partie ranked en cours'); return; }
    if (cur === 'sr-none') return;
    updateHud(); renderRanked();
    if (!cur) { const st = document.getElementById('settings-menu'); if (st) st.style.display = 'none'; }
    show('s-ranked');
  }

  /* ---------- matchmaking : recherche + petites interfaces ---------- */
  let SRCH = null;       // { t0, iv }
  const fmtT = s => s < 60 ? s + ' s' : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  function updateDock() {
    $('#mmC1').style.display = (SRCH && !cur && !M) ? 'block' : 'none';
  }
  function tickSearch() {
    if (!SRCH) return;
    const t = fmtT(Math.floor((Date.now() - SRCH.t0) / 1000));
    $('#srT').textContent = t; $('#mmT').textContent = t;
  }
  function startSearch() {
    if (SRCH || M) return;
    if (!net() || !net().online()) { notify('Connexion au serveur en cours...'); return; }
    SRCH = { t0: Date.now(), iv: setInterval(tickSearch, 500) };
    const r = me();
    $('#srRadar').style.setProperty('--c', r.c); $('#srRadar').innerHTML = badge(r);
    $('#srT').textContent = '0 s'; $('#mmT').textContent = '0 s';
    send({ t: 'mm_search', tier: S.tier, pts: S.pts });
    show('s-search');
  }
  function stopSearch(tellServer) {
    if (SRCH) { clearInterval(SRCH.iv); SRCH = null; }
    if (tellServer) send({ t: 'mm_cancel' });
    updateDock();
  }
  $('#srCancel').onclick = () => { stopSearch(true); openMenu(); };
  $('#mmCancel').onclick = () => { stopSearch(true); };
  $('#srFfa').onclick = () => { show(null); };           // on reste en FFA, la recherche continue en arrière-plan
  $('#rkBack').onclick = () => show(null);
  $('#rkPlay').onclick = () => { if (SRCH) show('s-search'); else startSearch(); };
  $('#rkAll').onclick = () => { renderRanks(); show('s-ranks'); };
  $('#rkSet').onclick = () => { $('#rqShow').checked = S.showRank; show('s-rkset'); };
  $('#rqBack').onclick = openMenu; $('#rcBack').onclick = openMenu;
  $('#rqShow').onchange = e => { S.showRank = e.target.checked; save(); updateHud(); };
  document.addEventListener('keydown', e => {
    if (e.code !== 'Escape' || !cur) return;
    if (cur === 's-ranked') show(null);
    else if (cur === 's-ranks' || cur === 's-rkset') openMenu();
  });

  /* ---------- arène 1v1 (créée à la volée, supprimée en fin de partie) ---------- */
  const SPAWN = { 1: { x: 409.4, z: -0.6, yaw: -Math.PI / 2 }, 2: { x: 468.6, z: -0.3, yaw: Math.PI / 2 } };
  const FLOOR_Y = 371.75;
  const DOOR_WALLS = { 1: ['Maison 6 - mur droit.191', 'Maison 6 - mur droit.192', 'Maison 6 - mur droit.193'],
                       2: ['Maison 6 - mur droit.175', 'Maison 6 - mur droit.176', 'Maison 6 - mur droit.177'] };
  const COUNT_TEXTS = ['Texte.015', 'Texte.013'];             // "dans N" : côté joueur 1 / côté joueur 2
  const HIDE_TEXTS = ['Texte.014', 'Texte.015', 'Texte.012', 'Texte.013'];
  let ARENA = null, SNAP = null;
  function textTex(txt) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    const tex = new THREE.CanvasTexture(cv);
    const draw = t => {
      const x = cv.getContext('2d'); x.clearRect(0, 0, 1024, 512);
      let size = 300; const fam = 'system-ui,Segoe UI,Arial,sans-serif';
      x.font = 'bold ' + size + 'px ' + fam; const w = x.measureText(t).width;
      if (w > 960) { size = Math.max(10, Math.floor(size * 960 / w)); x.font = 'bold ' + size + 'px ' + fam; }
      x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 512, 266);
      tex.needsUpdate = true;
    };
    draw(txt); return { tex, draw };
  }
  function buildArena() {
    if (ARENA) return;
    const group = new THREE.Group(); group.name = 'wz1v1';
    const byName = {}, obs = [], d2r = Math.PI / 180, box = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1);
    const mats = {};
    const mat = m => {
      const k = JSON.stringify(m); if (mats[k]) return mats[k];
      return (mats[k] = new THREE.MeshStandardMaterial({ color: m.c, metalness: m.me, roughness: m.ro, emissive: m.e, emissiveIntensity: m.ei, opacity: m.op, transparent: m.op < 1, side: THREE.DoubleSide }));
    };
    (window.WZ_ARENA_1V1 || []).forEach(o => {
      let mesh;
      if (o.s === 'text') {
        const tt = textTex(o.m.t);
        mesh = new THREE.Mesh(plane, new THREE.MeshStandardMaterial({ color: o.m.c, metalness: o.m.me, roughness: o.m.ro, emissive: o.m.e, emissiveIntensity: o.m.ei, map: tt.tex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }));
        mesh.userData.draw = tt.draw; mesh.userData.orig = o.m.t;
      } else if (o.s === 'plane') {
        mesh = new THREE.Mesh(plane, mat(o.m)); mesh.rotation.x = -Math.PI / 2;
        mesh.position.set(o.p[0], o.p[1], o.p[2]); mesh.scale.set(o.k[0], o.k[2], 1); mesh.name = o.n; mesh.receiveShadow = true;
        group.add(mesh); byName[o.n] = { mesh }; return;
      } else mesh = new THREE.Mesh(box, mat(o.m));
      mesh.position.set(o.p[0], o.p[1], o.p[2]);
      mesh.rotation.set(o.r[0] * d2r, o.r[1] * d2r, o.r[2] * d2r, 'XYZ');
      mesh.scale.set(o.k[0], o.k[1], o.k[2]); mesh.name = o.n; mesh.castShadow = o.s !== 'text'; mesh.receiveShadow = true;
      group.add(mesh); mesh.updateMatrixWorld(true);
      const info = { mesh };
      if (o.s !== 'text') { info.ob = { box: new THREE.Box3().setFromObject(mesh), type: 'wall' }; obstacles.push(info.ob); obs.push(info.ob); }
      byName[o.n] = info;
    });
    group.add(new THREE.HemisphereLight(0xffffff, 0x445066, 0.75));
    scene.add(group);
    ARENA = { group, byName, obs };
  }
  function setWalls(names, on) {
    names.forEach(n => {
      const i = ARENA && ARENA.byName[n]; if (!i) return;
      i.mesh.visible = on;
      if (i.ob) {
        const k = obstacles.indexOf(i.ob);
        if (on && k < 0) obstacles.push(i.ob); else if (!on && k >= 0) obstacles.splice(k, 1);
      }
    });
  }
  function setCountText(t) {
    COUNT_TEXTS.forEach(n => { const i = ARENA && ARENA.byName[n]; if (i && i.mesh.userData.draw) i.mesh.userData.draw(t); });
  }
  function destroyArena() {
    if (!ARENA) return;
    ARENA.obs.forEach(o => { const k = obstacles.indexOf(o); if (k >= 0) obstacles.splice(k, 1); });
    scene.remove(ARENA.group);
    ARENA.group.traverse(o => { if (o.material && o.material.map) o.material.map.dispose(); });
    ARENA = null;
    groundLevel = 1.7;
  }

  /* ---------- partie ---------- */
  let M = null, RTOK = 0, LAST = null, botMax = null;
  const LOADS = ['Chargement des armes', 'Chargement de la map', 'Chargement des textures', 'Chargement des sons', 'Chargement des joueurs', 'Chargement de tout'];
  const LOAD_MS = 4200;
  const fmtM = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const dots = n => [0, 1, 2].map(i => `<i class="${i < n ? 'f' : ''}"></i>`).join('');

  function onFound(m) {
    if (M) return;
    const wasSearching = !!SRCH; stopSearch(false);
    M = { mid: m.mid, slot: m.slot, opp: m.opp, oppRank: rankOf(m.opp.tier, m.opp.pts, m.opp.name), my: 0, op: 0, round: 0, dmg: 0, taken: 0, phase: 'found', end: null };
    $('#mmC1').style.display = 'none';
    $('#mmFoundName').innerHTML = badge(M.oppRank) + esc(m.opp.name);
    $('#mmC2').style.display = 'block';
    const mm = M;
    setTimeout(() => {
      if (M !== mm) return;
      $('#mmC2').style.display = 'none';
      startLoading();
    }, 5000);
  }
  function startLoading() {
    if (!M) return;
    const mm = M, r = me();
    SNAP = { hasWeapon, equippedWeapon, ammo, reserveAmmo, inventoryPlates, inventoryStimulants };
    $('#ldRadar').style.setProperty('--c', r.c); $('#ldRadar').innerHTML = badge(r);
    $('#ldVs').innerHTML = esc(S.name) + '  VS  ' + esc(M.opp.name);
    $('#ldList').innerHTML = LOADS.map(t => `<div><i>○</i>${t}</div>`).join('');
    $('#ldBar').style.width = '0'; $('#ldPct').textContent = '0 %';
    show('s-load');
    M.phase = 'loading';
    try { buildArena(); } catch (e) { console.error(e); }
    const rows = $$('#ldList div'), t0 = Date.now();
    const iv = setInterval(() => {
      if (M !== mm) { clearInterval(iv); return; }
      const f = Math.min(1, (Date.now() - t0) / LOAD_MS);
      $('#ldBar').style.width = (f * 100) + '%'; $('#ldPct').textContent = Math.floor(f * 100) + ' %';
      const k = Math.min(LOADS.length - 1, Math.floor(f * LOADS.length));
      rows.forEach((d, i) => { d.classList.toggle('on', i <= k); d.classList.toggle('done', i < k || f >= 1); d.firstChild.textContent = (i < k || f >= 1) ? '✓' : i === k ? '…' : '○'; });
      if (f >= 1) { clearInterval(iv); send({ t: 'mm_ready' }); }
    }, 100);
  }
  function renderHud() {
    if (!M) return;
    $('#nmMe').innerHTML = (S.showRank ? badge(me()) : '') + esc(S.name);
    $('#nmOp').innerHTML = esc(M.opp.name) + badge(M.oppRank);
    $('#scMe').textContent = M.my; $('#scOp').textContent = M.op;
    $('#rpMe').innerHTML = dots(M.my); $('#rpOp').innerHTML = dots(M.op);
    $('#mRound').textContent = 'Manche ' + M.round + ' · premier à 3';
  }
  function center(txt, cls, ms) {
    const c = $('#mCenter'); c.className = cls || ''; c.textContent = txt;
    if (cls === 'pop') { void c.offsetWidth; }
    if (ms) { const t = ++RTOK; const keep = M; setTimeout(() => { if (c.textContent === txt) { c.textContent = ''; c.className = ''; } }, ms); }
  }
  let PICK = LS('wz_ranked_weapon') === 'm4' ? 'm4' : 'ak47';
  function pickWeapon(w) {
    if (!M || (M.phase !== 'count')) return;
    PICK = w === 'm4' ? 'm4' : 'ak47'; LS('wz_ranked_weapon', PICK);
    setEquippedWeapon(PICK, false);
    maxMagazine = 30; ammo = 30; reserveAmmo = 30; isReloading = false;
    updateHUD(); renderPick();
  }
  function renderPick() { $$('#mmPick button').forEach(b => b.classList.toggle('sel', b.dataset.w === PICK)); }
  $$('#mmPick button').forEach(b => { b.onclick = () => pickWeapon(b.dataset.w); });
  document.addEventListener('keydown', e => {
    if (!M || M.phase !== 'count' || e.repeat) return;
    if (e.code === 'Digit1') { e.preventDefault(); pickWeapon('ak47'); }
    else if (e.code === 'Digit2') { e.preventDefault(); pickWeapon('m4'); }
  });
  function setupRound() {
    const sp = SPAWN[M.slot];
    if (ARENA) { setWalls(DOOR_WALLS[1].concat(DOOR_WALLS[2]), true); HIDE_TEXTS.forEach(n => { const i = ARENA.byName[n]; if (i) i.mesh.visible = true; }); }
    groundLevel = FLOOR_Y + 1.7;
    try { window.wzResetInput(); } catch (e) {}
    try { endSlide(); } catch (e) {}
    isShooting = false; isReloading = false; isPlating = false; isUsingStimulant = false; speedBoostTimer = 0;
    isDead = false; document.getElementById('death-screen').style.display = 'none';
    camera.position.set(sp.x, groundLevel, sp.z);
    velocityY = 0; isGrounded = true; yaw = sp.yaw; pitch = 0;
    camera.rotation.order = 'YXZ'; camera.rotation.y = yaw; camera.rotation.x = pitch;
    // action 11 : équipement de départ (60 munitions, 2 stimulants, 5 plaques)
    setEquippedWeapon(PICK, false);
    maxMagazine = 30; ammo = 30; reserveAmmo = 30;
    inventoryStimulants = 2; inventoryPlates = 5; equippedPlates = 0; shieldPoints = 0; playerHealth = 100;
    lastDamageTime = performance.now();
    if (window.wzBotRules) { if (botMax === null) botMax = window.wzBotRules.max; window.wzBotRules.max = 0; }
    try { window.wzClearLocalBots && window.wzClearLocalBots(); } catch (e) {}
    updateHUD();
  }
  function onRound(m) {
    if (!M) return;
    if (M.phase === 'loading' || cur === 's-load') {
      const k = M; setTimeout(() => {}, 0);
    }
    M.round = m.round; M.my = m.score[0]; M.op = m.score[1]; M.phase = 'count';
    const tok = ++RTOK;
    setupRound();
    if (cur === 's-load') show(null);
    $('#mmHud').style.display = 'block'; renderHud();
    renderPick(); $('#mmPick').style.display = 'block';
    $('#mTimer').textContent = fmtM(m.secs);
    const go = Math.max(0, m.go_in) * 1000, step = go / 3;
    const mm = M;
    const alive = () => M === mm && RTOK === tok;
    // action 9 : compte à rebours 3 → 2 → 1 (1 s par chiffre), identique dans la map et dans l'interface
    [3, 2, 1].forEach((n, i) => setTimeout(() => {
      if (!alive()) return;
      setCountText('dans ' + n); center(String(n), 'pop');
    }, i * step));
    setTimeout(() => {
      if (!alive()) return;
      // action 10 : retirer les murs et les textes ; la manche commence
      setWalls(DOOR_WALLS[1].concat(DOOR_WALLS[2]), false);
      HIDE_TEXTS.forEach(n => { const i = ARENA && ARENA.byName[n]; if (i) i.mesh.visible = false; });
      M.phase = 'fight'; M.t0 = performance.now(); M.secs = m.secs;
      $('#mmPick').style.display = 'none';
      center('GO !', 'pop', 800);
    }, go);
  }
  function onRoundEnd(m) {
    if (!M) return;
    M.my = m.score[0]; M.op = m.score[1]; M.phase = 'between';
    $('#mmPick').style.display = 'none';
    RTOK++;
    isShooting = false;
    renderHud();
    const res = m.result;
    center(res === 'win' ? 'MANCHE GAGNÉE' : res === 'lose' ? 'MANCHE PERDUE' : 'MATCH NUL — nouvelle manche', res, 2600);
  }
  function onEnd(m) {
    if (!M) return;
    M.end = m; M.phase = 'ending';
    M.my = m.score[0]; M.op = m.score[1]; M.dmg = m.dmg[0]; M.taken = m.dmg[1];
    renderHud();
    const mm = M;
    setTimeout(() => { if (M === mm) finishMatch(); }, m.forfeit ? 600 : 2400);
  }
  function restoreFfa() {
    // action 19 : suppression de la map 1v1 ; action 18 : retour à la map FFA de base
    destroyArena();
    if (window.wzBotRules && botMax !== null) { window.wzBotRules.max = botMax; botMax = null; }
    $('#mmHud').style.display = 'none'; $('#mmPick').style.display = 'none'; center('', '');
    isShooting = false; isReloading = false; isPlating = false; isUsingStimulant = false;
    try { respawnPlayer(); } catch (e) { camera.position.copy(PLAYER_SPAWN); }
    if (SNAP) {
      if (SNAP.hasWeapon) { setEquippedWeapon(SNAP.equippedWeapon, false); }
      else { hasWeapon = false; if (playerGun && playerGun.parent) playerGun.parent.remove(playerGun); }
      ammo = SNAP.ammo; reserveAmmo = SNAP.reserveAmmo; inventoryPlates = SNAP.inventoryPlates; inventoryStimulants = SNAP.inventoryStimulants;
      SNAP = null;
    }
    updateHUD();
  }
  function finishMatch() {
    const mm = M, win = !!mm.end.win;
    LAST = { win, m: mm };
    M = null; RTOK++;
    restoreFfa();
    const res = applyResult(win);
    send({ t: 'mm_rank', tier: S.tier, pts: S.pts });
    playResult(win, res);
  }
  // le temps de la manche (affichage)
  setInterval(() => {
    if (M && M.phase === 'fight') $('#mTimer').textContent = fmtM(M.secs - (performance.now() - M.t0) / 1000);
  }, 250);

  /* ---------- changement de rank ---------- */
  function applyResult(win) {
    const before = { tier: S.tier, pts: S.pts, r: me() };
    if (win) { S.pts++; if (S.tier < 4 && S.pts >= RANKS[S.tier].max) { S.tier++; S.pts = 0; } }
    else { if (S.pts > 0) S.pts--; else if (S.tier > 0) { S.tier--; S.pts = RANKS[S.tier].max; } }
    save(); updateHud();
    return { before };
  }

  /* ---------- récap animé (action 15 : 5 s) puis scoreboard (action 16) ---------- */
  let RES_T0 = 0;
/* ---------- récap animé ---------- */
let RT=0;
function setStage(r,t,p){
  const b=$('#rsBadge');b.className='rs-badge';b.innerHTML=badge(r);
  $('#rsName').textContent=r.n;$('#rsName').style.color=r.c;
  $('#rsPips').innerHTML=pips(t,p);
}
function fx(color,count,gravity){
  const box=$('#rsFx');
  let h=`<i class="ring" style="--fc:${color}"></i><i class="ring" style="--fc:${color};animation-delay:.25s"></i>`;
  for(let i=0;i<count;i++){
    const a=Math.random()*Math.PI*2,d=160+Math.random()*520,s=8+Math.random()*22;
    const dx=Math.cos(a)*d,dy=Math.sin(a)*d+(gravity?260:0);
    h+=`<i class="pt" style="--fc:${color};--s:${s}px;--dx:${dx}px;--dy:${dy}px;animation-delay:${Math.random()*.25}s"></i>`;
  }
  box.insertAdjacentHTML('beforeend',h);
}
function splitBadge(r){
  const B=$('#rsBadge');
  B.className='rs-badge split';
  B.innerHTML=`<span class="half l">${badge(r)}</span><span class="half r">${badge(r)}</span><i class="crack"></i>`;
}
function retitle(text,color){
  const T=$('#rsTitle');T.className='rs-title';void T.offsetWidth;
  T.textContent=text;T.style.color=color;T.style.textShadow=`0 0 50px ${color}`;T.className='rs-title slam';
}
function playResult(win,res){
  const tok=++RT;RES_T0=Date.now();
  const later=(fn,ms)=>setTimeout(()=>{if(tok===RT&&cur==='s-result')fn()},ms);
  const b=res.before,a={tier:S.tier,pts:S.pts,r:me()},changed=b.r!==a.r;
  const col=win?'#2dff8a':'#ff4d5a';
  show('s-result',b.r.c);
  $('#s-result').classList.remove('quake','quake2');
  retitle(win?'VICTOIRE':'DÉFAITE',col);
  $('#rsStage').className='rs-stage';
  $('#rsDelta').className='rs-delta';$('#rsDelta').textContent='';
  $('#rsNote').className='rs-note';$('#rsNote').textContent='';
  $('#rsFx').innerHTML='';
  setStage(b.r,b.tier,b.pts);

  later(()=>$('#rsStage').classList.add('in'),1100);

  // le point gagné ou perdu, en grand
  later(()=>{
    const D=$('#rsDelta'),pp=$$('#rsPips .pip');
    const noLoss=!win&&b.tier===0&&b.pts===0;
    D.textContent=win?'+1':noLoss?'0':'−1';
    D.className='rs-delta on2 '+(win?'plus':noLoss?'zero':'minus');
    if(b.tier===4&&a.tier===4){const ap=$('#rsPips .ap');ap.textContent=a.pts+" points d'antimatière";ap.classList.add('pop2')}
    else if(win){if(pp[b.pts])pp[b.pts].classList.add('f','n')}
    else if(b.pts>0){const p=pp[b.pts-1];p.classList.add('shake');later(()=>p.classList.remove('f','shake'),600)}
  },2100);

  if(!changed){
    later(()=>{
      const N=$('#rsNote');
      N.textContent=noLossText(b,a,win);N.style.color=win?'#2dff8a':'#ff9a9a';N.className='rs-note in';
    },3300);
    later(()=>RESULT_DONE(tok,false),3900);
    return;
  }

  // changement de rank : grosse animation
  later(()=>{
    const B=$('#rsBadge'),N=$('#rsNote');
    if(win){
      // ~10 s : fissure + secousse (3 s), explosion du nouveau rank, puis vagues d'effets jusqu'à 10 s
      splitBadge(b.r);
      const Q=$('#s-result');Q.classList.remove('quake2');void Q.offsetWidth;Q.classList.add('quake2');
      fx(b.r.c,24,true);
      later(()=>fx(b.r.c,20,false),800);
      later(()=>fx('#fff',20,true),1600);
      later(()=>{
        setTheme(a.r.c);
        fx(a.r.c,90,false);
        $('#rsFx').insertAdjacentHTML('afterbegin','<i class="flash"></i>');
        setStage(a.r,a.tier,a.pts);$('#rsBadge').className='rs-badge slamIn';
        later(()=>{$('#rsBadge').className='rs-badge glow'},1400);
        retitle(a.r===TOP?'TOP 1 !':'LEVEL UP',a.r.c);
        N.textContent=b.r.n+'  →  '+a.r.n;N.style.color=a.r.c;N.className='rs-note in';
      },2600);
      [4200,5800,7400,9000].forEach((ms,i)=>later(()=>{
        fx(a.r.c,50+i*10,false);
        if(i%2===0)$('#rsFx').insertAdjacentHTML('afterbegin','<i class="flash"></i>');
      },ms));
    }else{
      setTheme(a.r.c);
      fx('#ff4d5a',40,true);
      $('#s-result').classList.add('quake');
      B.className='rs-badge drop';
      later(()=>{setStage(a.r,a.tier,a.pts);$('#rsBadge').className='rs-badge rise'},550);
      retitle(b.r===TOP?'TOP 1 PERDU':'RANK PERDU','#ff4d5a');
      N.textContent=b.r.n+'  →  '+a.r.n;N.style.color='#ff9a9a';
    }
    N.className='rs-note in';
    $('#rsDelta').className='rs-delta';
  },3700);
  later(()=>RESULT_DONE(tok,true),win?3700+10200:7500);
}
function noLossText(b,a,win){
  if(!win&&b.tier===0&&b.pts===0)return 'Aucun point à perdre — tu restes à Bronze 0';
  if(a.tier===4)return a.pts+" points d'antimatière";
  return a.r.n+' · '+a.pts+' / '+RANKS[a.tier].max;
}


function RESULT_DONE(tok,changed){
  // le récap reste affiché 5 s au minimum ; une animation de level up est jouée en entier
  const left=Math.max(0,5000-(Date.now()-RES_T0))+(changed?900:0);
  setTimeout(()=>openScoreboard(tok),left);
}

  function openScoreboard(tok) {
    if (tok !== RT || cur !== 's-result') return;
    renderScore(); show('s-score');
  }
  function renderScore() {
    const { win, m } = LAST, r = me(), col = win ? '#2dff8a' : '#ff4d5a';
    $('#scTitle').textContent = (win ? 'Victoire' : 'Défaite') + '  ' + m.my + ' — ' + m.op;
    $('#scTitle').style.color = col; $('#scTitle').style.textShadow = `0 0 36px ${col}`;
    const row = (name, rk, pts, dmg, w) => `<div class="brow${w ? ' w' : ''}"><div class="bn">${badge(rk)}${esc(name)}</div><div class="bpts">${pts}</div><div class="bdmg">${dmg}</div></div>`;
    $('#board').innerHTML = `<div class="brow head"><div>Joueur</div><div style="text-align:center">Points</div><div style="text-align:center">Dégâts infligés</div></div>`
      + row(S.name, r, m.my, m.dmg, win) + row(m.opp.name, m.oppRank, m.op, m.taken, !win);
  }
  $('#scQuit').onclick = () => {                      // action 18 : QUITTER → map FFA de base
    show(null);
    try { respawnPlayer(); } catch (e) {}
    updateDock();
  };

  /* ---------- messages du serveur ---------- */
  function onMsg(m) {
    switch (m.t) {
      case 'mm_status': if (m.state === 'idle') stopSearch(false); break;
      case 'mm_found': onFound(m); break;
      case 'mm_round': onRound(m); break;
      case 'mm_roundend': onRoundEnd(m); break;
      case 'mm_end': onEnd(m); break;
      case 'mm_leader': LEADER = { name: m.name || '', pts: m.pts || 0 }; updateHud(); break;
    }
  }
  function onWelcome(name, nameKey) { loadFor(nameKey, name); updateHud(); send({ t: 'mm_rank', tier: S.tier, pts: S.pts }); }
  function onDisconnect() {
    stopSearch(false);
    if (M) {
      M = null; RTOK++; $('#mmC2').style.display = 'none';
      if (cur === 's-load') show(null);
      restoreFfa(); notify('Connexion perdue : partie ranked annulée');
    }
  }
  function onLocalDeath() {
    if (!M) return false;
    isShooting = false;
    if (M.phase === 'fight') center('ÉLIMINÉ', 'lose');
    return true;                                    // pas d'écran de mort : le serveur gère la manche
  }

  window.wzRanked = {
    onMsg, onWelcome, onDisconnect, onLocalDeath, openMenu,
    blocksInput: () => !!cur,
    active: () => !!M
  };
  if (window.WZNet && WZNet.online() && WZNet.nameKey) onWelcome(WZNet.name(), WZNet.nameKey());
  updateHud();
})();
