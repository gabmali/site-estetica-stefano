/* ========= CONFIGURAÇÃO DA CLÍNICA ========= */
const WHATSAPP = "5511971811444";            // número com DDI 55 + DDD, só dígitos
const INSTAGRAM = "https://www.instagram.com/esteticaemanuellestefano/";
const MAPS_QUERY = "Emanuelle Stefano - Estética e Saúde, R. Mar da Galiléia, 337 - Jardim Florida, Barueri - SP, 06405-035";
const MAPS_LINK = "https://www.google.com/maps?cid=3763775109121933158"; // abre a clínica no Google Maps (rotas)
const GOOGLE_LINK = "https://share.google/4F9ZMROfbvnrkV3kE";        // perfil da clínica no Google (fotos e avaliações)

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ========= Elementos comuns a todas as páginas ========= */
const WA_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3a.5.5 0 0 0 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z"/></svg>';
$$("[data-wa-icon]").forEach(el => el.insertAdjacentHTML("afterbegin", WA_ICON));

document.body.insertAdjacentHTML("beforeend", `
<a class="wa-float" data-wa href="#" target="_blank" rel="noopener" aria-label="Agendar pelo WhatsApp">${WA_ICON}</a>`);

/* ========= Links do WhatsApp com mensagem pronta ========= */
const waUrl = msg => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
$$("[data-wa]").forEach(a => {
  a.href = waUrl(a.dataset.waMsg || (a.dataset.wa
    ? `Olá, Emanuelle! Vim pelo site e tenho interesse em ${a.dataset.wa}. Quais horários você tem disponíveis?`
    : "Olá, Emanuelle! Vim pelo site e gostaria de agendar uma avaliação. 🌸"));
});
$$("[data-ig]").forEach(a => a.href = INSTAGRAM);
$$("[data-maps]").forEach(a => a.href = MAPS_LINK);
$$("[data-google]").forEach(a => a.href = GOOGLE_LINK);

/* ========= Header, menu e página ativa ========= */
const header = $("header");
const onScroll = () => header.classList.toggle("scrolled", scrollY > 30);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const page = document.body.dataset.page;
$$(".menu a").forEach(a => { if (a.dataset.page === page) { a.classList.add("active"); a.setAttribute("aria-current", "page"); } });
const burger = $(".burger");
burger.addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
});

/* ========= Promoção: some sozinha depois da data ========= */
const promoEnd = new Date("2026-12-23T18:00:00-03:00").getTime(); // TROCAR a cada campanha (último atendimento: 23/12, a clínica fecha em 24 e 25/12)
const promoOn = Date.now() < promoEnd;
$$("[data-promo]").forEach(el => el.hidden = !promoOn);
const cd = $("#countdown");
if (cd && promoOn) {
  const pad = n => String(n).padStart(2, "0");
  const tick = () => {
    const s = Math.max(0, Math.floor((promoEnd - Date.now()) / 1000));
    $('[data-cd="d"]', cd).textContent = pad(Math.floor(s / 86400));
    $('[data-cd="h"]', cd).textContent = pad(Math.floor(s % 86400 / 3600));
    $('[data-cd="m"]', cd).textContent = pad(Math.floor(s % 3600 / 60));
  };
  tick(); setInterval(tick, 30000);
}

/* ========= Animação de entrada ========= */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { threshold: .12, rootMargin: "0px 0px -40px 0px" });
$$(".reveal").forEach(el => io.observe(el));

/* ========= Contadores ========= */
const co = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = reduced ? 0 : 1400;
  const step = now => {
    const p = dur ? Math.min((now - t0) / dur, 1) : 1;
    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step); co.unobserve(el);
}), { threshold: .6 });
$$("[data-count]").forEach(el => co.observe(el));

/* ========= Cards com inclinação 3D ========= */
if (matchMedia("(hover:hover) and (pointer:fine)").matches && !reduced) {
  $$(".tilt").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.classList.add("is-tilting");
      card.style.setProperty("--ry", `${(x - .5) * 10}deg`);
      card.style.setProperty("--rx", `${(.5 - y) * 10}deg`);
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
    });
    card.addEventListener("pointerleave", () => {
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
    });
  });
}

/* ========= Comparador antes e depois ========= */
$$(".ba").forEach(ba => {
  const input = $("input", ba);
  input.addEventListener("input", () => ba.style.setProperty("--pos", input.value + "%"));
  $$("img", ba).forEach(img => {
    const miss = () => ba.classList.add("missing");
    img.addEventListener("error", miss);
    if (img.complete && !img.naturalWidth) miss();
  });
});

/* ========= Carrossel 3D de depoimentos ========= */
const ring = $("#ring");
if (ring) {
  const quotes = [...ring.children];
  const N = quotes.length, step = 360 / N;
  let idx = 0, timer;
  const radius = () => innerWidth < 700 ? 300 : 420;
  const layout = () => {
    quotes.forEach((q, i) => q.style.transform = `rotateY(${i * step}deg) translateZ(${radius()}px)`);
    ring.style.transform = `translateZ(${-radius()}px) rotateY(${-idx * step}deg)`;
    quotes.forEach((q, i) => {
      const active = ((idx % N) + N) % N === i;
      q.classList.toggle("dim", !active);
      q.setAttribute("aria-hidden", !active);
    });
  };
  const go = d => { idx += d; layout(); };
  const restart = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => go(1), 5000); };
  $("#next").onclick = () => { go(1); restart(); };
  $("#prev").onclick = () => { go(-1); restart(); };
  addEventListener("resize", layout);
  layout(); restart();
}


/* ========= Carrossel 3D de procedimentos (início e tratamentos) =========
   Rolagem nativa (dedo/trackpad) + arrastar com o mouse; os cards giram em 3D
   conforme a distância até o centro. */
$$(".pc-carousel").forEach(root => {
  const track = $(".pc-track", root), prev = $(".pc-prev", root), next = $(".pc-next", root);
  const dots = $(".pc-dots", root), count = $(".pc-count", root), chips = $$(".pc-chip", root);
  const cards = () => $$(".pc-card:not([hidden])", track);
  const behavior = reduced ? "auto" : "smooth";
  let active = 0, raf = 0;

  const center = (i, b = behavior) => {
    const c = cards()[Math.max(0, Math.min(i, cards().length - 1))];
    if (c) track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: b });
  };
  const paint = () => {
    raf = 0;
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = Infinity;
    cards().forEach((c, i) => {
      const o = (c.offsetLeft + c.offsetWidth / 2 - mid) / c.offsetWidth; // distância em "cards"
      const a = Math.min(Math.abs(o), 3);
      if (Math.abs(o) < best) { best = Math.abs(o); active = i; }
      c.style.transform = `translateZ(${-a * 110}px) rotateY(${Math.max(-50, Math.min(50, -o * 32))}deg) scale(${1 - Math.min(a, 2) * .06})`;
      c.style.opacity = 1 - Math.min(a, 2.5) * .22;
      c.style.zIndex = 10 - Math.round(a);
    });
    const list = cards(), n = list.length;
    $$(".pc-card", track).forEach(c => c.classList.toggle("is-active", c === list[active]));
    if (prev) prev.disabled = active === 0;
    if (next) next.disabled = active === n - 1;
    if (count) count.textContent = `${active + 1} / ${n}`;
    if (dots) {
      if (dots.children.length !== n) {
        dots.innerHTML = list.map((c, i) => `<button type="button" role="tab" aria-label="${$("h3", c).lastChild.textContent.trim()}"></button>`).join("");
        [...dots.children].forEach((d, i) => d.addEventListener("click", () => center(i)));
      }
      [...dots.children].forEach((d, i) => d.setAttribute("aria-selected", i === active));
    }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
  track.addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  prev?.addEventListener("click", () => center(active - 1));
  next?.addEventListener("click", () => center(active + 1));
  track.addEventListener("keydown", e => {
    if (e.key === "ArrowRight") { e.preventDefault(); center(active + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); center(active - 1); }
  });

  // arrastar com o mouse (no celular a rolagem nativa já faz isso)
  let down = null, moved = false;
  track.addEventListener("pointerdown", e => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = { x: e.clientX, left: track.scrollLeft }; moved = false;
  });
  addEventListener("pointermove", e => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add("dragging"); }
    if (moved) track.scrollLeft = down.left - dx;
  });
  addEventListener("pointerup", () => {
    if (!down) return;
    down = null;
    if (moved) { track.classList.remove("dragging"); center(active); }
  });
  track.addEventListener("dragstart", e => e.preventDefault());

  // depois de arrastar não abre link; clicar num card lateral traz ele para o centro
  track.addEventListener("click", e => {
    if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; return; }
    const card = e.target.closest(".pc-card");
    if (card && !card.classList.contains("is-active")) { e.preventDefault(); center(cards().indexOf(card)); }
  }, true);

  const filter = f => {
    chips.forEach(c => c.setAttribute("aria-selected", c.dataset.f === f));
    $$(".pc-card", track).forEach(c => c.hidden = !(f === "todos" || c.dataset.cat === f));
    if (dots) dots.innerHTML = "";
    center(0, "auto"); paint();
  };
  chips.forEach(chip => chip.addEventListener("click", () => filter(chip.dataset.f)));

  // links como tratamentos.html#faciais abrem já filtrados; senão começa pela categoria marcada no HTML
  const hash = { "#faciais": "facial", "#corporais": "corporal" }[location.hash];
  const inicial = chips.find(c => c.getAttribute("aria-selected") === "true")?.dataset.f || "todos";
  filter(hash || inicial);

  // na primeira vez que aparece, o carrossel "espia" o próximo card para mostrar que dá para passar
  if (!reduced) {
    const peek = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      peek.disconnect();
      setTimeout(() => {
        if (active !== 0 || down) return;
        track.scrollBy({ left: 110, behavior: "smooth" });
        setTimeout(() => center(0), 700);
      }, 600);
    }, { threshold: .55 });
    peek.observe(track);
  }
});

/* ========= Avisos com data de validade (ex.: recesso de fim de ano) ========= */
$$("[data-until]").forEach(el => { if (Date.now() > new Date(el.dataset.until).getTime()) el.remove(); });

/* ========= Cookies (LGPD) + mapa do Google =========
   O site não usa cookies próprios. O único conteúdo com cookies de terceiros é o
   mapa do Google na página de contato, que só carrega depois do consentimento. */
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};
const CK = "cookies-mapa";
const mapEl = $("#map");

const loadMap = () => {
  if (!mapEl || $("iframe", mapEl)) return;
  mapEl.innerHTML = `<iframe title="Mapa da clínica: Emanuelle Stefano, R. Mar da Galiléia, 337, Barueri" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
    src="https://www.google.com/maps?q=${encodeURIComponent(MAPS_QUERY)}&z=16&output=embed" allowfullscreen></iframe>`;
};
const mapPlaceholder = () => {
  if (!mapEl) return;
  mapEl.innerHTML = `
    <div class="map-consent">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
      <p>O mapa é fornecido pelo Google e utiliza cookies de terceiros.</p>
      <div class="map-consent-actions">
        <button type="button" class="btn btn-primary" data-map-accept>Mostrar mapa</button>
        <a class="btn btn-ghost" href="${MAPS_LINK}" target="_blank" rel="noopener">Abrir no Google Maps</a>
      </div>
    </div>`;
  $("[data-map-accept]", mapEl).addEventListener("click", () => decide("aceito"));
};

let banner;
const showBanner = () => {
  if (!banner) {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="cookie" role="dialog" aria-live="polite" aria-label="Aviso de cookies">
        <p><strong>Sua privacidade</strong> Este site utiliza cookies de terceiros somente para exibir o mapa do Google na página de contato, mediante o seu consentimento. Você pode aceitar, rejeitar ou personalizar suas preferências a qualquer momento.</p>
        <div class="cookie-prefs" hidden>
          <label class="ck-row">
            <span><b>Essenciais</b><small>Necessários para o site funcionar e lembrar a sua escolha. Sempre ativos.</small></span>
            <input type="checkbox" checked disabled aria-label="Essenciais, sempre ativos">
          </label>
          <label class="ck-row">
            <span><b>Mapa do Google</b><small>Mostra a localização da clínica na página de contato.</small></span>
            <input type="checkbox" id="ckMapa" aria-label="Permitir o mapa do Google">
          </label>
          <p class="ck-note">Os dados do agendamento não ficam no site: vão apenas pelo WhatsApp e são usados somente para o seu atendimento.</p>
        </div>
        <div class="cookie-actions">
          <button type="button" class="linkish" data-ck="personalizar">Personalizar minhas escolhas</button>
          <button type="button" class="btn btn-ghost" data-ck="recusado">Rejeitar tudo</button>
          <button type="button" class="btn btn-primary" data-ck="aceito">Aceitar tudo</button>
        </div>
      </div>`);
    banner = $(".cookie");
    $$("[data-ck]", banner).forEach(b => b.addEventListener("click", () => {
      const acao = b.dataset.ck;
      if (acao === "personalizar") {
        const prefs = $(".cookie-prefs", banner), abrindo = prefs.hidden;
        prefs.hidden = !abrindo;
        document.body.style.setProperty("--ck-h", banner.offsetHeight + "px");
        $("#ckMapa").checked = store.get(CK) === "aceito";
        b.textContent = abrindo ? "Salvar minhas escolhas" : "Personalizar minhas escolhas";
        b.dataset.ck = abrindo ? "salvar" : "personalizar";
        return;
      }
      if (acao === "salvar") return decide($("#ckMapa").checked ? "aceito" : "recusado");
      decide(acao);
    }));
  }
  void banner.offsetWidth; // garante a animação de entrada
  banner.classList.add("show");
  document.body.classList.add("ck-open");
  document.body.style.setProperty("--ck-h", banner.offsetHeight + "px");
};
const decide = escolha => {
  // só o aceite fica salvo; se recusar, o aviso volta na próxima página até a pessoa aceitar
  if (escolha === "aceito") store.set(CK, "aceito"); else try { localStorage.removeItem(CK); } catch {}
  banner?.classList.remove("show");
  document.body.classList.remove("ck-open");
  if (escolha === "aceito") loadMap(); else mapPlaceholder();
};

if (mapEl) {
  const escolha = store.get(CK);
  if (escolha === "aceito") loadMap();
  else mapPlaceholder();
}
// o aviso aparece ao entrar em qualquer página até a pessoa aceitar; depois não aparece mais
if (store.get(CK) !== "aceito") setTimeout(showBanner, 1200);
$$("[data-cookie-prefs]").forEach(b => b.addEventListener("click", showBanner));

/* ========= Logo 3D do topo (página inicial) =========
   Cópias da logo empilhadas atrás da face formam a espessura dourada;
   o CSS gira o conjunto e o mouse inclina levemente. */
const logo3d = $(".l3d");
if (logo3d) {
  const face = $(".face", logo3d), CAMADAS = 14;
  for (let i = 1; i <= CAMADAS; i++) {
    const c = face.cloneNode();
    c.className = "depth" + (i === CAMADAS ? " back" : "");
    c.style.setProperty("--z", i * 1.1);
    logo3d.prepend(c);
  }
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    const hero = $(".hero");
    hero.addEventListener("pointermove", e => {
      const r = hero.getBoundingClientRect();
      logo3d.style.setProperty("--ly", `${((e.clientX - r.left) / r.width - .5) * 30}deg`);
      logo3d.style.setProperty("--lx", `${(.5 - (e.clientY - r.top) / r.height) * 18}deg`);
    });
    hero.addEventListener("pointerleave", () => {
      logo3d.style.setProperty("--ly", "0deg");
      logo3d.style.setProperty("--lx", "0deg");
    });
  }
}
