(function(){
  function d(){void 0!==window.uSelect_iDownload?uSelect_iDownload.toggle():chrome.runtime.sendMessage({__req__:"inject"},function(){uSelect_iDownload.toggle()})}
  chrome.runtime.onMessage.addListener(function(a){switch(a){case "toggle":d()}});
})();
