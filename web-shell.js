(()=>{
 const mobile=matchMedia('(max-width:1100px)');
 let frame=0;
 function fit(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   if(!mobile.matches){document.documentElement.style.removeProperty('--web-visible-height');return;}
   const view=window.visualViewport;
   document.documentElement.style.setProperty('--web-visible-height',(view?view.height:innerHeight)+'px');
   // The document never scrolls; points and dialogs retain their own scrolling.
   if(window.scrollX||window.scrollY)window.scrollTo(0,0);
  });
 }
 addEventListener('resize',fit);addEventListener('scroll',fit,{passive:true});
 window.visualViewport?.addEventListener('resize',fit);
 window.visualViewport?.addEventListener('scroll',fit);
 for(const name of ['gesturestart','gesturechange','gestureend'])document.addEventListener(name,event=>event.preventDefault(),{passive:false});
 document.addEventListener('touchmove',event=>{if(event.touches.length>1)event.preventDefault();},{passive:false});
 fit();
})();
