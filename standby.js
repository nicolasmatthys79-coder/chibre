(()=>{
 const KEY='chibre_standby',defaults={mode:'scores',delay:30,dim:0,names:true,symbolBrightness:30};
 let prefs={...defaults};try{const saved=JSON.parse(localStorage.getItem(KEY));if(saved)prefs={...prefs,...saved};else if(localStorage.getItem('chibre_keep_awake')==='true')prefs.mode='always';}catch(e){}
 if(!['off','always','scores'].includes(prefs.mode))prefs.mode='scores';if(![15,30,60,120,300].includes(Number(prefs.delay)))prefs.delay=30;prefs.dim=Math.min(100,Math.max(0,Number(prefs.dim)||0));prefs.symbolBrightness=Number.isFinite(Number(prefs.symbolBrightness))?Math.min(100,Math.max(0,Number(prefs.symbolBrightness))):30;
 let lastActivity=Date.now(),wake=null,wanted=false,requesting=false,swallowUntil=0,screen,page;
 const text={off:'Désactivé',always:'Écran toujours allumé',scores:'Scores uniquement'};
 function slate(){return document.getElementById('slateDialog');}
 function isApple(){return !!document.getElementById('sheet');}
 function blocked(){return [...document.querySelectorAll('dialog[open]')].some(d=>d!==slate()&&d!==document.getElementById('appleSlateDialog')&&d!==document.getElementById('appleVictory')&&d!==screen);}
 async function keepAwake(on){
  wanted=on;if(window.AndroidSettings){window.AndroidSettings.keepScreenOn(on);return;}
  if(!on){const old=wake;wake=null;if(old)try{await old.release();}catch(e){}return;}
  if(wake||requesting||!navigator.wakeLock||document.visibilityState!=='visible')return;requesting=true;
  try{const lock=await navigator.wakeLock.request('screen');if(!wanted){await lock.release();return;}wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null;});}catch(e){}finally{requesting=false;}
 }
 function teamName(team){const input=document.getElementById('name'+team);return input?.value||document.getElementById('slateName'+team)?.textContent||(team==='A'?'Nous':'Eux');}
 function score(team){return (document.getElementById('total'+team)?.textContent||'0').replace(/🏆\uFE0F?/gu,'').trim();}
 function winnerTrophy(section,visible){
  let trophy=section.querySelector('.standby-trophy');
  if(!trophy){trophy=document.createElement('div');trophy.className='standby-trophy';trophy.textContent='🏆';trophy.setAttribute('aria-label','Gagnant');section.appendChild(trophy);}
  trophy.hidden=!visible;
 }
 function fitStandbyScores(target){
  if(!target.isConnected||!target.getBoundingClientRect().width)return;
  const scores=[...target.querySelectorAll('.standby-team strong')].filter(score=>!score.hidden);
  scores.forEach(score=>{
   score.style.removeProperty('font-size');
   const section=score.closest('.standby-team'),inline=target.classList.contains('apple-landscape-standby'),name=section.querySelector('h2');
   const sectionStyle=getComputedStyle(section);
   const paddingX=(parseFloat(sectionStyle.paddingLeft)||0)+(parseFloat(sectionStyle.paddingRight)||0);
   const paddingY=(parseFloat(sectionStyle.paddingTop)||0)+(parseFloat(sectionStyle.paddingBottom)||0);
   const gap=inline?(parseFloat(sectionStyle.columnGap)||20):0;
   const nameWidth=inline&&name&&!name.hidden?name.getBoundingClientRect().width+gap:0;
   const availableWidth=Math.max(1,section.clientWidth-paddingX-nameWidth-12);
   const siblings=[...section.children].filter(el=>el!==score&&!el.hidden);
   const used=inline?0:siblings.reduce((sum,el)=>{const style=getComputedStyle(el);return sum+el.getBoundingClientRect().height+(parseFloat(style.marginTop)||0)+(parseFloat(style.marginBottom)||0);},0);
   const availableHeight=Math.max(1,section.clientHeight-paddingY-used-12);
   // Mesurer aussi le texte débordant : une boîte contrainte peut masquer sa largeur réelle.
   for(let pass=0;pass<12;pass++){
    const rect=score.getBoundingClientRect();
    const width=Math.max(score.scrollWidth,score.offsetWidth,inline?0:rect.width),height=Math.max(score.scrollHeight,score.offsetHeight);
    const ratio=Math.min(1,availableWidth/Math.max(1,width),availableHeight/Math.max(1,height));
    if(ratio>=.995)break;
    score.style.setProperty('font-size',Math.max(.1,parseFloat(getComputedStyle(score).fontSize)*ratio*.97)+'px','important');
   }
  });
  // Retenir la plus grande taille qui convient à tous les scores visibles.
  const commonSize=Math.min(...scores.map(score=>parseFloat(getComputedStyle(score).fontSize)).filter(Number.isFinite));
  if(Number.isFinite(commonSize))scores.forEach(score=>score.style.setProperty('font-size',commonSize+'px','important'));
 }
 function scheduleStandbyFit(target){requestAnimationFrame(()=>fitStandbyScores(target));}
 function draw(target,preview=false){
  target.style.setProperty('--standby-dim',String(prefs.dim/100));
  target.style.setProperty('--standby-symbol-opacity',String(prefs.symbolBrightness/100));
  if(isApple()){
   const count=playerCount(),result=blueState(),counts=result.counts,eliminated=eliminationState();
   target.classList.add('apple-standby');target.classList.toggle('apple-landscape-standby',!preview&&document.body.classList.contains('apple-slate-open'));target.style.setProperty('--standby-players',String(count));
   if(target.dataset.playerCount!==String(count)){
    target.replaceChildren();const content=document.createElement('div');content.className='standby-apple-content';target.appendChild(content);
    for(let c=0;c<count;c++){const section=document.createElement('section');section.className='standby-team';const name=document.createElement('h2'),score=document.createElement('strong');section.append(name,score);content.appendChild(section);}
    const hint=document.createElement('small');hint.textContent='Touchez l’écran pour réactiver la feuille';content.appendChild(hint);target.dataset.playerCount=String(count);
   }
   target.querySelectorAll('.standby-team').forEach((section,c)=>{const name=section.querySelector('h2');name.hidden=!prefs.names;name.textContent=data.names[c]||'Joueur '+(c+1);let lost=section.querySelector('.standby-lost');if(!lost){lost=document.createElement('div');lost.className='standby-lost';name.after(lost);}lost.textContent='Perdu! 🙁';lost.hidden=!eliminated[c];const score=section.querySelector('strong');score.hidden=eliminated[c];score.textContent=eliminated[c]?'':counts[c]+' / 7';winnerTrophy(section,result.winners.includes(c));});
   scheduleStandbyFit(target);if(preview)page.querySelector('output').textContent=prefs.dim+' %';return;
  }

  const suitIndex=state.winnerTeam?lastCompletedRound():currentDoubleRound();
  // Show a sample suit in settings; the live screen uses only the recorded suit.
  const suit=state.roundSuits?.[suitIndex]||(preview?'♠':null);
  for(const side of ['left','right']){let mark=target.querySelector('.standby-suit-'+side);if(!mark){mark=document.createElement('span');mark.className='standby-suit standby-suit-'+side;mark.setAttribute('aria-hidden','true');target.appendChild(mark);}mark.textContent=['♠','♥','♦','♣'].includes(suit)?suit:'';mark.hidden=!mark.textContent;mark.classList.toggle('red-suit',suit==='♥'||suit==='♦');mark.dataset.team=side==='left'?'B':'A';}
  const miseMode=document.body.classList.contains('mise-page');target.classList.toggle('mise-standby',miseMode);
  for(const team of ['A','B']){const name=target.querySelector('[data-team-name="'+team+'"]'),total=target.querySelector('[data-team-score="'+team+'"]');name.hidden=!prefs.names;name.textContent=teamName(team);const hasMiseGoal=miseMode;total.replaceChildren(document.createTextNode(score(team)));if(hasMiseGoal){const goal=document.createElement('span');goal.className='standby-goal';goal.textContent='/ '+(state.miseDraftPending?'?':teamGoal(team));total.appendChild(goal);}total.setAttribute('aria-label',hasMiseGoal?'Points gagnés / Objectif':'Points');winnerTrophy(total.closest('.standby-team'),String(state.winnerTeam||'').toLowerCase()===team.toLowerCase());}
  scheduleStandbyFit(target);if(preview)page.querySelector('output').textContent=prefs.dim+' %';
 }
 function hide(){if(screen?.open)screen.close();lastActivity=Date.now();}
 function persist(){localStorage.setItem(KEY,JSON.stringify(prefs));hide();render();tick();}
 function render(){if(!page)return;page.querySelectorAll('[data-standby-mode]').forEach(b=>b.setAttribute('aria-checked',String(b.dataset.standbyMode===prefs.mode)));page.querySelector('select').value=String(prefs.delay);page.querySelector('input[type=range]').value=String(prefs.dim);page.querySelector('[data-symbol-brightness]').value=String(prefs.symbolBrightness);page.querySelector('[data-symbol-brightness-value]').textContent=prefs.symbolBrightness+' %';page.querySelector('input[type=checkbox]').checked=prefs.names;draw(page.querySelector('.standby-preview'),true);}
 function tick(){
  const active=document.visibilityState==='visible',history=document.getElementById('historyPage'),board=isApple()||(!!document.getElementById('totalA')&&!!document.getElementById('totalB')&&(!history||getComputedStyle(history).display==='none'));
  keepAwake(active&&(prefs.mode==='always'||(prefs.mode==='scores'&&board)));
  if(!active||prefs.mode!=='scores'||!board||blocked()){if(screen?.open)hide();lastActivity=Date.now();return;}
  if(screen.open){draw(screen);return;}
  if(Date.now()-lastActivity>=prefs.delay*1000){draw(screen);screen.showModal();scheduleStandbyFit(screen);window.AndroidSettings?.standbyScreen?.(true);}
 }
 window.addEventListener('resize',()=>{if(screen?.open)scheduleStandbyFit(screen);if(page?.open)scheduleStandbyFit(page.querySelector('.standby-preview'));});
 document.addEventListener('DOMContentLoaded',()=>{
  const totals='<section class="standby-team opposite"><h2 data-team-name="B"></h2><strong data-team-score="B"></strong></section><section class="standby-team"><h2 data-team-name="A"></h2><strong data-team-score="A"></strong></section>';
  page=document.createElement('dialog');page.id='standbySettings';page.className='settings-page standby-settings';page.setAttribute('aria-label','Mode veille');
  page.innerHTML='<div class="settings-heading"><button type="button" class="settings-back" aria-label="Retour">←</button><h1>Mode veille</h1></div><section class="settings-section standby-modes" role="radiogroup" aria-label="Mode veille"><button type="button" class="settings-row" role="radio" data-standby-mode="off"><strong>Désactivé<small>Veille normale du téléphone</small></strong><span class="standby-radio"></span></button><button type="button" class="settings-row" role="radio" data-standby-mode="always"><strong>Écran toujours allumé<small>Ardoise entièrement visible</small></strong><span class="standby-radio"></span></button><button type="button" class="settings-row" role="radio" data-standby-mode="scores"><strong>Scores uniquement<small>Assombrissement automatique des scores</small></strong><span class="standby-radio"></span></button></section><section class="settings-section standby-controls"><label>Délai avant activation<select aria-label="Délai avant activation"><option value="15">15 secondes</option><option value="30">30 secondes</option><option value="60">1 minute</option><option value="120">2 minutes</option><option value="300">5 minutes</option></select></label><label>Assombrissement du texte <output></output><input type="range" min="0" max="100" step="5" aria-label="Assombrissement"></label><label>Luminosité des symboles <output data-symbol-brightness-value></output><input type="range" data-symbol-brightness min="0" max="100" step="5" aria-label="Luminosité des symboles"><small>Plus sombre à gauche · Plus clair à droite</small></label><label class="standby-names"><span>Conserver les noms des équipes</span><input type="checkbox"></label></section><h2 class="standby-preview-title">Aperçu de l’ardoise</h2><div class="standby-preview">'+totals+'<small>Touchez l’écran pour réactiver l’ardoise</small></div>';
  // Keep the live demonstration above a separate scrollable settings area.
  const previewPanel=document.createElement('section');previewPanel.className='standby-preview-panel';
  previewPanel.setAttribute('aria-label','Aperçu de l’ardoise');
  previewPanel.append(page.querySelector('.standby-preview-title'),page.querySelector('.standby-preview'));
  const options=document.createElement('div');options.className='standby-options-scroll';
  options.append(page.querySelector('.standby-modes'),page.querySelector('.standby-controls'));
  page.querySelector('.settings-heading').after(previewPanel,options);
  document.body.appendChild(page);page.querySelector('.settings-back').onclick=()=>page.close();
  page.querySelectorAll('[data-standby-mode]').forEach(b=>b.onclick=()=>{prefs.mode=b.dataset.standbyMode;persist();});
  page.querySelector('select').onchange=e=>{prefs.delay=Number(e.target.value);persist();};page.querySelector('input[type=range]').oninput=e=>{prefs.dim=Number(e.target.value);persist();};page.querySelector('[data-symbol-brightness]').oninput=e=>{prefs.symbolBrightness=Number(e.target.value);persist();};page.querySelector('input[type=checkbox]').onchange=e=>{prefs.names=e.target.checked;persist();};
  screen=document.createElement('dialog');screen.id='standbyScreen';screen.className='standby-screen';screen.setAttribute('aria-label','Scores en veille');screen.innerHTML=totals+'<small>Touchez l’écran pour réactiver l’ardoise</small>';document.body.appendChild(screen);
  screen.addEventListener('pointerdown',e=>{e.preventDefault();e.stopImmediatePropagation();swallowUntil=Date.now()+600;hide();},true);screen.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();},true);screen.addEventListener('cancel',()=>{lastActivity=Date.now();});screen.addEventListener('close',()=>{window.AndroidSettings?.standbyScreen?.(false);lastActivity=Date.now();window.returnToLatestRound?.();});
  window.openStandbySettings=()=>{render();page.showModal();scheduleStandbyFit(page.querySelector('.standby-preview'));};
  for(const event of ['pointerdown','keydown','input','wheel'])document.addEventListener(event,()=>{if(!screen.open)lastActivity=Date.now();},{capture:true,passive:true});
  document.addEventListener('click',e=>{if(Date.now()<swallowUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
  document.addEventListener('visibilitychange',()=>{hide();tick();});setInterval(tick,1000);render();tick();
 });
})();