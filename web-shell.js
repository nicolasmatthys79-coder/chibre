(()=>{
 const mobile=matchMedia('(max-width:1100px)');
 let frame=0;
 function fit(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{
   if(!mobile.matches){document.documentElement.style.removeProperty('--web-visible-height');return;}
   const view=window.visualViewport;
   document.documentElement.style.setProperty('--web-visible-height',(view?view.height:innerHeight)+'px');
   document.documentElement.style.setProperty('--web-viewport-top',(view?view.offsetTop:0)+'px');
   // The document never scrolls; points and dialogs retain their own scrolling.
   if(window.scrollX||window.scrollY)window.scrollTo(0,0);
  });
 }
 addEventListener('resize',fit);addEventListener('scroll',fit,{passive:true});
 window.visualViewport?.addEventListener('resize',fit);
 window.visualViewport?.addEventListener('scroll',fit);
 for(const name of ['gesturestart','gesturechange','gestureend'])document.addEventListener(name,event=>event.preventDefault(),{passive:false});
 let touchX=0,touchY=0;
 document.addEventListener('touchstart',event=>{if(event.touches.length===1){touchX=event.touches[0].clientX;touchY=event.touches[0].clientY;}},{passive:true,capture:true});
 document.addEventListener('touchmove',event=>{
  if(event.touches.length>1){event.preventDefault();return;}
  if(!mobile.matches||event.touches.length!==1)return;
  const x=event.touches[0].clientX,y=event.touches[0].clientY,dx=x-touchX,dy=y-touchY;
  touchX=x;touchY=y;
  // Only a genuinely scrollable inner list/dialog may consume a swipe.
  let el=event.target instanceof Element?event.target:null;
  while(el&&el!==document.body){
   const style=getComputedStyle(el),vertical=Math.abs(dy)>=Math.abs(dx);
   if(vertical&&/(auto|scroll)/.test(style.overflowY)&&el.scrollHeight>el.clientHeight+1){
    if((dy<0&&el.scrollTop+el.clientHeight<el.scrollHeight-1)||(dy>0&&el.scrollTop>0))return;
   }
   if(!vertical&&/(auto|scroll)/.test(style.overflowX)&&el.scrollWidth>el.clientWidth+1){
    if((dx<0&&el.scrollLeft+el.clientWidth<el.scrollWidth-1)||(dx>0&&el.scrollLeft>0))return;
   }
   el=el.parentElement;
  }
  event.preventDefault();
 },{passive:false,capture:true});
 fit();
})();
