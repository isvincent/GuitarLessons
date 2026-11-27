'use strict';

const pwaOpen=document.getElementById('pwa-open');
const pwaDialog=document.getElementById('pwa-dialog');
const pwaAction=document.getElementById('pwa-prompt');
const pwaHelp=document.getElementById('pwa-help');
const pwaStatus=document.getElementById('pwa-status');
const standalone=matchMedia('(display-mode: standalone)');
const appleMobile=/iPad|iPhone|iPod/.test(navigator.userAgent)||
  (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let installPrompt=null;
let installationCompleted=false;

function refreshPwaHelp(){
  const installed=installationCompleted||navigator.standalone===true||standalone.matches;
  pwaOpen.hidden=installed;
  pwaAction.hidden=!installPrompt||installed;
  if(installPrompt){
    pwaHelp.textContent='將吉他練習室裝到這台裝置，可從主畫面或應用程式清單開啟。';
  }else if(location.protocol==='file:'||!window.isSecureContext){
    pwaHelp.textContent='請從 HTTPS 網站或本機 localhost 開啟，才能安裝及建立離線快取。';
  }else if(appleMobile){
    pwaHelp.textContent='在 Safari 點「分享」，再選「加入主畫面」。如果看到「以網頁 App 開啟」，請開啟該選項。';
  }else{
    pwaHelp.textContent='可從瀏覽器選單尋找「安裝應用程式」或「加到主畫面」。';
  }
}
function refreshOfflineStatus(){
  const secured=window.isSecureContext&&location.protocol!=='file:';
  if(!secured||!('serviceWorker'in navigator)){
    pwaStatus.textContent='目前的開啟方式無法建立離線快取。';
    return;
  }
  pwaStatus.textContent=navigator.serviceWorker.controller
    ?'已準備離線使用。':'正在準備離線內容，請先保持連線。';
}

window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();
  installPrompt=event;
  refreshPwaHelp();
});
window.addEventListener('appinstalled',()=>{
  installPrompt=null;
  installationCompleted=true;
  refreshPwaHelp();
  if(pwaDialog.open) pwaDialog.close();
});
standalone.addEventListener?.('change',refreshPwaHelp);
pwaOpen?.addEventListener('click',()=>{
  refreshPwaHelp();
  if(!pwaDialog.open) pwaDialog.showModal();
});
pwaAction?.addEventListener('click',async()=>{
  const event=installPrompt;
  if(!event) return;
  installPrompt=null;
  pwaAction.disabled=true;
  try{
    await event.prompt();
    const choice=await event.userChoice;
    if(choice?.outcome==='accepted'&&pwaDialog.open) pwaDialog.close();
  }catch{
    pwaHelp.textContent='請改從瀏覽器選單開啟安裝。';
  }finally{
    pwaAction.disabled=false;
    refreshPwaHelp();
  }
});

refreshPwaHelp();
refreshOfflineStatus();
if('serviceWorker'in navigator&&window.isSecureContext&&location.protocol!=='file:'){
  navigator.serviceWorker.addEventListener('controllerchange',refreshOfflineStatus);
  window.addEventListener('load',async()=>{
    try{
      const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
      const watch=worker=>worker?.addEventListener('statechange',()=>{
        if(worker.state==='redundant'&&!navigator.serviceWorker.controller){
          pwaStatus.textContent='離線內容暫時無法啟用。請保持連線並重新整理。';
        }
      });
      watch(registration.installing);
      registration.addEventListener('updatefound',()=>watch(registration.installing));
      refreshOfflineStatus();
    }catch{
      pwaStatus.textContent='目前無法啟用離線模式。仍可使用線上教材。';
    }
  },{once:true});
}
