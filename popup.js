// popup wiring. grabs the current tab, runs it through cleaner, shows the diff
// and lets you apply it to the tab or copy the clean link.

const statusbox = document.getElementById("status");
const beforebox = document.getElementById("before");
const afterbox = document.getElementById("after");
const removedbox = document.getElementById("removed");
const applybtn = document.getElementById("apply");
const copybtn = document.getElementById("copy");

let tabid = null;
let cleanedurl = "";

// get the tab that's open right now
async function activetab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

// draw a little chip per removed param, coloured by its group
function drawchips(removed) {
  removedbox.innerHTML = "";
  for (const r of removed) {
    const chip = document.createElement("span");
    chip.className = "chip " + r.group;
    chip.textContent = r.key;
    chip.title = r.key + "=" + r.value; // full value on hover
    removedbox.appendChild(chip);
  }
}

async function run() {
  const tab = await activetab();
  if (!tab || !tab.url) {
    statusbox.textContent = "can't read this tab";
    return;
  }
  tabid = tab.id;

  const res = cleaner.cleanurl(tab.url);
  beforebox.textContent = tab.url;
  afterbox.textContent = res.cleaned;
  cleanedurl = res.cleaned;

  if (!res.ok) {
    statusbox.textContent = "not a normal web url";
    return;
  }

  if (res.count === 0) {
    statusbox.textContent = "already clean, nothing to strip";
    statusbox.className = "status clean";
    return;
  }

  // there's junk, light everything up
  statusbox.textContent = `found ${res.count} tracking param${res.count === 1 ? "" : "s"}`;
  statusbox.className = "status dirty";
  drawchips(res.removed);
  applybtn.disabled = false;
  copybtn.disabled = false;
}

applybtn.addEventListener("click", async () => {
  if (!tabid) return;
  await chrome.tabs.update(tabid, { url: cleanedurl });
  window.close(); // job done, get out of the way
});

copybtn.addEventListener("click", async () => {
  await navigator.clipboard.writeText(cleanedurl);
  copybtn.textContent = "copied!";
  setTimeout(() => (copybtn.textContent = "Copy clean link"), 1200);
});

run();
