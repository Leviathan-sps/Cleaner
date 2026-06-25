// service worker. pulls in the cleaner logic, adds a right-click "open cleaned
// link" item, and keeps a little badge with how many trackers the current tab has.

importScripts("clean.js");

// right-click menu on links
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "open-clean",
    title: "Open cleaned link",
    contexts: ["link"],
  });
});

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "open-clean" && info.linkUrl) {
    const res = cleaner.cleanurl(info.linkUrl);
    chrome.tabs.create({ url: res.cleaned });
  }
});

// paint the badge for a tab based on how many params we'd strip
function badgefor(tab) {
  if (!tab || !tab.url) return;
  const res = cleaner.cleanurl(tab.url);
  const count = res.ok ? res.count : 0;
  chrome.action.setBadgeText({ tabId: tab.id, text: count ? String(count) : "" });
  chrome.action.setBadgeBackgroundColor({ tabId: tab.id, color: "#b3261e" });
}

// when you switch tabs
chrome.tabs.onActivated.addListener(async ({ tabId }) => {
  const tab = await chrome.tabs.get(tabId);
  badgefor(tab);
});

// when a tab finishes loading / changes url
chrome.tabs.onUpdated.addListener((_id, change, tab) => {
  if (change.url || change.status === "complete") badgefor(tab);
});
