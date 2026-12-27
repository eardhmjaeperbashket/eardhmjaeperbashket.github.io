(()=>{
  // Cloudflare Web Analytics: preserve the existing privacy-conscious site-wide measurement.
  if(!document.querySelector('script[data-eap-cloudflare-analytics]')){
    const analytics=document.createElement("script");
    analytics.type="module";
    analytics.src="https://static.cloudflareinsights.com/beacon.min.js";
    analytics.setAttribute("data-cf-beacon",JSON.stringify({token:"76a9f4543b874aa8a258598233e41c0e"}));
    analytics.setAttribute("data-eap-cloudflare-analytics","");
    document.head.append(analytics);
  }

  // Accessible disclosure navigation for pages using the shared menu button.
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
})();