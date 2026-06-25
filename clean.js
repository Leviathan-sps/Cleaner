// the actual url cleaner. plain js, no imports, so the popup can pull it in
// with a <script> tag and the service worker with importScripts. it just hangs
// a "cleaner" object off the global.

// params we strip. grouped by where they come from so the popup can colour them.
const groups = {
  utm: [
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "utm_nooverride", "utm_ad",
  ],
  social: ["fbclid", "igshid", "ttclid", "tiktok_r", "li_fat_id", "mkt_tok", "trk"],
  ads: [
    "gclid", "yclid", "dclid", "msclkid", "gad_source", "gad_campaignid",
    "gbraid", "wbraid", "matchtype", "campaign_id", "ad_id", "adgroup", "adposition",
  ],
  affiliate: [
    "ref", "referral", "referrer", "affiliate_id", "afid", "click_id", "clickid",
    "subid", "sub_id", "partner_id", "sr_share", "tag", "linkcode", "linkid",
    "ascsubtag", "camp", "creative", "pd_rd_i", "pd_rd_r", "pd_rd_w", "pd_rd_wg",
  ],
  email: ["ck_subscriber_id", "mc_cid", "mc_eid", "_hsenc", "_hsmi"],
  other: ["sthash", "source", "campaign", "_bhlid"],
};

// flat lowercase set of everything above, for quick lookups
const blocked = new Set();
for (const list of Object.values(groups)) {
  for (const p of list) blocked.add(p.toLowerCase());
}

// which group a param belongs to, defaults to "other"
function groupof(key) {
  const k = key.toLowerCase();
  for (const name in groups) {
    if (groups[name].some((p) => p.toLowerCase() === k)) return name;
  }
  return "other";
}

function isurl(s) {
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}

// the main thing. give it a url string, get back the cleaned url + what got cut.
function cleanurl(input) {
  if (!input || typeof input !== "string" || !isurl(input.trim())) {
    return { ok: false, url: input, cleaned: input, removed: [], count: 0 };
  }

  const u = new URL(input.trim());
  const keep = new URLSearchParams();
  const removed = [];

  for (const [key, value] of new URLSearchParams(u.search)) {
    if (blocked.has(key.toLowerCase())) {
      removed.push({ key, value, group: groupof(key) });
    } else {
      keep.append(key, value);
    }
  }

  // rebuild without the junk. keep the hash, most of the time it's a real anchor.
  let cleaned = u.origin + u.pathname;
  const q = keep.toString();
  if (q) cleaned += "?" + q;
  if (u.hash) cleaned += u.hash;

  return { ok: true, url: input, cleaned, removed, count: removed.length };
}

// expose it. globalThis works in both the popup window and the worker.
globalThis.cleaner = { cleanurl, groupof, groups };
