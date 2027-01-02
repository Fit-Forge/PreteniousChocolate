/* First-party consent controls; only required site traffic metrics sent to GA4. */
(() => {
  "use strict";
  const id = "G-ME75SZ0M83", key = "pc-analytics-v1";
  let permission = null, started = false;
  try { permission = localStorage.getItem(key); } catch {}
  const gl = () => { window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function(){window.dataLayer.push(arguments);}; return window.gtag; };
  function safeLocation() {
    const url = new URL(location.pathname, location.origin);
    const q = new URLSearchParams(location.search);
    // Only house-issued, non-personal campaign codes are forwarded.
    const allowed = {utm_source:["printed","wylie","instagram","facebook","midnight_society","yelp"],
      utm_medium:["qr","social","referral"],utm_campaign:["black_label","valentine_2027","pretentious_chocolates"],
      utm_content:["postcard","burning_bridges_postcard","box_insert","packaging","market_sign","story","feed"]};
    for (const [k, values] of Object.entries(allowed)) if (values.includes(q.get(k))) url.searchParams.set(k,q.get(k));
    return url.href;
  }
  function safeReferrer() {
    try { return document.referrer ? new URL(document.referrer).origin + "/" : ""; } catch { return ""; }
  }
  function start() {
    if(started || permission !== "allow" || !["pretentiouschocolates.com","www.pretentiouschocolates.com"].includes(location.hostname)) return;
    started = true;
    window["ga-disable-"+id]=false;
    const gtag = gl(), locationSafe = safeLocation(), ref = safeReferrer();
    gtag("consent","default",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    gtag("js",new Date());
    gtag("set",{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:locationSafe,page_referrer:ref});
    gtag("config",id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:locationSafe,page_referrer:ref});
    gtag("event","page_view",{page_location:locationSafe,page_referrer:ref,page_title:document.title});
    const s = document.createElement("script"); s.async=true;
    s.src="https://www.googletagmanager.com/gtag/js?id="+encodeURIComponent(id);
    document.head.append(s);
  }
  function revoke(){
    window["ga-disable-"+id]=true;
    if(started) gl()("consent","update",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    for(const name of ["_ga","_ga_ME75SZ0M83"]) {
      for(const domain of ["","; domain=pretentiouschocolates.com","; domain=.pretentiouschocolates.com"]) document.cookie=name+"=; Max-Age=0; path=/"+domain+"; SameSite=Lax; Secure";
    }
  }
  function choose(value) {
    permission=value;
    try { localStorage.setItem(key,value); }catch{}
    if(value==="allow"){
      if(started) { location.reload(); return; }
      start();
    } else revoke();
    panel.hidden=true;
    status.textContent=value==="allow"?"Analytics allowed.":"Analytics declined.";
  }
  const css = document.createElement("link"); css.rel="stylesheet"; css.href="/analytics-v1.css"; document.head.append(css);
  const controls=document.createElement("aside");controls.className="pc-analytics-controls";controls.setAttribute("aria-label","Website analytics preferences");
  controls.innerHTML='<div class="pc-analytics-panel" hidden><p><strong>A little discretion.</strong> With your permission, Google Analytics measures which pages and printed links are visited. No advertising tracking or feedback responses.</p><div class="pc-analytics-actions"><button type="button" data-choice="allow">Allow analytics</button><button type="button" data-choice="deny">Not now</button></div><a href="/privacy/">Privacy details</a></div><p class="pc-analytics-status" role="status" aria-live="polite"></p>';
  const panel=controls.querySelector(".pc-analytics-panel"),status=controls.querySelector(".pc-analytics-status");
  controls.querySelectorAll("[data-choice]").forEach(btn=>btn.addEventListener("click",()=>choose(btn.dataset.choice)));
  const toggle=document.createElement("button");toggle.type="button";toggle.className="pc-analytics-toggle";toggle.textContent="Privacy & analytics";
  toggle.addEventListener("click",()=>{panel.hidden=!panel.hidden;if(!panel.hidden)panel.querySelector("button").focus();});
  // Keep the website's existing navigation and layouts untouched.
  const footer=document.querySelector("footer"); if(footer) footer.append(toggle); else controls.append(toggle);
  document.body.append(controls);
  if(permission==="allow") start(); else if(permission==="deny") revoke(); else panel.hidden=false;
})();
