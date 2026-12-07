/* Resumo para a RPCO (25/11/2026). Usado pelo book (Aba 6) e pela pagina RPCO (rpco.html).
   Diagnostico por UM indicador, o CUSTO POR HHT, com a margem do executivo como base:
   ideal = faturamento por hora x (1 - margem do executivo). Cada OS guarda a sua "base" (somas de
   faturamento, custo e horas do acumulado, dos ultimos 3 meses, da projecao e do executivo); qualquer
   conjunto de OSs (gerencia, superintendencia, empresa ou uma selecao) e a soma das bases. */
(function () {
  "use strict";
  var MES = ["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function fmt(v, d) { d = d || 0; return v == null || !isFinite(v) ? "–" : Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function rs(v) { return v == null || !isFinite(v) ? "–" : "R$ " + fmt(Math.round(v)); }
  function rsh(v) { return v == null || !isFinite(v) ? "–" : "R$ " + fmt(v, 2); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function div(a, b) { return a == null || b == null || !b ? null : a / b; }
  function soma(bs, k, q) { var s = 0, tem = false; bs.forEach(function (b) { var o = b[k]; if (o && o[q] != null && isFinite(o[q])) { s += +o[q]; tem = true; } }); return tem ? s : null; }
  function maisComum(xs) { var c = {}, best = "", n = 0; xs.forEach(function (x) { if (!x) return; c[x] = (c[x] || 0) + 1; if (c[x] > n) { n = c[x]; best = x; } }); return best; }
  var ROT_QUEM = { ger: "OSs que mais tiram do ideal", sup: "Gerências que mais tiram do ideal", dir: "Superintendências que mais tiram do ideal", sel: "OSs que mais tiram do ideal" };
  var N_CAUSAS = { os: 3, sel: 2, ger: 2, sup: 2, dir: 2 };

  // bases: [{os, nome, ger, sup, neg, ms0, ms1, horiz, tol, acum{f,c,h}, ex{f,r,c,h}, ult{f,c,h}, pj{f,c,h}, anoEx{f,r}, causas[{conta,valor,tipo,rec}], alertas[], semReaj}]
  function deBases(bases, nivel, rotulo) {
    if ((bases || []).some(function (b) { return b && b.fx; })) return deBasesFx(bases, nivel, rotulo);   // v4: orcamento flexivel
    var B = (bases || []).filter(function (b) { return b && b.acum && b.acum.h; }); if (!B.length) return null;
    var A = { f: soma(B, "acum", "f"), c: soma(B, "acum", "c"), h: soma(B, "acum", "h") };
    var X = { f: soma(B, "ex", "f"), r: soma(B, "ex", "r"), c: soma(B, "ex", "c"), h: soma(B, "ex", "h") };
    var U = { f: soma(B, "ult", "f"), c: soma(B, "ult", "c"), h: soma(B, "ult", "h") };
    var P = { f: soma(B, "pj", "f"), c: soma(B, "pj", "c"), h: soma(B, "pj", "h") };
    var AE = { f: soma(B, "anoEx", "f"), r: soma(B, "anoEx", "r") };
    var m = AE.f ? AE.r / AE.f : div(X.r, X.f); if (m == null) return null;
    var ideal = function (fph) { return fph == null ? null : fph * (1 - m); };
    var tol = B[0].tol != null ? B[0].tol : 0.054;
    var margU = U.f ? (U.f - U.c) / U.f : null, margP = P.f ? (P.f - P.c) / P.f : null;
    function leituraDe(mu, mp) { return mp == null || mu == null ? "sem projeção" : (mp - mu > tol ? "OTIMISTA" : (mp - mu < -tol ? "CONSERVADORA" : "COERENTE")); }
    var hAno = (A.h || 0) + (P.h || 0), fAno = (A.f || 0) + (P.f || 0), cAno = (A.c || 0) + (P.c || 0);
    var fphU = div(U.f, U.h), fphP = div(P.f, P.h);
    var ms0 = Math.min.apply(null, B.map(function (b) { return b.ms0 || 1; })), ms1 = Math.max.apply(null, B.map(function (b) { return b.ms1 || 1; }));
    // contas: soma por conta, com as OSs que mais contribuiram
    var ct = {};
    B.forEach(function (b) { (b.causas || []).forEach(function (x) { var c = ct[x.conta] = ct[x.conta] || { conta: x.conta, valor: 0, tipo: x.tipo, rec: x.rec, oss: [] }; c.valor += x.valor || 0; c.oss.push([b.os, x.valor || 0]); }); });
    var causas = Object.keys(ct).map(function (k) { var c = ct[k]; c.oss.sort(function (p, q) { return q[1] - p[1]; }); c.oss = c.oss.slice(0, 2).map(function (o) { return o[0]; }); return c; })
      .sort(function (p, q) { return q.valor - p.valor; }).slice(0, N_CAUSAS[nivel] || 2);
    // quem mais tira do ideal: custo acima do que entregaria a margem do executivo, no acumulado
    var quem = [];
    if (nivel !== "os") {
      var gk = {};
      B.forEach(function (b) {
        var k = nivel === "sup" ? (b.ger || "(sem gerência)") : nivel === "dir" ? (b.sup || "(sem superintendência)") : (b.nome || b.os);
        var g = gk[k] = gk[k] || { nome: k, v: 0 }; g.v += (b.acum.c || 0) - (b.acum.f || 0) * (1 - m);
      });
      quem = Object.keys(gk).map(function (k) { return gk[k]; }).filter(function (g) { return g.v >= 1; }).sort(function (p, q) { return q.v - p.v; }).slice(0, 2);
    }
    var otim = B.filter(function (b) { var u = b.ult || {}, p = b.pj || {}; return leituraDe(u.f ? (u.f - u.c) / u.f : null, p.f ? (p.f - p.c) / p.f : null) === "OTIMISTA"; }).length;
    return { v: 3, nivel: nivel, rotulo: rotulo || "", nOS: B.length, oss: B.map(function (b) { return b.os; }), margBase: m,
      periodo: MES[ms0] + "–" + MES[ms1], horiz: maisComum(B.map(function (b) { return b.horiz; })) || "",
      acum: { fph: div(A.f, A.h), cph: div(A.c, A.h), ideal: ideal(div(A.f, A.h)), exec: div(X.c, X.h) },
      ult: { fph: fphU, cph: div(U.c, U.h) },
      proj: { fph: fphP, cph: div(P.c, P.h), ideal: ideal(fphP), dFph: fphU && fphP ? fphP / fphU - 1 : null, semReaj: B.some(function (b) { return b.semReaj; }) },
      ano: { fph: div(fAno, hAno), cph: div(cAno, hAno), ideal: ideal(div(fAno, hAno)), precisa: P.h ? (fAno * (1 - m) - (A.c || 0)) / P.h : null },
      leitura: leituraDe(margU, margP), causas: causas, quem: quem, otim: otim, alertas: nivel === "os" ? (B[0].alertas || []).slice(0, 2) : [] };
  }

  function textos(R) {
    if (R && R.v === 4) return textosFx(R);
    if (!R || !R.acum) return null;
    var mb = fmt(R.margBase * 100, 1) + "%", T = {};
    var d = function (a, b) { return a == null || b == null ? "" : (a > b ? rsh(a - b) + "/h acima do ideal" : rsh(b - a) + "/h abaixo do ideal"); };
    var fph = R.proj.dFph != null && Math.abs(R.proj.dFph) >= 0.05 ? "; faturamento por hora " + (R.proj.dFph > 0 ? "+" : "") + fmt(R.proj.dFph * 100, 1) + "% sobre os últimos 3 meses" + (R.proj.semReaj && R.proj.dFph > 0 ? " sem reajuste cadastrado" : "") : "";
    var ptsC = (R.causas || []).map(function (x) { return x.conta + " " + rs(x.valor) + (R.nivel === "os" ? (x.tipo === "sem orçamento" ? " sem orçamento" : "") + (x.rec ? " (" + x.rec + ")" : "") : (x.oss && x.oss.length && (R.nivel === "ger" || R.nivel === "sel") ? " (" + x.oss.join(", ") + ")" : "")); });
    if (R.nivel === "os") {
      T.l = [
        "Custo por HHT ideal para a margem do executivo (" + mb + "): " + rsh(R.acum.ideal) + " sobre o faturamento real de " + rsh(R.acum.fph) + "/h.",
        "Acumulado " + R.periodo + ": " + rsh(R.acum.cph) + " (executivo " + rsh(R.acum.exec) + "), " + d(R.acum.cph, R.acum.ideal) + ".",
        R.horiz ? "Projeção " + R.horiz + ": " + rsh(R.proj.cph) + " contra o ideal de " + rsh(R.proj.ideal) + " e " + rsh(R.ult.cph) + " dos últimos 3 meses" + fph + " (" + R.leitura + ")." : "",
        "Fechamento do ano: " + rsh(R.ano.cph) + " contra o ideal de " + rsh(R.ano.ideal) + (R.horiz && R.ano.precisa != null ? "; para fechar em " + mb + ", " + R.horiz + " precisaria de " + rsh(R.ano.precisa) + "/h" : "") + ".",
        ptsC.concat(R.alertas || []).length ? "Pontos: " + ptsC.concat(R.alertas || []).join("; ") + "." : ""
      ];
    } else {
      T.l = [
        "Acumulado " + R.periodo + ": " + rsh(R.acum.cph) + " contra o ideal de " + rsh(R.acum.ideal) + " para a margem do executivo (" + mb + "); executivo " + rsh(R.acum.exec) + ".",
        R.horiz ? "Projeção " + R.horiz + ": " + rsh(R.proj.cph) + " contra o ideal de " + rsh(R.proj.ideal) + " (" + R.leitura + "); " + R.otim + " de " + R.nOS + " OSs com projeção otimista." : "",
        "Fechamento do ano: " + rsh(R.ano.cph) + " contra o ideal de " + rsh(R.ano.ideal) + (R.horiz && R.ano.precisa != null ? "; " + R.horiz + " precisaria de " + rsh(R.ano.precisa) + "/h" : "") + ".",
        R.quem && R.quem.length ? (ROT_QUEM[R.nivel] || "Quem mais tira do ideal") + ": " + R.quem.map(function (q) { return q.nome + " " + rs(q.v); }).join("; ") + "." : "",
        ptsC.length ? "Pontos: " + ptsC.join("; ") + "." : ""
      ];
    }
    T.l = T.l.filter(Boolean);
    return T;
  }
  // ================= v4 (30/11/2026, usuario): ORCAMENTO FLEXIVEL =================
  // Referencia = margem do EXECUTIVO aplicada ao faturamento real (aumentou um, aumentou o outro). Cada grupo de
  // contas e comparado com o executivo corrigido pelo faturamento (exec x fat real / fat exec); a soma dos desvios
  // fecha exatamente o quanto o resultado ficou abaixo da meta. Indicadores de mercado para dizer a causa:
  // faturamento por colaborador e custo por colaborador contra o executivo (gap = efeito faturamento/pessoa +
  // efeito custo/pessoa, exato), % de hora extra sobre o salario, movimentacao (admissoes e demissoes) e perda de receita.
  // base.fx = { m, mes: P, ano: P } com P = { F, Fx, R, Rx, E, Ex, adm, dem, pr, G: { cod: [custo real, custo exec] } }
  var FX_NOME = { ALO: "hospedagem, refeições, transporte e moradia", HE: "horas extras com encargos", ENP: "encargos e provisões", MOV: "movimentação de pessoal (rescisões, encargos rescisórios, exames, passagens)",
    SAL: "salário base com encargos", BEN: "benefícios", MAT: "materiais e EPI", SRV: "serviços de terceiros", LOC: "locações", CAN: "canteiro e veículos", DG: "despesas gerais e taxas",
    BMS: "BMSI", PRE: "prêmios", IMP: "impostos sobre o faturamento", OUT: "outras contas" };
  var FX_CURTO = { ALO: "alojamento e deslocamento", HE: "horas extras com encargos", ENP: "encargos e provisões", MOV: "movimentação de pessoal", SAL: "salário base com encargos", BEN: "benefícios",
    MAT: "materiais e EPI", SRV: "serviços de terceiros", LOC: "locações", CAN: "canteiro e veículos", DG: "despesas gerais", BMS: "BMSI", PRE: "prêmios", IMP: "impostos sobre o faturamento", OUT: "outras contas" };
  function rsk(v) {
    if (v == null || !isFinite(v)) return "–";
    var a = Math.abs(v);
    return a >= 999500 ? "R$ " + fmt(a / 1e6, 2) + " mi" : a >= 1000 ? "R$ " + fmt(Math.round(a / 1000)) + " mil" : "R$ " + fmt(Math.round(a));
  }
  function rsks(v) { return v == null || !isFinite(v) ? "–" : (v < 0 ? "−" : "") + rsk(v); }
  function pc(v, d) { return v == null || !isFinite(v) ? "–" : fmt(v * 100, d == null ? 1 : d) + "%"; }
  function vr(v) { return v == null || !isFinite(v) ? "–" : (v >= 0 ? "+" : "−") + fmt(Math.abs(v) * 100, 0) + "%"; }
  function somaP(ps) {
    var o = { F: 0, Fx: 0, R: 0, Rx: 0, E: 0, Ex: 0, adm: 0, dem: 0, pr: 0, dEv: 0, G: {}, n: 0 };
    ps.forEach(function (p) {
      if (!p) return; o.n++;
      ["F", "Fx", "R", "Rx", "E", "Ex", "adm", "dem", "pr", "dEv"].forEach(function (k) { o[k] += +p[k] || 0; });
      Object.keys(p.G || {}).forEach(function (g) { var a = o.G[g] = o.G[g] || [0, 0]; a[0] += +p.G[g][0] || 0; a[1] += +p.G[g][1] || 0; });
    });
    return o.n ? o : null;
  }
  // indicadores do periodo; quemDe(cod) -> [[nome, desvio]] para os niveis de cima
  function periodoFx(P, quemDe, nCausas) {
    if (!P || !P.F || !P.Fx) return null;
    var C = P.F - P.R, Cx = P.Fx - P.Rx, mx = P.Rx / P.Fx, k = P.F / P.Fx, meta = P.F * mx, gap = P.R - meta;
    var fpp = P.E ? P.F / P.E : null, fppx = P.Ex ? P.Fx / P.Ex : null, cpp = P.E ? C / P.E : null, cppx = P.Ex ? Cx / P.Ex : null;
    var efF = fpp && fppx && cppx ? P.E * cppx * (fpp / fppx - 1) : null, efC = cpp != null && cppx != null ? P.E * (cppx - cpp) : null;
    var G = Object.keys(P.G).map(function (g) {
      var c = P.G[g][0], cx = P.G[g][1], dv = cx * k - c;
      return { g: g, c: c, cx: cx, dv: dv, semExec: Math.abs(cx) < 1 && Math.abs(c) >= 1, pp: P.E && P.Ex && cx ? (c / P.E) / (cx / P.Ex) - 1 : null };
    });
    // 30/11 (usuario): encargos e provisoes seguem a FOLHA (salario + hora extra), nao o faturamento. A parte que
    // acompanha a folha vai junto da conta que a gerou (hora extra com encargos, salario com encargos); o que passa
    // da proporcao da folha e encargo rescisorio (aviso e multa de 40% do FGTS) e entra na movimentacao de pessoal.
    var gi = {}; G.forEach(function (x) { gi[x.g] = x; });
    var encResc = null, encR = null, encX = null;
    if (gi.ENP && (gi.SAL || gi.HE)) {
      var sal = gi.SAL || { c: 0, cx: 0, dv: 0 }, he = gi.HE || { c: 0, cx: 0, dv: 0 }, fx0 = sal.cx + he.cx;
      if (fx0 > 0) {
        var rE = gi.ENP.cx / fx0, perm = rE * (sal.c + he.c);
        encX = rE; encR = sal.c + he.c > 0 ? gi.ENP.c / (sal.c + he.c) : null;
        if (gi.HE) gi.HE.dv += rE * he.dv; if (gi.SAL) gi.SAL.dv += rE * sal.dv;
        encResc = perm - gi.ENP.c;
        if (!gi.MOV) { gi.MOV = { g: "MOV", c: 0, cx: 0, dv: 0, semExec: false, pp: null }; G.push(gi.MOV); }
        gi.MOV.dv += encResc; gi.MOV.encResc = encResc;
        G = G.filter(function (x) { return x.g !== "ENP"; });
      }
    }
    // impostos e deducoes acompanham o faturamento: fora da analise de causas
    G = G.filter(function (x) { return x.g !== "IMP"; });
    var contra = G.filter(function (x) { return x.dv <= -1000; }).sort(function (a, b) { return a.dv - b.dv; }).slice(0, nCausas || 3);
    var favor = G.filter(function (x) { return x.dv >= 1000; }).sort(function (a, b) { return b.dv - a.dv; }).slice(0, 2);
    if (quemDe) contra.concat(favor).forEach(function (x) { x.quem = quemDe(x.g, x.dv); });
    var gH = P.G.HE || [0, 0], gS = P.G.SAL || [0, 0];
    return { F: P.F, Fx: P.Fx, R: P.R, Rx: P.Rx, marg: P.R / P.F, mx: mx, k: k, gap: gap, E: P.E, Ex: P.Ex, fpp: fpp, fppx: fppx, cpp: cpp, cppx: cppx, efF: efF, efC: efC,
      encR: encR, encX: encX, adm: P.adm, dem: P.dem, dEv: P.dEv || 0, pr: P.pr, heS: gS[0] ? gH[0] / gS[0] : null, heSx: gS[1] ? gH[1] / gS[1] : null, contra: contra, favor: favor };
  }
  function deBasesFx(bases, nivel, rotulo) {
    var B = (bases || []).filter(function (b) { return b && b.fx && (b.fx.mes || b.fx.ano); }); if (!B.length) return null;
    var ch = function (b) { return nivel === "sup" ? (b.ger || "(sem gerência)") : nivel === "dir" ? (b.sup || "(sem superintendência)") : (b.nome || b.os); };
    function quem(per) {
      if (nivel === "os") return null;
      return function (cod, dvTot) {
        var t = {};
        B.forEach(function (b) {
          var p = b.fx[per]; if (!p || !p.Fx || !p.G || !p.G[cod]) return;
          var dv = p.G[cod][1] * (p.F / p.Fx) - p.G[cod][0], kk = ch(b); t[kk] = (t[kk] || 0) + dv;
        });
        return Object.keys(t).map(function (kk) { return [kk, t[kk]]; }).filter(function (x) { return dvTot < 0 ? x[1] <= -1000 : x[1] >= 1000; })
          .sort(function (a, b) { return dvTot < 0 ? a[1] - b[1] : b[1] - a[1]; }).slice(0, 2);
      };
    }
    var nC = nivel === "os" ? 3 : 3, m = Math.max.apply(null, B.map(function (b) { return b.fx.m || 0; }));
    var mesP = periodoFx(somaP(B.filter(function (b) { return b.fx.m === m; }).map(function (b) { return b.fx.mes; })), quem("mes"), nC);
    var anoP = periodoFx(somaP(B.map(function (b) { return b.fx.ano; })), quem("ano"), nC);
    if (!mesP && !anoP) return null;
    var exAv = B.filter(function (b) { return b.exAv && b.exAv.c; }).map(function (b) { return { os: b.os, c: b.exAv.c, m: b.exAv.m || "", d: b.exAv.d }; });
    return { exAv: exAv, v: 4, nivel: nivel, rotulo: rotulo || "", nOS: B.length, oss: B.map(function (b) { return b.os; }), m: m, mes: mesP, ano: anoP };
  }
  function causaTxt(x, P, nivel, curto) {
    var nome = (curto ? FX_CURTO : FX_NOME)[x.g] || x.g, why = "";
    if (nivel === "os" || !curto) {
      if (x.semExec) why = "fora do executivo";
      else if (x.g === "HE" && P.heS != null && P.heSx != null) {
        // 03/12/2026 (usuario): nada de "passou da proporcao" -- dizer contra o que: valores reais x executivo ajustado
        why = "HE de " + rsk(x.c) + " contra " + rsk(x.cx * P.k) + " do executivo ajustado, mais encargos; " + pc(P.heS) + " do salário contra " + pc(P.heSx) + " no executivo";
        if (P.exExtras) {
          var dFh = P.fpp && P.fppx ? P.fpp / P.fppx - 1 : null;
          why += "; o gestor informa HE e spots faturados como extras do contrato" + (dFh != null && x.pp != null ? ": por colaborador, o faturamento ficou " + vr(dFh) + " e a HE " + vr(x.pp) + " sobre o executivo (HE de " + rs(x.c / P.E) + " contra " + rs(x.cx / P.Ex) + ")" : "") + "; conferir se o preço faturado cobre o adicional e os encargos";
        }
      }
      else if (x.g === "MOV") {
        why = P.adm || P.dem ? fmt(P.adm) + " admissões e " + fmt(P.dem) + " demissões" + (P.dEv ? ", " + fmt(P.dEv) + " delas evitáveis (no mesmo mês o contrato admitiu igual ou mais)" : "") : "";
        var encTx = P.encR != null && P.encX != null ? ", com encargos de " + pc(P.encR) + " da folha contra " + pc(P.encX) + " no executivo" : "";
        if (x.encResc != null && x.encResc <= -1000) why += (why ? "; " : "") + (P.dem ? "inclui " + rsk(x.encResc) + " de aviso e multa de 40% do FGTS" + encTx : "encargos " + rsk(x.encResc) + " acima do executivo sem demissões" + encTx);
      }
      else if (x.g === "IMP" && P.F && P.Fx) why = pc(x.c / P.F) + " do faturamento contra " + pc(x.cx / P.Fx) + " no executivo";
      else if (x.pp != null && x.pp > 2) why = "custou " + rsk(x.c) + "; o executivo previa só " + rsk(x.cx);
      // contas de pessoas: por colaborador; as demais: peso sobre o faturamento (a mesma base da correcao)
      else if ((x.g === "BEN" || x.g === "ALO") && x.pp != null && x.pp > 0) why = rs(x.c / P.E) + " por colaborador contra " + rs(x.cx / P.Ex) + " no executivo (" + vr(x.pp) + ")";
      else if (P.F && P.Fx && x.cx) why = pc(x.c / P.F) + " do faturamento contra " + pc(x.cx / P.Fx) + " no executivo";
      if (x.g === "ALO" && (P.adm || 0) >= 10 && nivel === "os") why += (why ? ", " : "") + fmt(P.adm) + " admissões";
    }
    var q = x.quem && x.quem.length ? (nivel === "ger" || nivel === "sel" ? "OSs " : nivel === "sup" ? "gerências " : "superintendências ") + x.quem.map(function (z) { return z[0]; }).join(", ") : "";
    var det = [why, q].filter(Boolean).join("; ");
    return nome + " " + rsk(x.dv) + (det ? " (" + det + ")" : "");
  }
  function linhasPeriodo(P, nivel, rot, curto) {
    if (!P) return [];
    var L = [];
    // 03/12/2026 (usuario): toda comparacao diz a referencia e os dois valores. A meta e a margem do executivo sobre o
    // faturamento real; por colaborador, o custo que essa margem permite; por conta, o executivo ajustado ao faturamento.
    var ehAno = rot.indexOf("Ano") === 0, porC = ehAno ? "por colaborador/mês" : "por colaborador";
    var abaixo = P.gap < -1000 ? rsk(P.gap) + " abaixo da meta" : P.gap > 1000 ? rsk(P.gap) + " acima da meta" : "na meta";
    L.push(rot + ": margem " + pc(P.marg) + " contra " + pc(P.mx) + " do executivo. Meta = " + pc(P.mx) + " sobre o faturamento real de " + rsk(P.F) + " = " + rsks(P.F * P.mx) + "; resultado " + rsks(P.R) + ", " + abaixo + ".");
    if (P.exLinha) L.push(P.exLinha);
    if (P.E && P.Ex && P.fpp && P.fppx && P.cpp != null && P.cppx != null) {
      var dE = P.E / P.Ex - 1, cMeta = P.fpp * (1 - P.mx), dM = P.cpp - cMeta;
      L.push((ehAno ? "Efetivo " + vr(dE) + " sobre o executivo. " : "Efetivo " + fmt(P.E) + " contra " + fmt(P.Ex) + " do executivo (" + vr(dE) + "). ") +
        "Faturamento " + porC + " " + rs(P.fpp) + " contra " + rs(P.fppx) + " do executivo (" + vr(P.fpp / P.fppx - 1) + "); custo " + porC + " " + rs(P.cpp) + " contra " + rs(P.cppx) + " (" + vr(P.cpp / P.cppx - 1) + "). " +
        "Para a margem do executivo, o custo " + porC + " pode ser até " + rs(cMeta) + " (" + pc(1 - P.mx) + " do faturamento " + porC + "): " +
        (Math.abs(dM) < 1 ? "ficou na meta." : "ficou " + rs(Math.abs(dM)) + (dM > 0 ? " acima." : " abaixo.")));
    }
    var ajuste = P.k ? " (executivo ajustado = conta do executivo × " + fmt(P.k, 2) + ", o faturamento real ÷ o do executivo)" : "";
    if (P.gap < -1000 && P.contra.length) L.push("Causas" + ajuste + ": " + P.contra.map(function (x) { return causaTxt(x, P, nivel, curto); }).join("; ") + "." + (P.favor.length ? " A favor: " + P.favor.map(function (x) { return (FX_CURTO[x.g] || x.g) + " " + rsk(x.dv) + (x.quem && x.quem.length && nivel !== "os" ? " (" + x.quem.map(function (z) { return z[0]; }).join(", ") + ")" : ""); }).join("; ") + "." : ""));
    else if (P.favor.length) L.push("Contas abaixo do executivo ajustado" + ajuste + ": " + P.favor.map(function (x) { return (FX_CURTO[x.g] || x.g) + " " + rsk(x.dv); }).join("; ") + (P.contra.length ? "; acima: " + P.contra.map(function (x) { return (FX_CURTO[x.g] || x.g) + " " + rsk(x.dv); }).join("; ") : "") + ".");
    if (P.pr >= 1000) L.push("Perda de receita " + rsk(P.pr) + (rot.indexOf("Ano") === 0 ? " no ano." : " no mês."));
    return L;
  }
  // 01/12/2026 (usuario): executivo x realizado pela leitura do comentario do gestor (book.execAval): extras previstos
  // no contrato = positivo; reajuste/reoneracao = falha de projecao do executivo; escopo = sugestao de revisao.
  function exLista(R) {
    var L = (R.exAv && R.exAv.length) ? R.exAv : (R.base && R.base.exAv && R.base.exAv.c ? [{ os: R.base.os, c: R.base.exAv.c, m: R.base.exAv.m || "", d: R.base.exAv.d }] : []);
    return L;
  }
  function exLinhaTxt(R) {
    var L = exLista(R); if (!L.length) return "";
    if (R.nivel === "os" && L.length === 1) {
      var x = L[0], seg = x.m ? " (" + x.m.replace(/\.$/, "") + (/gestor/i.test(x.m) ? "" : ", segundo o gestor") + ")" : "";
      if (x.c === "EXTRAS") return "Executivo: extras previstos no contrato — faturamento " + vr(x.d) + " sobre o executivo" + seg + "; é ponto positivo.";
      if (x.c === "REVISAO") return /reajust|reonera/i.test(x.m)
        ? "Executivo: falha de projeção — realizado projetado " + vr(x.d) + " sobre o executivo" + seg + "; reajuste/reoneração não projetados: parte da distância até a meta vem do executivo, não da gestão."
        : "Executivo: sugestão de revisão — realizado projetado " + vr(x.d) + " sobre o executivo" + seg + "; a meta de margem do executivo não reflete o escopo atual.";
      return "Executivo: realizado projetado " + vr(x.d) + " sobre o executivo, sem a observação do preposto (extras previstos no contrato ou mudança de escopo).";
    }
    var g = { EXTRAS: [], REVISAO: [], SEM_EXPLICACAO: [] };
    L.forEach(function (x) { (g[x.c] = g[x.c] || []).push(x.os); });
    var lst = function (a) { return a.slice(0, 6).join(", ") + (a.length > 6 ? " e mais " + (a.length - 6) : ""); };
    var p = [];
    if (g.EXTRAS.length) p.push(g.EXTRAS.length + (g.EXTRAS.length === 1 ? " OS" : " OSs") + " com extras previstos no contrato (" + lst(g.EXTRAS) + ")");
    var qt = function (n) { return n + (p.length ? "" : (n === 1 ? " OS" : " OSs")); };   // so o primeiro item leva "OS(s)"
    if (g.REVISAO.length) p.push(qt(g.REVISAO.length) + " com sugestão de revisão do executivo (" + lst(g.REVISAO) + ")");
    if (g.SEM_EXPLICACAO.length) p.push(qt(g.SEM_EXPLICACAO.length) + " sem a observação do preposto (" + lst(g.SEM_EXPLICACAO) + ")");
    return p.length ? "Executivo: " + p.join("; ") + "." : "";
  }
  function textosFx(R) {
    var T = { l: [] }, an = R.ano, me = R.mes;
    var exL = exLista(R), exX = R.nivel === "os" && exL.length === 1 && exL[0].c === "EXTRAS";
    if (me) { me.exExtras = exX; me.exLinha = ""; }
    if (an) { an.exExtras = exX; an.exLinha = exLinhaTxt(R); }
    var MESX = ["", "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    T.l = T.l.concat(linhasPeriodo(me, R.nivel, MESX[R.m] || "Mês", false));
    T.l = T.l.concat(linhasPeriodo(an, R.nivel, "Ano (real + projetado)", true));
    return T;
  }

  // 04/12/2026 (usuario aprovou o modelo da gerencia do Anderson): resumo SIMPLES para a RPCO e o book -- conclusao
  // primeiro, sem contas nem fatores, "esperado" = executivo corrigido pelo faturamento real. O bloco detalhado
  // (linhas) continua so no pedido da IA. Blocos: h = titulo, li = item, sub = subitem do item anterior,
  // ol = item numerado, nota = rodape. **texto** = negrito.
  var FX_SIMPLES = Object.assign({}, FX_CURTO, { ALO: "hospedagem, refeições e transporte", HE: "horas extras", MOV: "demissões e rescisões", SAL: "salário base" });
  function eLista(a) { return a.length <= 1 ? (a[0] || "") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1]; }
  function quemS(x) { return x.quem && x.quem.length ? eLista(x.quem.map(function (z) { return z[0]; })) : ""; }
  function exSimples(R) {
    var L = exLista(R); if (!L.length) return "";
    if (R.nivel === "os" && L.length === 1) {
      var x = L[0], seg = x.m ? " Segundo o gestor: " + x.m.replace(/\.$/, "") + "." : "";
      if (x.c === "EXTRAS") return "**Executivo:** a diferença vem de extras previstos no contrato (ponto positivo)." + seg;
      if (x.c === "REVISAO") return (/reajust|reonera/i.test(x.m) ? "**Executivo:** o executivo não previu reajuste/reoneração; parte da distância até a meta vem do executivo, não da gestão." : "**Executivo:** precisa de revisão; não reflete o escopo atual.") + seg;
      return "**Executivo:** o gestor não explicou a diferença para o executivo.";
    }
    var g = { EXTRAS: [], REVISAO: [], SEM_EXPLICACAO: [] };
    L.forEach(function (x) { (g[x.c] = g[x.c] || []).push(x.os); });
    var lst = function (a) { return a.length > 6 ? a.slice(0, 6).join(", ") + " e mais " + (a.length - 6) : eLista(a); };
    var p = [];
    if (g.REVISAO.length) p.push("precisa de revisão em " + lst(g.REVISAO) + ".");
    if (g.EXTRAS.length) p.push((g.EXTRAS.length === 1 ? "Na " : "Em ") + lst(g.EXTRAS) + ", a diferença vem de extras previstos no contrato.");
    if (g.SEM_EXPLICACAO.length) p.push("Sem explicação do gestor: " + lst(g.SEM_EXPLICACAO) + ".");
    if (!p.length) return "";
    return "**Executivo:** " + p.join(" ");
  }
  function simplesPeriodo(P, R, rot, ehAno) {
    if (!P) return [];
    var B = [{ t: "h", x: rot }], nv = R.nivel;
    var rel = pc(P.marg) === pc(P.mx) ? "igual à margem do executivo" : (P.marg < P.mx ? "abaixo dos " : "acima dos ") + pc(P.mx) + " do executivo";
    var cmp = " (resultado de " + rsks(P.R) + " contra a meta de " + rsks(P.F * P.mx) + ").";
    var gapT = P.gap < -1000 ? "Faltaram **" + rsk(P.gap) + "** para a meta" + cmp : P.gap > 1000 ? "**" + rsk(P.gap) + " acima** da meta" + cmp : "Ficou na meta" + cmp;
    B.push({ t: "li", x: "**Resultado:** margem de " + pc(P.marg) + ", " + rel + ". " + gapT });
    if (!ehAno && P.E && P.Ex) {
      var dF = P.fpp && P.fppx ? P.fpp / P.fppx - 1 : null, dC = P.cpp != null && P.cppx ? P.cpp / P.cppx - 1 : null;
      var pp = dF == null || dC == null ? "" : (Math.abs(dF) <= 0.05 && Math.abs(dC) <= 0.05 ? " O faturamento e o custo por pessoa ficaram próximos do executivo." : " Por pessoa, o faturamento ficou " + vr(dF) + " e o custo " + vr(dC) + " em relação ao executivo.");
      B.push({ t: "li", x: "**Efetivo:** " + fmt(P.E) + " pessoas contra " + fmt(P.Ex) + " do executivo (" + vr(P.E / P.Ex - 1) + ")." + pp });
    }
    var nome = function (x) { return FX_SIMPLES[x.g] || x.g; };
    if (ehAno) {
      if (P.contra.length) B.push({ t: "li", x: "**Acima do esperado:** " + eLista(P.contra.map(function (x) { return nome(x) + " " + rsk(x.dv); })) + "." });
      if (P.favor.length) B.push({ t: "li", x: "**Abaixo do esperado:** " + eLista(P.favor.map(function (x) { return nome(x) + " " + rsk(x.dv); })) + "." });
    } else {
      if (P.contra.length) {
        B.push({ t: "li", x: "**O que pesou** (acima do esperado):" });
        P.contra.forEach(function (x) {
          var q = nv === "os" ? "" : quemS(x), ex = "";
          if (x.g === "MOV" && P.dem) ex = " Foram " + fmt(P.dem) + " demissões" + (P.dEv ? "; " + fmt(P.dEv) + (nv === "os" ? " com a OS admitindo no mesmo mês" : " em OSs que também admitiram no mesmo mês") : "") + ".";
          B.push({ t: "sub", x: nome(x) + " **" + rsk(x.dv) + "**" + (x.semExec ? " (não estava no executivo)" : "") + (q ? ": " + q : "") + "." + ex });
        });
      }
      if (P.favor.length) B.push({ t: "li", x: "**O que ajudou** (abaixo do esperado): " + eLista(P.favor.map(function (x) { return nome(x) + " **" + rsk(x.dv) + "**"; })) + "." });
    }
    if (P.pr >= 1000) B.push({ t: "li", x: "**Perda de receita:** " + rsk(P.pr) + "." });
    if (ehAno) { var e = exSimples(R); if (e) B.push({ t: "li", x: e }); }
    return B;
  }
  function simples(R, cobrarTxt) {
    if (!R || R.v !== 4) return null;
    var MESX = ["", "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    var B = simplesPeriodo(R.mes, R, MESX[R.m] || "Mês", false).concat(simplesPeriodo(R.ano, R, "Ano (realizado + projetado até dezembro)", true));
    var itens = String(cobrarTxt || "").split(/;\s*/).map(function (s) { return s.trim().replace(/\.$/, "").replace(/executivo ajustado/g, "esperado"); }).filter(Boolean);
    if (itens.length) { B.push({ t: "h", x: "O que cobrar" }); itens.forEach(function (s) { B.push({ t: "ol", x: s.charAt(0).toUpperCase() + s.slice(1) + "." }); }); }
    B.push({ t: "nota", x: "Esperado = o custo do executivo corrigido pelo faturamento que de fato aconteceu. Se faturou mais que o executivo, o custo esperado sobe na mesma medida." });
    return B;
  }
  function blocosHTML(B) {
    // 07/12/2026 (usuario): valor negativo SEMPRE em vermelho, tambem aqui (pagina RPCO e books usam esta funcao)
    var RE_NEG = /[−-]\s?R\$\s?\d[\d.,]*(?:\s?(?:mi|mil|bi)\b)?|R\$\s?[−-]\s?\d[\d.,]*(?:\s?(?:mi|mil|bi)\b)?|R\$\s?\(\s?\d[\d.,]*\s?\)(?:\s?(?:mi|mil|bi)\b)?|(?<![\w.,])[−-]\d[\d.,]*\s?(?:%|p\.p\.)/g;
    var neg = function (s) { return esc(s).replace(RE_NEG, function (m) { return '<span class="bk-neg" style="color:#B42318">' + m + "</span>"; }).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }, h = "", aberto = "", liAberto = false, subAberto = false;
    function fechaSub() { if (subAberto) { h += "</ul>"; subAberto = false; } }
    function fechaLi() { fechaSub(); if (liAberto) { h += "</li>"; liAberto = false; } }
    function fechaLista() { fechaLi(); if (aberto) { h += "</" + aberto + ">"; aberto = ""; } }
    function abre(tag) { if (aberto !== tag) { fechaLista(); h += "<" + tag + ' style="margin:0 0 2px;padding-left:22px">'; aberto = tag; } }
    (B || []).forEach(function (b) {
      if (b.t === "h") { fechaLista(); h += '<div style="font-weight:700;margin:8px 0 2px">' + neg(b.x) + "</div>"; }
      else if (b.t === "li" || b.t === "ol") { abre(b.t === "ol" ? "ol" : "ul"); fechaLi(); h += "<li>" + neg(b.x); liAberto = true; }
      else if (b.t === "sub") { if (!liAberto) { abre("ul"); h += "<li>"; liAberto = true; } if (!subAberto) { h += '<ul style="margin:2px 0;padding-left:20px">'; subAberto = true; } h += "<li>" + neg(b.x) + "</li>"; }
      else if (b.t === "nota") { fechaLista(); h += '<p style="margin:8px 0 0;font-style:italic;opacity:.85">' + neg(b.x) + "</p>"; }
      // 04/12/2026: quadro de valores (empresa) -- dentro do item anterior quando houver um aberto
      else if (b.t === "tab") {
        fechaSub();
        var al = String(b.al || ""), td = function (v, i, th) { var a2 = al.charAt(i) === "r" ? "right" : "left"; return "<" + th + ' style="text-align:' + a2 + ';padding:3px 10px;border-bottom:1px solid rgba(127,127,127,.25);white-space:nowrap' + (th === "th" ? ";font-weight:700" : "") + '">' + neg(v) + "</" + th + ">"; };
        h += '<div style="overflow-x:auto;margin:4px 0 6px"><table style="border-collapse:collapse;font-variant-numeric:tabular-nums">' + (b.cab ? "<thead><tr>" + b.cab.map(function (v, i) { return td(v, i, "th"); }).join("") + "</tr></thead>" : "") +
          "<tbody>" + (b.l || []).map(function (l) { return "<tr>" + l.map(function (v, i) { return td(v, i, "td"); }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
      }
    });
    fechaLista();
    return h;
  }

  function linhas(R) { var T = textos(R); return T ? T.l : []; }
  // 02/12/2026 (usuario/Celso): executivo desatualizado (leitura do comentario do gestor = REVISAO) entra no Cobrar,
  // com prazo ate o proximo fechamento. Acrescenta ao texto da IA, nao substitui.
  // R.m = mes do resumo (R.mes e R.ano sao os blocos do periodo); o ano vem de quem chama.
  function cobrarExec(R, cobrar, ano) {
    var L = R ? exLista(R).filter(function (x) { return x.c === "REVISAO"; }) : [];
    var mm = R ? (typeof R.mes === "number" ? R.mes : R.m) : 0, aa = +ano || (R && typeof R.ano === "number" ? R.ano : 0);
    if (!L.length || !mm) return cobrar || "";
    var MX = ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    var m = mm >= 12 ? 1 : mm + 1, a = aa ? (mm >= 12 ? aa + 1 : aa) : 0;
    var oss = L.map(function (x) { return x.os; }).filter(Boolean);
    var item = "Revisar o executivo" + (R.nivel === "os" || !oss.length ? "" : " de " + (oss.length > 6 ? oss.slice(0, 6).join(", ") + " e mais " + (oss.length - 6) : eLista(oss))) + " até o fechamento de " + MX[m] + (a ? "/" + a : "");
    return item + (cobrar ? "; " + cobrar : "");
  }
  function html(R, cobrar, titulo, ano) {
    if (!R) return "";
    cobrar = cobrarExec(R, cobrar, ano);
    var B = simples(R, cobrar);
    if (B) return '<section class="rl-cap rl-resumo"><h2><span>★</span>' + esc(titulo || "Resumo para a RPCO · contra o FCST anterior e a meta") + "</h2>" +
      '<div style="font-size:18px;line-height:1.55">' + blocosHTML(B) + "</div></section>";
    var T = textos(R); if (!T) return "";
    var li = T.l.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("").replace("(" + esc(R.leitura || " ") + ")", "<b>" + esc(R.leitura || "") + "</b>");
    return '<section class="rl-cap rl-resumo"><h2><span>★</span>' + esc(titulo || "Resumo para a RPCO · custo por HHT") + "</h2>" +
      '<ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:18px;line-height:1.55">' + li +
      (cobrar ? "<li><b>Cobrar:</b> " + esc(cobrar) + "</li>" : "") + "</ul></section>";
  }
  // ------------------------------------------------------------------ EMPRESA contra o FCST anterior e a meta
  // 04/12/2026 (usuario aprovou o modelo): mes e ano sempre contra o FCST anterior, de forma direta (sem o "esperado");
  // o ano tambem contra a META do painel Acompanhamento Operacional (lista META_FINANCEIRA); executivo so como referencia.
  // Destaques por negocio no resumo; OSs (ate 3 por negocio) e superintendencias na parte de baixo do book.
  // Linhas do fluxo NPE-Ler-Dados-Book (diretoria): EO = OS no ano (fa, fp, ra, rp), EM = OS no mes (fm, fmp, rm, rmp),
  // EE = executivo do ano da OS, EA = cadastro da OS na CTT, EK = negocio x conta no mes e no ano, EX = OS x conta no mes.
  var NEG_EMP = ["ROTINA", "PARADA", "LOCACOES", "OFICINA"];
  function sg(v) { return v == null || !isFinite(v) ? "–" : (v >= 0 ? "+" : "−") + rsk(v); }
  function nz(v) { v = v == null || v === "" ? 0 : +v; return isFinite(v) ? v : 0; }
  // 04/12/2026: leitura das linhas do fluxo (diretoria) e das metas, comum a empresa e a superintendencia
  function lerDirE(dir, grupoFx) {
    var OS = {}, INFO = {}, K = [], X = [], temOS = false, codGer = {};
    function os(c) { c = String(c || "").toUpperCase(); return OS[c] = OS[c] || { os: c, neg: "", fa: 0, fp: 0, ra: 0, rp: 0, fm: 0, fmp: 0, rm: 0, rmp: 0, fe: 0, re: 0 }; }
    (dir || []).forEach(function (r0) {
      var x = {}; Object.keys(r0).forEach(function (k) { x[String(k).replace(/^.*\[|\]$/g, "")] = r0[k]; });
      var t = x.tipo, o;
      if (t === "EO") { temOS = true; o = os(x.b); o.neg = String(x.a || "").toUpperCase(); o.fa = nz(x.r); o.fp = nz(x.e); o.ra = nz(x.f); o.rp = nz(x.g); }
      else if (t === "EM") { o = os(x.b); o.fm = nz(x.r); o.fmp = nz(x.e); o.rm = nz(x.f); o.rmp = nz(x.g); }
      else if (t === "EE") { o = os(x.b); o.fe = nz(x.r); o.re = nz(x.e); }
      else if (t === "EA") {
        var p = String(x.c || "").split("|"), novo = p.length >= 10;
        INFO[String(x.b || "").toUpperCase()] = { neg: String(x.a || "").toUpperCase(), est: p[0] || "", spr: p[1] || "", ini: p[2] || "", sup: p[3] || "", ger: p[4] || "", cls: p[5] || "",
          st: novo ? p[6] : "", setor: novo ? p[7] : "", codSup: novo ? p[8] : "", desc: (novo ? p.slice(9) : p.slice(6)).join("|"), completo: novo };
      }
      else if (t === "EK") K.push({ neg: String(x.a || "").toUpperCase(), g: grupoFx(x.b, x.c), r: nz(x.r), e: nz(x.e), f: nz(x.f), gg: nz(x.g) });
      else if (t === "EX") X.push({ os: String(x.a || "").toUpperCase(), g: grupoFx(x.b, x.c), r: nz(x.r), e: nz(x.e) });
      // 04/12/2026 (usuario): contrato que atravessa o ano (PARADA): valores dos anos anteriores e dos seguintes
      else if (t === "EG") { var cg = String(x.c || "").trim(); if (cg) codGer[String(x.b || "").toUpperCase()] = /^\d+$/.test(cg) ? ("000000" + cg).slice(-6) : cg; }
      else if (t === "EC") { o = os(x.b); o.ct = { tp: String(x.c || "").toUpperCase(), fAnt: nz(x.r), rAnt: nz(x.e), fDep: nz(x.f), rDep: nz(x.g) }; }
    });
    Object.keys(codGer).forEach(function (c) { if (INFO[c]) INFO[c].codGer = codGer[c]; });
    Object.keys(OS).forEach(function (k) { var o = OS[k]; o.dA = o.ra - o.rp; o.dM = o.rm - o.rmp; o.dR = o.dA - o.dM; o.semFc = Math.abs(o.fp) < 1 && Math.abs(o.rp) < 1; });
    return { OS: OS, INFO: INFO, K: K, X: X, temOS: temOS, temGer: Object.keys(codGer).length > 0 };
  }
  // metas (mesma soma do painel: linha ativa = Ativo diferente de "Nao")
  function lerMetasE(metas, ano) {
    var M = (metas || []).filter(function (m) { return m && String(m.Ativo || "") !== "Nao" && (!m.Ano || +m.Ano === +ano); });
    var mNeg = {}, mOS = {}, mSup = {}, mSupNome = {}, supLoc = {}, mGer = {};
    M.forEach(function (m) {
      var nv = String(m.Nivel || "").toUpperCase(), f = nz(m.FatMeta), r = nz(m.ResMeta), ng = String(m.Negocio || "").toUpperCase();
      if (nv === "EMPRESA" && ng) { var a = mNeg[ng] = mNeg[ng] || { f: 0, r: 0 }; a.f += f; a.r += r; }
      else if (nv === "OS" && m.CodOS) { var c = String(m.CodOS).toUpperCase(), b = mOS[c] = mOS[c] || { f: 0, r: 0, neg: ng }; b.f += f; b.r += r; }
      else if (nv === "SUPERINTENDENTE" && m.CodSuperintendente) {
        var s = String(m.CodSuperintendente), d = mSup[s] = mSup[s] || { f: 0, r: 0 }; d.f += f; d.r += r;
        if (m.Superintendente) mSupNome[s] = m.Superintendente; if (ng === "LOCACOES") supLoc[s] = 1;
      }
      else if (nv === "GERENTE" && m.CodGerente) { var g = String(m.CodGerente).trim(); g = /^\d+$/.test(g) ? ("000000" + g).slice(-6) : g; var e = mGer[g] = mGer[g] || { f: 0, r: 0 }; e.f += f; e.r += r; if (!e.nome && m.Gerente) e.nome = String(m.Gerente).trim(); }
    });
    return { mNeg: mNeg, mOS: mOS, mSup: mSup, mSupNome: mSupNome, supLoc: supLoc, mGer: mGer };
  }
  // contrato: so quando ha valores fora do ano (CD na CTT ou PARADA); o ano sozinho pode acusar um resultado falso
  function contratoE(o) {
    var c = o.ct; if (!c || !(c.tp === "CD" || o.neg === "PARADA")) return null;
    if (Math.abs(c.fAnt) + Math.abs(c.fDep) < 100000 && Math.abs(c.rAnt) + Math.abs(c.rDep) < 100000) return null;   // fora do ano irrisorio: o ano ja e o contrato
    return { tp: c.tp, fAnt: c.fAnt, rAnt: c.rAnt, fDep: c.fDep, rDep: c.rDep, fT: c.fAnt + o.fa + c.fDep, rT: c.rAnt + o.ra + c.rDep };
  }
  function somaE(xs) { var a = { fa: 0, fp: 0, ra: 0, rp: 0, fm: 0, fmp: 0, rm: 0, rmp: 0, fe: 0, re: 0 }; xs.forEach(function (o) { Object.keys(a).forEach(function (k) { a[k] += o[k] || 0; }); }); a.dA = a.ra - a.rp; a.dM = a.rm - a.rmp; a.dR = a.dA - a.dM; return a; }
  function empresaFcst(dir, metas, ano, mes, grupoFx) {
    var P = lerDirE(dir, grupoFx); if (!P.temOS) return null;
    var OS = P.OS, INFO = P.INFO, K = P.K, X = P.X;
    var nome = function (c) { var i = INFO[c]; return i && i.desc ? i.desc : c; };
    // 04/12/2026 (usuario): contra a meta so as OSs NOVAS, ATIVAS e ATUAIS (Status ATIVO/ATUAL na CTT); a meta fica a
    // do cadastro. Encerradas ficam fora da meta operacional, numa linha propria por negocio (afetam o total da empresa).
    // LOCACOES (usuario, 04/12): o negocio inteiro contra a meta, como no painel (superintendencia de LOCACOES)
    var apurada = function (c) { var i = INFO[c]; if (OS[c] && OS[c].neg === "LOCACOES") return true; return !i || !i.completo || /^(ATIVO|ATUAL)$/.test(i.st); };
    var contrato = contratoE;
    var L = Object.keys(OS).map(function (k) { return OS[k]; }).filter(function (o) { return NEG_EMP.indexOf(o.neg) >= 0; });
    var MM = lerMetasE(metas, ano), mNeg = MM.mNeg, mOS = MM.mOS, mSup = MM.mSup, mSupNome = MM.mSupNome, supLoc = MM.supLoc;
    var temMeta = Object.keys(mNeg).length > 0;
    var somaL = somaE;
    function itemOS(o, mo) {
      if (mo && !mo.f && !mo.r) mo = null;   // linha de meta zerada = OS sem meta
      return { os: o.os, nome: nome(o.os), ra: o.ra, fa: o.fa, metaR: mo ? mo.r : null, metaF: mo ? mo.f : null, d: o.ra - (mo ? mo.r : 0), dA: o.dA, dM: o.dM, dR: o.dR, semFc: o.semFc, ct: contrato(o) };
    }
    var N = NEG_EMP.map(function (n) {
      var oss = L.filter(function (o) { return o.neg === n; }), A = somaL(oss), z = { neg: n, A: A, meta: mNeg[n] || null, nOS: oss.length };
      var ap = oss.filter(function (o) { return apurada(o.os); }), ec = oss.filter(function (o) { return !apurada(o.os); });
      z.op = somaL(ap);
      z.enc = ec.length ? Object.assign(somaL(ec), { n: ec.length, its: ec.map(function (o) { return itemOS(o, null); }).sort(function (a, b) { return Math.abs(b.ra) - Math.abs(a.ra); }) }) : null;
      // contra a meta (so as apuradas): OSs com meta + OSs sem meta - meta que nao esta em OS ativa = diferenca do negocio
      if (z.meta) {
        var cods = {}; ap.forEach(function (o) { cods[o.os] = o; });
        Object.keys(mOS).forEach(function (c) { if (!cods[c] && (mOS[c].neg === n) && !OS[c]) cods[c] = { os: c, neg: n, fa: 0, ra: 0, dA: 0, dM: 0, dR: 0, semFc: true, rp: 0, fp: 0 }; });
        var its = Object.keys(cods).map(function (c) { return itemOS(cods[c], mOS[c] && (cods[c].neg === n) ? mOS[c] : null); });
        var com = its.filter(function (i) { return i.metaR != null; }), sem = its.filter(function (i) { return i.metaR == null; });
        var cm = { ra: 0, r: 0, fa: 0, f: 0 }; com.forEach(function (i) { cm.ra += i.ra; cm.r += i.metaR; cm.fa += i.fa; cm.f += i.metaF; });
        var sm = 0; sem.forEach(function (i) { sm += i.ra; });
        z.vm = { gap: z.op.ra - z.meta.r, gapF: z.op.fa - z.meta.f, com: com.length ? cm : null, semMeta: sm, semOS: com.length ? z.meta.r - cm.r : null,
          pesaram: com.length ? its.filter(function (i) { return i.d <= -300000; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 3) : [],
          ajudaram: com.length ? its.filter(function (i) { return i.d >= 300000; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 3) : [] };
      }
      // contra o FCST anterior: as OSs que puxaram na direcao da diferenca do negocio
      var dir1 = A.dA < 0 ? -1 : 1, dirM = A.dM < 0 ? -1 : 1;
      z.vf = { top: oss.filter(function (o) { return o.dA * dir1 >= 100000; }).sort(function (a, b) { return (b.dA - a.dA) * dir1; }).slice(0, 3).map(function (o) { return itemOS(o, null); }),
        confirmar: oss.filter(function (o) { return (o.dM <= -500000 && o.dR >= 500000) || (o.dM >= 500000 && o.dR <= -500000); }).sort(function (a, b) { return Math.abs(b.dM) - Math.abs(a.dM); }).slice(0, 3).map(function (o) { return itemOS(o, null); }) };
      // mes: as OSs que explicam a diferenca do negocio contra o FCST
      z.mesOS = oss.filter(function (o) { return o.dM * dirM >= 100000; }).sort(function (a, b) { return (b.dM - a.dM) * dirM; }).slice(0, 3).map(function (o) { return itemOS(o, null); });
      return z;
    });
    var T = somaL(L), metaT = { f: 0, r: 0 }; N.forEach(function (z) { if (z.meta) { metaT.f += z.meta.f; metaT.r += z.meta.r; } });
    T.op = somaL(L.filter(function (o) { return apurada(o.os); }));
    var lEnc = L.filter(function (o) { return !apurada(o.os); }); T.enc = lEnc.length ? Object.assign(somaL(lEnc), { n: lEnc.length }) : null;
    // OSs novas: nao estavam no FCST anterior
    var novas = L.filter(function (o) { return o.semFc && (Math.abs(o.ra) >= 10000 || Math.abs(o.fa) >= 10000); }).map(function (o) {
      var i = INFO[o.os] || {}, iniM = /^\d{4}-\d{2}/.test(i.ini || "") && +i.ini.slice(0, 4) === +ano ? +i.ini.slice(5, 7) : 0, mo = mOS[o.os];
      return { os: o.os, nome: nome(o.os), neg: o.neg, est: i.est || "", ini: i.ini || "", iniM: iniM, fm: o.fm, rm: o.rm, fRes: o.fa - o.fm, rRes: o.ra - o.rm, fa: o.fa, ra: o.ra, fe: o.fe, re: o.re, metaR: mo ? mo.r : null,
        mobiliz: /NOVA/.test(i.est || "") && Math.abs(o.fm) < 1000 && o.rm < 0, negDepois: (o.fa - o.fm) > 1000 && (o.ra - o.rm) < -1000 };
    }).sort(function (a, b) { return b.fa - a.fa; });
    var nv = { ra: 0, fa: 0 }; novas.forEach(function (x) { nv.ra += x.ra; nv.fa += x.fa; });
    // mes: grupos de contas (somados nos 4 negocios); a soma de todos fecha a diferenca do resultado do mes
    var G = {}, GN = {}, GO = {};
    K.forEach(function (k) {
      var a = G[k.g] = G[k.g] || { g: k.g, r: 0, e: 0, f: 0, gg: 0 }; a.r += k.r; a.e += k.e; a.f += k.f; a.gg += k.gg;
      var b = (GN[k.g] = GN[k.g] || {}); b[k.neg] = (b[k.neg] || 0) + (k.r - k.e);
    });
    X.forEach(function (x) { var b = (GO[x.g] = GO[x.g] || {}); var c = b[x.os] = b[x.os] || { d: 0, e: 0 }; c.d += x.r - x.e; c.e += x.e; });
    var grupos = Object.keys(G).map(function (g) {
      var a = G[g], d = a.r - a.e, dn = GN[g] || {}, negs = Object.keys(dn).map(function (n) { return [n, dn[n]]; }).filter(function (p) { return p[1] * d > 0; }).sort(function (p, q) { return Math.abs(q[1]) - Math.abs(p[1]); });
      var oo = GO[g] || {}, oss = Object.keys(oo).map(function (c) { return { os: c, nome: nome(c), d: oo[c].d, semFc: Math.abs(oo[c].e) < 1 }; }).filter(function (p) { return p.d * d > 0; }).sort(function (p, q) { return Math.abs(q.d) - Math.abs(p.d); });
      var quemOS = [], ac = 0; for (var i = 0; i < oss.length && i < 2; i++) { if (Math.abs(oss[i].d) < 0.25 * Math.abs(d)) break; quemOS.push(oss[i]); ac += oss[i].d; }
      if (quemOS.length && Math.abs(ac) < 0.4 * Math.abs(d)) quemOS = [];
      return { g: g, r: a.r, e: a.e, d: d, dAno: a.f - a.gg, neg: negs.length && Math.abs(negs[0][1]) >= 0.5 * Math.abs(d) ? { n: negs[0][0], parte: negs[0][1] / d } : null, oss: quemOS };
    });
    var gi = {}; grupos.forEach(function (x) { gi[x.g] = x; });
    var custos = grupos.filter(function (x) { return x.g !== "FAT" && x.g !== "IMP"; });
    var fatQueda = L.filter(function (o) { return o.fm - o.fmp <= -300000; }).sort(function (a, b) { return (a.fm - a.fmp) - (b.fm - b.fmp); }).slice(0, 1).map(function (o) { return { os: o.os, nome: nome(o.os), d: o.fm - o.fmp }; })[0] || null;
    // superintendencias: CTT da propria OS (Centro de Custo = relacionado), fora GESTAO/OVERHEAD; LOCACOES = o negocio
    // inteiro para quem tem a meta dele. 04/12/2026 (usuario): contra a meta so as OSs ATIVO/ATUAL, como nos negocios;
    // as ENCERRADO de cada superintendente ficam a parte (op = ativas, enc = encerradas, A = total p/ o FCST anterior)
    var sup = null;
    if (L.some(function (o) { return INFO[o.os] && INFO[o.os].completo; })) {
      var S = {}, sS = function (c, nm) { return S[c] = S[c] || { cod: c, nome: nm, oss: [], enc: [] }; };
      L.forEach(function (o) {
        var i = INFO[o.os]; if (!i || !i.codSup || o.neg === "LOCACOES") return;
        if (/^(GESTAO|OVERHEAD)$/.test(i.setor)) return;
        if (/^(ATIVO|ATUAL)$/.test(i.st)) sS(i.codSup, i.sup).oss.push(o);
        else if (i.st === "ENCERRADO") sS(i.codSup, i.sup).enc.push(o);
      });
      Object.keys(supLoc).forEach(function (c) {
        var loc = L.filter(function (o) { return o.neg === "LOCACOES"; }), i0 = loc.map(function (o) { return INFO[o.os]; }).filter(function (i) { return i && i.codSup === c; })[0];
        var s0 = sS(c, (i0 && i0.sup) || mSupNome[c] || c); s0.oss = s0.oss.concat(loc); s0.loc = true;
      });
      sup = Object.keys(S).map(function (c) {
        var s = S[c], todas = s.oss.concat(s.enc), A = somaL(todas), op = somaL(s.oss), en = s.enc.length ? Object.assign(somaL(s.enc), { n: s.enc.length }) : null;
        var top = todas.filter(function (o) { return o.dM * A.dM > 0; }).sort(function (a, b) { return Math.abs(b.dM) - Math.abs(a.dM); }).slice(0, 2), ac = 0;
        top.forEach(function (o) { ac += o.dM; });
        return { cod: c, nome: s.nome, loc: !!s.loc, nOS: s.oss.length, A: A, op: op, enc: en && (Math.abs(en.ra) >= 1000 || Math.abs(en.fa) >= 1000) ? en : null, meta: mSup[c] || null,
          topMes: Math.abs(A.dM) >= 500000 && Math.abs(ac) >= 0.6 * Math.abs(A.dM) ? top.filter(function (o) { return Math.abs(o.dM) >= 100000; }).map(function (o) { return { os: o.os, nome: nome(o.os), dM: o.dM }; }) : [] };
      }).filter(function (s) { return s.nOS || s.meta; }).sort(function (a, b) { return (b.meta ? b.op.ra - b.meta.r : -1e15) - (a.meta ? a.op.ra - a.meta.r : -1e15); });
    }
    return { v: 5, nivel: "dir", rotulo: "EMPRESA", ano: +ano, m: +mes, T: T, metaT: temMeta ? metaT : null, N: N, novas: novas, nv: nv,
      grupos: grupos, custos: custos, fat: { d: T.fm - T.fmp, imp: gi.IMP ? gi.IMP.d : 0, queda: fatQueda }, sup: sup };
  }
  var MESX_E = ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  function restoTxt(m) { return m >= 12 ? "" : m === 11 ? "dezembro" : m === 10 ? "novembro e dezembro" : MESX_E[m + 1] + " a dezembro"; }
  function nomeGrupoE(g) { return FX_SIMPLES[g] || FX_CURTO[g] || g; }
  // grupo de custo: custo positivo; conta que o FCST previa como credito (ex.: BMSI) diz "credito" e "custo" com todas
  // as letras (04/12: o sinal saia invertido, "-R$ 7 mil contra R$ 683 mil previstos")
  function ladoG(v) { return v > 0 ? "crédito de " + rsk(v) : "custo de " + rsk(-v); }
  function grupoTxt(x) {
    var credito = x.e > 0 || x.r > 0;
    var v = credito ? ladoG(x.r) + " contra " + ladoG(x.e) + " no FCST (" + sg(x.d) + " no resultado)" : rsk(-x.r) + " contra " + rsk(-x.e) + " (" + sg(x.e - x.r) + ")";
    var onde = x.oss.length ? "principalmente em " + eLista(x.oss.map(function (o) { return o.nome + (o.semFc ? " (sem FCST)" : ""); })) :
      x.neg ? (x.neg.parte >= 0.8 ? "quase tudo na " : "principalmente na ") + x.neg.n : "";
    return nomeGrupoE(x.g) + ": " + v + (onde ? ", " + onde : "");
  }
  // contrato que atravessa o ano: "no contrato R$ X (2025 R$ Y)" -- o ano sozinho nao e o resultado da OS
  function ctTxt(ct, ano) {
    if (!ct) return "";
    var p = []; if (Math.abs(ct.rAnt) >= 1000 || Math.abs(ct.fAnt) >= 1000) p.push("anos anteriores " + rsks(ct.rAnt)); if (Math.abs(ct.rDep) >= 1000 || Math.abs(ct.fDep) >= 1000) p.push("depois de " + ano + " " + rsks(ct.rDep));
    return "no contrato " + rsks(ct.rT) + (ct.fT ? ", margem " + pc(ct.rT / ct.fT, 2) : "") + (p.length ? " (" + p.join(", ") + ")" : "");
  }
  // 04/12/2026 (usuario, 2a revisao): comeca pelo MES; o ano aparece uma vez so (cada negocio numa linha, meta e FCST
  // juntos); contra a meta so as OSs novas, ativas e atuais (encerradas numa linha propria); sem executivo; PARADA mostra
  // o contrato quando ele atravessa o ano; os grupos de contas fecham a diferenca do mes; superintendencias embaixo.
  function blocosEmpresa(E, cobrarTxt) {
    if (!E || E.v !== 5) return null;
    var B = [], T = E.T, m = E.m, MT = E.metaT, cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var marg = function (r, f) { return f ? pc(r / f, 2) : "–"; };
    // ---- 1. mes contra o FCST anterior
    B.push({ t: "h", x: cap(MESX_E[m]) + " contra o FCST anterior" });
    B.push({ t: "li", x: "**Resultado:** " + rsks(T.rm) + " contra " + rsks(T.rmp) + " do FCST (**" + sg(T.dM) + "**), com margem de " + marg(T.rm, T.fm) + " contra " + marg(T.rmp, T.fmp) + "." });
    var ns = E.N.slice().sort(function (a, b) { return a.A.dM - b.A.dM; }), nAb = ns.filter(function (z) { return z.A.dM < 0; }).length;
    B.push({ t: "li", x: "**Por negócio:** " + (nAb === ns.length ? "os quatro ficaram abaixo do FCST." : nAb === 0 ? "os quatro ficaram acima do FCST." : nAb + " ficaram abaixo do FCST.") });
    B.push({ t: "tab", cab: ["Negócio", "Real", "FCST", "Diferença"], al: "lrrr", l: ns.map(function (z) { return [z.neg, rsks(z.A.rm), rsks(z.A.rmp), sg(z.A.dM)]; }) });
    ns.forEach(function (z) { if (z.mesOS && z.mesOS.length) B.push({ t: "sub", x: z.neg + ": " + z.mesOS.map(function (i) { return i.nome + " (" + sg(i.dM) + (m < 12 && i.dR * i.dM < 0 && Math.abs(i.dR) >= 0.5 * Math.abs(i.dM) ? "; a projeção de " + restoTxt(m) + " " + (i.dR > 0 ? "recupera " : "devolve ") + sg(i.dR) : "") + ")"; }).join("; ") + "." }); });
    var F = E.fat, temImp = Math.abs(F.imp) >= 1000;
    B.push({ t: "li", x: "**Faturamento:** " + rsk(T.fm) + " contra " + rsk(T.fmp) + " (" + sg(F.d) + ")" + (temImp ? "; os impostos ficaram " + rsk(F.imp) + (F.imp > 0 ? " menores" : " maiores") + ", e o faturamento menos impostos ficou " + sg(F.d + F.imp) : "") + "." });
    if (F.queda) B.push({ t: "sub", x: "A maior queda foi na " + F.queda.nome + " (" + sg(F.queda.d) + ")." });
    var soma = function (xs) { var s = 0; xs.forEach(function (x) { s += x.d; }); return s; };
    var contra = E.custos.filter(function (x) { return x.d <= -100000; }).sort(function (a, b) { return a.d - b.d; });
    var favor = E.custos.filter(function (x) { return x.d >= 100000; }).sort(function (a, b) { return b.d - a.d; });
    var demais = E.custos.filter(function (x) { return Math.abs(x.d) < 100000; });
    function listaG(xs, max) {
      xs.slice(0, max).forEach(function (x) { B.push({ t: "sub", x: grupoTxt(x) + "." }); });
      var r = xs.slice(max); if (r.length) B.push({ t: "sub", x: "também " + eLista(r.map(function (x) { return nomeGrupoE(x.g); })) + " (" + sg(soma(r)) + ")." });
    }
    if (contra.length) { B.push({ t: "li", x: "**O que pesou** (custos acima do FCST, " + sg(soma(contra)) + "):" }); listaG(contra, 4); }
    if (favor.length) { B.push({ t: "li", x: "**O que ajudou** (custos abaixo do FCST, " + sg(soma(favor)) + "):" }); listaG(favor, 3); }
    if (Math.abs(soma(demais)) >= 1000) B.push({ t: "li", x: "**Demais grupos de contas:** " + sg(soma(demais)) + "." });
    // ---- 2. ano: uma vez so
    B.push({ t: "h", x: "Ano " + E.ano + " (realizado até " + MESX_E[m] + " + projetado até dezembro)" });
    var O = T.op || T, EN = T.enc && (Math.abs(T.enc.ra) >= 1000 || Math.abs(T.enc.fa) >= 1000) ? T.enc : null;
    // 05/12/2026 (usuario): no geral a empresa inteira (encerradas incluidas) contra o FCST e a meta; encerradas so no detalhamento
    var tl = [["**Realizado + projetado**", rsk(T.fa), rsks(T.ra), marg(T.ra, T.fa)]];
    tl.push(["FCST anterior", rsk(T.fp), rsks(T.rp), marg(T.rp, T.fp)]);
    if (MT) tl.push(["Meta", rsk(MT.f), rsk(MT.r), marg(MT.r, MT.f)]);
    B.push({ t: "tab", cab: ["", "Faturamento", "Resultado", "Margem"], al: "lrrr", l: tl });
    if (MT) { var gR = T.ra - MT.r, gF = T.fa - MT.f; B.push({ t: "li", x: "**Contra a meta da empresa:** " + (gR < 0 ? "faltam **" + rsk(gR) + "** de resultado" : "**" + rsk(gR) + " acima** da meta de resultado") + ", com faturamento " + rsk(gF) + (gF < 0 ? " abaixo." : " acima.") }); }
    B.push({ t: "li", x: "**Contra o FCST anterior:** o total " + (T.dA >= 0 ? "subiu" : "caiu") + " **" + rsk(T.dA) + "**" + (m < 12 ? ": além de " + MESX_E[m] + ", a projeção de " + restoTxt(m) + (T.dR >= 0 ? " subiu " : " caiu ") + rsk(T.dR) : "") + "; faturamento " + sg(T.fa - T.fp) + "." });
    if (EN) {
      B.push({ t: "li", x: "**OSs encerradas** (já incluídas no total da empresa):" });
      E.N.forEach(function (z) {
        var e = z.enc; if (!e || (Math.abs(e.ra) < 1000 && Math.abs(e.fa) < 1000)) return;
        var cts = e.its.filter(function (i) { return i.ct; }).slice(0, 2);
        B.push({ t: "sub", x: z.neg + ": " + rsks(e.ra) + " no ano (" + e.n + (e.n === 1 ? " OS" : " OSs") + ")" + (cts.length ? "; " + cts.map(function (i) { return i.nome + " " + rsks(i.ra) + " no ano, " + ctTxt(i.ct, E.ano); }).join("; ") : "") + "." });
      });
    }
    if (E.novas.length) {
      B.push({ t: "li", x: "**OSs novas** (não estavam no FCST anterior): " + (E.novas.length === 1 ? "a OS soma " : "as " + E.novas.length + " somam ") + sg(E.nv.ra) + " de resultado e " + rsk(E.nv.fa) + " de faturamento no ano; as OSs que já existiam " + (T.dA - E.nv.ra >= 0 ? "subiram " : "caíram ") + rsk(T.dA - E.nv.ra) + "." });
      E.novas.forEach(function (x) { B.push({ t: "sub", x: x.nome + ": " + sg(x.ra) + (x.mobiliz ? " (em mobilização: o custo entra antes do faturamento" + (x.negDepois ? "; a projeção segue negativa mesmo faturando" : "") + ")" : x.negDepois ? " (a projeção segue negativa mesmo faturando)" : "") + "." }); });
    }
    E.N.forEach(function (z) {
      var A = z.A, Op = z.op || A, mt = z.meta, vm = z.vm, x = "**" + z.neg + ":** ";
      var vf = "contra o FCST anterior, " + rsks(A.ra) + " contra " + rsks(A.rp) + " (" + sg(A.dA) + ")";
      if (mt) {
        var vol = mt.f && Op.fa < mt.f * 0.98, mrg = mt.f && Op.fa && Op.ra / Op.fa < mt.r / mt.f - 0.005, abaixo = Op.ra < mt.r;
        x += (z.enc ? "OSs ativas " : "") + rsks(Op.ra) + " contra a meta de " + rsk(mt.r) + " (**" + sg(Op.ra - mt.r) + "**), margem de " + marg(Op.ra, Op.fa) + " contra " + marg(mt.r, mt.f) +
          (abaixo ? (vol && mrg ? "; falta volume e margem" : vol ? "; falta volume (faturamento " + rsk(Op.fa) + " contra " + rsk(mt.f) + ")" : "; falta margem, com faturamento " + rsk(Op.fa - mt.f) + " acima da meta") : "") + "; " + vf + ".";
      } else x += cap(vf) + " (sem meta do negócio).";
      B.push({ t: "li", x: x });
      if (vm && vm.com && Op.ra < mt.r) B.push({ t: "sub", x: "Onde está a diferença para a meta: OSs com meta " + sg(vm.com.ra - vm.com.r) + " (" + rsks(vm.com.ra) + " contra " + rsk(vm.com.r) + ")" + (Math.abs(vm.semMeta) >= 1000 ? "; OSs sem meta " + sg(vm.semMeta) : "") + (vm.semOS >= 1000 ? "; meta que não está em OS ativa " + rsk(vm.semOS) : "") + "." });
      if (vm && Op.ra < mt.r) vm.pesaram.forEach(function (i) { B.push({ t: "sub", x: i.nome + ": " + rsks(i.ra) + (i.metaR != null ? " contra a meta de " + rsks(i.metaR) : ", sem meta") + (i.ct ? "; " + ctTxt(i.ct, E.ano) : "") + "." }); });
      var top = z.vf.top.filter(function (i) { return !i.semFc; }), nov = z.vf.top.filter(function (i) { return i.semFc; });
      if (top.length || nov.length) B.push({ t: "sub", x: "No FCST anterior, mudou principalmente " + eLista(top.map(function (i) { return i.nome + " (" + sg(i.dA) + (i.ct ? "; " + ctTxt(i.ct, E.ano) : "") + ")"; }).concat(nov.map(function (i) { return "a OS nova " + i.nome; }))) + "." });
    });
    // ---- 3. superintendencias
    if (E.sup && E.sup.length) {
      B.push({ t: "h", x: "Superintendências (ano contra a meta e o FCST anterior; " + MESX_E[m] + " contra o FCST)" });
      E.sup.forEach(function (s) {
        var A = s.A;
        var Op = s.op || A, zl = E.N.filter(function (z) { return z.neg === "LOCACOES"; })[0];
        if (s.loc && zl && Math.abs(Op.ra - zl.A.ra) < 1) { B.push({ t: "li", x: "**" + s.nome + ":** o negócio LOCACOES inteiro (acima)" + (s.enc ? "; OSs encerradas de outros negócios " + rsks(s.enc.ra) : "") + "." }); return; }
        B.push({ t: "li", x: "**" + s.nome + ":** ano " + (s.enc ? "OSs ativas " : "") + rsks(Op.ra) + (s.meta ? " contra a meta de " + rsk(s.meta.r) + " (" + sg(Op.ra - s.meta.r) + ")" : " (sem meta)") + (s.enc ? "; encerradas " + rsks(s.enc.ra) : "") + "; contra o FCST anterior " + sg(A.dA) + "; " + MESX_E[m] + " " + rsks(A.rm) + " contra " + rsks(A.rmp) + "." });
      });
    }
    var itens = String(cobrarTxt || "").split(/;\s*/).map(function (s) { return s.trim().replace(/\.$/, ""); }).filter(Boolean);
    if (itens.length) { B.push({ t: "h", x: "O que cobrar" }); itens.forEach(function (s) { B.push({ t: "ol", x: cap(s) + "." }); }); }
    B.push({ t: "nota", x: "Mês e ano contra o FCST anterior (total da empresa); faturamento menos impostos, o que pesou, o que ajudou e os demais grupos somam a diferença do mês." + (MT ? " A empresa inteira (encerradas incluídas) é comparada com a meta da empresa, soma das metas dos negócios no painel Acompanhamento Operacional; no negócio, contra a meta entram as OSs novas, ativas e atuais e as encerradas aparecem à parte." : "") + " Quando o contrato atravessa o ano, o resultado do contrato aparece junto. Valores sem encargos financeiros." });
    return B;
  }
  // ------------------------------------------------------------------ SUPERINTENDENCIA contra o FCST anterior e a meta
  // 04/12/2026 (usuario aprovou a empresa; superintendencia e o proximo nivel): mesmas regras da empresa. OSs da CTT da
  // propria OS com o Cod_Superintendente (como na tabela de superintendencias da empresa), fora GESTAO/OVERHEAD; LOCACOES
  // = o negocio inteiro para quem tem a meta dele. Contra a meta do superintendente so as ATIVO/ATUAL; as ENCERRADO a parte.
  // O mes usa as linhas EX (OS x conta com diferenca de R$ 20 mil ou mais); o que fica abaixo disso fecha a conta.
  // 05/12/2026: gerencia no mesmo modelo -- OSs pelo Cod_Gerente da CTT (linhas EG do fluxo) e meta GERENTE pelo codigo
  // (o nome na lista de metas e abreviado: nunca casar por nome)
  function superFcst(dir, metas, ano, mes, grupoFx, nomeSup) { return grupoFcst(dir, metas, ano, mes, grupoFx, nomeSup, "sup"); }
  function gerenciaFcst(dir, metas, ano, mes, grupoFx, nomeGer, ossGer) { return grupoFcst(dir, metas, ano, mes, grupoFx, nomeGer, "ger", ossGer); }
  function grupoFcst(dir, metas, ano, mes, grupoFx, nomeSup, nivel, ossGer) {
    var P = lerDirE(dir, grupoFx); if (!P.temOS) return null;
    var ehG = nivel === "ger"; if (ehG && !P.temGer) return null;
    var OS = P.OS, INFO = P.INFO, MM = lerMetasE(metas, ano), alvo = String(nomeSup || "").trim().toUpperCase(), cod = "", codsG = {};
    if (ehG) {
      Object.keys(INFO).forEach(function (c) { var i = INFO[c]; if (i.completo && i.codGer && String(i.ger || "").trim().toUpperCase() === alvo) codsG[i.codGer] = 1; });
      var lc = Object.keys(codsG);
      // 05/12: o nome da hierarquia pode vir curto (MATHEUS QUEIROZ); entao o codigo vem das proprias OSs da gerencia na CTT
      if (lc.length !== 1 && ossGer && ossGer.length) { codsG = {}; ossGer.forEach(function (c) { var i = INFO[String(c).toUpperCase()]; if (i && i.codGer) codsG[i.codGer] = 1; }); lc = Object.keys(codsG); }
      if (lc.length !== 1) return null; cod = lc[0];   // sem codigo unico na CTT: nao adivinha
    } else {
      Object.keys(INFO).forEach(function (c) { var i = INFO[c]; if (!cod && i.completo && i.codSup && String(i.sup || "").trim().toUpperCase() === alvo) cod = i.codSup; });
      if (!cod) Object.keys(MM.mSupNome).forEach(function (c) { if (!cod && String(MM.mSupNome[c]).trim().toUpperCase() === alvo) cod = c; });
    }
    if (!cod) return null;
    var loc = !ehG && !!MM.supLoc[cod], nome = function (c) { var i = INFO[c]; return i && i.desc ? i.desc : c; };
    var at = [], en = [];
    Object.keys(OS).forEach(function (c) {
      var o = OS[c], i = INFO[c]; if (NEG_EMP.indexOf(o.neg) < 0) return;
      if (!ehG && o.neg === "LOCACOES") { if (loc) at.push(o); return; }
      if (!i || (ehG ? i.codGer !== cod : i.codSup !== cod) || /^(GESTAO|OVERHEAD)$/.test(i.setor)) return;
      if (/^(ATIVO|ATUAL)$/.test(i.st) || (ehG && o.neg === "LOCACOES")) at.push(o); else if (i.st === "ENCERRADO") en.push(o);
    });
    if (!at.length && !en.length) return null;
    var mm0 = ehG ? MM.mGer[cod] : MM.mSup[cod];
    var todas = at.concat(en), T = somaE(todas), meta = mm0 && (mm0.f || mm0.r) ? mm0 : null;
    T.op = somaE(at); T.enc = en.length ? Object.assign(somaE(en), { n: en.length }) : null;
    if (T.enc && Math.abs(T.enc.ra) < 1000 && Math.abs(T.enc.fa) < 1000 && Math.abs(T.enc.rm) < 1000) T.enc = null;
    var ehAt = {}; at.forEach(function (o) { ehAt[o.os] = 1; });
    function item(o) { var mo = MM.mOS[o.os]; if (mo && !mo.f && !mo.r) mo = null; return { os: o.os, nome: nome(o.os), neg: o.neg, ra: o.ra, fa: o.fa, rm: o.rm, metaR: mo ? mo.r : null, metaF: mo ? mo.f : null, d: o.ra - (mo ? mo.r : 0), dA: o.dA, dM: o.dM, dR: o.dR, semFc: o.semFc, ct: contratoE(o), enc: !ehAt[o.os] }; }
    // contra a meta (so as ativas): OSs com meta + OSs sem meta - meta que nao esta em OS ativa = diferenca
    var vm = null;
    if (meta) {
      var its = at.map(item), com = its.filter(function (i) { return i.metaR != null; }), sem = its.filter(function (i) { return i.metaR == null; });
      var cm = { ra: 0, r: 0, fa: 0, f: 0 }; com.forEach(function (i) { cm.ra += i.ra; cm.r += i.metaR; cm.fa += i.fa; cm.f += i.metaF; });
      var sm = 0; sem.forEach(function (i) { sm += i.ra; });
      vm = { gap: T.op.ra - meta.r, gapF: T.op.fa - meta.f, com: com.length ? cm : null, semMeta: sm, semOS: com.length ? meta.r - cm.r : null,
        pesaram: its.filter(function (i) { return i.d <= -200000; }).sort(function (a, b) { return a.d - b.d; }).slice(0, 4),
        ajudaram: its.filter(function (i) { return i.metaR != null && i.d >= 200000; }).sort(function (a, b) { return b.d - a.d; }).slice(0, 3) };
    }
    // contra o FCST anterior: as OSs que puxaram na direcao da diferenca do ano e as que pedem confirmacao
    var d1 = T.dA < 0 ? -1 : 1, dM1 = T.dM < 0 ? -1 : 1;
    var vf = { top: todas.filter(function (o) { return o.dA * d1 >= 100000; }).sort(function (a, b) { return (b.dA - a.dA) * d1; }).slice(0, 4).map(item),
      confirmar: todas.filter(function (o) { return (o.dM <= -300000 && o.dR >= 300000) || (o.dM >= 300000 && o.dR <= -300000); }).sort(function (a, b) { return Math.abs(b.dM) - Math.abs(a.dM); }).slice(0, 3).map(item) };
    // por gerencia (Gerente Regional da CTT da OS)
    var GR = {};
    todas.forEach(function (o) { var i = INFO[o.os], g = (i && i.ger) || "(sem gerente na CTT)"; var x = GR[g] = GR[g] || { nome: g, at: [], en: [] }; (ehAt[o.os] ? x.at : x.en).push(o); });
    var ger = Object.keys(GR).map(function (g) {
      var x = GR[g], A = somaE(x.at.concat(x.en)), dm = A.dM < 0 ? -1 : 1;
      return { nome: g, nOS: x.at.length, nEnc: x.en.length, A: A, op: somaE(x.at), enc: x.en.length ? somaE(x.en) : null,
        mesOS: x.at.concat(x.en).filter(function (o) { return o.dM * dm >= 100000; }).sort(function (a, b) { return (b.dM - a.dM) * dm; }).slice(0, 3).map(item) };
    }).sort(function (a, b) { return a.A.dM - b.A.dM; });
    // OSs novas: nao estavam no FCST anterior
    var novas = todas.filter(function (o) { return o.semFc && (Math.abs(o.ra) >= 10000 || Math.abs(o.fa) >= 10000); }).map(function (o) {
      var i = INFO[o.os] || {}, mo = MM.mOS[o.os];
      return { os: o.os, nome: nome(o.os), neg: o.neg, est: i.est || "", ini: i.ini || "", fm: o.fm, rm: o.rm, fRes: o.fa - o.fm, rRes: o.ra - o.rm, fa: o.fa, ra: o.ra, metaR: mo ? mo.r : null,
        mobiliz: /NOVA/.test(i.est || "") && Math.abs(o.fm) < 1000 && o.rm < 0, negDepois: (o.fa - o.fm) > 1000 && (o.ra - o.rm) < -1000 };
    }).sort(function (a, b) { return b.fa - a.fa; });
    var nv = { ra: 0, fa: 0 }; novas.forEach(function (x) { nv.ra += x.ra; nv.fa += x.fa; });
    // mes: grupos de contas das OSs do superintendente (linhas EX); o resto (diferencas menores) fecha a conta
    var GO = {}, somaX = 0;
    P.X.forEach(function (x) {
      if (!OS[x.os] || todas.indexOf(OS[x.os]) < 0 || x.g === "FAT") return;
      var b = GO[x.g] = GO[x.g] || { g: x.g, r: 0, e: 0, por: {} }; b.r += x.r; b.e += x.e; somaX += x.r - x.e;
      var c = b.por[x.os] = b.por[x.os] || { d: 0, e: 0 }; c.d += x.r - x.e; c.e += x.e;
    });
    var custos = Object.keys(GO).map(function (g) {
      var a = GO[g], d = a.r - a.e, oss = Object.keys(a.por).map(function (c) { return { os: c, nome: nome(c), d: a.por[c].d, semFc: Math.abs(a.por[c].e) < 1 }; }).filter(function (p) { return p.d * d > 0; }).sort(function (p, q) { return Math.abs(q.d) - Math.abs(p.d); });
      var quem = [], ac = 0; for (var k = 0; k < oss.length && k < 2; k++) { if (Math.abs(oss[k].d) < 0.25 * Math.abs(d)) break; quem.push(oss[k]); ac += oss[k].d; }
      if (quem.length && Math.abs(ac) < 0.4 * Math.abs(d)) quem = [];
      return { g: g, r: a.r, e: a.e, d: d, neg: null, oss: quem };
    });
    var dFat = T.fm - T.fmp, resto = T.dM - dFat - somaX;
    var queda = todas.filter(function (o) { return o.fm - o.fmp <= -200000; }).sort(function (a, b) { return (a.fm - a.fmp) - (b.fm - b.fmp); }).slice(0, 1).map(function (o) { return { os: o.os, nome: nome(o.os), d: o.fm - o.fmp }; })[0] || null;
    var nomeS = ehG ? (at.concat(en).map(function (o) { return INFO[o.os]; }).filter(function (i) { return i && i.ger; })[0] || {}).ger || nomeSup
      : (at.concat(en).map(function (o) { return INFO[o.os]; }).filter(function (i) { return i && i.codSup === cod && i.sup; })[0] || {}).sup || MM.mSupNome[cod] || nomeSup;
    // 05/12: nome da gerencia pelo codigo (meta do gerente; senao a CTT) -- a hierarquia pode trazer o gerente anterior
    var nomeCod = null;
    if (ehG) { var mg0 = MM.mGer[cod]; nomeCod = mg0 && mg0.nome ? mg0.nome : null;
      if (!nomeCod) Object.keys(INFO).forEach(function (c) { var i = INFO[c]; if (!nomeCod && i.codGer === cod && i.ger) nomeCod = String(i.ger).trim(); }); }
    return { v: 6, nivel: nivel, rotulo: nomeS, nomeCod: nomeCod, cod: cod, loc: loc, ano: +ano, m: +mes, T: T, meta: meta, vm: vm, vf: vf, ger: ger, novas: novas, nv: nv,
      its: ehG ? todas.map(item).sort(function (a, b) { return a.d - b.d; }) : null,
      custos: custos, fat: { d: dFat, queda: queda }, resto: resto, enc: en.map(item).filter(function (i) { return Math.abs(i.ra) >= 1000 || Math.abs(i.fa) >= 1000; }).sort(function (a, b) { return Math.abs(b.ra) - Math.abs(a.ra); }) };
  }
  function blocosSuper(S, cobrarTxt) {
    if (!S || S.v !== 6) return null;
    var B = [], T = S.T, m = S.m, mt = S.meta, O = T.op, EN = T.enc, cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var marg = function (r, f) { return f ? pc(r / f, 2) : "–"; }, soma = function (xs) { var s = 0; xs.forEach(function (x) { s += x.d; }); return s; };
    var projTxt = function (i) { return m < 12 && i.dR * i.dM < 0 && Math.abs(i.dR) >= 0.5 * Math.abs(i.dM) ? "; a projeção de " + restoTxt(m) + " " + (i.dR > 0 ? "recupera " : "devolve ") + sg(i.dR) : ""; };
    // ---- 1. mes contra o FCST anterior
    B.push({ t: "h", x: cap(MESX_E[m]) + " contra o FCST anterior" });
    B.push({ t: "li", x: "**Resultado:** " + rsks(T.rm) + " contra " + rsks(T.rmp) + " do FCST (**" + sg(T.dM) + "**), com margem de " + marg(T.rm, T.fm) + " contra " + marg(T.rmp, T.fmp) + "." });
    // gerencias com OS ativa; as que so tem OS encerrada viram uma linha so (ja estao na linha das encerradas)
    var gA = S.ger.filter(function (g) { return g.nOS; }), gE = S.ger.filter(function (g) { return !g.nOS; });
    var eG = { rm: 0, rmp: 0, ra: 0, rp: 0, its: [] }; gE.forEach(function (g) { eG.rm += g.A.rm; eG.rmp += g.A.rmp; eG.ra += g.A.ra; eG.rp += g.A.rp; eG.its = eG.its.concat(g.mesOS); });
    eG.dM = eG.rm - eG.rmp; eG.dA = eG.ra - eG.rp; eG.mostra = gE.length && (Math.abs(eG.rm) >= 1000 || Math.abs(eG.rmp) >= 1000 || Math.abs(eG.ra) >= 1000);
    var ROT_E = "OSs encerradas de outras gerências";
    if (gA.length > 1) {
      var nAb = gA.filter(function (g) { return g.A.dM < 0; }).length;
      B.push({ t: "li", x: "**Por gerência:** " + (nAb === gA.length ? "todas ficaram abaixo do FCST." : nAb === 0 ? "todas ficaram acima do FCST." : nAb + " de " + gA.length + " ficaram abaixo do FCST.") });
      B.push({ t: "tab", cab: ["Gerência", "Real", "FCST", "Diferença"], al: "lrrr", l: gA.map(function (g) { return [g.nome, rsks(g.A.rm), rsks(g.A.rmp), sg(g.A.dM)]; }).concat(eG.mostra && Math.abs(eG.dM) >= 1000 ? [[ROT_E, rsks(eG.rm), rsks(eG.rmp), sg(eG.dM)]] : []) });
    }
    gA.forEach(function (g) { if (g.mesOS.length) B.push({ t: "sub", x: (gA.length > 1 ? g.nome + ": " : "") + g.mesOS.map(function (i) { return i.nome + " (" + sg(i.dM) + projTxt(i) + ")"; }).join("; ") + "." }); });
    if (eG.its.length) B.push({ t: "sub", x: "OSs encerradas: " + eG.its.sort(function (a, b) { return Math.abs(b.dM) - Math.abs(a.dM); }).slice(0, 2).map(function (i) { return i.nome + " (" + sg(i.dM) + ")"; }).join("; ") + "." });
    B.push({ t: "li", x: "**Faturamento:** " + rsk(T.fm) + " contra " + rsk(T.fmp) + " (" + sg(S.fat.d) + ")." });
    if (S.fat.queda) B.push({ t: "sub", x: "A maior queda foi na " + S.fat.queda.nome + " (" + sg(S.fat.queda.d) + ")." });
    var contra = S.custos.filter(function (x) { return x.d <= -50000; }).sort(function (a, b) { return a.d - b.d; });
    var favor = S.custos.filter(function (x) { return x.d >= 50000; }).sort(function (a, b) { return b.d - a.d; });
    var demais = soma(S.custos.filter(function (x) { return Math.abs(x.d) < 50000; })) + S.resto;
    function listaG(xs, max) {
      xs.slice(0, max).forEach(function (x) { B.push({ t: "sub", x: grupoTxt(x) + "." }); });
      var r = xs.slice(max); if (r.length) B.push({ t: "sub", x: "também " + eLista(r.map(function (x) { return nomeGrupoE(x.g); })) + " (" + sg(soma(r)) + ")." });
    }
    if (contra.length) { B.push({ t: "li", x: "**O que pesou** (acima do FCST, " + sg(soma(contra)) + "):" }); listaG(contra, 4); }
    if (favor.length) { B.push({ t: "li", x: "**O que ajudou** (abaixo do FCST, " + sg(soma(favor)) + "):" }); listaG(favor, 3); }
    if (Math.abs(demais) >= 1000) B.push({ t: "li", x: "**Demais contas** (diferenças menores por OS e conta): " + sg(demais) + "." });
    // ---- 2. ano: uma vez so
    B.push({ t: "h", x: "Ano " + S.ano + " (realizado até " + MESX_E[m] + " + projetado até dezembro)" });
    var tl = EN ? [["**OSs ativas e atuais**", rsk(O.fa), rsks(O.ra), marg(O.ra, O.fa)], ["OSs encerradas (fora da meta)", rsks(EN.fa), rsks(EN.ra), marg(EN.ra, EN.fa)], ["Total", rsk(T.fa), rsks(T.ra), marg(T.ra, T.fa)]]
      : [["**Realizado + projetado**", rsk(T.fa), rsks(T.ra), marg(T.ra, T.fa)]];
    tl.push(["FCST anterior" + (EN ? " (total)" : ""), rsk(T.fp), rsks(T.rp), marg(T.rp, T.fp)]);
    var quemM = S.nivel === "ger" ? "do gerente" : "do superintendente";
    if (mt) tl.push(["Meta " + quemM, rsk(mt.f), rsk(mt.r), marg(mt.r, mt.f)]);
    B.push({ t: "tab", cab: ["", "Faturamento", "Resultado", "Margem"], al: "lrrr", l: tl });
    if (mt) {
      var gR = O.ra - mt.r, gF = O.fa - mt.f, vol = mt.f && O.fa < mt.f * 0.98, mrg = mt.f && O.fa && O.ra / O.fa < mt.r / mt.f - 0.005;
      B.push({ t: "li", x: "**Contra a meta**" + (EN ? " (só OSs ativas e atuais)" : "") + ": " + (gR < 0 ? "faltam **" + rsk(gR) + "** de resultado" : "**" + rsk(gR) + " acima** da meta de resultado") + ", com faturamento " + rsk(gF) + (gF < 0 ? " abaixo" : " acima") + (gR < 0 ? (vol && mrg ? "; falta volume e margem" : vol ? "; falta volume" : mrg ? "; falta margem" : "") : "") + "." });
      var vm = S.vm;
      if (vm && vm.com && gR < 0) B.push({ t: "sub", x: "Onde está a diferença: OSs com meta " + sg(vm.com.ra - vm.com.r) + " (" + rsks(vm.com.ra) + " contra " + rsk(vm.com.r) + ")" + (Math.abs(vm.semMeta) >= 1000 ? "; OSs sem meta " + sg(vm.semMeta) : "") + (vm.semOS >= 1000 ? "; meta que não está em OS ativa " + rsk(vm.semOS) : "") + "." });
      if (vm && gR < 0) vm.pesaram.forEach(function (i) { B.push({ t: "sub", x: i.nome + ": " + rsks(i.ra) + (i.metaR != null ? " contra a meta de " + rsks(i.metaR) : ", sem meta") + (i.ct ? "; " + ctTxt(i.ct, S.ano) : "") + "." }); });
      if (vm && vm.ajudaram.length) B.push({ t: "sub", x: "Acima da meta: " + eLista(vm.ajudaram.map(function (i) { return i.nome + " " + rsks(i.ra) + " contra " + rsks(i.metaR) + (i.ct ? " (" + ctTxt(i.ct, S.ano) + ")" : ""); })) + "." });
    } else B.push({ t: "li", x: "**Contra a meta:** não há meta " + (S.nivel === "ger" ? "de gerente" : "de superintendente") + " cadastrada para " + S.ano + "." });
    B.push({ t: "li", x: "**Contra o FCST anterior:** o total " + (T.dA >= 0 ? "subiu" : "caiu") + " **" + rsk(T.dA) + "**" + (m < 12 ? ": além de " + MESX_E[m] + ", a projeção de " + restoTxt(m) + (T.dR >= 0 ? " subiu " : " caiu ") + rsk(T.dR) : "") + "; faturamento " + sg(T.fa - T.fp) + "." });
    var top = S.vf.top.filter(function (i) { return !i.semFc; });
    if (top.length) B.push({ t: "sub", x: "Mudou principalmente " + eLista(top.map(function (i) { return i.nome + " (" + sg(i.dA) + (i.ct ? "; " + ctTxt(i.ct, S.ano) : "") + ")"; })) + "." });
    S.vf.confirmar.forEach(function (i) { B.push({ t: "sub", x: "Confirmar " + i.nome + ": " + MESX_E[m] + " " + sg(i.dM) + " e a projeção " + sg(i.dR) + " (andaram em sentidos opostos)." }); });
    if (EN) {
      B.push({ t: "li", x: "**OSs encerradas** (fora da meta, mas no resultado): " + rsks(EN.ra) + " no ano (" + EN.n + (EN.n === 1 ? " OS" : " OSs") + ")." });
      S.enc.filter(function (i) { return Math.abs(i.ra) >= 50000 || i.ct; }).slice(0, 3).forEach(function (i) { B.push({ t: "sub", x: i.nome + ": " + rsks(i.ra) + " no ano" + (i.ct ? ", " + ctTxt(i.ct, S.ano) : "") + "." }); });
    }
    if (S.novas.length) {
      B.push({ t: "li", x: "**OSs novas** (não estavam no FCST anterior): " + (S.novas.length === 1 ? "a OS soma " : "as " + S.novas.length + " somam ") + sg(S.nv.ra) + " de resultado e " + rsk(S.nv.fa) + " de faturamento no ano." });
      S.novas.forEach(function (x) { B.push({ t: "sub", x: x.nome + ": " + sg(x.ra) + (x.mobiliz ? " (em mobilização: o custo entra antes do faturamento" + (x.negDepois ? "; a projeção segue negativa mesmo faturando" : "") + ")" : x.negDepois ? " (a projeção segue negativa mesmo faturando)" : "") + "." }); });
    }
    if (gA.length > 1) {
      B.push({ t: "li", x: "**Por gerência no ano:**" });
      B.push({ t: "tab", cab: ["Gerência", "Ano (total)", "FCST anterior", "Diferença", "OSs ativas", "Encerradas"], al: "lrrrrr", l: gA.slice().sort(function (a, b) { return a.A.dA - b.A.dA; }).map(function (g) { return [g.nome, rsks(g.A.ra), rsks(g.A.rp), sg(g.A.dA), rsks(g.op.ra), g.enc && Math.abs(g.enc.ra) >= 1000 ? rsks(g.enc.ra) : "–"]; }).concat(eG.mostra ? [[ROT_E, rsks(eG.ra), rsks(eG.rp), sg(eG.dA), "–", rsks(eG.ra)]] : []) });
    }
    var itens = String(cobrarTxt || "").split(/;\s*/).map(function (s) { return s.trim().replace(/\.$/, ""); }).filter(Boolean);
    if (itens.length) { B.push({ t: "h", x: "O que cobrar" }); itens.forEach(function (s) { B.push({ t: "ol", x: cap(s) + "." }); }); }
    B.push({ t: "nota", x: "Mês e ano contra o FCST anterior; faturamento, o que pesou, o que ajudou e as demais contas somam a diferença do mês. OSs da CTT " + quemM + (S.loc ? " e o negócio LOCACOES inteiro" : "") + "." + (mt ? " Contra a meta " + quemM + " só entram as OSs ativas e atuais; as encerradas aparecem à parte." : "") + " Quando o contrato atravessa o ano, o resultado do contrato aparece junto. Valores sem encargos financeiros." });
    return B;
  }
  // 05/12/2026 (usuario): book da OS no mesmo modelo da gerencia e da superintendencia -- mes contra o FCST anterior,
  // conta a conta (dados do proprio book: consulta de custos do mes); ano UMA vez so contra o FCST anterior e a meta da
  // OS (cadastro META_FINANCEIRA, a mesma da gerencia); contrato quando atravessa o ano; OS nova e encerrada a parte.
  // Os totais (mes e ano) vem das linhas da diretoria (EO/EM), as mesmas do quadro da gerencia.
  function nomeContaE(d) { return String(d || "").replace(/^\d+\s*-\s*/, "").trim(); }
  function osFcst(dir, metas, ano, mes, grupoFx, codigos, custos) {
    var P = lerDirE(dir, grupoFx); if (!P.temOS) return null;
    var cods = (codigos || []).map(function (c) { return String(c || "").trim().toUpperCase(); }).filter(function (c) { return c && (P.OS[c] || P.INFO[c]); });
    if (!cods.length) return null;
    var MM = lerMetasE(metas, ano), lst = cods.filter(function (c) { return P.OS[c]; }).map(function (c) { return P.OS[c]; });
    if (!lst.length) return null;
    var T = somaE(lst), info = cods.map(function (c) { return P.INFO[c]; }).filter(Boolean), i0 = info[0] || {};
    var meta = null; cods.forEach(function (c) { var mo = MM.mOS[c]; if (mo && (mo.f || mo.r)) { meta = meta || { f: 0, r: 0 }; meta.f += mo.f; meta.r += mo.r; } });
    var neg = (lst[0] || {}).neg || i0.neg || "";
    var ativa = neg === "LOCACOES" || !info.length || info.some(function (i) { return !i.completo || /^(ATIVO|ATUAL)$/.test(i.st); });
    var cts = lst.map(contratoE).filter(Boolean), ct = null;
    if (cts.length) { ct = { tp: cts[0].tp, fAnt: 0, rAnt: 0, fDep: 0, rDep: 0, fT: 0, rT: 0 }; cts.forEach(function (c) { ["fAnt", "rAnt", "fDep", "rDep", "fT", "rT"].forEach(function (k) { ct[k] += c[k]; }); }); }
    var semFc = Math.abs(T.fp) < 1 && Math.abs(T.rp) < 1;
    var nova = semFc ? { fm: T.fm, rm: T.rm, fRes: T.fa - T.fm, rRes: T.ra - T.rm, est: i0.est || "", ini: i0.ini || "",
      mobiliz: /NOVA/.test(i0.est || "") && Math.abs(T.fm) < 1000 && T.rm < 0, negDepois: (T.fa - T.fm) > 1000 && (T.ra - T.rm) < -1000 } : null;
    // mes por conta (realizado x FCST anterior); custo negativo, credito positivo: d = efeito no resultado
    var G = {}, fat = { r: 0, f: 0, contas: [] }, imp = { r: 0, f: 0 }, somaC = 0;
    (custos || []).filter(function (x) { return +x.MesNo === +mes; }).forEach(function (x) {
      var dsc = String(x["C.Contabil - Descricao"] || ""), cod = dsc.split(" ")[0], g = grupoFx(cod, x["Sub Nível I"]), r = nz(x.r), f = nz(x.f);
      if (Math.abs(r) < 0.5 && Math.abs(f) < 0.5) return;
      somaC += r - f;
      if (g === "FAT") { fat.r += r; fat.f += f; fat.contas.push({ c: nomeContaE(dsc), r: r, f: f, d: r - f }); return; }
      if (g === "IMP") { imp.r += r; imp.f += f; return; }
      var b = G[g] = G[g] || { g: g, r: 0, e: 0, contas: [] }; b.r += r; b.e += f; b.contas.push({ c: nomeContaE(dsc), r: r, f: f, d: r - f });
    });
    var grupos = Object.keys(G).map(function (g) {
      var a = G[g], d = a.r - a.e;
      var cs = a.contas.filter(function (c) { return c.d * d > 0; }).sort(function (p, q) { return Math.abs(q.d) - Math.abs(p.d); }), top = [];
      for (var k = 0; k < cs.length && top.length < 3; k++) { if (Math.abs(cs[k].d) < Math.max(5000, 0.2 * Math.abs(d))) break; top.push(cs[k]); }
      return { g: g, r: a.r, e: a.e, d: d, contas: top };
    });
    fat.contas = fat.contas.filter(function (c) { return Math.abs(c.d) >= 10000; }).sort(function (p, q) { return Math.abs(q.d) - Math.abs(p.d); }).slice(0, 3);
    var somaG = 0; grupos.forEach(function (x) { somaG += x.d; });
    var temC = (custos || []).some(function (x) { return +x.MesNo === +mes; });
    return { v: 7, nivel: "os", cods: cods, rotulo: i0.desc || cods.join(" + "), neg: neg, st: info.map(function (i) { return i.st; }).filter(Boolean).join("/"), est: i0.est || "", ativa: ativa,
      ano: +ano, m: +mes, T: T, meta: meta, ct: ct, semFc: semFc, nova: nova,
      fat: { d: T.fm - T.fmp, imp: imp.r - imp.f, contas: fat.contas }, custos: grupos, temContas: temC,
      resto: temC ? T.dM - (T.fm - T.fmp) - (imp.r - imp.f) - somaG : 0, conf: { somaContas: Math.round(somaC), dM: Math.round(T.dM) } };
  }
  // valores cheios do resumo da OS (para a checagem de repeticao: o resumo mostra abreviado, a IA escreve o numero inteiro)
  function valoresOS(S) {
    if (!S || S.v !== 7) return [];
    var T = S.T, v = [T.fm, T.fmp, T.rm, T.rmp, T.dM, T.fa, T.fp, T.ra, T.rp, T.dA, T.dR, T.fa - T.fp, S.fat.d, S.fat.imp, S.fat.d + S.fat.imp];
    if (S.meta) v.push(S.meta.f, S.meta.r, T.ra - S.meta.r, T.fa - S.meta.f);
    if (S.ct) v.push(S.ct.fT, S.ct.rT, S.ct.rAnt, S.ct.rDep);
    if (S.nova) v.push(S.nova.fRes, S.nova.rRes);
    S.fat.contas.forEach(function (c) { v.push(c.r, c.f, c.d); });
    S.custos.forEach(function (x) { if (Math.abs(x.d) < 10000) return; v.push(x.r, x.e, x.d); x.contas.forEach(function (c) { v.push(c.r, c.f, c.d); }); });
    return v.filter(function (n) { return n != null && isFinite(n) && Math.abs(n) >= 10000; }).map(function (n) { return Math.round(Math.abs(n)); });
  }
  function contaTxt(c) {
    var cred = c.r > 0 || c.f > 0;
    return c.c + " " + (cred ? ladoG(c.r) + " contra " + ladoG(c.f) : rsk(-c.r) + " contra " + rsk(-c.f));
  }
  function blocosOS(S, cobrarTxt) {
    if (!S || S.v !== 7) return null;
    var B = [], T = S.T, m = S.m, mt = S.meta, cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var marg = function (r, f) { return f ? pc(r / f, 2) : "–"; }, soma = function (xs) { var s = 0; xs.forEach(function (x) { s += x.d; }); return s; };
    // ---- 1. mes contra o FCST anterior, conta a conta
    B.push({ t: "h", x: cap(MESX_E[m]) + " contra o FCST anterior" });
    B.push({ t: "li", x: "**Resultado:** " + rsks(T.rm) + " contra " + rsks(T.rmp) + " do FCST (**" + sg(T.dM) + "**), com margem de " + marg(T.rm, T.fm) + " contra " + marg(T.rmp, T.fmp) + "." });
    var F = S.fat, temImp = Math.abs(F.imp) >= 1000;
    B.push({ t: "li", x: "**Faturamento:** " + rsk(T.fm) + " contra " + rsk(T.fmp) + " (" + sg(F.d) + ")" + (temImp ? "; os impostos ficaram " + rsk(F.imp) + (F.imp > 0 ? " menores" : " maiores") + ", e o faturamento menos impostos ficou " + sg(F.d + F.imp) : "") + "." });
    if (F.contas.length > 1 || (F.contas.length === 1 && Math.abs(F.contas[0].d - F.d) >= 1000)) F.contas.forEach(function (c) { B.push({ t: "sub", x: c.c + ": " + rsk(c.r) + " contra " + rsk(c.f) + " (" + sg(c.d) + ")." }); });
    var contra = S.custos.filter(function (x) { return x.d <= -10000; }).sort(function (a, b) { return a.d - b.d; });
    var favor = S.custos.filter(function (x) { return x.d >= 10000; }).sort(function (a, b) { return b.d - a.d; });
    var demais = soma(S.custos.filter(function (x) { return Math.abs(x.d) < 10000; })) + (S.resto || 0);
    function grupoOS(x) {
      var cred = x.e > 0 || x.r > 0;
      var v = cred ? ladoG(x.r) + " contra " + ladoG(x.e) + " no FCST (" + sg(x.d) + " no resultado)" : rsk(-x.r) + " contra " + rsk(-x.e) + " (" + sg(x.e - x.r) + ")";
      var cs = x.contas.filter(function (c) { return !(Math.abs(c.r - x.r) <= Math.max(1, 0.01 * Math.abs(x.r)) && Math.abs(c.f - x.e) <= Math.max(1, 0.01 * Math.abs(x.e))); });   // a conta e o grupo inteiro: nao repete
      return cap(nomeGrupoE(x.g)) + ": " + v + (cs.length ? "; " + (cs.length === 1 && Math.abs(cs[0].d) >= 0.8 * Math.abs(x.d) ? "quase tudo em " : "principalmente ") + eLista(cs.map(contaTxt)) : "") + ".";
    }
    function listaG(xs, max) {
      xs.slice(0, max).forEach(function (x) { B.push({ t: "sub", x: grupoOS(x) }); });
      var r = xs.slice(max); if (r.length) B.push({ t: "sub", x: "Também " + eLista(r.map(function (x) { return nomeGrupoE(x.g); })) + " (" + sg(soma(r)) + ")." });
    }
    if (!S.temContas) B.push({ t: "li", x: "**Contas do mês:** o contábil de " + MESX_E[m] + " ainda não tem as contas para comparar com o FCST." });
    else {
      if (contra.length) { B.push({ t: "li", x: "**O que pesou** (custos acima do FCST, " + sg(soma(contra)) + "):" }); listaG(contra, 5); }
      if (favor.length) { B.push({ t: "li", x: "**O que ajudou** (custos abaixo do FCST, " + sg(soma(favor)) + "):" }); listaG(favor, 4); }
      if (Math.abs(demais) >= 1000) B.push({ t: "li", x: "**Demais contas** (diferenças menores): " + sg(demais) + "." });
    }
    // ---- 2. ano: uma vez so
    B.push({ t: "h", x: "Ano " + S.ano + " (realizado até " + MESX_E[m] + " + projetado até dezembro)" });
    var tl = [["**Realizado + projetado**", rsk(T.fa), rsks(T.ra), marg(T.ra, T.fa)]];
    if (!S.semFc) tl.push(["FCST anterior", rsk(T.fp), rsks(T.rp), marg(T.rp, T.fp)]);
    if (mt) tl.push(["Meta da OS" + (S.ativa ? "" : " (fora da apuração)"), rsk(mt.f), rsk(mt.r), marg(mt.r, mt.f)]);
    if (S.ct) tl.push(["Contrato (todos os anos)", rsk(S.ct.fT), rsks(S.ct.rT), marg(S.ct.rT, S.ct.fT)]);
    B.push({ t: "tab", cab: ["", "Faturamento", "Resultado", "Margem"], al: "lrrr", l: tl });
    if (mt && S.ativa) {
      var gR = T.ra - mt.r, gF = T.fa - mt.f, vol = mt.f && T.fa < mt.f * 0.98, mrg = mt.f && T.fa && T.ra / T.fa < mt.r / mt.f - 0.005;
      B.push({ t: "li", x: "**Contra a meta:** " + (gR < 0 ? "faltam **" + rsk(gR) + "** de resultado" : "**" + rsk(gR) + " acima** da meta de resultado") + ", com faturamento " + rsk(gF) + (gF < 0 ? " abaixo" : " acima") + (gR < 0 ? (vol && mrg ? "; falta volume e margem" : vol ? "; falta volume" : mrg ? "; falta margem" : "") : "") + "." });
    } else if (mt) B.push({ t: "li", x: "**Contra a meta:** a OS está " + (S.st || "encerrada").toLowerCase() + " na CTT e fica fora da apuração das metas; o resultado entra no total." });
    else B.push({ t: "li", x: "**Contra a meta:** não há meta da OS cadastrada para " + S.ano + "." });
    if (S.semFc) {
      var nv = S.nova;
      B.push({ t: "li", x: "**OS nova** (não estava no FCST anterior): " + MESX_E[m] + " com faturamento " + rsk(nv.fm) + " e resultado " + rsks(nv.rm) + (m < 12 ? "; " + restoTxt(m) + " com faturamento " + rsk(nv.fRes) + " e resultado " + rsks(nv.rRes) : "") + "." });
      if (nv.mobiliz) B.push({ t: "sub", x: "Em mobilização: o custo entra antes do faturamento" + (nv.negDepois ? ", e a projeção segue negativa mesmo faturando" : "") + "." });
      else if (nv.negDepois) B.push({ t: "sub", x: "A projeção segue negativa mesmo faturando." });
    } else {
      B.push({ t: "li", x: "**Contra o FCST anterior:** o ano " + (T.dA >= 0 ? "subiu" : "caiu") + " **" + rsk(T.dA) + "**" + (m < 12 ? ": " + MESX_E[m] + " " + sg(T.dM) + " e a projeção de " + restoTxt(m) + " " + sg(T.dR) : "") + "; faturamento " + sg(T.fa - T.fp) + "." });
      if (m < 12 && T.dM * T.dR < 0 && Math.abs(T.dM) >= 50000 && Math.abs(T.dR) >= 0.5 * Math.abs(T.dM))
        B.push({ t: "sub", x: "Confirmar: " + MESX_E[m] + " e a projeção andaram em sentidos opostos" + (T.dR > 0 ? " (a projeção recupera o que o mês perdeu)." : " (a projeção devolve o que o mês ganhou).") });
    }
    if (S.ct) {
      var pt = []; if (Math.abs(S.ct.rAnt) >= 1000 || Math.abs(S.ct.fAnt) >= 1000) pt.push("anos anteriores " + rsks(S.ct.rAnt)); if (Math.abs(S.ct.rDep) >= 1000 || Math.abs(S.ct.fDep) >= 1000) pt.push("depois de " + S.ano + " " + rsks(S.ct.rDep));
      B.push({ t: "li", x: "**Contrato:** atravessa o ano (" + eLista(pt) + "); o resultado da OS é o do contrato, não o de " + S.ano + " sozinho." });
    }
    var itens = String(cobrarTxt || "").split(/;\s*/).map(function (s) { return s.trim().replace(/\.$/, ""); }).filter(Boolean);
    if (itens.length) { B.push({ t: "h", x: "O que cobrar" }); itens.forEach(function (s) { B.push({ t: "ol", x: cap(s) + "." }); }); }
    B.push({ t: "nota", x: "Mês e ano contra o FCST anterior; faturamento, impostos, o que pesou, o que ajudou e as demais contas somam a diferença do mês. Meta = meta da OS no cadastro, a mesma do book da gerência." + (S.cods.length > 1 ? " Bloco: valores somados das OSs " + S.cods.join(" + ") + "." : "") + " Valores sem encargos financeiros." });
    return B;
  }
  window.NPE_RESUMO = { osFcst: osFcst, blocosOS: blocosOS, valoresOS: valoresOS, gerenciaFcst: gerenciaFcst, superFcst: superFcst, blocosSuper: blocosSuper, empresaFcst: empresaFcst, blocosEmpresa: blocosEmpresa, simples: simples, blocosHTML: blocosHTML, cobrarExec: cobrarExec, deBasesFx: deBasesFx, deBases: deBases, textos: textos, linhas: linhas, html: html, rsh: rsh, rs: rs, fmt: fmt, esc: esc };
})();
