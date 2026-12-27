(()=> {
  // Cloudflare Web Analytics: load on every public page that includes this shared script.
  if (!document.querySelector('script[data-eap-cloudflare-analytics]')) {
    const analytics = document.createElement("script");
    analytics.type = "module";
    analytics.src = "https://static.cloudflareinsights.com/beacon.min.js";
    analytics.setAttribute("data-cf-beacon", JSON.stringify({ token: "76a9f4543b874aa8a258598233e41c0e" }));
    analytics.setAttribute("data-eap-cloudflare-analytics", "");
    document.head.append(analytics);
  }

  // Navigation links and language switch are authored directly in each HTML page.
  // Keep only the community sign-up shortcut as a small progressive enhancement.
  const english=(document.documentElement.lang||"").toLowerCase().startsWith("en");
  const nav=document.querySelector(".nav, .home-nav");
  if(nav && !nav.querySelector(".site-join-link")){
    const a=document.createElement("a");
    a.href=english?"/en/join.html":"/komuniteti/bashkohu.html";
    a.textContent=english?"Join the community":"Bëhu pjesë";
    a.className="site-join-link";
    a.setAttribute("aria-label",english?"Join the E Ardhmja e Përbashkët community":"Bëhu pjesë e komunitetit E Ardhmja e Përbashkët");
    const lang=nav.querySelector(".lang, .home-language");
    if(lang) nav.insertBefore(a,lang); else nav.append(a);
  }
  const main=document.querySelector("main");
  if(main&&!document.querySelector(".skip, .home-skip")){
    const skip=document.createElement("a");
    skip.className=document.body.classList.contains("home-page")?"home-skip":"skip";
    skip.href="#"+(main.id||"main");
    skip.textContent=english?"Skip to content":"Kalo te përmbajtja";
    if(!main.id)main.id="main";
    document.body.insertBefore(skip,document.body.firstChild);
  }
})();