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
    var neg = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }, h = "", aberto = "", liAberto = false, subAberto = false;
    function fechaSub() { if (subAberto) { h += "</ul>"; subAberto = false; } }
    function fechaLi() { fechaSub(); if (liAberto) { h += "</li>"; liAberto = false; } }
    function fechaLista() { fechaLi(); if (aberto) { h += "</" + aberto + ">"; aberto = ""; } }
    function abre(tag) { if (aberto !== tag) { fechaLista(); h += "<" + tag + ' style="margin:0 0 2px;padding-left:22px">'; aberto = tag; } }
    (B || []).forEach(function (b) {
      if (b.t === "h") { fechaLista(); h += '<div style="font-weight:700;margin:8px 0 2px">' + neg(b.x) + "</div>"; }
      else if (b.t === "li" || b.t === "ol") { abre(b.t === "ol" ? "ol" : "ul"); fechaLi(); h += "<li>" + neg(b.x); liAberto = true; }
      else if (b.t === "sub") { if (!liAberto) { abre("ul"); h += "<li>"; liAberto = true; } if (!subAberto) { h += '<ul style="margin:2px 0;padding-left:20px">'; subAberto = true; } h += "<li>" + neg(b.x) + "</li>"; }
      else if (b.t === "nota") { fechaLista(); h += '<p style="margin:8px 0 0;font-style:italic;opacity:.85">' + neg(b.x) + "</p>"; }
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
    if (B) return '<section class="rl-cap rl-resumo"><h2><span>★</span>' + esc(titulo || "Resumo para a RPCO · margem contra o executivo") + "</h2>" +
      '<div style="font-size:18px;line-height:1.55">' + blocosHTML(B) + "</div></section>";
    var T = textos(R); if (!T) return "";
    var li = T.l.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("").replace("(" + esc(R.leitura || " ") + ")", "<b>" + esc(R.leitura || "") + "</b>");
    return '<section class="rl-cap rl-resumo"><h2><span>★</span>' + esc(titulo || "Resumo para a RPCO · custo por HHT") + "</h2>" +
      '<ul style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:18px;line-height:1.55">' + li +
      (cobrar ? "<li><b>Cobrar:</b> " + esc(cobrar) + "</li>" : "") + "</ul></section>";
  }
  window.NPE_RESUMO = { simples: simples, blocosHTML: blocosHTML, cobrarExec: cobrarExec, deBasesFx: deBasesFx, deBases: deBases, textos: textos, linhas: linhas, html: html, rsh: rsh, rs: rs, fmt: fmt, esc: esc };
})();
