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

  const english=(document.documentElement.lang||"").toLowerCase().startsWith("en");
  const root=english?"/en": "";
  const nav=document.querySelector(".nav, .home-nav");
  const labels=english
    ? [["Home","/en/"],["Territories","/en/territories/"],["Observatory","/en/observatory.html"],["Our requests","/en/requests.html"],["Community","/en/community.html"],["Manifesto","/en/manifesto.html"],["Transparency","/en/transparency.html"],["Join the community","/en/join.html"]]
    : [["Kryefaqja","/"],["Territori","/territori/"],["Observatori","/observatori.html"],["Kërkesat","/kerkesa.html"],["Komuniteti","/komuniteti.html"],["Manifesti","/manifesti.html"],["Transparenca","/transparenca.html"],["Bëhu pjesë","/komuniteti/bashkohu.html"]];
  if(nav){
    const langLabel=english?"SQ":"EN";
    const path=location.pathname.replace(/index\.html$/, "").replace(/\/$/, "") || "/";
    const equivalents={
      "/":"/en/",
      "/territori":"/en/territories/",
      "/observatori.html":"/en/observatory.html",
      "/kerkesa.html":"/en/requests.html",
      "/komuniteti.html":"/en/community.html",
      "/manifesti.html":"/en/manifesto.html",
      "/transparenca.html":"/en/transparency.html",
      "/komuniteti/bashkohu.html":"/en/join.html",
      "/en":"/",
      "/en/territories":"/territori/",
      "/en/observatory.html":"/observatori.html",
      "/en/requests.html":"/kerkesa.html",
      "/en/community.html":"/komuniteti.html",
      "/en/manifesto.html":"/manifesti.html",
      "/en/transparency.html":"/transparenca.html",
      "/en/join.html":"/komuniteti/bashkohu.html"
    };
    const territoryMatch=path.match(english
      ? /^\/en\/territories\/([a-z0-9-]+)$/
      : /^\/territori\/([a-z0-9-]+)$/);
    let langHref=equivalents[path];
    if(!langHref && territoryMatch){
      langHref=english
        ? `/territori/${territoryMatch[1]}/`
        : `/en/territories/${territoryMatch[1]}/`;
    }
    if(!langHref)langHref=english?"/":"/en/";
    nav.replaceChildren();
    for(const [label,href] of labels){
      const a=document.createElement("a");
      a.href=href;
      a.textContent=label;
      if(label===(english?"Join the community":"Bëhu pjesë")) {
        a.className="site-join-link";
        a.setAttribute("aria-label",english?"Join the E Ardhmja e Përbashkët community":"Bëhu pjesë e komunitetit E Ardhmja e Përbashkët");
      }
      const current=location.pathname.replace(/index\.html$/,"").replace(/\/$/,"")||"/";
      const target=href.replace(/index\.html$/,"").replace(/\/$/,"")||"/";
      if(current===target){a.setAttribute("aria-current","page");}
      nav.append(a);
    }
    const lang=document.createElement("a");
    lang.href=langHref;
    lang.textContent=langLabel;
    lang.lang=english?"sq":"en";
    lang.className=nav.classList.contains("home-nav")?"home-language":"lang";
    nav.append(lang);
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
  document.querySelectorAll(".menu-toggle").forEach(button=>button.remove());
})();