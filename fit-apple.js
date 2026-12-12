/* Ajuster la pomme à son bandeau, indépendamment de la police du jeu. */
(()=>{
 function start(){
  const symbols=[...document.querySelectorAll('.game-mode-row .mode-apple,h1.apple-page-symbol')];
  const fit=()=>symbols.forEach(symbol=>{
   const row=symbol.closest('.game-mode-row,.apple-page-header');if(!row||!row.clientHeight)return;
   const style=getComputedStyle(row);
   let height=row.clientHeight-(parseFloat(style.paddingTop)||0)-(parseFloat(style.paddingBottom)||0);
   const button=[...row.querySelectorAll('button')].find(b=>b.offsetHeight&&b.id!=='playersToggle');
   if(symbol.matches('.mode-apple')&&button)height=Math.min(height,button.offsetHeight);
   const size=Math.max(10,Math.floor(Math.min(height*.75,(symbol.clientWidth||height)*.85)));
   symbol.style.setProperty('font-size',size+'px','important');
   symbol.style.setProperty('line-height','1','important');
   symbol.style.setProperty('transform','none','important');
  });
  const observer=new ResizeObserver(fit);symbols.forEach(s=>observer.observe(s.closest('.game-mode-row,.apple-page-header')));
  window.addEventListener('resize',fit);fit();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
