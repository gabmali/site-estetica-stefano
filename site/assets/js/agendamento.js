/* ========= Agendamento: monta o pedido e envia pelo WhatsApp =========
   Usa WHATSAPP, waUrl, promoOn, $ e $$ definidos em main.js. */

/* ---- CONFIGURAÇÃO — a Emanuelle pode editar ---- */
const ABRE = 9 * 60;          // 9h00
const FECHA = 18 * 60;        // 18h00 (o procedimento precisa terminar até aqui)
const INTERVALO = 30;         // horários de 30 em 30 minutos
const DIAS_A_MOSTRAR = 15;    // quantos dias úteis aparecem para escolher
// Dias sem atendimento (feriados, folgas, cursos), no formato "AAAA-MM-DD"
const DIAS_FECHADOS = ["2026-12-24", "2026-12-25", "2027-01-01"];

// Procedimentos: duração em minutos [mínimo, máximo]
const PROCEDIMENTOS = [
  { id: "limpeza", cat: "Faciais", nome: "Limpeza de Pele", preco: 120, dur: [90, 120], extra: "brinde: massagem nas mãos" },
  { id: "revitalizacao", cat: "Faciais", nome: "Revitalização Facial", preco: 110, dur: [30, 30] },
  { id: "labial", cat: "Faciais", nome: "Hidratação Labial", preco: 70, dur: [30, 30] },
  { id: "drenagem-facial", cat: "Faciais", nome: "Drenagem Linfática Facial", preco: 110, dur: [20, 20] },
  { id: "drenagem-corporal", cat: "Corporais", nome: "Drenagem Linfática Corporal", preco: 120, dur: [60, 60] },
  { id: "relaxante", cat: "Corporais", nome: "Massagem Relaxante", preco: 120, dur: [60, 60] },
  { id: "modeladora", cat: "Corporais", nome: "Massagem Modeladora", preco: 90, dur: [20, 20] },
  { id: "terapeutica", cat: "Corporais", nome: "Massagem Terapêutica", preco: 120, dur: [60, 60] },
  { id: "ventosa", cat: "Corporais", nome: "Massagem Terapêutica com Ventosa", preco: 130, dur: [70, 70] },
  { id: "detox", cat: "Corporais", nome: "Detox Corporal", preco: 90, dur: [30, 30] },
  // Promoção de fim de ano (só aparece enquanto a promoção estiver ativa)
  { id: "promo-limpeza", cat: "Promoção de fim de ano", promo: true, nome: "Limpeza de Pele + Hidratação Labial de brinde", preco: 100, de: 120, dur: [120, 150] },
  { id: "promo-relaxante", cat: "Promoção de fim de ano", promo: true, nome: "Massagem Relaxante + Ventosaterapia de brinde", preco: 100, de: 120, dur: [70, 70] },
  { id: "promo-drenagem", cat: "Promoção de fim de ano", promo: true, nome: "Drenagem Linfática Corporal + Detox Corporal de brinde", preco: 100, de: 120, dur: [90, 90] }
];

/* ---- Utilidades ---- */
const brl = v => "R$ " + v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0 });
const hhmm = m => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}`;
const durTxt = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}`;
const faixa = ([a, b]) => a === b ? durTxt(a) : `${durTxt(a)} a ${durTxt(b)}`;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const SEM = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const MES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const showErr = (k, on) => { const e = $(`[data-err="${k}"]`); if (e) e.hidden = !on; };
const state = { procs: new Set(), dia: null, horas: new Set(), any: false, periodo: null };
const lista = PROCEDIMENTOS.filter(p => !p.promo || promoOn);

/* ---- 2. Procedimentos: lista de seleção + escolhidos ---- */
const selEl = $("#bkProcSel"), chosenEl = $("#bkChosen");
const cats = ["Faciais", "Corporais", "Promoção de fim de ano"].filter(c => lista.some(p => p.cat === c));
function renderProcs() {
  const algum = state.procs.size > 0;
  selEl.innerHTML = `<option value="">${algum ? "+ Adicionar outro procedimento (opcional)" : "Selecione um procedimento"}</option>` +
    cats.map(cat => `<optgroup label="${cat}">${lista.filter(p => p.cat === cat).map(p =>
      `<option value="${p.id}" ${state.procs.has(p.id) ? "disabled" : ""}>${p.nome} · ${brl(p.preco)} · ${faixa(p.dur)}</option>`).join("")}</optgroup>`).join("");
  selEl.classList.toggle("is-more", algum);
  chosenEl.innerHTML = lista.filter(p => state.procs.has(p.id)).map(p => `
    <li class="bk-chip">
      <span><b>${p.nome}</b><small>${p.de ? `<s>${brl(p.de)}</s> ` : ""}${brl(p.preco)} · ${faixa(p.dur)}</small></span>
      <button type="button" data-rm="${p.id}" aria-label="Remover ${p.nome}">×</button>
    </li>`).join("");
  $$("[data-rm]", chosenEl).forEach(b => b.addEventListener("click", () => {
    state.procs.delete(b.dataset.rm); renderProcs(); renderHoras(); render();
  }));
}
selEl.addEventListener("change", () => {
  if (!selEl.value) return;
  state.procs.add(selEl.value);
  showErr("procs", false); renderProcs(); renderHoras(); render();
});

/* ---- 3. Dias ---- */
const daysEl = $("#bkDays");
const dias = [];
const agoraMin = new Date().getHours() * 60 + new Date().getMinutes();
for (let d = new Date(); dias.length < DIAS_A_MOSTRAR; d.setDate(d.getDate() + 1)) {
  const wd = d.getDay();
  if (wd === 0 || wd === 6 || DIAS_FECHADOS.includes(iso(d))) continue;
  // hoje só aparece se ainda houver algum horário com 1h de antecedência
  if (iso(d) === iso(new Date()) && agoraMin + 60 > FECHA - INTERVALO) continue;
  dias.push(new Date(d));
}
daysEl.innerHTML = dias.map((d, i) => `
  <button type="button" class="bk-day" role="radio" aria-checked="false" data-i="${i}">
    <small>${SEM[d.getDay()].slice(0, 3)}</small><b>${d.getDate()}</b><small>${MES[d.getMonth()]}</small>
  </button>`).join("");
// combos da promoção só podem ser marcados até o último dia da promoção (promoEnd, em main.js)
function syncDias() {
  const temPromo = lista.some(p => p.promo && state.procs.has(p.id));
  const limite = iso(new Date(promoEnd));
  $$(".bk-day", daysEl).forEach(b => {
    const d = dias[+b.dataset.i], off = temPromo && iso(d) > limite;
    b.disabled = off;
    if (off && state.dia === d) { state.dia = null; b.setAttribute("aria-checked", "false"); }
  });
  $("#bkPromoNote").hidden = !temPromo;
}
$$(".bk-day", daysEl).forEach(b => b.addEventListener("click", () => {
  $$(".bk-day", daysEl).forEach(x => x.setAttribute("aria-checked", x === b));
  state.dia = dias[+b.dataset.i]; showErr("dia", false);
  renderHoras(); render();
}));

/* ---- 4. Horários (só os que terminam até o fechamento) ---- */
const periodsEl = $("#bkPeriods");
const duracao = () => {
  const sel = lista.filter(p => state.procs.has(p.id));
  return [sel.reduce((s, p) => s + p.dur[0], 0), sel.reduce((s, p) => s + p.dur[1], 0)];
};
function renderHoras() {
  syncDias();
  const [, max] = duracao();
  const hoje = state.dia && iso(state.dia) === iso(new Date());
  const agora = new Date().getHours() * 60 + new Date().getMinutes() + 60; // pelo menos 1h de antecedência
  const slots = [];
  for (let m = ABRE; m + Math.max(max, INTERVALO) <= FECHA; m += INTERVALO) if (!hoje || m >= agora) slots.push(m);
  // remove escolhas que deixaram de caber
  [...state.horas].forEach(h => { if (!slots.includes(h)) state.horas.delete(h); });

  const tabsEl = $("#bkPeriodTabs");
  if (!state.dia) { tabsEl.innerHTML = ""; periodsEl.innerHTML = `<p class="bk-empty">Escolha um dia para ver os horários.</p>`; return; }
  if (!slots.length) { tabsEl.innerHTML = ""; periodsEl.innerHTML = `<p class="bk-empty">Não há mais horários que caibam nesse dia. Escolha outro dia.</p>`; return; }
  const grupos = [["Manhã", "9h às 12h", slots.filter(m => m < 12 * 60)], ["Tarde", "12h às 18h", slots.filter(m => m >= 12 * 60)]].filter(g => g[2].length);
  if (!grupos.some(g => g[0] === state.periodo)) state.periodo = null;
  // período escolhido: só os horários dele aparecem
  tabsEl.innerHTML = grupos.map(([nome, faixaTxt, ms]) => {
    const marcados = ms.filter(m => state.horas.has(m)).length;
    return `<button type="button" class="bk-ptab" role="radio" aria-checked="${state.periodo === nome}" data-p="${nome}" ${state.any ? "disabled" : ""}>
      <b>${nome}</b><small>${faixaTxt}</small>${marcados ? `<em>${marcados}</em>` : ""}</button>`;
  }).join("");
  $$(".bk-ptab", tabsEl).forEach(b => b.addEventListener("click", () => { state.periodo = b.dataset.p; renderHoras(); }));
  const atual = grupos.find(g => g[0] === state.periodo);
  periodsEl.innerHTML = state.any ? "" : !atual
    ? `<p class="bk-empty">Escolha manhã ou tarde para ver os horários.</p>`
    : `<div class="bk-slots">${atual[2].map(m => `<button type="button" class="bk-slot" aria-pressed="${state.horas.has(m)}" data-m="${m}">${hhmm(m)}</button>`).join("")}</div>`;
  $("#bkTimeHint").textContent = max
    ? `Escolha o período e até 3 horários. Só aparecem horários que terminam até as ${hhmm(FECHA)} (seus procedimentos duram até ${durTxt(max)}).`
    : "Escolha o período e depois até 3 horários.";
  $$(".bk-slot", periodsEl).forEach(b => b.addEventListener("click", () => {
    const m = +b.dataset.m;
    if (state.horas.has(m)) state.horas.delete(m);
    else { if (state.horas.size >= 3) return flash(b); state.horas.add(m); showErr("hora", false); }
    renderHoras(); render();
  }));
}
const flash = el => { el.classList.remove("shake"); void el.offsetWidth; el.classList.add("shake"); };
$("#bkAny").addEventListener("change", e => { state.any = e.target.checked; showErr("hora", false); renderHoras(); render(); });

/* ---- Resumo ---- */
const sumEl = $("#bkSummary");
function render() {
  const sel = lista.filter(p => state.procs.has(p.id));
  if (!sel.length) { sumEl.innerHTML = `<p class="bk-empty">Escolha os procedimentos para ver o resumo.</p>`; return; }
  const total = sel.reduce((s, p) => s + p.preco, 0);
  const horas = state.any ? "Qualquer horário" : [...state.horas].sort((a, b) => a - b).map(hhmm).join(", ");
  sumEl.innerHTML = `
    <ul class="bk-sum-list">${sel.map(p => `<li><span>${p.nome}</span><b>${brl(p.preco)}</b></li>`).join("")}</ul>
    <div class="bk-sum-total"><span>Total estimado</span><b>${brl(total)}</b></div>
    <dl class="bk-sum-meta">
      <div><dt>Duração aprox.</dt><dd>${faixa(duracao())}</dd></div>
      <div><dt>Dia</dt><dd>${state.dia ? `${SEM[state.dia.getDay()]}, ${state.dia.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}` : "—"}</dd></div>
      <div><dt>Horários</dt><dd>${horas || "—"}</dd></div>
    </dl>`;
}

/* ---- Envio ---- */
$("#bkForm").addEventListener("submit", e => {
  e.preventDefault();
  const nome = $("#bkName").value.trim();
  const checks = { nome: !!nome, procs: state.procs.size > 0, dia: !!state.dia, hora: state.any || state.horas.size > 0 };
  Object.entries(checks).forEach(([k, ok]) => showErr(k, !ok));
  const falta = Object.keys(checks).find(k => !checks[k]);
  if (falta) { $(`[data-err="${falta}"]`).closest("fieldset").scrollIntoView({ behavior: "smooth", block: "center" }); return; }

  const sel = lista.filter(p => state.procs.has(p.id));
  const total = sel.reduce((s, p) => s + p.preco, 0);
  const dia = `${SEM[state.dia.getDay()]}, ${state.dia.toLocaleDateString("pt-BR")}`;
  const horas = state.any ? "qualquer horário" : [...state.horas].sort((a, b) => a - b).map(hhmm).join(", ");
  const nota = $("#bkNote").value.trim();
  const msg = [
    "Olá, Emanuelle! 🌸 Vim pelo site e gostaria de agendar um horário.",
    "",
    `*Nome:* ${nome}`,
    "*Procedimentos:*",
    ...sel.map(p => `• ${p.nome} (${brl(p.preco)} · ${faixa(p.dur)})`),
    `*Total estimado:* ${brl(total)} · duração aprox. ${faixa(duracao())}`,
    `*Dia de preferência:* ${dia}`,
    `*Horários que consigo:* ${horas}`,
    $("#bkFlex").checked ? "*Flexibilidade:* se esse dia estiver cheio, posso em outro dia da semana" : "",
    nota ? `*Observação:* ${nota}` : "",
    "",
    "Você tem disponibilidade?"
  ].filter((l, i, a) => l !== "" || (a[i - 1] !== "" && i > 0)).join("\n");
  window.open(waUrl(msg), "_blank", "noopener");
});
["bkName"].forEach(id => $("#" + id).addEventListener("input", () => showErr("nome", false)));

/* ---- Pré-seleção vinda do catálogo: agendamento.html?t=limpeza ---- */
const pre = new URLSearchParams(location.search).get("t");
if (pre && lista.some(p => p.id === pre)) state.procs.add(pre);
renderProcs(); renderHoras(); render();
