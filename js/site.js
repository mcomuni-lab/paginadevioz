(async function(){
  const data = STORE.load();

  // --- COLORES
  if (data.colors) {
    const root = document.documentElement;
    Object.entries(data.colors).forEach(([k,v])=> root.style.setProperty(k, v));
  }

  // ── [SISTEMA DINÁMICO REPARADO: BLOQUEO RADICAL DE CAJA BLANCA] ──────────
  const navContainer = document.getElementById('main-nav-container');

  // Borrado preventivo instantáneo al cargar la web
  const limpiarClones = () => {
    const clones = document.querySelectorAll('#dinamico, #dinamico-nuevo, .dinamico-section');
    clones.forEach(c => c.remove());
  };
  limpiarClones();

  if (navContainer) {
    // Lista de seguridad estricta: Secciones nativas originales de fábrica
    const nombresFijos = ["inicio", "servicios", "características", "caracteristicas", "portafolio", "ventajas", "productos", "contáctanos", "contacto"];

    // Menú base estandarizado
    let menuItems = [
      { name: "Inicio", link: "#inicio" },
      { name: "Servicios", link: "#servicios" },
      { name: "Características", link: "#caracteristicas" },
      { name: "Portafolio", link: "#portafolio" },
      { name: "Ventajas", link: "#ventajas" },
      { name: "Productos", link: "#productos" },
      { name: "Contáctanos", link: "#contacto" }
    ];

    // Si el administrador tiene enlaces, filtramos y reordenamos asegurando IDs correctos
    if (data.menuLinks && data.menuLinks.length > 0) {
      menuItems = data.menuLinks.map(item => {
        const n = item.name.trim().toLowerCase();
        if (n === "inicio") return { name: item.name, link: "#inicio" };
        if (n === "servicios") return { name: item.name, link: "#servicios" };
        if (n === "características" || n === "caracteristicas") return { name: item.name, link: "#caracteristicas" };
        if (n === "portafolio") return { name: item.name, link: "#portafolio" };
        if (n === "ventajas") return { name: item.name, link: "#ventajas" };
        if (n === "productos") return { name: item.name, link: "#productos" };
        if (n === "contáctanos" || n === "contacto") return { name: item.name, link: "#contacto" };
        return item; // Deja pasar nuevos apartados reales
      });
    }

    // Renderizamos los botones limpios
    navContainer.innerHTML = menuItems.map((item, index) => {
      const isActive = index === 0 ? 'active' : '';
      return `<a href="${item.link}" class="nav-link ${isActive}" data-name="${item.name}">${item.name}</a>`;
    }).join("");

    // Controlador definitivo de clics libre de errores de persistencia
    navContainer.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        const nombreMenu = link.innerText.trim().toLowerCase();
        const href = link.getAttribute('href');

        // REGLA ABSOLUTA: Si es una sección fija de la plantilla, PROHIBIDO pintar bloques blancos
        if (nombresFijos.includes(nombreMenu)) {
          // Destruimos cualquier residuo por si las dudas
          limpiarClones();

          // Desplazamiento limpio y directo al contenedor original del HTML
          const targetSection = document.querySelector(href);
          if (targetSection) {
            e.preventDefault();
            targetSection.scrollIntoView({ behavior: 'smooth' });
            navContainer.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
          }
        } else {
          // CASO EXCLUSIVO: Solo si es una pestaña NUEVA agregada de verdad en el Administrador
          e.preventDefault();
          limpiarClones();

          const nuevoComodin = document.createElement('section');
          nuevoComodin.id = 'dinamico-nuevo';
          nuevoComodin.style.cssText = "display: flex !important; min-height: 60vh; align-items: center; justify-content: center; background: #ffffff; flex-direction: column; width: 100%; padding: 60px 20px; box-sizing: border-box;";
          
          nuevoComodin.innerHTML = `
            <h2 style="font-size: 3rem; color: #111; font-weight: bold; margin-bottom: 10px; font-family: sans-serif;">${link.dataset.name}</h2>
            <p style="color: #666; font-size: 1.1rem; margin: 5px 0; font-family: sans-serif;">Estamos preparando el contenido de este nuevo apartado con soluciones a tu medida.</p>
            <p style="color: #666; font-size: 1.1rem; margin-bottom: 20px; font-family: sans-serif;">¡Próximamente disponible!</p>
            <a href="#" style="padding: 12px 24px; border: 1px solid #14ccb2; color: #14ccb2; border-radius: 5px; text-decoration: none; font-weight: bold; font-family: sans-serif;">💡 Consultar con un asesor</a>
          `;
          
          document.body.appendChild(nuevoComodin);
          nuevoComodin.scrollIntoView({ behavior: 'smooth' });
          
          navContainer.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
          link.classList.add('active');
        }
      });
    });
  }
  // ──────────────────────────────────────────────────────────────────────────

  // --- TEXTOS
  document.querySelectorAll("[data-edit]").forEach(el=>{
    const k = el.getAttribute("data-edit");
    if (data.texts[k] !== undefined) el.textContent = data.texts[k];
  });

  // --- MEDIA (logo, hero.image, hero.video) desde IndexedDB
  const mediaEls = document.querySelectorAll("[data-media]");
  for (const el of mediaEls){
    const key = el.getAttribute("data-media");
    const blob = await DB.getMedia(key);
    if (blob){
      const url = URL.createObjectURL(blob);
      el.src = url;
      if (el.tagName === "VIDEO"){ el.load(); el.play().catch(()=>{}); }
    } else {
      if (key === "hero.image" && el.tagName === "IMG"){
        el.src = "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=1200";
      }
    }
  }

  // --- FONDOS DE SECCIÓN desde IndexedDB
  const BG_SECTIONS = {
    "bg.inicio":          "#inicio",
    "bg.servicios":       "#servicios",
    "bg.caracteristicas": "#caracteristicas",
    "bg.portafolio":      "#portafolio",
    "bg.ventajas":        "#ventajas",
    "bg.productos":       "#productos",
    "bg.footer":          "#contacto"
  };
  for (const [key, selector] of Object.entries(BG_SECTIONS)){
    const blob = await DB.getMedia(key);
    if (blob){
      const url = URL.createObjectURL(blob);
      const el = document.querySelector(selector);
      if (el){
        el.style.backgroundImage = `url('${url}')`;
        el.style.backgroundSize = "cover";
        el.style.backgroundPosition = "center";
        el.style.backgroundRepeat = "no-repeat";
        el.style.backgroundBlendMode = "overlay";
      }
    }
  }

  // --- SERVICIOS
  const sg = document.getElementById("services-grid");
  if (sg) {
    sg.innerHTML = data.services.map(s=>{
      const match = (s.num||"").match(/(\d+)/);
      const numVal = match ? parseInt(match[1]) : 0;
      const suffix = (s.num||"").replace(/\d+/,"").trim();
      return `<div class="service-card">
        <div class="icon">${s.icon||"⚙️"}</div>
        <div class="num" data-target="${numVal}" data-suffix="${suffix}">0</div>
        <div class="name">${s.name||""}</div>
      </div>`;
    }).join("");

    const counters = sg.querySelectorAll(".num[data-target]");
    const animateCounter = (el) => {
      const target = +el.dataset.target;
      const suffix = el.dataset.suffix || "";
      const duration = 1500;
      const step = target / (duration / 16);
      let current = 0;
      const timer = setInterval(()=>{
        current += step;
        if(current >= target){
          el.textContent = target + " " + suffix;
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current) + " " + suffix;
        }
      }, 16);
    };
    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){ animateCounter(entry.target); observer.unobserve(entry.target); }
      });
    }, {threshold: 0.5});
    counters.forEach(c => observer.observe(c));
  }

  // --- CARACTERÍSTICAS
  const fg = document.getElementById("features-grid");
  if (fg) {
    fg.innerHTML = data.features.map(f=>`
      <div class="feature-card">
        <img src="${f.img||""}" alt="${f.title||""}" loading="lazy" />
        <span class="tag">${f.tag||""}</span>
        <div class="title">${f.title||""}</div>
      </div>`).join("");
  }

  // --- PORTAFOLIO
  const tabs = document.getElementById("port-tabs");
  const grid = document.getElementById("port-grid");
  function renderPort(activeKey){
    if (!tabs || !grid) return;
    tabs.innerHTML = data.portCats.map(c=>{
      const count = c.key==="todos" ? data.portItems.length : data.portItems.filter(i=>i.cat===c.key).length;
      return `<button class="port-tab ${c.key===activeKey?"active":""}" data-k="${c.key}">${c.label} <span class="count">${count}</span></button>`;
    }).join("");
    const items = activeKey==="todos" ? data.portItems : data.portItems.filter(i=>i.cat===activeKey);
    grid.innerHTML = items.map(i=>{
      const cat = data.portCats.find(c=>c.key===i.cat);
      return `<div class="port-card">
        <img src="${i.img||""}" alt="${i.title||""}" loading="lazy" />
        <div class="info"><div class="cat">${cat?cat.label:""}</div><div class="title">${i.title||""}</div></div>
      </div>`;
    }).join("");
    tabs.querySelectorAll(".port-tab").forEach(t=>{ t.onclick = ()=> renderPort(t.dataset.k); });
  }
  if (tabs && grid) renderPort("todos");

  // --- VENTAJAS
  const ag = document.getElementById("advantages-grid");
  if (ag) {
    ag.innerHTML = data.advantages.map(a=>`
      <div class="adv-card">
        <div class="icon">${a.icon||"⭐"}</div>
        <h4>${a.title||""}</h4>
        <p>${a.desc||""}</p>
      </div>`).join("");
  }

  // --- PRODUCTOS
  const pg = document.getElementById("products-grid");
  if (pg) {
    pg.innerHTML = data.products.map(p=>`
      <div class="prod-card" style="background:${p.bg||"#1a2e36"}">
        <div>
          <div class="cat">${p.cat||""}</div>
          <h3>${p.title||""} <div class="accent-line">${p.accent||""}</div></h3>
        </div>
        <a href="#" class="btn">Ver paquetes →</a>
      </div>`).join("");
  }

  // --- DETECTOR DE SCROLL EXCLUSIVO PARA SECCIONES REALES
  window.addEventListener("scroll", () => {
    const links = document.querySelectorAll(".nav-link");
    const y = window.scrollY + (window.innerHeight / 3); 
    
    const seccionesReales = ['#inicio', '#servicios', '#caracteristicas', '#portafolio', '#ventajas', '#productos', '#contacto'];

    seccionesReales.forEach(selector => {
      const s = document.querySelector(selector);
      if (s) {
        if (s.offsetTop <= y && s.offsetTop + s.offsetHeight > y) {
          links.forEach(l => {
            l.classList.toggle("active", l.getAttribute("href") === selector);
          });
        }
      }
    });
  });

  window.scrollTo(0, 0);

})();