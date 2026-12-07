/* 07/12/2026 (usuario): regra global dos projetos -- valor negativo SEMPRE em vermelho, e o vermelho so para negativo.
   Este script vale para todas as telas do app: pinta cada negativo que aparecer no texto da pagina (tabelas, cartoes,
   texto da IA, resumo da RPCO), inclusive o que for desenhado depois (observa as mudancas da pagina).
   Formatos: -R$ 362 mil, R$ -84 mil, R$ (5.875), -6,43%, -5,08 p.p. Graficos (SVG), campos de edicao e scripts ficam de fora. */
(function () {
  if (window.__negVermelho) return; window.__negVermelho = true;
  var RE = /[−-]\s?R\$\s?\d[\d.,]*(?:\s?(?:mi|mil|bi)\b)?|R\$\s?[−-]\s?\d[\d.,]*(?:\s?(?:mi|mil|bi)\b)?|R\$\s?\(\s?\d[\d.,]*\s?\)(?:\s?(?:mi|mil|bi)\b)?|(?<![\w.,])[−-]\d[\d.,]*\s?(?:%|p\.p\.)/g;
  var FORA = "svg,script,style,textarea,input,select,option,[contenteditable],.bk-neg,.neg-vermelho-off";
  function css() {
    if (document.getElementById("negVermelhoCss")) return;
    var s = document.createElement("style"); s.id = "negVermelhoCss";
    s.textContent = ".bk-neg{color:#B42318!important}";
    (document.head || document.documentElement).appendChild(s);
  }
  function pintarTexto(t) {
    var p = t.parentNode; if (!p || p.nodeType !== 1 || (p.closest && p.closest(FORA))) return;
    var s = t.nodeValue; RE.lastIndex = 0; if (!s || !RE.test(s)) return;
    var frag = document.createDocumentFragment(), ult = 0, m; RE.lastIndex = 0;
    while ((m = RE.exec(s))) {
      if (m.index > ult) frag.appendChild(document.createTextNode(s.slice(ult, m.index)));
      var sp = document.createElement("span"); sp.className = "bk-neg"; sp.setAttribute("data-nv", "1"); sp.textContent = m[0]; frag.appendChild(sp);
      ult = m.index + m[0].length;
    }
    if (ult < s.length) frag.appendChild(document.createTextNode(s.slice(ult)));
    p.replaceChild(frag, t);
  }
  function pintar(raiz) {
    if (!raiz) return;
    if (raiz.nodeType === 3) { pintarTexto(raiz); return; }
    if (raiz.nodeType !== 1 && raiz.nodeType !== 9 && raiz.nodeType !== 11) return;
    if (raiz.nodeType === 1 && raiz.closest && raiz.closest(FORA)) return;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), nos = [], n;
    while ((n = w.nextNode())) nos.push(n);
    nos.forEach(pintarTexto);
  }
  var fila = [], agendado = false;
  function processar() { agendado = false; var f = fila; fila = []; f.forEach(function (n) { if (n.isConnected !== false) pintar(n); }); }
  function agendar(n) { fila.push(n); if (!agendado) { agendado = true; (window.requestAnimationFrame || setTimeout)(processar); } }
  function iniciar() {
    css(); pintar(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") {
          // texto que ja estava pintado e mudou (ex.: numero atualizado): se deixou de ser negativo, sai do vermelho
          var pa = m.target.parentNode;
          if (pa && pa.classList && pa.classList.contains("bk-neg") && pa.getAttribute("data-nv") === "1") {
            RE.lastIndex = 0; var v = m.target.nodeValue || "", mm = RE.exec(v);
            if (!mm || mm[0] !== v) { var tx = document.createTextNode(v); pa.parentNode.replaceChild(tx, pa); agendar(tx); }
          } else agendar(m.target);
        }
        else m.addedNodes.forEach(function (n) { if (!(n.nodeType === 1 && n.classList && n.classList.contains("bk-neg"))) agendar(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.NEG_VERMELHO = { pintar: pintar };
  if (document.body) iniciar(); else document.addEventListener("DOMContentLoaded", iniciar);
})();
