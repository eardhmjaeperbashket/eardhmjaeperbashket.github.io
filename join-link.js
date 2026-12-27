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