/* ---- Growth + money (BIRCO standard, 2026-11-15) ----
 * 1. "More from BIRCO" (shared module birco/crosspromo.js): title-screen button + end-of-game bar. Never during play.
 * 2. Full Game owners: no promo interruptions, and a "Double it!" bonus after a game.
 * 3. Bottom banner ad (store apps only, BIRCO banner directive 2026-12-12): ONE banner in a fixed bottom slot, shown
 *    ONLY on the title menu and the end-of-game results bar. Hidden in every game round, the shop, Online Vs, tournaments,
 *    the Full Game / grown-up / payment sheets and More from BIRCO. No video, interstitial or rewarded ads.
 *    Past Full Game buyers (bought before CDN.ads.pastBuyersBefore) stay ad-free; later buyers keep the banner.
 *    Ads load only when the store build ran with CD_ADS=on (app/ads-apply.mjs).
 */
window.CDM=(()=>{
 const full=()=>!!(window.CD&&CD.isFull&&CD.isFull());
 const ads=()=>!!(window.CDN&&CDN.ads&&CDN.ads.available);
 const ls=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
 // ad-free = a Full Game bought before the banner release (on this phone, or found by Restore / reinstall)
 const adFree=()=>{if(!full())return false;if(ls('cd_adfree')==='1')return true;
  const cut=Date.parse((window.CDN&&CDN.ads&&CDN.ads.pastBuyersBefore)||'');let at=0;try{at=+JSON.parse(ls('cd_full')).at||0}catch(e){}
  return !!cut&&at>0&&at<cut};
 const CAP=5000,MIN=100;
 let base=null,bar=null,hold=null,busy=false,adOn=false;
 if(window.BIRCO&&BIRCO.promo)BIRCO.promo.init({game:'cashdiamond',fallback:window.CD_PROMO||null,isFull:full,
  onOpen:()=>{paused=true},onClose:()=>{if(busy)release();else paused=false}});

 const css=document.createElement('style');css.textContent=`
.cdmBar{position:fixed;left:50%;bottom:max(12px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:25;width:calc(100% - 24px);max-width:420px;box-sizing:border-box;
 background:var(--cream);color:var(--ink);border:3px solid var(--ink);border-radius:16px;box-shadow:0 5px 0 var(--ink);padding:8px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;font-family:var(--body);font-weight:700;font-size:14px}
.cdmBar b{flex:1 1 100%;text-align:center;font-size:15px}
.cdmBar button{flex:1 1 40%;min-width:0;font-family:var(--display);font-size:15px;padding:9px 6px 6px;border:3px solid var(--ink);border-radius:12px;box-shadow:0 3px 0 var(--ink);cursor:pointer;color:var(--ink)}
.cdmBar .cdmGo{background:#5ee08a}.cdmBar .cdmMore{background:var(--sun)}
`;document.head.appendChild(css);

 function hide(){if(bar){bar.remove();bar=null}adSync()}
 function release(){const h=hold;hold=null;busy=false;paused=false;hide();if(h&&G===h.g)h.fn()}
 // The game asks before auto-starting the next game. While the bar is up it waits a little longer,
 // and while the player is using it (video, More from BIRCO) it waits until they are done.
 function after(fn){const g=G;if(busy){hold={fn,g};return}
  if(bar&&!bar.dataset.waited){bar.dataset.waited='1';setTimeout(()=>{if(G===g)after(fn)},2500);return}
  hide();fn()}
 function start(){base=S.money;hold=null;busy=false;hide();adSync(true)}
 function menu(){hide();hold=null;busy=false;base=null}
 function end(){if(!G||G.online||G.vs||base==null)return;const gain=S.money-base;base=null;
  const canDouble=gain>=MIN&&full(),reward=Math.min(gain,CAP);
  const promo=window.BIRCO&&BIRCO.promo;
  if(!canDouble&&!promo)return;
  hide();bar=document.createElement('div');bar.className='cdmBar';
  bar.innerHTML=(canDouble?`<b>You won ${fmt(gain)} this game!</b><button class="cdmGo" data-go>Double it! (Full Game)</button>`:'')+
   (promo?'<button class="cdmMore" data-more>More from BIRCO</button>':'');
  bar.addEventListener('pointerdown',e=>e.stopPropagation());
  const go=bar.querySelector('[data-go]');if(go)go.onclick=()=>double(reward,go);
  const mo=bar.querySelector('[data-more]');if(mo)mo.onclick=()=>{busy=true;paused=true;BIRCO.promo.open()};
  document.body.appendChild(bar);adSync();
 }
 function double(n,btn){if(busy&&btn.disabled)return;busy=true;paused=true;btn.disabled=true;pay(n)}
 function pay(n){S.money+=n;save();ui();banner('CASH DOUBLED!','+'+fmt(n),'#5ee08a',1600);hide();setTimeout(release,1700)}

 // title screen: "More from BIRCO" (and the ad privacy link where the law needs one)
 addEventListener('load',()=>{const m=document.getElementById('modes');if(!m||!window.BIRCO)return;
  const b=document.createElement('button');b.className='big alt';b.id='moreBtn';b.textContent='More from BIRCO';b.style.flex='1 1 100%';
  b.onclick=()=>{const extra=ads()&&!adFree()?'<button class="bpLink" data-privacy hidden>Ad privacy choices</button>':'';BIRCO.promo.open(null,extra);
   const pv=document.querySelector('.bpSheet [data-privacy]');if(pv)CDN.ads.privacyNeeded().then(r=>{if(r){pv.hidden=false;pv.onclick=()=>CDN.ads.privacy()}})};
  const fb=document.getElementById('fullBtn');m.insertBefore(b,fb||null)});
 // ---- the banner: decide on every change of screen (and a light 300 ms check as a safety net) ----
 const css2=document.createElement('style');css2.textContent=`
body.cdAd #title{padding-bottom:calc(var(--cdAdSlot) + env(safe-area-inset-bottom) + 8px)!important}
body.cdAd .cdmBar{bottom:calc(var(--cdAdSlot) + env(safe-area-inset-bottom) + 8px)}
`;document.head.appendChild(css2);
 const shown=id=>{const e=document.getElementById(id);return !!e&&!e.hidden};
 // true only on a menu or results screen with nothing else open
 function adScreen(){if(!G)return false;
  if(document.querySelector('.cdsheet,.bpSheet'))return false;            // Full Game, grown-up check, payment, More from BIRCO
  if(shown('shop')||shown('online')||shown('tour'))return false;          // shop, Online Vs lobby, tournament bracket
  if(G.online||G.vs)return false;                                           // online games and their results
  if(shown('title'))return G.phase==='title';                               // title menu (league, Derby and Pitch pickers)
  return !!bar&&!busy;                                                      // end-of-game results bar
 }
 function adWanted(){return ads()&&!adFree()&&adScreen()}
 function adSync(off){const w=!off&&adWanted();if(w===adOn)return;adOn=w;
  document.documentElement.style.setProperty('--cdAdSlot',((window.CDN&&CDN.ads&&CDN.ads.slot)||50)+'px');
  document.body.classList.toggle('cdAd',w);                                 // the slot is kept free first, so nothing shifts
  CDN.ads.banner(w)}
 if(ads()){setInterval(()=>adSync(),300);addEventListener('load',()=>adSync());
  // a reinstall / new phone: Restore finds a purchase made before the banner release -> ad-free again
  addEventListener('load',()=>{if(CDN.pastBuyer)CDN.pastBuyer().then(r=>{if(r){try{localStorage.setItem('cd_adfree','1')}catch(e){}adSync()}}).catch(()=>{})})}
 return{start,end,after,hide:menu,isFull:full,adFree,adScreen,adWanted}})();
