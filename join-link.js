(()=>{
  // One shared header for every public page. Page-specific content stays untouched.
  const normalizePath=value=>{
    let path=value||"/";
    if(path.endsWith("/index.html"))path=path.slice(0,-10);
    if(!path.startsWith("/"))path="/"+path;
    return path||"/";
  };
  const currentPath=normalizePath(location.pathname);
  const isEnglish=(document.documentElement.lang||"").toLowerCase().startsWith("en");
  const existingLanguageLink=document.querySelector("header .lang");
  const existingLanguagePath=existingLanguageLink?new URL(existingLanguageLink.getAttribute("href"),location.href).pathname:null;
  const pagePairs={
    "/":"/en/","/en/":"/",
    "/kerkesa.html":"/en/request.html","/en/request.html":"/kerkesa.html",
    "/komuniteti.html":"/en/community.html","/en/community.html":"/komuniteti.html",
    "/observatori.html":"/en/observatory.html","/en/observatory.html":"/observatori.html",
    "/manifesti.html":"/en/manifesto.html","/en/manifesto.html":"/manifesti.html",
    "/privatesia.html":"/en/privacy.html","/en/privacy.html":"/privatesia.html",
    "/transparenca.html":"/en/transparency.html","/en/transparency.html":"/transparenca.html",
    "/territori/":"/en/territories/","/en/territories/":"/territori/",
    "/komuniteti/bashkohu.html":"/en/join.html","/en/join.html":"/komuniteti/bashkohu.html",
    "/problemet.html":"/en/problems.html","/en/problems.html":"/problemet.html",
    "/uji-toka.html":"/en/water-and-soil.html","/en/water-and-soil.html":"/uji-toka.html",
    "/rruget.html":"/en/roads-trucks-and-noise.html","/en/roads-trucks-and-noise.html":"/rruget.html",
    "/parate.html":"/en/oil-revenues-and-land.html","/en/oil-revenues-and-land.html":"/parate.html",
    "/punesimi.html":"/en/employment-and-respect-for-the-community.html","/en/employment-and-respect-for-the-community.html":"/punesimi.html",\n    "/ajri.html":"/en/air-and-health.html","/en/air-and-health.html":"/ajri.html"
  };
  const languagePath=()=>{
    if(pagePairs[currentPath])return pagePairs[currentPath];
    if(currentPath.startsWith("/territori/"))return currentPath.replace("/territori/","/en/territories/");
    if(currentPath.startsWith("/en/territories/"))return currentPath.replace("/en/territories/","/territori/");
    return existingLanguagePath||(isEnglish?"/":"/en/");
  };
  const header=document.querySelector("header.site-header,header.home-header");
  if(header){
    header.className="home-header";
    const inner=header.querySelector(".header-inner,.home-header-inner")||header.firstElementChild;
    if(inner)inner.className="home-shell home-header-inner";
    const brand=header.querySelector(".brand,.home-brand");
    if(brand){
      brand.className="home-brand";
      brand.href=isEnglish?"/en/":"/";
      brand.setAttribute("aria-label",isEnglish?"E Ardhmja e Përbashkët – Home":"E Ardhmja e Përbashkët – Kryefaqja");
      let logo=brand.querySelector("img");
      if(!logo){
        logo=document.createElement("img");
        logo.alt="";
        brand.prepend(logo);
      }
      logo.src="/simboli-e-ardhmja.png";
      logo.width=78;logo.height=44;
      let name=brand.querySelector(":scope > span");
      let existingTitle="";
      if(!name){
        name=document.createElement("span");
        const textNodes=[...brand.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
        existingTitle=textNodes.map(node=>node.textContent.trim()).join(" ");
        textNodes.forEach(node=>node.remove());
        const small=brand.querySelector(":scope > small");
        if(small)name.append(small);
        brand.append(name);
      }
      const small=name.querySelector("small");
      const textTitle=[...name.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim()).map(node=>node.textContent.trim()).join(" ");
      const subtitle=small?.textContent.trim()||(isEnglish?"Independent civic initiative":"Nismë qytetare e pavarur");
      const title=textTitle||existingTitle||"E Ardhmja e Përbashkët";
      name.replaceChildren();
      const strong=document.createElement("strong");
      strong.textContent=title;
      const smallLabel=document.createElement("small");
      smallLabel.textContent=subtitle;
      name.append(strong,smallLabel);
    }
    let toggle=header.querySelector(".menu-toggle");
    const nav=header.querySelector(".nav,.home-nav");
    if(nav){
      if(!toggle){
        toggle=document.createElement("button");
        toggle.className="menu-toggle";
        toggle.type="button";
        toggle.textContent="Menu";
        nav.before(toggle);
      }
      toggle.setAttribute("aria-controls","primary-navigation");
      toggle.setAttribute("aria-expanded","false");
      nav.id="primary-navigation";
      nav.className="home-nav";
      nav.setAttribute("aria-label",isEnglish?"Main navigation":"Navigimi kryesor");
      const items=isEnglish?[
        ["Problems","/en/problems.html"],
        ["Territories","/en/territories/"],
        ["Observatory","/en/observatory.html"],
        ["Request template","/en/request.html"],
        ["Our requests","/en/requests.html"],
        ["Community","/en/community.html"],
        ["Manifesto","/en/manifesto.html"]
      ]:[
        ["Problemet","/problemet.html"],
        ["Territori","/territori/"],
        ["Observatori","/observatori.html"],
        ["Kërkesat","/kerkesa.html"],
        ["Komuniteti","/komuniteti.html"],
        ["Manifesti","/manifesti.html"]
      ];
      nav.replaceChildren();
      const activePath=currentPath.endsWith("/")?currentPath:currentPath;
      for(const [label,href] of items){
        const link=document.createElement("a");
        link.href=href;link.textContent=label;
        const targetPath=normalizePath(new URL(href,location.origin).pathname);
        if(activePath===targetPath||(href===(isEnglish?"/en/territories/":"/territori/")&&currentPath.includes(isEnglish?"/territories/":"/territori/")))link.setAttribute("aria-current","page");
        nav.append(link);
      }
      const language=document.createElement("a");
      language.className="lang home-language";
      language.href=languagePath();
      language.lang=isEnglish?"sq":"en";
      language.textContent=isEnglish?"SQ":"EN";
      nav.append(language);
      const cta=document.createElement("a");
      cta.className="nav-cta";
      cta.href=isEnglish?"/en/community.html":"/komuniteti.html";
      cta.textContent=isEnglish?"Send a report":"Dërgo sinjalizim";
      nav.append(cta);
    }
  }

  // Cloudflare Web Analytics: preserve the existing site-wide measurement.
  if(!document.querySelector('script[data-eap-cloudflare-analytics]')){
    const analytics=document.createElement("script");
    analytics.type="module";
    analytics.src="https://static.cloudflareinsights.com/beacon.min.js";
    analytics.setAttribute("data-cf-beacon",JSON.stringify({token:"76a9f4543b874aa8a258598233e41c0e"}));
    analytics.setAttribute("data-eap-cloudflare-analytics","");
    document.head.append(analytics);
  }

  // Accessible disclosure navigation for the shared header.
  const toggle=document.querySelector(".menu-toggle");
  const nav=toggle&&document.getElementById(toggle.getAttribute("aria-controls"));
  if(toggle&&nav){
    const close=()=>{
      toggle.setAttribute("aria-expanded","false");
      nav.classList.remove("is-open");
    };
    toggle.addEventListener("click",()=>{
      const open=toggle.getAttribute("aria-expanded")==="true";
      toggle.setAttribute("aria-expanded",String(!open));
      nav.classList.toggle("is-open",!open);
    });
    document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
    document.addEventListener("click",event=>{
      if(toggle.getAttribute("aria-expanded")==="true"&&!nav.contains(event.target)&&!toggle.contains(event.target))close();
    });
    nav.addEventListener("click",event=>{if(event.target.closest("a"))close();});
  }

  // Mobile quick navigation is shared across every public page.
  if(!document.querySelector(".mobile-bottom-nav")){
    const english=(document.documentElement.lang||"").toLowerCase().startsWith("en");
    const quick=document.createElement("nav");
    quick.className="mobile-bottom-nav";
    quick.setAttribute("aria-label",english?"Quick navigation":"Navigim i shpejtë");
    const links=english?[
      ["Territories","/en/territories/"],["Register","/en/observatory.html"],["Requests","/en/request.html"],["Report","/en/community.html"]
    ]:[
      ["Territori","/territori/"],["Regjistri","/observatori.html"],["Kërkesa","/kerkesa.html"],["Sinjalizo","/komuniteti.html"]
    ];
    for(const [label,href] of links){
      const a=document.createElement("a");a.href=href;a.textContent=label;quick.append(a);
    }
    document.body.append(quick);
  }


  // Long territorial profiles: create a consistent contents index and collapsible sections.
  let profilePath=location.pathname;
  while(profilePath.endsWith("/"))profilePath=profilePath.slice(0,-1);
  const pathParts=profilePath.split("/").filter(Boolean);
  const profileSlug=pathParts.length===2&&pathParts[0]==="territori"
    ?pathParts[1]
    :pathParts.length===3&&pathParts[0]==="en"&&pathParts[1]==="territories"
      ?pathParts[2]:"";
  const profileSlugs=["patos","zharrez","beline","sheqishte","verbas","frasher","marinez","kallmi-i-madh","kallmi-i-vogel","jagodine"];
  const profileMain=document.querySelector("main");
  if(profileMain&&profileSlugs.includes(profileSlug)){
    const english=(document.documentElement.lang||"").toLowerCase().startsWith("en");
    const hero=profileMain.querySelector(":scope > .hero");
    const sections=[...profileMain.querySelectorAll(":scope > section")].filter(section=>!section.classList.contains("hero"));
    const entries=[];
    let sequence=0;
    for(const section of sections){
      const heading=section.querySelector("h2");
      if(!heading)continue;
      sequence++;
      let id=heading.id;
      if(!id){
        id="profile-section-"+sequence;
        while(document.getElementById(id))id+="-x";
        heading.id=id;
      }
      const parent=heading.parentElement;
      const details=document.createElement("details");
      details.className="profile-accordion";
      const summary=document.createElement("summary");
      summary.className="profile-accordion-summary";
      parent.insertBefore(details,heading);
      details.append(summary);
      summary.append(heading);
      while(details.nextSibling)details.append(details.nextSibling);
      parent.append(details);
      entries.push({id,heading:heading.textContent.trim()});
    }
    if(entries.length){
      const oldNav=hero&&hero.querySelector(".profile-nav");
      if(oldNav)oldNav.remove();
      const index=document.createElement("nav");
      index.className="profile-index";
      index.setAttribute("aria-label",english?"On this page":"Përmbajtja e profilit");
      const title=document.createElement("p");
      title.className="profile-index-title";
      title.textContent=english?"On this page":"Në këtë faqe";
      index.append(title);
      const list=document.createElement("div");
      list.className="profile-index-links";
      for(const entry of entries){
        const a=document.createElement("a");
        a.href="#"+entry.id;
        a.textContent=entry.heading;
        a.addEventListener("click",()=>{
          const target=document.getElementById(entry.id);
          const details=target&&target.closest("details.profile-accordion");
          if(details)details.open=true;
        });
        list.append(a);
      }
      index.append(list);
      if(hero)hero.insertAdjacentElement("afterend",index);
      else profileMain.insertBefore(index,profileMain.firstChild);
    }
  }

  // Add a skip link only on pages that do not already provide one.
  const english=(document.documentElement.lang||"").toLowerCase().startsWith("en");
  const main=document.querySelector("main");
  if(main&&!document.querySelector(".skip, .home-skip")){
    const skip=document.createElement("a");
    skip.className=document.body.classList.contains("home-page")?"home-skip":"skip";
    skip.href="#"+(main.id||"main");
    skip.textContent=english?"Skip to content":"Kalo te përmbajtja";
    if(!main.id)main.id="main";
    document.body.insertBefore(skip,document.body.firstChild);
  }

  // Preserve shared footer contact/privacy shortcuts without duplicating authored links.
  const footer=document.querySelector("footer.footer, footer.home-footer");
  if(footer){
    const target=footer.querySelector(".footer-inner, .home-footer-inner, .wrap")||footer;
    if(!target.querySelector(".site-footer-contact")){
      const links=document.createElement("span");
      links.className="site-footer-contact";
      const contactExists=[...target.querySelectorAll("a")].some(a=>/mailto:eardhmjaeperbashket@gmail.com/i.test(a.href));
      const privacyExists=[...target.querySelectorAll("a")].some(a=>/privacy|privatesia/i.test(a.href));
      if(!contactExists){
        const contact=document.createElement("a");
        contact.href="mailto:eardhmjaeperbashket@gmail.com";
        contact.textContent=english?"Contact":"Kontakti";
        links.append(contact);
      }
      if(!privacyExists){
        if(links.childNodes.length)links.append(document.createTextNode(" · "));
        const privacy=document.createElement("a");
        privacy.href=english?"/en/privacy.html":"/privatesia.html";
        privacy.textContent=english?"Privacy":"Privatësia";
        links.append(privacy);
      }
      if(links.childNodes.length)target.append(links);
    }
  }
})();