// 只负责按收到的 urls 打开标签/窗口。
// 分批由页面里的 overlay 负责：每按一次 Tab（Shift+Tab）就发来一批 urls。

function req_action_handler(msg, sender, sendResponse) {
  var urls = msg.urls || [];
  var action = msg.action;
  if (!urls.length) return true;
  var openerTabId = sender && sender.tab ? sender.tab.id : undefined;

  if (action === "window") {
    chrome.windows.create({ url: urls });
    return true;
  }
  urls.forEach(function (url) {
    chrome.tabs.create({ url: url, active: false, openerTabId: openerTabId });
  });
  return true;
}

function req_inject_handler(msg, sender, sendResponse) {
  chrome.scripting.executeScript({ target: { tabId: sender.tab.id }, files: ["js/statemachine.js"] }, function () {
    chrome.scripting.executeScript({ target: { tabId: sender.tab.id }, files: ["js/overlay.js"] }, function () {
      if (sendResponse) sendResponse();
    });
  });
  return true;
}

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || !msg.__req__) return;
  switch (msg.__req__) {
    case "inject": return req_inject_handler(msg, sender, sendResponse);
    case "action": return req_action_handler(msg, sender, sendResponse);
    default: console.log("Unknown message");
  }
});

chrome.action.onClicked.addListener(function (tab) {
  chrome.tabs.sendMessage(tab.id, "toggle");
});
