(()=>{
  // Cloudflare Web Analytics: preserve the existing site-wide measurement.
  if(!document.querySelector('script[data-eap-cloudflare-analytics]')){
    const analytics=document.createElement("script");
    analytics.type="module";
    analytics.src="https://static.cloudflareinsights.com/beacon.min.js";
    analytics.setAttribute("data-cf-beacon",JSON.stringify({token:"76a9f4543b874aa8a258598233e41c0e"}));
    analytics.setAttribute("data-eap-cloudflare-analytics","");
    document.head.append(analytics);
  }

  // Accessible disclosure navigation; links remain authored in each page.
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
  const profilePath=location.pathname.replace(/\\/+$/,"");
  const profileMatch=profilePath.match(/^\\/(?:en\\/territories|territori)\\/([^/]+)$/);
  const profileSlugs=["patos","zharrez","beline","sheqishte","verbas","frasher","marinez","kallmi-i-madh","kallmi-i-vogel","jagodine"];
  const profileMain=document.querySelector("main");
  if(profileMain&&profileMatch&&profileSlugs.includes(profileMatch[1])){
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
        const base=(heading.textContent||"section").normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"section";
        id="profil-"+base;
        let suffix=2;
        while(document.getElementById(id))id="profil-"+base+"-"+suffix++;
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
      const eyebrow=summary.previousElementSibling;
      if(eyebrow&&eyebrow.classList.contains("eyebrow"))details.append(eyebrow);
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