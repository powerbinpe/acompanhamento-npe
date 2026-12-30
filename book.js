/* Aba 6 -- BOOK do contrato (OS, Gerencia, Superintendencia).
   Le e grava na SNAPSHOT_FECHAMENTO: ano 9995 = book da OS (1 linha por OS, titulo "BOOK_OS <OS>"),
   9994 = book da gerencia ("BOOK_GER <gerente>"), 9993 = book da superintendencia ("BOOK_SUP <nome>").
   Os numeros dos indicadores vem das caixas do app (ATA/monthHistory); RH, Receita Ideal e historico
   vem do fluxo NPE-Ler-Dados-Book (so Master, com token de sessao). Os textos sao da IA. */
(function () {
  "use strict";
  var A = window.NPE_APP || {};
  var ANO_OS = 9995, ANO_GER = 9994, ANO_SUP = 9993, ANO_DIR = 9992;
  var MES = ["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  var MESF = ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  // 02/12/2026 (usuario): entram #3 Faturamento Mes, #5 Notificacao/SLA, #18 LTCAT/LIPAE e #21 Gestao de Risco
  // (indicadores medidos na Aba 1); sai #22 Renovacao do Contrato (so comentario, nao e indicador medido).
  var CATS = [
    { cat: "Financeiro", ids: [1, 2, 3, 4, 6, 7, 8] },
    { cat: "Pessoas", ids: [9, 10, 11, 12, 13, 14] },
    { cat: "SSMA", ids: [15, 16, 18, 19] },
    { cat: "Cliente e contrato", ids: [5, 17, 20, 21] }
  ];
  var NOME = { 1: "Faturamento Ano", 2: "Resultado Ano", 3: "Faturamento Mês", 4: "Assertividade", 5: "Notificação/SLA", 18: "LTCAT/LIPAE", 21: "Gestão de Risco", 6: "Perda de Receita", 7: "Receita Ideal", 8: "Indenização",
    9: "Efetivo", 10: "HHT", 11: "Absenteísmo", 12: "TurnOver", 13: "Excesso de Hora Extra", 14: "Acúmulo de Férias",
    15: "SAF", 16: "CAF", 19: "PBI/PBD", 17: "Satisfação do Cliente", 20: "Boas Práticas", 22: "Renovação do Contrato" };
  var COR = { navy: "#14204A", navy2: "#22367A", teal: "#12A594", red: "#E5484D", orange: "#E08A0B", muted: "#24324D", line: "#E3E8F2",
    soft: "#EEF2FA", okfg: "#0B7A6C", badfg: "#B42318", warnfg: "#9A5B00", okbg: "#E3F6F2", ink: "#0F172A", pr: "#9AA8C7", hht: "#B8C4DE" };
  var CORES_MOTIVO = ["#22367A", "#E5484D", "#E08A0B", "#12A594", "#7C8DB5"];

  // 13/11/2026 (decisao do usuario): o Book usa sempre o resultado SEM os encargos financeiros (tipo de saldo
  // ENC. FINANCEIROS, fixo nas consultas do NPE-Ler-Dados-Book), igual ao segmentador da RPC. Nota no rodape.
  // 07/12/2026 (usuario): book soma pela OS relacionada (F25xxx da Gerdau entram na OS mesmo com gestor regional REGINALDO na CTT)
  var NOTA_OSREL = "Cada OS soma todos os centros de custo ligados a ela pela OS relacionada da CTT, inclusive os que a CTT atribui a outro gestor regional: o total pode diferir da página RPC filtrada pelo gestor regional e bate com ela filtrada pela OS relacionada. ";
  var NOTA_ENC = "<b>Resultados sem os encargos financeiros</b> (despesas financeiras e provisão de IRPJ/CSLL, tipo de saldo ENC. FINANCEIROS), como na RPC. ";
  var CSS = "#tabBook{background:#F3F5FA;padding:16px;color:#0F172A}\n.bk-wrap{max-width:1240px;margin:0 auto;display:flex;flex-direction:column;gap:14px;font-family:'Segoe UI',system-ui,Arial,sans-serif;font-size:19px;line-height:1.5}\n.bk-wrap svg{width:100%;height:auto;display:block}\n.bk-nav{display:flex;align-items:center;gap:10px;flex-wrap:wrap}\n.bk-marca{font-weight:800;letter-spacing:3px;color:#14204A;font-size:18.5px}\n.bk-tabs{display:flex;background:#fff;border:1px solid #E3E8F2;border-radius:10px;padding:3px}\n.bk-tabs button{border:0;background:none;padding:6px 14px;border-radius:8px;font:inherit;font-weight:600;color:#24324D;cursor:pointer}\n.bk-tabs button.on{background:#14204A;color:#fff}.bk-tabs button:disabled{opacity:.5;cursor:default}\n.bk-sel{display:flex;gap:6px;align-items:center;color:#24324D;font-size:17px}\n.bk-sel select{border:1px solid #E3E8F2;border-radius:8px;padding:6px 10px;font:inherit;font-weight:600;color:#0F172A;background:#fff;max-width:420px}\n.bk-acoes{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}\n.bk-bt{border:0;border-radius:8px;padding:7px 14px;font:inherit;font-weight:700;cursor:pointer;background:linear-gradient(135deg,#22367A,#14204A);color:#fff}\n.bk-bt.sec{background:#E2E8F0;color:#334155}.bk-bt:disabled{opacity:.55;cursor:default}\n.bk-bt:focus-visible,.bk-tabs button:focus-visible,.bk-sel select:focus-visible{outline:2px solid #1F6FD1;outline-offset:2px}\n.bk-prog{background:#FFF8E6;border:1px solid #E0B24A;color:#7A5300;border-radius:10px;padding:8px 14px;font-weight:600}\n.bk-vazio{background:#fff;border:1px dashed #C5CEDC;border-radius:12px;padding:18px;color:#24324D}\n.bk-capa{background:linear-gradient(120deg,#14204A 0%,#22367A 100%);color:#fff;border-radius:16px;padding:22px 26px;display:grid;grid-template-columns:1.4fr 1fr;gap:22px}\n.bk-eyebrow{font-size:15.5px;letter-spacing:2.5px;text-transform:uppercase;opacity:.75}\n.bk-capa h1{font-size:32.5px;line-height:1.15;margin:4px 0 10px;color:#fff;text-wrap:balance}\n.bk-chips{display:flex;flex-wrap:wrap;gap:6px}.bk-chip{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:2px 10px;font-size:16.5px}\n.bk-periodo{margin-top:12px;font-size:17px;background:rgba(255,255,255,.1);border-radius:8px;padding:6px 10px}\n.bk-ficha{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;font-size:18px;align-content:start;margin:0}.bk-ficha dt{opacity:.7}.bk-ficha dd{font-weight:600;margin:0}\n.bk-card{background:#fff;border:1px solid #E3E8F2;border-radius:14px}.bk-sec{padding:18px 20px}\n.bk-sec h2{font-size:22.5px;color:#14204A;display:flex;align-items:baseline;gap:10px;margin:0 0 10px}.bk-sec h2 .sub{font-size:17px;color:#24324D;font-weight:500}\n.bk-lead{font-size:20.5px;line-height:1.65;margin:0}.bk-lead b,.bk-texto b{color:#14204A}\n.bk-kpis{display:grid;grid-template-columns:repeat(6,1fr);gap:10px;margin-top:14px}\n.bk-kpi{border:1px solid #E3E8F2;border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}\n.bk-kpi .l{font-size:15px;letter-spacing:1px;text-transform:uppercase;color:#24324D;font-weight:700}.bk-kpi .v{font-size:28.5px;font-weight:700;font-variant-numeric:tabular-nums}.bk-kpi .s{font-size:16.5px;color:#24324D}\n.bk-kpi.bad .v{color:#B42318}.bk-kpi.ok .v{color:#0B7A6C}.bk-kpi.warn .v{color:#9A5B00}.bk-spark{max-width:140px;margin-top:4px}\n.bk-prior{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}.bk-prior>div{border-radius:12px;padding:12px 14px;background:#EEF2FA}\n.bk-prior h3{font-size:18.5px;color:#14204A;margin:0 0 4px}.bk-prior p{font-size:18px;color:#334155;margin:0}.bk-prior .rank{font-size:15.5px;font-weight:700;color:#E5484D;letter-spacing:1px}\n.bk-g2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.bk-g3{display:grid;grid-template-columns:1.5fr 1fr;gap:14px}\n.bk-chart{border:1px solid #E3E8F2;border-radius:12px;padding:12px 14px}.bk-chart h4{font-size:18px;color:#14204A;margin:0 0 2px}.bk-chart .cap{font-size:16.5px;color:#24324D;margin-bottom:6px}\n.bk-leg{display:flex;flex-wrap:wrap;gap:10px;font-size:15.5px;color:#24324D;margin-top:4px}.bk-leg i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}\n.bk-texto{font-size:19px;line-height:1.65;color:#1E293B;margin:12px 0 0}\n.bk-acum{display:flex;flex-direction:column;gap:10px}.bk-acum div{background:#EEF2FA;border-radius:12px;padding:12px 14px}\n.bk-acum .l{font-size:15px;letter-spacing:1px;text-transform:uppercase;color:#24324D;font-weight:700;display:block}.bk-acum b{display:block;font-size:31px;color:#B42318;font-variant-numeric:tabular-nums}.bk-acum span{font-size:17px;color:#334155}\n.bk-ferias{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}.bk-ferias div{background:#EEF2FA;border-radius:10px;padding:10px 12px}\n.bk-ferias b{font-size:25.5px;color:#14204A;display:block}.bk-ferias span{font-size:16.5px;color:#24324D}\n.bk-cat h3{font-size:18.5px;letter-spacing:1.5px;text-transform:uppercase;color:#24324D;margin:14px 0 8px}\n.bk-inds{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}\n.bk-ind{border:1px solid #E3E8F2;border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;border-left:4px solid #E3E8F2}\n.bk-ind.wide{grid-column:1/-1}.bk-ind.ok{border-left-color:#12A594}.bk-ind.bad{border-left-color:#E5484D}.bk-ind.na{border-left-color:#C5CEDC}\n.bk-ind .top{display:flex;align-items:center;gap:8px}.bk-ind .nome{font-weight:700;color:#14204A;font-size:19px}.bk-ind .id{font-size:15.5px;color:#24324D;font-weight:600}\n.bk-pill{margin-left:auto;font-size:15px;font-weight:700;border-radius:999px;padding:2px 9px;letter-spacing:.4px;white-space:nowrap}\n.bk-pill.ok{background:#E3F6F2;color:#0B7A6C}.bk-pill.bad{background:#FDE8E8;color:#B42318}.bk-pill.na{background:#EEF1F6;color:#24324D}\n.bk-ind .val{font-size:18px;color:#334155;font-variant-numeric:tabular-nums}\n.bk-strip{display:flex;gap:3px;align-items:center}.bk-strip span{width:20px;height:8px;border-radius:2px;background:#E6EAF1}\n.bk-strip span.ok{background:#12A594}.bk-strip span.bad{background:#E5484D}.bk-strip span.na{background:#CBD3E0}.bk-strip em{font-style:normal;font-size:15px;color:#24324D;margin-left:6px}\n.bk-ind .bl{font-size:18px;line-height:1.55;color:#1E293B}.bk-ind .bl strong{color:#14204A;font-size:15.5px;letter-spacing:.8px;text-transform:uppercase;display:block;margin-bottom:1px}\n.bk-ind .bl.cam strong{color:#12A594}.bk-ind.bad .bl.cam strong{color:#E5484D}\n.bk-ind .duo{display:grid;grid-template-columns:1.3fr 1fr;gap:14px;align-items:start}.bk-ind .duo .txts{display:flex;flex-direction:column;gap:8px}\n.bk-orc{border:2px solid #14204A;border-radius:14px;background:linear-gradient(180deg,#F5F7FD,#FFFFFF)}\n.bk-orc .tag{display:inline-block;background:#14204A;color:#fff;font-size:15px;letter-spacing:1.5px;text-transform:uppercase;border-radius:999px;padding:2px 10px;margin-bottom:6px}\n.bk-orcgrid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-top:10px}.bk-orci{border:1px solid #E3E8F2;border-radius:10px;padding:10px 12px;background:#fff}\n.bk-orci h4{font-size:18px;color:#14204A;display:flex;justify-content:space-between;gap:8px;margin:0}.bk-orci h4 span{font-variant-numeric:tabular-nums;color:#B42318;text-align:right}.bk-orci p{font-size:18px;color:#334155;margin:3px 0 0}\n.bk-fontes{font-size:15.5px;color:#24324D;padding:4px}\n.bk-modal{position:fixed;inset:0;background:rgba(11,26,58,.6);z-index:99999999;display:flex;align-items:flex-start;justify-content:center;padding-top:80px}\n.bk-modal-box{background:#fff;border-radius:14px;padding:20px 22px;width:420px;max-width:92vw;font-family:'Segoe UI',Arial,sans-serif}\n.bk-modal-box h3{margin:0 0 6px;color:#14204A}.bk-modal-box p{margin:0 0 12px;color:#334155;font-size:18.5px}\n.bk-modal-box input{width:100%;box-sizing:border-box;border:1px solid #CBD5E1;border-radius:8px;padding:8px 10px;font:inherit}\n.bk-modal-bt{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}\n@media (max-width:900px){.bk-capa,.bk-g2,.bk-g3,.bk-inds,.bk-orcgrid,.bk-prior,.bk-ind .duo{grid-template-columns:1fr}.bk-kpis{grid-template-columns:repeat(2,1fr)}.bk-ferias{grid-template-columns:1fr}}";
  CSS += "\n.bk-dd{position:relative;display:flex;align-items:center;gap:6px}\n.bk-dd-rot{color:#24324D;font-size:17px}\n.bk-dd-btn{min-width:340px;max-width:460px;text-align:left;border:1px solid #CBD5E1;border-radius:8px;padding:7px 30px 7px 10px;background:#fff;font:inherit;font-weight:600;color:#0F172A;cursor:pointer;position:relative;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.bk-dd-btn:after{content:'';position:absolute;right:11px;top:50%;margin-top:-2px;border:5px solid transparent;border-top-color:#24324D}\n.bk-dd-btn:focus-visible{outline:2px solid #1F6FD1;outline-offset:2px}\n.bk-dd-pan{position:absolute;top:100%;left:22px;margin-top:4px;z-index:2000;background:#fff;border:1px solid #CBD5E1;border-radius:10px;box-shadow:0 10px 28px rgba(20,32,74,.18);width:440px;max-width:90vw;max-height:380px;flex-direction:column;overflow:hidden}\n.bk-dd-pan input{border:0;border-bottom:1px solid #E3E8F2;padding:9px 12px;font:inherit;outline:none}\n.bk-dd-lista{overflow:auto;padding:4px}\n.bk-dd-it{display:block;width:100%;text-align:left;border:0;background:none;padding:6px 10px;border-radius:6px;font:inherit;color:#0F172A;cursor:pointer}\n.bk-dd-it:hover,.bk-dd-it:focus-visible{background:#EEF2FA;outline:none}.bk-dd-it.on{background:#14204A;color:#fff}\n.bk-dd-vazio{padding:10px;color:#24324D;margin:0}\n.bk-dica{font-size:17px;color:#24324D;margin-top:-6px}";
  CSS += "\n.rl{background:#fff;border:1px solid #E3E8F2;border-radius:14px;padding:34px 44px;max-width:1080px;margin:0 auto;color:#1E293B;width:100%;box-sizing:border-box}\n.rl-capa{border-bottom:3px solid #14204A;padding-bottom:18px;margin-bottom:18px}\n.rl-capa-top{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;font-size:15.5px;letter-spacing:2px;text-transform:uppercase;color:#24324D}\n.rl-tag{color:#14204A;font-weight:700}\n.rl-capa h1{font-size:37.5px;color:#14204A;margin:8px 0 10px;line-height:1.15;text-wrap:balance}\n.rl-ficha{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:18px;color:#334155}\n.rl-manchete{font-size:27px!important;line-height:1.45!important;color:#0F172A;margin:16px 0 0!important;font-weight:600;border-left:4px solid #E5484D;padding-left:14px}\n.rl-nums{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:4px 0 8px}\n.rl-nums-g{background:#F5F7FD;border-radius:12px;padding:12px 14px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}\n.rl-nums-g h3{grid-column:1/-1;margin:0;font-size:15.5px;letter-spacing:1.5px;text-transform:uppercase;color:#24324D}\n.rl-num .l{display:block;font-size:15.5px;color:#24324D;font-weight:700}.rl-num .v{display:block;font-size:24px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}.rl-num .s{font-size:16.5px;color:#24324D}\n.rl-num.ok .v{color:#0B7A6C}.rl-num.bad .v{color:#B42318}\n.rl-cap{margin-top:26px}\n.rl-cap h2{font-size:27px;color:#14204A;display:flex;align-items:center;gap:10px;margin:0 0 12px;border-bottom:1px solid #E3E8F2;padding-bottom:8px}\n.rl-cap h2 span{display:inline-flex;width:28px;height:28px;border-radius:50%;background:#14204A;color:#fff;font-size:18.5px;align-items:center;justify-content:center;flex:none}\n.rl p{font-size:20.5px;line-height:1.75;margin:0 0 12px}\n.rl p b{color:#14204A}\n.rl-fig{margin:14px 0 18px;border:1px solid #E3E8F2;border-radius:12px;padding:12px 14px}\n.rl-fig figcaption{font-size:18px;color:#14204A;margin-bottom:6px}.rl-fig figcaption span{display:block;color:#24324D;font-size:16.5px}\n.rl-duas{display:grid;grid-template-columns:1fr 1fr;gap:14px}.rl-duas .rl-fig{margin:6px 0}\n.rl-flex{display:flex;gap:16px;align-items:flex-start}.rl-lado{flex:0 0 380px}.rl-txt{flex:1;min-width:0}\n.rl-tab{overflow-x:auto}.rl-tab table{border-collapse:collapse;width:100%;font-size:18px;font-variant-numeric:tabular-nums}\n.rl-tab th{text-align:right;font-size:15.5px;color:#24324D;text-transform:uppercase;letter-spacing:.4px;padding:6px 8px;border-bottom:2px solid #E3E8F2;vertical-align:bottom}\n.rl-tab th:first-child,.rl-tab td:first-child{text-align:left}\n.rl-tab td{text-align:right;padding:6px 8px;border-bottom:1px solid #EEF1F6}\n.rl-tab td.neg{color:#B42318;font-weight:700}.rl-tab td.pos{color:#0B7A6C;font-weight:700}\n.rl .rl-nota{font-size:17px;color:#24324D;line-height:1.5;margin-top:8px}\n.rl-diag{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:6px}\n.rl-diag-c{border-radius:12px;padding:12px 14px}.rl-diag-c.ges{background:#FDF2F2;border:1px solid #F5C2C2}.rl-diag-c.orc{background:#F0F4FF;border:1px solid #C7D3F3}\n.rl-diag-c h4{margin:0 0 8px;font-size:17px;letter-spacing:1px;text-transform:uppercase;color:#14204A}\n.rl-diag-c ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:10px}\n.rl-diag-c li{font-size:18.5px;line-height:1.55;color:#334155}\n.rl-li-t{display:flex;justify-content:space-between;gap:8px}.rl-li-t b{color:#14204A}.rl-li-t span{font-weight:700;color:#B42318;white-space:nowrap}\n.rl-plano{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:10px}\n.rl-plano li{font-size:20px;line-height:1.6}.rl-plano li b{color:#14204A;display:block}.rl-plano li span{display:block;color:#334155}.rl-plano li em{font-style:normal;font-size:17px;color:#24324D}\n.rl-orc{border:2px solid #14204A;border-radius:14px;padding:16px 18px;background:linear-gradient(180deg,#F5F7FD,#fff)}\n.rl-alerta{background:#FFF6E5;border:1px solid #F0C36D;border-left:5px solid #E08A0B;border-radius:10px;padding:10px 14px;margin:0 0 14px;font-size:19px;line-height:1.55;color:#5C3D00}.rl-alerta b{display:block;color:#7A4B00;margin-bottom:2px}\n.rl .rl-veredito{font-size:21.5px;font-weight:600;color:#14204A;border-left:4px solid #14204A;padding-left:12px}\n.rl-anexo .bk-strip em{display:none}.rl-anexo td{vertical-align:middle}.rl-cx{text-align:left!important;font-size:16.5px;color:#334155;max-width:420px}\n@media (max-width:900px){.rl{padding:18px}.rl-nums,.rl-duas,.rl-diag{grid-template-columns:1fr}.rl-nums-g{grid-template-columns:1fr 1fr}.rl-flex{flex-direction:column}.rl-lado{flex:none;width:100%}}";
  CSS += "\n.rl{background:transparent;border:0;padding:0;display:flex;flex-direction:column;gap:16px}\n.rl-capa{background:linear-gradient(120deg,#14204A 0%,#22367A 70%,#2B4A9A 100%);color:#fff;border:0;border-radius:16px;padding:24px 30px;margin:0;box-shadow:0 6px 18px rgba(20,32,74,.18)}\n.rl-capa-top{color:rgba(255,255,255,.75)}.rl-capa .rl-tag{color:#fff;background:rgba(255,255,255,.14);border-radius:999px;padding:3px 12px}\n.rl-capa h1{color:#fff}.rl-capa .rl-ficha{color:rgba(255,255,255,.88)}.rl-capa .rl-ficha span{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:4px 10px}.rl-capa .rl-ficha b{color:#fff}\n.rl-capa .rl-alerta{background:rgba(255,246,229,.97)}\n.rl-nums{margin:0}\n.rl-nums-g{background:#fff;border:1px solid #DCE3F0;box-shadow:0 2px 8px rgba(20,32,74,.06)}\n.rl-nums-g h3{color:#14204A}\n.rl-num{border-radius:10px;padding:8px 10px;background:#F3F6FC;border-top:3px solid #9AA8C7}.rl-num.ok{background:#E9F7F3;border-top-color:#12A594}.rl-num.bad{background:#FDEEEE;border-top-color:#E5484D}\n.rl-cap{margin:0;background:#fff;border:1px solid #DCE3F0;border-radius:14px;padding:0 24px 18px;box-shadow:0 2px 8px rgba(20,32,74,.06);overflow:hidden}\n.rl-cap h2{background:linear-gradient(90deg,#EEF2FA,#F7F9FD);margin:0 -24px 16px;padding:12px 24px;border-bottom:2px solid #14204A;font-size:25.5px}\n.rl-cap h2 span{background:#E5484D}\n.rl-fig{background:#FAFBFE;border-color:#DCE3F0}\n.rl-fig figcaption b{color:#E5484D}\n.rl-tab th{background:#14204A;color:#fff;border-bottom:0;padding:8px}\n.rl-tab tbody tr:nth-child(even) td{background:#F5F7FC}\n.rl-tab tbody tr:hover td{background:#EAF0FB}\n.rl-plano{list-style:none;padding:0;counter-reset:pl}\n.rl-plano li{counter-increment:pl;background:#F3F6FC;border:1px solid #DCE3F0;border-left:4px solid #22367A;border-radius:10px;padding:10px 14px 10px 46px;position:relative}\n.rl-plano li::before{content:counter(pl);position:absolute;left:12px;top:10px;width:24px;height:24px;border-radius:50%;background:#22367A;color:#fff;font-size:17px;font-weight:700;display:flex;align-items:center;justify-content:center}\n.rl-orc{background:linear-gradient(180deg,#EEF2FA,#fff);border:2px solid #14204A}\n.rl-orc h2{background:#14204A;color:#fff;border-bottom:0}.rl-orc h2 span{background:#fff;color:#14204A}\n.rl .bk-orci{background:#F7F9FD;border-color:#DCE3F0;border-top:3px solid #22367A}\n.rl-diag-c.ges{border-top:3px solid #E5484D}.rl-diag-c.orc{border-top:3px solid #22367A}\n.rl .bk-fontes{background:#fff;border:1px solid #DCE3F0;border-radius:10px;padding:10px 14px}\n@media (max-width:700px){.rl-cap{padding:0 14px 14px}.rl-cap h2{margin:0 -14px 12px;padding:10px 14px}.rl-capa{padding:18px}}";
  CSS += "\n.bk-wrap{max-width:none}\n.rl{max-width:none;width:100%}\n.rl-fig svg,.bk-chart svg{max-height:420px}\n.rl-duas .rl-fig svg{max-height:360px}\n.rl-lado{flex-basis:440px}\n@media (min-width:1500px){.rl-cap{padding:0 32px 22px}.rl-cap h2{margin:0 -32px 16px;padding:12px 32px}}";
  CSS += "\n.rl-duas-txt{align-items:start}.rl-duas-txt .rl-txt p:first-child{margin-top:6px}\n.rl-tab-txt th,.rl-tab-txt td{text-align:left;vertical-align:top}\n.rl-tab-txt2 th:nth-child(2),.rl-tab-txt2 td:nth-child(2){text-align:left}\n.rl-qfer{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}.rl-qfer .rl-num .v{font-size:31px}\n.rl-tab td{white-space:nowrap}.rl-tab td:first-child,.rl-tab td.rl-cx,.rl-tab-txt td,.rl-tab-txt2 td:nth-child(2){white-space:normal}.rl-tab-txt td .bk-pill{white-space:nowrap}\n.rl-cap .rl-flex .rl-lado{flex-basis:46%}\n.rl-nota-caixa{background:#F3F6FC;border:1px dashed #C5CEDC;border-radius:10px;padding:10px 14px}\n@media (min-width:1100px){.rl-plano{display:grid;grid-template-columns:1fr 1fr;gap:10px}}\n@media (max-width:900px){.rl-qfer{grid-template-columns:1fr}}";
  CSS += "\n.rl-sub{font-size:22.5px;font-weight:700;color:#14204A;margin:26px 0 10px;padding-top:16px;border-top:1px solid #E3E8F2}.rl-cap>.rl-sub:first-of-type{border-top:0;padding-top:0;margin-top:8px}.rl-pos .bk-orci h4{color:#0B6E4F}";
  CSS += ".rl-nota-enc{font-size:16.5px;color:#24324D;margin:6px 2px 0;line-height:1.5}";
  CSS += ".rl-tab small.rl-v{display:block;font-size:15px;color:#24324D;font-weight:600;line-height:1.2}.rl-coer td{vertical-align:top}.rl-coer td .bk-pill{margin-left:0}.rl-coer td:last-child{white-space:normal;min-width:180px;text-align:left}.rl-coer th,.rl-coer td{padding-left:6px;padding-right:6px}.rl-coer small.rl-vn{display:block;font-size:15.5px;color:#334155;line-height:1.35;margin-top:3px}";
  CSS += ".bk-orct{width:100%;border-collapse:collapse;margin:10px 0 4px;font-size:19px;line-height:1.5;table-layout:fixed}.bk-orct th{background:#D9DDE3;color:#1B2430;text-align:left;padding:6px 8px;border:1px solid #C3CBD5}.bk-orct td{padding:6px 8px;border:1px solid #C3CBD5;vertical-align:top}.bk-orct td:nth-child(2){font-variant-numeric:tabular-nums}.bk-orct th{font-size:16.5px}.bk-orct td .bk-pill{white-space:nowrap}";
  CSS += "\n.rl-num.gok{background:#E9F7F3;border-top-color:#12A594}.rl-num.gbad{background:#FDEEEE;border-top-color:#E5484D}" +
    "\n.rl-grupo{display:flex;flex-direction:column;gap:16px}" +
    "\n.rl-parte{background:linear-gradient(120deg,#14204A 0%,#22367A 70%,#2B4A9A 100%);color:#fff;border-radius:16px;padding:20px 30px;box-shadow:0 6px 18px rgba(20,32,74,.18);break-inside:avoid;break-after:avoid}" +
    "\n.rl-parte .t{display:block;font-size:15.5px;letter-spacing:2px;text-transform:uppercase;color:rgba(255,255,255,.92)}.rl-parte h1{margin:6px 0 0;font-size:33px;line-height:1.15;color:#fff}.rl .rl-parte p{color:#fff!important;margin:6px 0 0!important;font-size:18px!important;line-height:1.5!important}" +
    "\n.ges-os{border:1px solid #DCE3F0;border-radius:12px;padding:12px 16px;margin:10px 0;background:#fff;break-inside:avoid}" +
    "\n.ges-os-h{display:grid;grid-template-columns:minmax(260px,1.1fr) minmax(260px,1.3fr) minmax(220px,1fr);gap:6px 16px;align-items:start}" +
    "\n.ges-os-n{font-size:18px;color:#14204A}.ges-os-n small{display:block;font-size:15px;color:#475569;margin-top:2px}" +
    "\n.ges-os-v{font-size:17px;color:#1E293B;font-variant-numeric:tabular-nums;line-height:1.5}.ges-os-c{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}" +
    "\n.ges-chip{display:inline-block;border-radius:999px;padding:3px 12px;font-size:15px;font-weight:700;color:#14204A;background:#EEF2FA;border:1px solid #C7D3F3;white-space:nowrap;margin:1px 0}" +
    "\n.ges-chip.bom{background:#E3F5EF;border-color:#9ED9C6}.ges-chip.ruim{background:#FDE7E7;border-color:#F3B4B4}.ges-chip.ate{background:#FFF3D6;border-color:#F0C36D}" +
    "\n.ges-com{margin-top:10px;border-left:3px solid #9AA8C7;padding:2px 0 2px 12px}.ges-com b{display:block;font-size:14.5px;color:#475569;text-transform:uppercase;letter-spacing:.4px}" +
    "\n.rl .ges-com p{margin:3px 0 0!important;font-size:17px!important;line-height:1.55!important;white-space:pre-line;color:#1E293B}.ges-com.vazio{font-size:16px;color:#64748B;font-style:italic}" +
    "\n.ges-rec{margin-top:8px;font-size:16px;color:#334155}" +
    "\n.rl-tab.ges-gr tbody tr td.s{text-align:center;font-weight:700;min-width:34px}.rl-tab.ges-gr tbody tr td.ok{background:#E3F5EF;color:#0B5B4F}.rl-tab.ges-gr tbody tr td.no{background:#FDE7E7;color:#7A1F1F}.rl-tab.ges-gr tbody tr td.ne{background:#F8FAFC;color:#94A3B8}" +
    "\n@media (max-width:1000px){.ges-os-h{grid-template-columns:1fr}.ges-os-c{justify-content:flex-start}}";
  CSS += "/* 18/11/2026: leitura em tela compartilhada (Teams) */\n#tabBook{color:#0F172A}.bk-wrap{line-height:1.6}\n.bk-eyebrow,.bk-ficha dt,.rl-capa-top{opacity:1!important;color:rgba(255,255,255,.95)!important}.rl-capa-top .rl-tag{color:#fff}\n.bk-kpis{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}.bk-kpi{padding:14px 16px}.bk-kpi .v,.rl-num .v,.bk-acum b,.bk-ferias b{white-space:nowrap}\n.rl-capa .rl-nota,.rl-capa p{color:#fff!important}.rl-capa .rl-nota b{color:#FFE7A3}.bk-capa,.bk-capa *{color:#fff}.rl-num{padding:12px 14px}\n.rl-tab table{font-size:16.5px}.rl-tab th{padding:12px 10px}.rl-tab td{padding:11px 10px}.rl p{line-height:1.7}.rl-plano li{line-height:1.6}\n.bk-ind{padding:16px 18px}.bk-strip span{width:26px;height:11px}.bk-pill{padding:3px 12px}\n.rl-cap{padding:0 30px 24px}.rl-cap h2{margin:0 -30px 18px;padding:14px 30px}.rl-cap h2 span{width:36px;height:36px}\n.rl-fig svg,.bk-chart svg{max-height:560px}.rl-duas .rl-fig svg{max-height:560px}";
  CSS += "\n.rl-farol{background:#FDECEC;border-color:#F3B4B4;border-left-color:#B42318;color:#5F1610}.rl-farol b{color:#B42318}";   // 02/12: farol do executivo desatualizado
  CSS += " .bk-neg{color:#B42318!important;display:inline!important;margin:0!important;padding:0!important}";   // 05/12/2026: negativo sempre em vermelho (pintarNeg)
  // 05/12/2026 (usuario): valor positivo na cor normal; acima/abaixo da referencia vai no fundo da celula ou do cartao
  CSS += " .rl-num.ok .v,.rl-num.bad .v,.bk-kpi.ok .v,.bk-kpi.bad .v,.bk-kpi.warn .v{color:inherit}.bk-kpi.ok{background:#E9F7F3}.bk-kpi.bad{background:#FDEEEE}.bk-kpi.warn{background:#FFF6E5}" +
    ".rl-tab td.neg,.rl-tab td.pos{color:inherit}.rl-tab tbody tr td.neg{background:#FDEEEE!important}.rl-tab tbody tr td.pos{background:#E9F7F3!important}" +
    ".rl-li-t span,.bk-orci h4 span{color:inherit}.bk-acum b{color:#14204A}.pa-acima{background:#FBE7E8;border-radius:6px;padding:0 6px}" +
    ".rl-num .d{display:block;font-size:16.5px;font-weight:700;margin-top:3px}.rl-num .d.up{color:#0B7A6C}.rl-num .d.dn{color:#B42318}" +
    ".rl-nums-fcst .rl-num .v{font-size:28px}.rl-nums-fcst,.rl-nums-meta{grid-template-columns:1fr}.rl-nums-fcst .rl-nums-g{grid-template-columns:repeat(3,1fr)}.rl-nums-meta .rl-nums-g{grid-template-columns:repeat(2,1fr)}";
  (function () { var s = document.createElement("style"); s.id = "bkCss"; s.textContent = CSS; document.head.appendChild(s); })();

  var st = { nivel: "os", vista: "pauta", sel: { os: "", ger: "", sup: "" }, linhas: { os: null, ger: null, sup: null, dir: null }, carregando: false, msg: "" };

  // ------------------------------------------------------------------ utilidades
  function el(id) { return document.getElementById(id); }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function rico(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function fmt(v, d) { if (v == null || isNaN(v)) return "–"; return Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  // R$ 1.500.000 (sem centavos a partir de mil) | R$ 850,00 (com centavos abaixo de mil) | negativo entre parenteses
  function moeda(v) { if (v == null || isNaN(v)) return "–"; var a = Math.abs(v), t = a >= 1000 ? fmt(a, 0) : fmt(a, 2); return v < 0 ? "R$ (" + t + ")" : "R$ " + t; }
  function brl(v) { return moeda(v); }
  function mi(v) { return moeda(v); }
  function miAntigo(v) { if (v == null) return "–"; var a = Math.abs(v); var s = a >= 1e6 ? fmt(a / 1e6, 2) + " mi" : fmt(a / 1e3) + " mil"; return v < 0 ? "(" + s + ")" : s; }
  function pct(v, d) { return v == null || isNaN(v) ? "–" : fmt(v * 100, d == null ? 2 : d) + "%"; }
  function chave(k) { var m = String(k).match(/\[([^\]]+)\]$/); return m ? m[1] : k; }
  function norm(rows) { return (rows || []).map(function (r) { var o = {}; Object.keys(r).forEach(function (k) { o[chave(k)] = r[k]; }); return o; }); }
  function params() { return new URLSearchParams(window.location.search); }
  function osAtiva() {
    var c = A.extractPrimaryOSCode ? A.extractPrimaryOSCode(params().get("SelectedOS") || "") : "";
    return /^[A-Z]\d{5}$/.test(String(c || "")) ? c : "";
  }
  function anoAtivo() { return parseInt(params().get("SelectedAno"), 10) || new Date().getFullYear(); }
  function mesAtivo() { return A.getMonthNumberFromParams ? A.getMonthNumberFromParams(params()) : 0; }
  function master() { return !!window.isMaster; }
  function toast(t) { if (A.showToast) A.showToast(t); }
  function hier() { try { return A.carregarHierarquiaOS ? A.carregarHierarquiaOS() : {}; } catch (e) { return {}; } }
  function niceMax(v) { if (!(v > 0)) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))); var n = v / p; var s = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10; return s * p; }

  // ------------------------------------------------------------------ leitura do SharePoint
  async function lerNivel(nivel, forcar) {
    if (st.linhas[nivel] && !forcar) return st.linhas[nivel];
    var ano = nivel === "os" ? ANO_OS : nivel === "ger" ? ANO_GER : nivel === "dir" ? ANO_DIR : ANO_SUP;
    var pref = nivel === "os" ? "BOOK_OS " : nivel === "ger" ? "BOOK_GER " : nivel === "dir" ? "BOOK_DIR " : "BOOK_SUP ";
    var mapa = {};
    var linhas = await A.tab5Post(window.FLOW_LER_SNAPSHOT_URL, { ano: ano });
    for (var i = 0; i < (linhas || []).length; i++) {
      var l = linhas[i];
      var tit = String(l && l.titulo || "");
      if (tit.indexOf(pref) !== 0 || !l.dados) continue;
      var k = tit.slice(pref.length).trim().toUpperCase();
      var id = parseInt(l.id, 10) || 0;
      if (mapa[k] && mapa[k].id >= id) continue;
      var d = null;
      try { d = JSON.parse(await descompactar(String(l.dados))); } catch (e) { continue; }
      mapa[k] = { id: id, d: d, em: String(l.atualizadoEm || l.geradoEm || "") };
    }
    st.linhas[nivel] = mapa;
    return mapa;
  }

  // 30/11/2026: com o resumo por orcamento flexivel e os fatos do Orcamento, books de OS passaram de 60.000
  // caracteres (limite da coluna Dados) e a gravacao falhou. Primeiro tira o ruido de ponto flutuante
  // (16202284.090000002 -> 16202284.09; |x| < 100 fica com 6 algarismos significativos, nada visivel muda).
  // Se ainda passar, grava em gzip+base64 com o prefixo GZ1: -- so lerNivel le os books, e ele descompacta.
  function enxugar(k, v) {
    if (typeof v === "number" && isFinite(v) && v % 1 !== 0) return Math.abs(v) >= 100 ? Math.round(v * 100) / 100 : Number(v.toPrecision(6));
    return v;
  }
  async function compactar(txt) {
    if (typeof CompressionStream === "undefined") return txt;
    var buf = await new Response(new Blob([txt]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
    var b = new Uint8Array(buf), s = "";
    for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return "GZ1:" + btoa(s);
  }
  async function descompactar(txt) {
    if (txt.indexOf("GZ1:") !== 0) return txt;
    var bin = atob(txt.slice(4)), b = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
    return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  }

  async function gravar(nivel, k, dados) {
    var mapa = await lerNivel(nivel, true);
    var reg = mapa[k] || { id: 0 };
    var ano = nivel === "os" ? ANO_OS : nivel === "ger" ? ANO_GER : nivel === "dir" ? ANO_DIR : ANO_SUP;
    var pref = nivel === "os" ? "BOOK_OS " : nivel === "ger" ? "BOOK_GER " : nivel === "dir" ? "BOOK_DIR " : "BOOK_SUP ";
    var s = A.sessaoAcesso ? A.sessaoAcesso() : null;
    var corpo = JSON.stringify(dados, enxugar);
    if (corpo.length > 60000) corpo = await compactar(corpo);
    if (corpo.length > 60000) throw new Error("O book ficou grande demais para gravar (" + corpo.length + " caracteres).");
    var r = await fetch(window.FLOW_GRAVAR_SNAPSHOT_URL, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: reg.id || 0, titulo: pref + k, ano: ano, mes: dados.mes || 1, dados: corpo, geradoPor: s ? s.login : "" })
    });
    if (!(r.ok || r.status === 202)) throw new Error("O SharePoint recusou a gravação (" + r.status + ").");
    await lerNivel(nivel, true);
    return true;
  }

  // ------------------------------------------------------------------ token e fluxo
  function pedirSenha(login) {
    return new Promise(function (resolve) {
      var f = document.createElement("div");
      f.className = "bk-modal";
      f.innerHTML = '<div class="bk-modal-box"><h3>Confirme sua senha</h3><p>O book lê dados de RH e da Receita Ideal, liberados só para o Máster. Usuário: <b>' + esc(login) +
        '</b></p><input type="password" id="bkSenha" autocomplete="current-password" placeholder="Senha"><div class="bk-modal-bt"><button type="button" id="bkSenhaCancelar" class="bk-bt sec">Cancelar</button><button type="button" id="bkSenhaOk" class="bk-bt">Confirmar</button></div></div>';
      document.body.appendChild(f);
      var inp = el("bkSenha"); setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
      function fim(v) { try { document.body.removeChild(f); } catch (e) {} resolve(v); }
      el("bkSenhaCancelar").onclick = function () { fim(""); };
      el("bkSenhaOk").onclick = function () { fim(inp.value || ""); };
      inp.onkeydown = function (ev) { if (ev.key === "Enter") fim(inp.value || ""); };
    });
  }
  async function obterToken() {
    var s = A.sessaoAcesso ? A.sessaoAcesso() : null;
    if (!s || !s.login) throw new Error("Entre como Máster para gerar o book.");
    var cands = [window._NPE_TOKEN_BOOK, window._NPE_TOKEN_AGENTE];
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      if (c && c.login === s.login && c.token && (Date.now() - c.ts) < 3 * 3600 * 1000) return { login: s.login, token: c.token };
    }
    var senha = await pedirSenha(s.login);
    if (!senha) throw new Error("Geração cancelada.");
    var a = await A.autenticarAcesso(s.login, senha);
    if (!a.ok || String(a.token || "").length !== 64) throw new Error(a.erro || "Acesso não confirmado.");
    window._NPE_TOKEN_BOOK = { login: s.login, token: a.token, ts: Date.now() };
    return { login: s.login, token: a.token };
  }
  // URL do NPE-Ler-Dados-Book: padrao no codigo (o fluxo so responde com o token de sessao de Master/Proprietario);
  // a gravada no navegador, se houver, tem prioridade.
  var URL_FLUXO_PADRAO = "https://defaultdff5d80f6e7141999a3fbf5dc8891d.18.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/09/workflows/a6f581cd6acb433f94e2ac3155fc0665/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=4Y51GJvXSLzYC0O-GMj_Ni9zwIc1F01sTImr61VOHS4";
  function urlFluxo() { return String((A.lerConfigIA ? A.lerConfigIA("npe_flow_ler_dados_book_url", "") : "") || URL_FLUXO_PADRAO).trim(); }
  function temChaveIA() {
    var c = String((A.lerConfigIA && A.lerConfigIA("npe_claude_api_key", "")) || ""), g = String((A.lerConfigIA && A.lerConfigIA("npe_gemini_api_key", "")) || "");
    return c.trim().length >= 20 || g.trim().length >= 20;
  }
  // Sem chave de IA no navegador, o book e gerado pelo agente da nuvem (mesmo fluxo do "Fechar o mes com IA").
  // 17/11/2026 (usuario): o agente gera para o MES DO FILTRO (fechado ou nao), nao o ultimo mes fechado.
  async function pedirAoAgente(os, etapas, mes) {
    var url = A.urlIniciarAgente ? A.urlIniciarAgente() : "";
    if (url.indexOf("https://") !== 0) throw new Error("O fluxo NPE-Iniciar-Agente nao esta configurado.");
    var tk = await obterToken();
    var r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: tk.login, token: tk.token, etapas: etapas || "aba6", ano: String(anoAtivo()), mes: String(mes || mesAtivo() || ""), gravar: true, refazer: true, permitir_mes_fechado: false, os: os || "" }) });
    var j = null; try { j = await r.json(); } catch (e) {}
    if (r.status === 401) { window._NPE_TOKEN_BOOK = null; throw new Error("Sem permiss\u00e3o para acionar o agente."); }
    if (!(r.ok && j && j.ok === true)) throw new Error("O GitHub recusou o pedido (c\u00f3digo " + ((j && j.status) || r.status) + ").");
    return true;
  }
  // Quem respondeu pela OS em cada periodo do ano: cada vigencia vale ate o mes anterior a proxima.
  function mesAnt(am) { var a = Math.floor(am / 100), m = am % 100; return m === 1 ? (a - 1) * 100 + 12 : am - 1; }
  function rotMes(am) { return MES[am % 100] + "/" + String(Math.floor(am / 100)).slice(2); }
  function linhaTempo(resp, tipo, os, ano, mes) {
    var ini = ano * 100 + 1, fim = ano * 100 + mes;
    var xs = (resp || []).filter(function (r) { return r.tipo === tipo && r.os === os && r.vig; }).sort(function (a, b) { return a.vig - b.vig; });
    var out = [];
    xs.forEach(function (r, i) {
      var de = r.vig, ate = i + 1 < xs.length ? mesAnt(xs[i + 1].vig) : fim;
      if (ate < ini || de > fim) return;
      de = Math.max(de, ini); ate = Math.min(ate, fim);
      if (out.length && out[out.length - 1].nome === r.nome) { out[out.length - 1].ate = ate; return; }
      out.push({ nome: r.nome, de: de, ate: ate });
    });
    return out;
  }
  function txtLinha(lt, atual) {
    if (!lt || !lt.length) return atual || "–";
    if (lt.length === 1) return lt[0].nome;
    return lt.map(function (x, i) { return x.nome + (i === lt.length - 1 ? " (desde " + rotMes(x.de) + ")" : " (" + rotMes(x.de) + " a " + rotMes(x.ate) + ")"); }).join(" → ");
  }
  function historicoOS(dados, os, ano, mes) {
    return { gestor: linhaTempo(dados.resp, "RESPONSAVEL", os, ano, mes), ger: linhaTempo(dados.resp, "GERENTE_OS", os, ano, mes), sup: linhaTempo(dados.resp, "SUPERINTENDENTE_OS", os, ano, mes) };
  }
  function trocasTxt(hist) {
    var t = [];
    [["gestor", "Gestor do contrato"], ["ger", "Gerente"], ["sup", "Superintendente"]].forEach(function (q) { var lt = hist && hist[q[0]]; if (lt && lt.length > 1) t.push(q[1] + ": " + txtLinha(lt)); });
    return t;
  }
  // bloco de OSs vai ao fluxo como "A|B" (o app mostra "A + B")
  function codigosBloco(rot) { return String(rot || "").split(/[|+]/).map(function (x) { return x.trim().toUpperCase(); }).filter(Boolean).join("|"); }
  // 18/11/2026: todos os GESTOR DO CONTRATO da CTT (qualquer OS, inclusive encerrada) para o cadastro de
  // responsaveis. O mesmo fluxo do book devolve as linhas "G" quando chamado sem OS (so Master/Proprietario).
  async function lerGestoresCTT() {
    var tk = await obterToken(), url = urlFluxo();
    if (url.indexOf("http") !== 0) throw new Error("fluxo NPE-Ler-Dados-Book sem URL");
    var r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ login: tk.login, token: tk.token, os: "", ano: new Date().getFullYear(), mes: 1 }) });
    if (r.status === 401) { window._NPE_TOKEN_BOOK = null; throw new Error("sessão expirada"); }
    if (!r.ok) throw new Error("o fluxo respondeu " + r.status);
    var j = await r.json(), vistos = {}, out = [];
    norm(j && j.fin).forEach(function (x) { if (x.tipo !== "G") return; var n = String(x.c || "").trim(); if (n && !vistos[n]) { vistos[n] = true; out.push(n); } });
    if (!out.length) throw new Error("o fluxo não devolveu a lista de gestores");
    return out.sort();
  }
  // 18/11/2026: % acumulada de meses assertivos (diferenca de margem real x FCST anterior dentro de +-5 p.p.).
  // O modelo as vezes devolve o mes apurado sem o acumulado (M01014 set/26: 1 mes apurado e acumulado vazio);
  // nesse caso calcula pelos meses apurados, igual a Aba 1 (computeAssertividadeAccumPct).
  // 19/11/2026: tolerancia da assertividade vem da tabela de metas (TOL_ASSERTIV_MARGEM; padrao 5,40 p.p.)
  function tolAssert() { var t = window.NPE_APP && window.NPE_APP.tol ? window.NPE_APP.tol("TOL_ASSERTIV_MARGEM", 0.054) : 0.054; return Math.abs(t) * 100; }
  function tolAssertTxt() { return tolAssert().toFixed(2).replace(".", ","); }
  // 19/11/2026 (usuario): a META da assertividade e 5,0 p.p.; a tolerancia (tabela de metas) vai ate 5,40.
  // Entre a meta e a tolerancia o mes conta como assertivo, mas sempre identificado como "na tolerancia".
  var META_ASSERT_PP = 5;
  function faixaAssert(v) { var a = Math.abs(v); return a <= META_ASSERT_PP + 1e-9 ? "meta" : (a <= tolAssert() + 1e-9 ? "tol" : "fora"); }
  function preencherAssertAcum(dm, ac) {
    var tol = tolAssert(), n = 0, ok = 0;
    return dm.map(function (v, i) {
      if (v != null) { n++; if (Math.abs(v) <= tol) ok++; }
      return ac[i] != null ? ac[i] : (n ? ok / n * 100 : null);
    });
  }
  function assertAcumDe(k, S) {
    if (k && k.assertAcum != null) return k.assertAcum;
    var a = S && S.assert; if (!a) return null;
    var c = preencherAssertAcum(a.dmarg, a.dmarg.map(function () { return null; }));
    return c[c.length - 1];
  }
  async function lerDadosFluxo(rotulo, ano, mes, tk, urlOpt, extra) {
    rotulo = codigosBloco(rotulo);
    var url = String(urlOpt || urlFluxo() || "").trim();
    if (url.indexOf("http") !== 0) throw new Error("Cole a URL do fluxo NPE-Ler-Dados-Book (botão ⚙ Fluxo do Book).");
    var r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ login: tk.login, token: tk.token, os: rotulo, ano: ano, mes: mes }, extra || {})) });
    if (r.status === 401) { window._NPE_TOKEN_BOOK = null; throw new Error("O fluxo recusou o acesso (sessão expirada ou perfil sem permissão)."); }
    if (!r.ok) throw new Error("O fluxo NPE-Ler-Dados-Book respondeu " + r.status + ".");
    var j = await r.json();
    if (!j || j.ok !== true) throw new Error("O fluxo não devolveu os dados.");
    // fin = contabil numa tabela so: C = conta x mes (real, executivo, FCST anterior), E = eventos da folha (CT2), M = executivo/FCST do mes
    var custos = [], evt = [], mesx = [], proj = [], projx = [], fer = null, ctt = {}, resp = [], hex = [], ferRH = null, pr = { t1: null, t2: null, t3: null, k: [] };
    var numOuNulo = function (v) { return v == null || v === "" ? null : +v; };
    norm(j.fin).forEach(function (x) {
      if (x.tipo === "C") custos.push({ "Nível": x.a, "Sub Nível I": x.b, "C.Contabil - Descricao": x.c, MesNo: x.mes, r: x.r, e: x.e, f: x.f });
      else if (x.tipo === "E") evt.push({ "C.Contábil": x.a, "Histórico de Lançamento": x.c, MesNo: x.mes, v: x.r });
      else if (x.tipo === "M") mesx.push({ MesNo: x.mes, fe: x.r, re: x.e, ff: x.f, rf: x.g });
      else if (x.tipo === "P") proj.push({ m: x.mes, efet: x.r, hht: x.e, fat: x.f, res: x.g });
      else if (x.tipo === "Q") projx.push({ m: x.mes, fe: x.r, re: x.e });
      else if (x.tipo === "R") { var partes = String(x.c || "").split("|"); resp.push({ tipo: x.a, os: String(x.b || "").toUpperCase(), nome: partes[partes.length - 1], vig: parseInt(x.mes, 10) || 0 }); }
      else if (x.tipo === "F") fer = { f30: x.r, f45: x.e, saldo: x.f, tot: x.g };
      else if (x.tipo === "X") hex.push({ m: parseInt(x.mes, 10) || 0, acima: x.r == null ? null : +x.r, pessoas: x.e == null ? null : +x.e, horas: x.f == null ? null : +x.f });
      else if (x.tipo === "Y") ferRH = { f45: x.r == null ? null : +x.r };
      else if (x.tipo === "T1" || x.tipo === "T2" || x.tipo === "T3") pr[x.tipo.toLowerCase()] = { c: x.c, r: numOuNulo(x.r), e: numOuNulo(x.e), f: numOuNulo(x.f), g: numOuNulo(x.g) };
      else if (x.tipo === "KA") pr.kAno = true;
      else if (x.tipo === "K") { var cc0 = String(x.c || "").split("|"); pr.k.push({ nivel: String(x.a || ""), conta: String(x.b || ""), sub: cc0[0], desc: cc0.slice(1).join("|"), r: +x.r || 0, e: +x.e || 0, f: numOuNulo(x.f), g: numOuNulo(x.g) }); }
      else if (x.tipo === "H") { var cc = String(x.b || "").toUpperCase(); ctt[cc] = ctt[cc] || {}; if (ctt[cc][x.a] == null) ctt[cc][x.a] = x.c == null ? "" : String(x.c); }
    });
    return { rh: norm(j.rh), ri: norm(j.ri), hist: norm(j.hist), custos: custos, evt: evt, mesx: mesx, proj: proj, projx: projx, fer: fer, ctt: ctt, resp: resp, ri2: norm(j.ri2), dir: norm(j.dir), meta: j.meta || [], hex: hex, ferRH: ferRH, pautaRaw: pr };
  }
  function configurarFluxo() {
    var f = document.createElement("div");
    f.className = "bk-modal";
    f.innerHTML = '<div class="bk-modal-box"><h3>Fluxo do Book</h3><p>Cole a URL do gatilho do fluxo <b>NPE-Ler-Dados-Book</b>. Ela fica só neste navegador.</p>' +
      '<input type="password" id="bkUrlFluxo" placeholder="https://..." value=""><p style="font-size:12px;color:#24324D">' + (urlFluxo() ? "Já existe uma URL gravada; colar outra substitui." : "Nenhuma URL gravada ainda.") +
      '</p><div class="bk-modal-bt"><button type="button" id="bkUrlCancelar" class="bk-bt sec">Fechar</button><button type="button" id="bkUrlOk" class="bk-bt">Gravar</button></div></div>';
    document.body.appendChild(f);
    function fim() { try { document.body.removeChild(f); } catch (e) {} }
    el("bkUrlCancelar").onclick = fim;
    el("bkUrlOk").onclick = function () {
      var v = String(el("bkUrlFluxo").value || "").trim();
      if (v.indexOf("https://") !== 0) { toast("URL inválida."); return; }
      A.gravarSegredoIA("npe_flow_ler_dados_book_url", v);
      toast("URL do fluxo do Book gravada neste navegador.");
      fim(); render();
    };
  }

  // ------------------------------------------------------------------ coleta da OS selecionada
  function contratoDa(os) {
    var cat = window.ACTIVE_CONTRACTS_CATALOG || [];
    for (var i = 0; i < cat.length; i++) if (A.extractPrimaryOSCode(cat[i].code) === os) return cat[i];
    return null;
  }
  function ata(os, tid, m, tipo) {
    var db = window.ATA_COMENTARIOS_DB && window.ATA_COMENTARIOS_DB[os] && window.ATA_COMENTARIOS_DB[os][String(tid)];
    if (!db) return "";
    var r = db.filter(function (x) { return x.tipo === (tipo || "PERFORMANCE") && x.mes === m; })[0];
    var t = r ? String(r.comentario || "").trim() : "";
    return t === "Sem parecer registrado" ? "" : t;
  }
  // OS sempre com a OS DESCRICAO RELACIONADA (ou a descricao do bloco), nunca so o numero.
  function nomeOS(cod, desc) {
    cod = String(cod || ""); desc = String(desc || "").trim();
    if (!desc) return cod;
    return desc.indexOf(cod) === 0 || /^[A-Z]\d{5}/.test(desc) ? desc : cod + " - " + desc;
  }
  // Troca codigos soltos (M03100) pelo nome completo, sem duplicar quando o texto ja traz a descricao.
  function expandirOSs(txt, mapa) {
    return String(txt || "").replace(/\b([A-Z]\d{5})\b(?!\s*[-–+])/g, function (cod) {
      var n = mapa[cod]; if (!n) return cod;
      return String(txt).indexOf(n) >= 0 && n.indexOf(cod) >= 0 ? cod : n;
    });
  }
  function mapaNomesOS(linhas) {
    var m = {};
    (linhas || []).forEach(function (o) {
      var n = nomeOS(o.os, o.desc);
      String(o.rot || o.os || "").split(/\s*[|+]\s*/).forEach(function (c) { if (c) m[c.trim().toUpperCase()] = n; });
      m[o.os] = n;
    });
    return m;
  }
  // Texto livre da ATA sem o cabecalho da caixa e sem os textos padrao de "vazio".
  function limparAta(t, tiraCaixa) {
    var x = String(t || "").trim();
    if (tiraCaixa) x = x.split("\n").slice(1).join(" ");
    x = x.replace(/\s+/g, " ").trim();
    return /^(sem justificativas?|sem parecer registrado|-)\.?$/i.test(x) ? "" : x;
  }
  function primeiraLinha(t) { return String(t || "").split("\n")[0].trim(); }
  var SCORE = { 1: "t1", 2: "t2", 3: "t3", 4: "t4", 5: "t5", 18: "t18", 21: "t21", 6: "t6", 7: "t7", 8: "t8", 9: "t9", 10: "t10", 11: "t11", 12: "t12", 13: "t13", 14: "t14", 15: "t15", 16: "t16", 17: "t17", 19: "t19", 20: "t20" };
  // A situacao do mes vem da CAIXA: a primeira linha do parecer gravado traz "Mes: ATENDEU / NAO ATENDEU /
  // nao avaliado", escrita pelo codigo a partir dos valores da caixa. So sem parecer cai na nota calculada.
  function statusCaixa(os, m, id) {
    var l = primeiraLinha(ata(os, id, m));
    var r = l.match(/M\u00eas:\s*(N\u00c3O ATENDEU|N\u00c3O atendeu|ATENDEU|n\u00e3o avaliado)/i);
    if (!r) return "";
    var t = r[1].toUpperCase();
    return t.indexOf("N\u00c3O AT") === 0 ? "bad" : t.indexOf("ATENDEU") === 0 ? "ok" : "na";
  }
  // 16/11/2026 (usuario): a situacao vem SEMPRE da apuracao real (o score do app com os numeros do mes),
  // nao da conclusao do parecer. O parecer e o comentario do gestor entram so como contexto para a IA;
  // a primeira linha do parecer so e usada quando o mes nao tem apuracao.
  // 07/12/2026 (usuario): no RELATORIO o #1/#2 e contra o FCST anterior do ano SEM tolerancia
  // (na Aba 1 a tolerancia continua). fatAnoExecV/resAnoExecV trazem o FCST anterior desde 07/12.
  function statusAnoSemTol(contract, m, id) {
    var md = contract && contract.monthHistory ? contract.monthHistory[m] : null;
    if (!md || typeof md.fatAnoRealV !== "number" || typeof md.fatAnoExecV !== "number" || !md.fatAnoExecV) return "";
    if (id === 1) return md.fatAnoRealV >= md.fatAnoExecV ? "ok" : "bad";
    if (typeof md.resAnoRealV !== "number" || typeof md.resAnoExecV !== "number" || !md.fatAnoRealV) return "";
    return (md.resAnoRealV / md.fatAnoRealV - md.resAnoExecV / md.fatAnoExecV) >= 0 ? "ok" : "bad";
  }
  function statusApurado(contract, m, id) {
    var sc = SCORE[id]; if (!sc) return "";
    if (id === 1 || id === 2) { var st0 = statusAnoSemTol(contract, m, id); if (st0) return st0; }
    try {
      var tp = (window.calculateOSScoreDados || window.calculateOSScore)(contract, m).topics[sc];   // 17/11: todo mes pelos valores do sistema
      if (!tp) return "";
      if (!tp.applicable) return "na";
      return tp.earned >= tp.max - 0.01 ? "ok" : "bad";
    } catch (e) { return ""; }
  }
  function statusMes(contract, m, id, os) {
    var ap = statusApurado(contract, m, id);
    if (ap) return ap;
    return os ? statusCaixa(os, m, id) : "";
  }
  // Valores apurados do indicador no mes, pela mesma funcao que monta a caixa do app (numeros do painel).
  function valorApurado(contract, m, id) {
    try {
      var md = contract && contract.monthHistory ? contract.monthHistory[m] : null;
      var tx = A.buildTopicDetailLine ? String(A.buildTopicDetailLine("t" + id, md, contract, m) || "").replace(/\s+/g, " ").trim() : "";
      // 07/12/2026: no relatorio o #1/#2 nao tem tolerancia (a Aba 1 mostra a dela)
      if (id === 1 && tx && /FCST ant\./.test(tx) && tx.indexOf("sem toler") < 0) tx += " (sem tolerância)";
      if (id === 2 && tx) tx = tx.replace(/; tolerância [^)]*\)/, "; sem tolerância)");
      return tx;
    } catch (e) { return ""; }
  }

  function montarSeries(dados, mes) {
    var S = { meses: [] }, i, m;
    for (m = 1; m <= mes; m++) S.meses.push(m);
    var rh = {}; (dados.rh || []).forEach(function (r) { rh[parseInt(r.MesNo, 10)] = r; });
    function col(k, f) { return S.meses.map(function (mm) { var r = rh[mm]; var v = r ? r[k] : null; return v == null ? null : (f ? f(v) : v); }); }
    S.rh = { efet: col("efetFolha"), efetPR: col("efetPR"), efetEx: col("efetEx"), hht: col("hht"), hhtPR: col("hhtPR"), hhtEx: col("hhtEx"), he: col("hePct", function (v) { return v * 100; }), abs: col("absPct", function (v) { return v * 100; }),
      adm: col("adm"), dem: col("dem"), demTurn: col("demTurnover"), ativos: col("ativosFim"), tIn: col("transfEntra"), tOut: col("transfSai"),
      fat: col("fat"), res: col("res"), perdaPR: col("perdaPR") };
    var r1 = rh[S.meses[S.meses.length - 1]] || {};
    S.rh.ferSaldo = r1.feriasSaldoHoje == null ? null : r1.feriasSaldoHoje;
    S.rh.fer45 = r1.ferias45Hoje == null ? null : r1.ferias45Hoje;
    S.rh.fer30 = r1.ferias30Hoje == null ? null : r1.ferias30Hoje;
    // Receita Ideal: mes x motivo
    var ideal = S.meses.map(function () { return 0; }), perda = S.meses.map(function () { return 0; }), tem = false, mot = {};
    (dados.ri || []).forEach(function (r) {
      var mm = parseInt(r.mes, 10); var ix = S.meses.indexOf(mm); if (ix < 0) return;
      tem = true;
      var p = r.perda != null ? (r.perda || 0) : (r.ideal || 0) - (r.medido || 0);   // 16/11: regra do painel (PERDA TOTAL)
      ideal[ix] += r.ideal || 0; perda[ix] += p;
      var k = String(r.motivo || "(SEM JUSTIFICATIVA)");
      mot[k] = mot[k] || S.meses.map(function () { return 0; }); mot[k][ix] += p;
    });
    if (tem) {
      var lista = Object.keys(mot).map(function (k) { return [k, mot[k], mot[k].reduce(function (a, b) { return a + b; }, 0)]; }).sort(function (a, b) { return b[2] - a[2]; });
      var top = lista.slice(0, 5).filter(function (x) { return x[2] > 0; });
      var demais = perda.map(function (t, ix) { return t - top.reduce(function (s, x) { return s + x[1][ix]; }, 0); });
      S.ri = { ideal: ideal, perda: perda, top: top.map(function (x) { return [x[0], x[1].map(Math.round)]; }), demais: demais.map(Math.round),
        todos: lista.slice(0, 12).map(function (x) { return [x[0], Math.round(x[2])]; }) };
    }
    // historico
    S.anos = []; S.sat = []; S.satMeta = null; S.assert = null;
    var dm = S.meses.map(function () { return null; }), ac = S.meses.map(function () { return null; }), temA = false;
    (dados.hist || []).forEach(function (r) {
      if (r.tipo === "PERDA") { if (r.v1 != null && r.v1 !== 0) S.anos.push([String(r.ref), r.v1 || 0, r.v2 || 0, r.v3 || 0]); }
      else if (r.tipo === "SAT") S.sat.push([String(r.ref), r.v1, r.v2]);
      else if (r.tipo === "SATMETA") S.satMeta = r.v1;
      else if (r.tipo === "ASSERT") { var ix = S.meses.indexOf(parseInt(r.ref, 10)); if (ix >= 0) { dm[ix] = r.v1 == null ? null : r.v1 * 100; ac[ix] = r.v2 == null ? null : r.v2 * 100; temA = true; } }
    });
    S.anos.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    S.sat.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    if (temA) S.assert = { dmarg: dm, acum: preencherAssertAcum(dm, ac) };
    return S;
  }

  // A projecao do mes seguinte (EFETIVO PR / HHT PR) tem que refletir a movimentacao do ultimo mes fechado:
  // entrou mais gente do que saiu -> o efetivo projetado nao pode ficar abaixo do realizado (e vice-versa).
  function conferirProjecao(S, proj) {
    var i = S.meses.length - 1; if (i < 0 || !proj.length) return proj.length ? { meses: proj, alerta: null } : null;
    var m = S.meses[i], adm = S.rh.adm[i] || 0, dem = S.rh.dem[i] || 0, saldo = adm - dem;
    var efetR = S.rh.efet[i], hhtR = S.rh.hht[i], efetPRm = S.rh.efetPR ? S.rh.efetPR[i] : null, prox = proj[0];
    var a = { mes: m, prox: prox.m, adm: adm, dem: dem, efetReal: efetR, efetPRmes: efetPRm, hhtReal: hhtR, efetProj: prox.efet, hhtProj: prox.hht, problemas: [] };
    if (efetR != null && prox.efet != null) {
      if (saldo > 0 && prox.efet < efetR) a.problemas.push("entraram " + adm + " e saíram " + dem + " pessoas em " + MES[m] + ", o efetivo da folha fechou em " + fmt(efetR) + ", mas o EFETIVO PR de " + MES[prox.m] + " está em " + fmt(prox.efet));
      if (saldo < 0 && prox.efet > efetR) a.problemas.push("saíram " + dem + " e entraram " + adm + " pessoas em " + MES[m] + ", o efetivo da folha fechou em " + fmt(efetR) + ", mas o EFETIVO PR de " + MES[prox.m] + " está em " + fmt(prox.efet));
    }
    if (saldo > 0 && hhtR != null && prox.hht != null && prox.hht < hhtR) a.problemas.push("com mais gente, o HHT PR de " + MES[prox.m] + " (" + fmt(prox.hht) + " h) está abaixo do HHT realizado em " + MES[m] + " (" + fmt(hhtR) + " h)");
    var iguais = proj.length > 1 && proj.every(function (x) { return x.efet === proj[0].efet; });
    if (iguais && saldo !== 0) a.problemas.push(proj[0].efet == null   // 17/11 (usuario): projecao em branco ou mantida com admissao/demissao -> cobrar a revisao
      ? "não há EFETIVO PR projetado de " + MES[proj[0].m] + " a " + MES[proj[proj.length - 1].m] + ", apesar de " + adm + " admissões e " + dem + " demissões em " + MES[m]   // 17/11: sem projecao saia "fixo em –"
      : "o EFETIVO PR está fixo em " + fmt(proj[0].efet) + " de " + MES[proj[0].m] + " a " + MES[proj[proj.length - 1].m] + ", sem refletir a movimentação");
    return { meses: proj, alerta: a.problemas.length ? a : null, base: a };
  }

  // ---- REGUA DE TENDENCIA (25/11/2026, usuario) ------------------------------------------------
  // A referencia e a MARGEM prometida no executivo. Faturamento e custo so precisam seguir o efetivo
  // (por pessoa e por HHT); quando a margem sai da regua, o desvio precisa de causa, mes e destino
  // (fica no mes, segue nos meses projetados ou passa para o ano seguinte). Eventos previsiveis do
  // Cadastro de Metas > Eventos (EVENTO_OS: data-base do dissidio e reajuste do contrato; EVENTO_GERAL:
  // reoneracao etc.) e as ferias vencidas (regra do #14) tem que aparecer na projecao.
  var EVT_ABREV = ["", "jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
  function eventosDaOS(codigos, neg, setor, ano) {
    var ps = (window.METAS_DB && window.METAS_DB.parametros) || [], out = { os: [], ger: [] };
    ps.forEach(function (p) {
      if (String(p.ativo) !== "Sim") return;
      var v = String(p.valor || "").split("|");
      if (String(p.tipo) === "EVENTO_OS" && codigos.indexOf(String(v[0]).toUpperCase()) >= 0 && Math.floor((parseInt(p.vigencia, 10) || 0) / 100) === ano)
        out.os.push({ os: v[0], db: parseInt(v[1], 10) || 0, dbp: v[2] === "" || v[2] == null ? null : +v[2] / 100, rj: parseInt(v[3], 10) || 0, rjp: v[4] === "" || v[4] == null ? null : +v[4] / 100, ind: v[5] || "", obs: p.comentario || "" });
      else if (String(p.tipo) === "EVENTO_GERAL") {
        var abr = String(v[4] || "TODAS"), vale = abr === "TODAS" || (abr.indexOf("NEGOCIO:") === 0 && abr.slice(8) === String(neg || "")) || (abr.indexOf("SETOR:") === 0 && abr.slice(6) === String(setor || ""));
        if (vale) out.ger.push({ nome: v[0], am: parseInt(v[1], 10) || 0, efeito: v[2] || "CUSTO", pct: v[3] === "" || v[3] == null ? null : +v[3] / 100, abr: abr, obs: p.comentario || "" });
      }
    });
    return out;
  }
  function reguaTendencia(S, dados, mes, os, ano, H) {
    var soma = function (a) { var s = 0, h = false; (a || []).forEach(function (v) { if (v != null && v !== "" && !isNaN(v)) { s += +v; h = true; } }); return h ? s : null; };
    var div = function (a, b) { return a == null || b == null || !b ? null : a / b; };
    var ms = S.meses || [], n = ms.length; if (!n || !S.rh) return null;
    var F = S.rh.fat || [], R = S.rh.res || [], E = S.rh.efet || [], Hh = S.rh.hht || [];
    function jan(fs, rs, es, hs) {
      var f = soma(fs), r = soma(rs), e = soma(es), h = soma(hs), c = f == null || r == null ? null : f - r;
      return { f: f, r: r, c: c, e: e, h: h, marg: div(r, f), fpp: div(f, e), cpp: div(c, e), fph: div(f, h), cph: div(c, h), hpp: div(h, e) };
    }
    var acum = jan(F, R, E, Hh), i3 = Math.max(0, n - 3), ult = jan(F.slice(i3), R.slice(i3), E.slice(i3), Hh.slice(i3));
    var mx = {}; (dados.mesx || []).forEach(function (r) { mx[parseInt(r.MesNo, 10)] = r; });
    var ex = jan(ms.map(function (m) { return mx[m] ? mx[m].fe : null; }), ms.map(function (m) { return mx[m] ? mx[m].re : null; }), S.rh.efetEx, S.rh.hhtEx);
    var P = (dados.proj || []).filter(function (x) { return +x.m > mes; }).sort(function (a, b) { return a.m - b.m; });
    var pj = jan(P.map(function (x) { return x.fat; }), P.map(function (x) { return x.res; }), P.map(function (x) { return x.efet; }), P.map(function (x) { return x.hht; }));
    var PX = (dados.projx || []).filter(function (x) { return +x.m > mes; });
    var exP = jan(PX.map(function (x) { return x.fe; }), PX.map(function (x) { return x.re; }), [], []);
    var anoR = { f: (acum.f || 0) + (pj.f || 0), r: (acum.r || 0) + (pj.r || 0) }; anoR.marg = div(anoR.r, anoR.f);
    var anoEx = { f: (ex.f || 0) + (exP.f || 0), r: (ex.r || 0) + (exP.r || 0) }; anoEx.marg = div(anoEx.r, anoEx.f);
    var margProm = anoEx.marg != null ? anoEx.marg : ex.marg;   // margem prometida = executivo do ano
    var tol = tolAssert() / 100, pp = function (v) { return v == null ? "–" : (v >= 0 ? "+" : "") + fmt(v * 100, 1) + " p.p."; };
    var mg = function (v) { return v == null ? "–" : fmt(v * 100, 1) + "%"; }, var1 = function (a, b) { return a == null || b == null || !b ? null : a / b - 1; };
    var vp = function (v) { return v == null ? "–" : (v >= 0 ? "+" : "") + fmt(v * 100, 1) + "%"; };
    var mesesP = P.map(function (x) { return EVT_ABREV[x.m]; });
    var horiz = mesesP.length ? mesesP[0] + (mesesP.length > 1 ? "–" + mesesP[mesesP.length - 1] : "") : "";
    // leitura da projecao: contra o que o contrato vem entregando (ultimos 3 meses) e contra a promessa
    var leitura = pj.marg == null || ult.marg == null ? "sem projeção" : (pj.marg - ult.marg > tol ? "OTIMISTA" : (pj.marg - ult.marg < -tol ? "CONSERVADORA" : "COERENTE com os últimos meses"));
    var alertas = [], causas = [], curtos = [];
    var dF = var1(pj.fpp, ult.fpp), dC = var1(pj.cpp, ult.cpp), dH = var1(pj.hpp, ult.hpp);
    var eUlt = E[n - 1], ePj = P.length ? P[P.length - 1].efet : null, hUlt = Hh[n - 1], hPj = P.length ? P[P.length - 1].hht : null;
    if (dH != null && Math.abs(dH) > 0.10) curtos.push("efetivo PR " + fmt(ePj) + " com " + fmt(eUlt) + " na folha e " + fmt(pj.hpp, 0) + " h por pessoa projetadas (eram " + fmt(ult.hpp, 0) + ")"), alertas.push("horas por pessoa projetadas " + fmt(pj.hpp, 0) + " h contra " + fmt(ult.hpp, 0) + " h nos últimos 3 meses (" + vp(dH) + "): efetivo PR (" + fmt(eUlt) + " → " + fmt(ePj) + ") e HHT PR (" + fmt(hUlt, 0) + " → " + fmt(hPj, 0) + " h) não se explicam");
    // eventos cadastrados
    var cods = codigosBloco((H && H.rotulo) || os).split("|").filter(Boolean); if (cods.indexOf(os) < 0) cods.push(os);
    var setor = window.ELEG_MES && window.ELEG_MES.porOS && window.ELEG_MES.porOS[os] ? window.ELEG_MES.porOS[os].setor : "";
    var ev = eventosDaOS(cods, (H && H.neg) || "", setor, ano), evTxt = [];
    // peso da folha no custo (salario + encargos + provisoes do contabil), para estimar o efeito do dissidio
    var fo = S.fin && S.fin.folha, pesoFolha = null;
    if (fo && fo.base) { var fl = -((soma(fo.base) || 0) + (soma(fo.enc) || 0) + (soma(fo.prov) || 0)); pesoFolha = div(fl, acum.c); }
    if (pesoFolha == null || pesoFolha <= 0 || pesoFolha > 1) pesoFolha = 0.6;
    var reajNoHoriz = false;
    ev.os.forEach(function (e) {
      if (e.db) {
        var txt = "dissídio " + (e.dbp != null ? fmt(e.dbp * 100, 2) + "% " : "") + "na data-base de " + EVT_ABREV[e.db];
        if (e.db > mes) {
          var esperado = e.dbp != null ? e.dbp * pesoFolha * 0.5 : 0.02;
          if (dC == null || dC < esperado) curtos.push(txt + " fora da projeção"), alertas.push(txt + " não aparece na projeção: custo por pessoa projetado " + vp(dC) + " sobre os últimos 3 meses, esperado ao menos " + vp(esperado));
          else evTxt.push(txt + " considerado na projeção (custo por pessoa " + vp(dC) + ")");
        } else {
          var ib = ms.indexOf(e.db), antes = ib > 0 ? jan(F.slice(Math.max(0, ib - 3), ib), R.slice(Math.max(0, ib - 3), ib), E.slice(Math.max(0, ib - 3), ib), []) : null, depois = ib >= 0 ? jan(F.slice(ib), R.slice(ib), E.slice(ib), []) : null;
          var dReal = antes && depois ? var1(depois.cpp, antes.cpp) : null, espR = e.dbp != null ? e.dbp * pesoFolha * 0.5 : 0.02;
          if (dReal != null && dReal >= espR) evTxt.push(txt + " já aparece no realizado (custo por pessoa " + vp(dReal) + " desde " + EVT_ABREV[e.db] + ")");
          else curtos.push(txt + " ainda não apareceu no realizado"), alertas.push(txt + " ainda não aparece no realizado (custo por pessoa " + vp(dReal) + " desde " + EVT_ABREV[e.db] + "): o reajuste e o retroativo precisam estar na projeção");
        }
      }
      if (e.rj) {
        var tr = "reajuste do contrato " + (e.rjp != null ? fmt(e.rjp * 100, 2) + "% " : "") + (e.ind ? "(" + e.ind + ") " : "") + "em " + EVT_ABREV[e.rj];
        if (e.rj > mes) {
          reajNoHoriz = true;
          var espF = e.rjp != null ? e.rjp * 0.5 : 0.02;
          if (dF == null || dF < espF) curtos.push(tr + " fora do faturamento projetado"), alertas.push(tr + " não aparece no faturamento projetado: faturamento por pessoa " + vp(dF) + ", esperado ao menos " + vp(espF));
          else evTxt.push(tr + " considerado na projeção (faturamento por pessoa " + vp(dF) + ")");
        } else evTxt.push(tr + " (já passou; conferir se o novo preço entrou no faturamento a partir desse mês)");
      }
    });
    ev.ger.forEach(function (g) {
      var ag = Math.floor(g.am / 100), mg0 = g.am % 100, nome = g.nome + (g.pct != null ? " (" + fmt(g.pct * 100, 2) + "%)" : "") + " em " + EVT_ABREV[mg0] + "/" + ag;
      if (ag > ano) evTxt.push(nome + ": fora do horizonte do FCST de " + ano + "; a projeção de " + ag + " precisa considerar");
      else if (ag === ano && mg0 > mes) {
        var alvo = g.efeito === "FATURAMENTO" ? dF : dC, esp = g.pct != null ? g.pct * (g.efeito === "FATURAMENTO" ? 0.5 : pesoFolha * 0.5) : 0.02;
        if (alvo == null || alvo < esp) curtos.push(nome + " fora da projeção"), alertas.push(nome + " não aparece na projeção (" + (g.efeito === "FATURAMENTO" ? "faturamento" : "custo") + " por pessoa " + vp(alvo) + ")");
        else evTxt.push(nome + " considerado na projeção");
      }
    });
    if (!reajNoHoriz && dF != null && dF > 0.10) curtos.push("faturamento por pessoa " + vp(dF) + " sem reajuste"), alertas.push("faturamento por pessoa projetado sobe " + vp(dF) + " sobre os últimos 3 meses sem reajuste cadastrado para " + horiz);
    // ferias vencidas (regra do #14)
    var f45 = S.rh.fer45;
    if (f45 != null && eUlt) {
      var qf = f45 / eUlt;
      if (qf >= 0.10 && (dC == null || dC <= 0.02)) curtos.push(fmt(f45) + " pessoas com férias vencidas sem custo projetado"), alertas.push(fmt(f45) + " pessoas com férias vencidas (" + fmt(qf * 100, 1) + "% do efetivo) e o custo por pessoa projetado não sobe (" + vp(dC) + "): reservar o custo das férias nos meses de saída");
      else if (f45 > 0) evTxt.push(fmt(f45) + " pessoas com férias vencidas (" + fmt(qf * 100, 1) + "% do efetivo)");
    }
    // destino do desvio: o que ficou para tras contra a margem prometida e o que a projecao recupera
    var gapAcum = acum.f != null && margProm != null ? acum.r - acum.f * margProm : null;
    var gapProj = pj.f != null && margProm != null ? pj.r - pj.f * margProm : null;
    var destino = "";
    if (gapAcum != null) {
      if (gapAcum < 0 && gapProj != null && gapProj > 0) destino = "a projeção de " + horiz + " recupera " + rs(gapProj) + " de " + rs(-gapAcum) + " abaixo da margem prometida até " + EVT_ABREV[mes] + " (" + fmt(Math.min(1, gapProj / -gapAcum) * 100, 0) + "%)";
      else if (gapAcum < 0) destino = "nada do desvio de " + rs(-gapAcum) + " volta na projeção de " + horiz;
      else destino = "acumulado acima da margem prometida em " + rs(gapAcum);
      if (anoR.marg != null && margProm != null && anoR.marg < margProm - 0.001) destino += "; o ano fecha " + pp(anoR.marg - margProm) + " abaixo da margem prometida, e o que não se confirmar passa para " + (ano + 1);
    }
    var linhas = [
      "RÉGUA DE TENDÊNCIA (calculado; referência = margem prometida no executivo do ano " + mg(margProm) + "; faturamento e custo devem seguir o efetivo):",
      "  Margem: acumulada jan–" + EVT_ABREV[mes] + " " + mg(acum.marg) + " | últimos 3 meses " + mg(ult.marg) + " | projetada " + horiz + " " + mg(pj.marg) + " | executivo " + mg(margProm) + " | ano (real + projeção) " + mg(anoR.marg) + ".",
      "  Leitura da projeção: " + leitura + " (projetada " + pp(pj.marg != null && ult.marg != null ? pj.marg - ult.marg : null) + " sobre os últimos 3 meses; tolerância " + fmt(tol * 100, 2) + " p.p.).",
      "  Por pessoa-mês: faturamento acumulado " + rs(acum.fpp) + ", últimos 3 meses " + rs(ult.fpp) + ", projetado " + rs(pj.fpp) + " (" + vp(dF) + "), executivo " + rs(ex.fpp) + " | custo acumulado " + rs(acum.cpp) + ", últimos 3 meses " + rs(ult.cpp) + ", projetado " + rs(pj.cpp) + " (" + vp(dC) + "), executivo " + rs(ex.cpp) + ".",
      "  Por HHT: faturamento " + (acum.fph != null ? "R$ " + fmt(acum.fph, 2) : "–") + " acumulado, " + (pj.fph != null ? "R$ " + fmt(pj.fph, 2) : "–") + " projetado, " + (ex.fph != null ? "R$ " + fmt(ex.fph, 2) : "–") + " executivo | custo " + (acum.cph != null ? "R$ " + fmt(acum.cph, 2) : "–") + " acumulado, " + (pj.cph != null ? "R$ " + fmt(pj.cph, 2) : "–") + " projetado, " + (ex.cph != null ? "R$ " + fmt(ex.cph, 2) : "–") + " executivo | horas por pessoa " + fmt(ult.hpp, 0) + " h nos últimos 3 meses x " + fmt(pj.hpp, 0) + " h projetadas.",
      "  Destino do desvio: " + (destino || "–") + ".",
      "  Eventos cadastrados e férias: " + (evTxt.length ? evTxt.join("; ") : "nenhum evento cadastrado para esta OS no Cadastro de Metas > Eventos") + ".",
      "  ALERTAS DA PROJEÇÃO: " + (alertas.length ? alertas.join(" | ") : "nenhum") + "."
    ];
    return { acum: acum, ult: ult, ex: ex, pj: pj, exP: exP, anoR: anoR, anoEx: anoEx, margProm: margProm, leitura: leitura, alertas: alertas, curtos: curtos, eventos: evTxt, destino: destino, horiz: horiz, linhas: linhas };
  }
  function reguaHTML(G) {
    if (!G) return "";
    var mg = function (v) { return v == null ? "–" : pct(v, 1); }, r0 = function (v) { return v == null ? "–" : moeda(v); };
    var cls = /OTIMISTA/.test(G.leitura) ? "bad" : (/CONSERVADORA/.test(G.leitura) ? "na" : "ok");
    return '<div class="rl-tab"><table><thead><tr><th></th><th>Acumulado</th><th>Últimos 3 meses</th><th>Projetado ' + esc(G.horiz) + '</th><th>Executivo</th></tr></thead><tbody>' +
      "<tr><td>Margem</td><td>" + mg(G.acum.marg) + "</td><td>" + mg(G.ult.marg) + "</td><td><b>" + mg(G.pj.marg) + "</b></td><td>" + mg(G.margProm) + "</td></tr>" +
      "<tr><td>Faturamento por pessoa-mês</td><td>" + r0(G.acum.fpp) + "</td><td>" + r0(G.ult.fpp) + "</td><td>" + r0(G.pj.fpp) + "</td><td>" + r0(G.ex.fpp) + "</td></tr>" +
      "<tr><td>Custo por pessoa-mês</td><td>" + r0(G.acum.cpp) + "</td><td>" + r0(G.ult.cpp) + "</td><td>" + r0(G.pj.cpp) + "</td><td>" + r0(G.ex.cpp) + "</td></tr>" +
      "<tr><td>Horas por pessoa</td><td>" + fmt(G.acum.hpp, 0) + "</td><td>" + fmt(G.ult.hpp, 0) + "</td><td>" + fmt(G.pj.hpp, 0) + "</td><td>" + fmt(G.ex.hpp, 0) + "</td></tr>" +
      '</tbody></table><p class="rl-nota">Leitura da projeção: <span class="bk-pill ' + cls + '">' + esc(G.leitura) + "</span> · ano (real + projeção) " + mg(G.anoR.marg) + " contra " + mg(G.margProm) + " prometidos" +
      (G.alertas.length ? "<br><b>Alertas:</b> " + esc(G.alertas.join(" · ")) : "") + "</p></div>";
  }

  // ---- RESUMO PARA A RPCO (25/11/2026, usuario) --------------------------------------------------
  // Um bloco so, com quatro partes fixas: situacao, principais causas, projecao e o que cobrar. Situacao,
  // causas e projecao saem dos numeros do book (valores exatos); a IA escreve so o "cobrar". O mesmo bloco
  // vai para a pagina RPCO. Nos degraus de cima (gerencia, superintendencia, empresa) ele soma os de baixo
  // e encurta. Contas: descricao como esta no contabil.
  function nomeConta(c) { var s = String(c || ""); var i = s.indexOf(" - "); return i > 0 ? s.slice(i + 3).trim() : s.trim(); }
  function contaDeCusto(x) { var sub = String(x.sub || x.conta || ""); return !/^3\./.test(sub) && !/^5\./.test(sub) && !/^3\d{7}/.test(String(x.conta || "")) && !/^5\d{7}/.test(String(x.conta || "")); }
  function causasDeCusto(contas, recor, n) {
    var rc = {}; (recor || []).forEach(function (r) { var k = Array.isArray(r) ? r[0] : r.conta; rc[k] = Array.isArray(r) ? { acima: r[2], meses: r[3] } : { oss: (r.oss || []).length }; });
    var custos = (contas || []).filter(contaDeCusto);
    var contra = custos.filter(function (x) { return x.desvio <= -1; }).slice(0, n).map(function (x) {
      var r = rc[x.conta], semOrc = !x.exec;
      return { conta: nomeConta(x.conta), valor: Math.round(-x.desvio), tipo: semOrc ? "sem orçamento" : "acima do esperado pelo efetivo",
        rec: r && r.meses ? r.acima + " de " + r.meses + " meses" : (r && r.oss ? r.oss + " OSs" : ""), oss: x.oss ? x.oss.slice(0, 2).map(function (o) { return o[0]; }) : null };
    });
    var favor = custos.filter(function (x) { return x.desvio >= 1; }).sort(function (a, b) { return b.desvio - a.desvio; }).slice(0, 2).map(function (x) { return { conta: nomeConta(x.conta), valor: Math.round(x.desvio) }; });
    return { contra: contra, favor: favor };
  }
  // 25/11/2026 (usuario): o resumo nao repete o que ja esta no visual. Diagnostico por um indicador so,
  // o CUSTO POR HHT, com a margem do executivo como base: ideal = faturamento por hora x (1 - margem exec).
  // Acumulado x executivo, projecao do horizonte, fechamento do ano e o que o horizonte precisaria para
  // fechar na margem do executivo. Depois, so os pontos (contas e alertas) e o que cobrar (IA).
  // base da OS para o resumo (somas que permitem juntar OSs: gerencia, superintendencia, empresa ou selecao na RPCO)
  function resumoBase(S, regua, meta) {
    var G = regua; if (!G || !G.acum || !G.acum.h) return null;
    var an = analisarCustos(S.fin), c = an ? causasDeCusto(an.contas, S.fin.recorrentes, 4) : { contra: [] }, ms = S.meses || [];
    var r0 = function (v) { return v == null || !isFinite(v) ? null : Math.round(v); };
    var p = function (x) { return x ? { f: r0(x.f), c: r0(x.c), h: r0(x.h) } : null; };
    meta = meta || {};
    return { os: meta.os || "", nome: meta.nome || meta.os || "", ger: meta.ger || "", sup: meta.sup || "", neg: meta.neg || "", ms0: ms[0] || 1, ms1: ms[ms.length - 1] || 1,
      horiz: G.horiz || "", tol: tolAssert() / 100, acum: p(G.acum), ult: p(G.ult), pj: p(G.pj),
      ex: G.ex ? { f: r0(G.ex.f), r: r0(G.ex.r), c: r0(G.ex.c), h: r0(G.ex.h) } : null, anoEx: G.anoEx ? { f: r0(G.anoEx.f), r: r0(G.anoEx.r) } : null,
      causas: c.contra.map(function (x) { return { conta: x.conta, valor: x.valor, tipo: x.tipo, rec: x.rec }; }),
      fx: S.fin && S.fin.fx ? S.fin.fx : null,
      alertas: (G.curtos || []).slice(0, 2), semReaj: (G.curtos || []).some(function (q) { return /sem reajuste/.test(q); }) };
  }
  function resumoRpcoOS(S, regua, meta) {
    var b = resumoBase(S, regua, meta); if (!b || !window.NPE_RESUMO) return null;
    var R = window.NPE_RESUMO.deBases([b], "os", b.nome); if (R) R.base = b;
    return R;
  }
  function resumoLinhas(R) { return window.NPE_RESUMO && R ? window.NPE_RESUMO.linhas(R) : []; }
  // 04/12/2026: superintendencia contra o FCST anterior e a meta grava os blocos prontos (como a empresa)
  // 05/12/2026: blocos do resumo em texto simples (prompt da IA e checagem de repeticao)
  function blocosTxt(B) {
    return (B || []).map(function (b) {
      if (b.t === "tab") return (b.cab ? b.cab.filter(Boolean).join(" | ") + " :: " : "") + (b.l || []).map(function (l) { return l.join(" | "); }).join(" :: ");
      return (b.t === "h" ? "## " : b.t === "sub" ? "   - " : b.t === "nota" ? "(nota) " : b.t === "ol" ? "   > " : "- ") + String(b.x || "");
    }).map(function (t) { return t.replace(/\*\*/g, ""); });
  }
  // 05/12/2026: linhas da diretoria (EO/EM/EX/EC/EG e metas) para o book da OS. O agente le uma vez por rodada e passa
  // em opts.dirDados (cada OS abre uma pagina nova); na tela, fica guardado na pagina para as proximas OSs.
  async function lerDirBook(ano, mes, tk, url, opts) {
    if (opts && opts.dirDados && opts.dirDados.dir) return opts.dirDados;
    var ch = ano + "-" + mes; window._NPE_DIR_BOOK = window._NPE_DIR_BOOK || {};
    if (window._NPE_DIR_BOOK[ch]) return window._NPE_DIR_BOOK[ch];
    var dD = await lerDadosFluxo("-", ano, mes, tk, url, { diretoria: "1" });
    var r = { dir: dD.dir, meta: dD.meta }; if (r.dir && r.dir.length) window._NPE_DIR_BOOK[ch] = r; return r;
  }
  async function lerDirAgente(o) {
    o = o || {}; var tk = o.token ? { login: o.login, token: o.token } : await obterToken();
    return await lerDirBook(o.ano, o.mes, tk, o.urlFluxo, null);
  }
  function resumoOSHTML(b) {
    return b && b.blocos && b.blocos.length && window.NPE_RESUMO ? '<section class="rl-cap rl-resumo"><h2><span>★</span>Resumo para a RPCO · contra o FCST anterior</h2><div style="font-size:18px;line-height:1.55">' + window.NPE_RESUMO.blocosHTML(b.blocos) + "</div></section>" : "";
  }
  function resumoGrupoHTML(d) {
    if (d && d.blocos && d.blocos.length && window.NPE_RESUMO) return '<section class="rl-cap rl-resumo"><h2><span>★</span>Resumo para a RPCO · contra o FCST anterior</h2><div style="font-size:18px;line-height:1.55">' + window.NPE_RESUMO.blocosHTML(d.blocos) + "</div></section>";
    return d && d.resumo ? resumoHTML(d.resumo, (d.txt || {}).cobrar || "", "", d.ano) : "";
  }
  function resumoHTML(R, cobrar, titulo, ano) { return window.NPE_RESUMO && R ? window.NPE_RESUMO.html(R, cobrar, titulo, ano) : ""; }
  // 02/12/2026 (Celso/usuario): IC, IDR, IDC e IDMB com as formulas do PAINEL INDICADORES DE DESEMPENHO (versao _Medida),
  // no contexto do book: mes = realizado x FCST anterior; ano = realizado projetado x executivo do ano (o painel usa so o
  // acumulado x executivo). Custo = faturamento - resultado (sem encargos financeiros). Custo relativo = custo da base x
  // faturamento real / faturamento da base: o custo que manteria a margem da base com o faturamento realizado.
  // Grupo (gerencia, superintendencia, empresa) = soma dos numeros das OSs.
  function idxIC(fr, rr, fp, rp) {
    if (fr == null || rr == null || fp == null || rp == null) return null;
    fr = +fr; rr = +rr; fp = +fp; rp = +rp;
    if (!(fr > 0) || !(fp > 0)) return null;
    var cr = fr - rr, cp = fp - rp; if (!(cp > 0) || !(cr > 0)) return null;
    var av = fr / fp, idr = Math.min(av, 2), crel = av * cp, idc = cr / crel, mr = rr / fr, mp = rp / fp, x = null;
    if (mp === 0 && mr < 0) x = 1 + mr; else if (mp === 0 && mr > 0) x = 1; else if (mp > 0 && mr === 0) x = 0;
    else if (mp > 0 && mr > 0) x = mr / mp; else if (mp < 0 && mr < 0) x = mp / mr; else if (mp !== 0 && mr !== 0) x = 1 - (mp - mr);
    if (x == null) return null;
    var idmb = Math.max(0, Math.min(2, x));
    return { idr: idr, idrB: av, idc: idc, idmb: idmb, idmbB: x, ic: (idr + 1 / idc + 4 * idmb) / 6, cr: cr, crel: crel, dif: cr - crel, mr: mr, mp: mp };
  }
  // 04/12/2026: faixas e cores da medida _Medidas[Cor Indicador] do Painel Indicadores de Desempenho (fonte verde #6CB36F, amarela #F39C12, vermelha #C0392B)
  function idxCor(q, v) {
    if (v == null || !isFinite(v)) return "na";
    if (q === "ic") return v >= 0.99 ? "ok" : (v >= 0.985 ? "am" : "bad");
    if (q === "idc") return v <= 1.0001 ? "ok" : (v >= 1.11 ? "bad" : "am");
    return v >= 0.99 ? "ok" : (v >= 0.8 ? "am" : "bad");   // IDR e IDMB
  }
  // 07/12/2026: vermelho só para negativo; aviso no fundo (a faixa vira selo de fundo claro, o número fica na cor normal)
  var IDX_HEX = { ok: "#E9F7F3", am: "#FFF4D6", bad: "#FDEEEE", na: "#EEF1F5" };
  function idxVal(q, x) { return '<b style="background:' + IDX_HEX[idxCor(q, x[q])] + ';color:#1E293B;font-weight:700;white-space:nowrap;padding:0 6px;border-radius:6px">' + idxN(x, q) + "</b>"; }
  function idxN(x, q) { if (!x) return "–"; var v = x[q], b = q === "idr" ? x.idrB : q === "idmb" ? x.idmbB : v; return fmt(v, 2) + (Math.abs(b - v) > 0.005 ? " (" + fmt(b, 2) + ")" : ""); }
  function idxDist(x) { if (!x) return "–"; var d = Math.round(x.dif); return d === 0 ? "igual" : moeda(Math.abs(d)) + (d > 0 ? " acima" : " abaixo"); }
  function proxFech(mes, ano) { mes = +mes; ano = +ano; return mes >= 12 ? MESF[1] + "/" + (ano + 1) : MESF[mes + 1] + "/" + ano; }
  // base dos indices a partir do book gravado da OS (sem consulta nova)
  function idxOS(d) {
    var S = d.S || {}, f = S.fin || S.custos || {}, k = d.kpi || {}, X = d.pauta || {}, m = d.mes;
    var fcm = (f.fc || []).filter(function (x) { return x.m === m; })[0] || {};
    // 07/12/2026 (usuario): ano contra o FCST anterior do ano (os numeros do Resumo para a RPCO), nao contra o executivo
    var o = d.OF && d.OF.v >= 7 && d.OF.T ? d.OF.T : null;
    if (o) return { mes: { fr: o.fm, rr: o.rm, fp: o.fmp, rp: o.rmp }, ano: { fr: o.fa, rr: o.ra, fp: o.fp, rp: o.rp } };
    return { mes: { fr: S.rh && S.rh.fat ? S.rh.fat[m - 1] : null, rr: S.rh && S.rh.res ? S.rh.res[m - 1] : null, fp: fcm.fatFc, rp: fcm.resFc },
      ano: {} };
  }
  function idxSoma(lista) {
    var T = { mes: { fr: 0, rr: 0, fp: 0, rp: 0, n: 0 }, ano: { fr: 0, rr: 0, fp: 0, rp: 0, n: 0 } };
    lista.forEach(function (b) { if (!b) return; ["mes", "ano"].forEach(function (p) { var x = b[p]; if (!x || x.fr == null || x.rr == null || x.fp == null || x.rp == null || !+x.fp) return; T[p].fr += +x.fr; T[p].rr += +x.rr; T[p].fp += +x.fp; T[p].rp += +x.rp; T[p].n++; }); });
    ["mes", "ano"].forEach(function (p) { if (!T[p].n) T[p] = {}; });
    return T;
  }
  function idxCalc(b) { return { M: idxIC(b.mes.fr, b.mes.rr, b.mes.fp, b.mes.rp), Y: idxIC(b.ano.fr, b.ano.rr, b.ano.fp, b.ano.rp), nM: b.mes.n, nY: b.ano.n }; }
  function idxCorTxt(k, t) { return '<b style="background:' + IDX_HEX[k] + ';color:#1E293B;padding:0 6px;border-radius:6px;white-space:nowrap">' + t + "</b>"; }
  var IDX_ITENS = '<ul><li><b>IC – Índice de Contrato</b> = (IDR + 1/IDC + 4 × IDMB) ÷ 6. Meta 1,00. ' + idxCorTxt("ok", "verde a partir de 0,99") + " · " + idxCorTxt("am", "amarelo de 0,985 a 0,99") + " · " + idxCorTxt("bad", "vermelho abaixo de 0,985") + ".</li>" +
    '<li><b>IDR – Índice de desempenho Receita</b> = faturamento real ÷ faturamento da base (teto 2; entre parênteses, o valor sem o teto). ' + idxCorTxt("ok", "verde a partir de 0,99") + " · " + idxCorTxt("am", "amarelo de 0,80 a 0,99") + " · " + idxCorTxt("bad", "vermelho abaixo de 0,80") + ".</li>" +
    '<li><b>IDC – Índice de desempenho Custo</b> = custo real ÷ custo relativo (acima de 1 = custo maior que o relativo). ' + idxCorTxt("ok", "verde até 1,00") + " · " + idxCorTxt("am", "amarelo de 1,00 a 1,11") + " · " + idxCorTxt("bad", "vermelho a partir de 1,11") + ".</li>" +
    '<li><b>IDMB – Índice de desempenho Margem Bruta</b> = margem real ÷ margem da base (entre 0 e 2; entre parênteses, o valor sem o limite). ' + idxCorTxt("ok", "verde a partir de 0,99") + " · " + idxCorTxt("am", "amarelo de 0,80 a 0,99") + " · " + idxCorTxt("bad", "vermelho abaixo de 0,80") + ".</li>" +
    "<li><b>Custo relativo</b> = custo da base × faturamento real ÷ faturamento da base: o custo que manteria a margem da base com o faturamento realizado. <b>Custo</b> = faturamento − resultado, sem encargos financeiros.</li>" +
    "<li><b>Base</b>: no mês, o FCST anterior do mês; no ano, o FCST anterior do ano (realizado até o mês + projetado até dez), os mesmos números do Resumo para a RPCO.</li></ul>";
  var IDX_LEG = '<div class="idx-leg"><b>O que é cada índice</b> (nomes e fórmulas do Painel Indicadores de Desempenho)' + IDX_ITENS + "</div>";
  var IDX_NOTA = IDX_LEG;
  // na pauta o quadro se repete em cada OS: nomes sempre visiveis, faixas e formulas ao abrir
  var IDX_LEG_PA = '<div class="idx-leg"><b>IC</b> – Índice de Contrato · <b>IDR</b> – Índice de desempenho Receita · <b>IDC</b> – Índice de desempenho Custo · <b>IDMB</b> – Índice de desempenho Margem Bruta' +
    '<details><summary>faixas de cor e fórmulas (Painel Indicadores de Desempenho)</summary>' + IDX_ITENS + "</details></div>";
  function idxTabelaRL(I, mesTxt, faltaMes) {
    function lin(rot, x, falta) {
      if (!x) return '<tr><td>' + rot + '</td><td colspan="7" style="text-align:left">' + falta + "</td></tr>";
      function c(q) { return "<td>" + idxVal(q, x) + "</td>"; }
      return "<tr><td>" + rot + "</td>" + c("ic") + c("idr") + c("idc") + c("idmb") + "<td>" + moeda(x.cr) + "</td><td>" + moeda(x.crel) + '</td><td class="' + (x.dif > 0 ? "neg" : "pos") + '">' + idxDist(x) + "</td></tr>";
    }
    return '<h3 class="rl-sub">Índices de desempenho e custo relativo</h3><div class="rl-tab"><table><thead><tr><th>Período</th><th>IC</th><th>IDR</th><th>IDC</th><th>IDMB</th><th>Custo real</th><th>Custo relativo</th><th>Real × relativo</th></tr></thead><tbody>' +
      lin(mesTxt + " × FCST anterior", I.M, faltaMes || "sem FCST anterior para comparar") + lin("Ano projetado × FCST anterior", I.Y, "sem FCST anterior do ano para comparar") + "</tbody></table>" +
      '<div class="rl-nota">' + IDX_NOTA + "</div></div>";
  }
  function paIdxBox(I, mesTxt, sub) {
    function c(q, x) { return x ? '<td class="pa-fc">' + idxVal(q, x) + "</td>" : '<td class="pa-ex">–</td>'; }
    function v(f, x) { return x ? '<td class="pa-fc">' + f(x) + "</td>" : '<td class="pa-ex">–</td>'; }
    var M = I.M, Y = I.Y;
    var linhas = [["IC", "ic"], ["IDR", "idr"], ["IDC", "idc"], ["IDMB", "idmb"]].map(function (r) { return '<tr><td class="pa-l">' + r[0] + "</td>" + c(r[1], M) + c(r[1], Y) + "</tr>"; }).join("") +
      '<tr><td class="pa-l">Custo real</td>' + v(function (x) { return paRs(x.cr); }, M) + v(function (x) { return paRs(x.cr); }, Y) + "</tr>" +
      '<tr><td class="pa-l">Custo relativo</td>' + v(function (x) { return paRs(x.crel); }, M) + v(function (x) { return paRs(x.crel); }, Y) + "</tr>";
    var gap = function (x, rot) { return "<div><span>" + rot + '</span><b class="' + (!x ? "" : x.dif > 0 ? "pa-acima" : "pa-pos") + '">' + (!x ? "–" : (x.dif > 0 ? "+" : "−") + paRs(Math.abs(x.dif))) + "</b></div>"; };
    return '<div class="pa-col"><h4>Custo relativo e índices</h4><p class="pa-sub">' + (sub || "fórmulas do Painel Indicadores de Desempenho · custo que manteria a margem da base com o faturamento real") + '</p><table class="pa-gr"><thead><tr><th></th><th>' + mesTxt + " × FCST ant.</th><th>Ano × FCST ant.</th></tr></thead><tbody>" + linhas +
      '</tbody></table><div class="pa-gap">' + gap(M, "Custo real − relativo · " + mesTxt) + gap(Y, "Custo real − relativo · ano") + "</div>" + IDX_LEG_PA + "</div>";
  }

  // registro leve para a pagina RPCO (SNAPSHOT ano 9991): o resumo de cada OS, gerencia, superintendencia e da empresa
  var ANO_RPCO = 9991;
  async function lerRpco(forcar) {
    if (st.rpco && !forcar) return st.rpco;
    var mapa = {}, linhas = await A.tab5Post(window.FLOW_LER_SNAPSHOT_URL, { ano: ANO_RPCO });
    (linhas || []).forEach(function (l) {
      var tit = String(l && l.titulo || ""); if (tit.indexOf("RPCO_") !== 0 || !l.dados) return;
      var id = parseInt(l.id, 10) || 0; if (mapa[tit] && mapa[tit].id >= id) return;
      var d = null; try { d = JSON.parse(l.dados); } catch (e) { return; }
      mapa[tit] = { id: id, d: d };
    });
    st.rpco = mapa; return mapa;
  }
  async function gravarRpco(nivel, k, R, cobrar, meta) {
    if (!R) return false;
    var mapa = await lerRpco(true), tit = "RPCO_" + nivel.toUpperCase() + " " + k, reg = mapa[tit] || { id: 0 };
    // 03/12/2026 (usuario): a RPCO mostra o texto que a Aba 6 gerou, sem recalcular nada na pagina -> grava as linhas prontas
    var linhasTxt = resumoLinhas(R), cobrarTxt = cobrar || "";
    try { if (window.NPE_RESUMO && window.NPE_RESUMO.cobrarExec) cobrarTxt = window.NPE_RESUMO.cobrarExec(R, cobrar || "", (meta && meta.ano) || 0); } catch (eC) {}
    // 04/12/2026 (usuario): grava tambem o resumo simples (blocos), que e o que a RPCO mostra
    var blocos = null; try { blocos = window.NPE_RESUMO && window.NPE_RESUMO.simples ? window.NPE_RESUMO.simples(R, cobrarTxt) : null; } catch (eB) {}
    var dados = Object.assign({ nivel: nivel, chave: k, R: R, cobrar: cobrar || "", linhas: linhasTxt, cobrarTxt: cobrarTxt, blocos: blocos, em: new Date().toISOString() }, meta || {});
    var corpo = JSON.stringify(dados);
    if (corpo.length > 60000 && dados.bases) { delete dados.bases; corpo = JSON.stringify(dados); }
    var r = await fetch(window.FLOW_GRAVAR_SNAPSHOT_URL, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: reg.id || 0, titulo: tit, ano: ANO_RPCO, mes: dados.mes || 1, dados: corpo, geradoPor: "" }) });
    if (!(r.ok || r.status === 202)) throw new Error("O SharePoint recusou o resumo da RPCO (" + r.status + ").");
    st.rpco = null; return true;
  }
  function basesLeves(bs) { return bs.map(function (b) { var c = Object.assign({}, b); delete c.alertas; c.causas = (b.causas || []).slice(0, 3); return c; }); }
  function promptCobrar(R, lim, acoes, quem) {
    var v4 = R && R.v === 4;
    return "\n\nRESUMO PARA A RPCO (calculado; " + (v4 ? "orçamento flexível: a meta é a margem do executivo sobre o faturamento real e cada grupo de contas é comparado com o executivo ajustado ao faturamento (executivo × faturamento real ÷ faturamento do executivo)" : "régua: custo por HHT contra o ideal da margem do executivo") + "; é o bloco que vai para a página RPCO):\n" +
      resumoLinhas(R).map(function (l) { return "  " + l; }).join("\n") +
      "\nINCLUA NO JSON TAMBÉM o campo \"cobrar\": (até " + lim + " caracteres: " + acoes + " curta(s), separadas por ponto e vírgula, citando " + quem + (v4 ? " que mais pesam nas causas do resumo e o que corrigir" : " que mais tiram o custo por hora do ideal e o que corrigir na projeção") + "; sem repetir os valores do resumo).";
  }

  function coletarOS(os, ano, mes, dados) {
    var contract = contratoDa(os);
    if (!contract || !contract.monthHistory) throw new Error("Os dados da OS " + os + " não chegaram ao app. Selecione uma única OS no Power BI.");
    var H = hier()[os] || {};
    // 17/11/2026 (usuario): nenhum mes fica de fora. Todo mes ate o do filtro e avaliado pelos valores do sistema,
    // fechado ou nao, com ou sem comentario. Sem comentario faltam so a justificativa e o plano -- e isso conta contra.
    var p0 = 1;
    var semTrat = [];
    for (var mt = 1; mt <= mes; mt++) {
      var temT = false;
      for (var it = 1; it <= 24 && !temT; it++) if (limparAta(ata(os, it, mt)) || limparAta(ata(os, it, mt, "GESTOR"))) temT = true;
      if (!temT) semTrat.push(mt);
    }
    var mesesVal = A.mesesValidadosDaOS ? A.mesesValidadosDaOS(os, mes) : [];
    var S = montarSeries(dados, mes);
    S.fin = montarFin(dados, mes, S);
    if (dados.fer) { S.rh.fer30 = dados.fer.f30; S.rh.fer45 = dados.fer.f45; S.rh.ferSaldo = dados.fer.saldo; S.rh.ferTot = dados.fer.tot; }
    if (dados.ferRH && dados.ferRH.f45 != null) S.rh.fer45 = dados.ferRH.f45;   // 16/11: mais de 45 dias pela regra do painel RH (igual ao #14)
    S.proj = conferirProjecao(S, (dados.proj || []).slice().sort(function (a, b) { return a.m - b.m; }));
    try { S.regua = reguaTendencia(S, dados, mes, os, ano, H); } catch (eR) { S.regua = null; console.warn('regua de tendencia', eR); }
    try { S.resumo = resumoRpcoOS(S, S.regua); } catch (eS) { S.resumo = null; console.warn('resumo RPCO', eS); }
    try { S.orc = orcFatos(S, (contract.monthHistory || {})[mes] || {}, mes); } catch (eO) { S.orc = []; console.warn('fatos do orcamento', eO); }
    var semAtiv = [];
    for (var ma = 1; ma <= mes; ma++) if (!mesComAtividade(S, ma)) semAtiv.push(ma);
    function inat(m) { return semAtiv.indexOf(m) >= 0; }
    semTrat = semTrat.filter(function (m) { return !inat(m); });
    for (var m1 = 1; m1 <= mes; m1++) if (!inat(m1)) { p0 = m1; break; }
    var md = contract.monthHistory[mes] || {};
    // Valores das caixas: vem na URL so para o mes selecionado; fora dele, o historico mensal.
    var P = params(), cx = (mes === mesAtivo());
    function num(t) {
      if (t == null) return null; t = String(t).trim(); if (!t || t === "-") return null;
      var neg = /^\(.*\)$/.test(t) || t.charAt(0) === "-";
      t = t.replace(/[()R$\s%a-zA-Z]/g, "").replace(/^-/, "").replace(/\./g, "").replace(",", ".");
      var v = parseFloat(t); return isNaN(v) ? null : (neg ? -v : v);
    }
    var kpi = {
      fatAno: cx ? num(P.get("FatRealAno")) : md.fatAnoRealV, fatMeta: cx ? num(P.get("FatExecAno")) : md.fatAnoExecV,
      resAno: cx ? num(P.get("ResRealAno")) : md.resAnoRealV, resMeta: cx ? num(P.get("ResExecAno")) : md.resAnoExecV,
      margReal: cx && num(P.get("MargReal")) != null ? num(P.get("MargReal")) / 100 : null,
      margMeta: cx && num(P.get("MargExec")) != null ? num(P.get("MargExec")) / 100 : null,
      perdaAcum: cx && num(P.get("PerdaAcum")) != null ? num(P.get("PerdaAcum")) : md.perdaAcumV, perdaPct: md.perdaPctAcum, absAcum: md.absenteismoAcumPct, absMeta: md.absenteismoMetaPct,
      turnAcum: md.turnoverAcumPct, assertAcum: S.assert ? S.assert.acum[S.assert.acum.length - 1] : null,
      heMes: S.rh.he[S.rh.he.length - 1], heMedia: null
    };
    var hs = S.rh.he.filter(function (v) { return v != null; });
    if (hs.length) kpi.heMedia = hs.reduce(function (a, b) { return a + b; }, 0) / hs.length;
    // 16/11/2026 (usuario): numeros dos paineis para os indicadores qualitativos, com as regras deles.
    // #13 Excesso de HE: pessoas acima do limite no mes (PARADA 60 h, demais 55 h; painel RH);
    // #14 Acumulo de ferias: qualquer pessoa com mais de 45 dias = nao aderente (painel RH; so a posicao de hoje);
    // #7 Receita Ideal: perda total acima de 4% da receita ideal = nao aderente (painel Receita Ideal).
    // Indicador ja marcado pelo Master segue a marcacao; o numero apurado vai junto para a IA.
    var hexM = {}; (dados.hex || []).forEach(function (x) { hexM[x.m] = x; });
    var ptM = {}; norm(dados.ri2).forEach(function (x) { if (x.tipo === "PT") ptM[parseInt(x.mes, 10)] = { perda: +x.valor || 0, ideal: +x.pct || 0 }; });
    S.qual = { hex: hexM, pt: ptM, fer45: dados.ferRH ? dados.ferRH.f45 : null };
    function apuraQual(id, m) {
      if (id === 13) { var h = hexM[m]; if (!h || h.acima == null) return null;
        return { st: h.acima > 0 ? "bad" : "ok", txt: fmt(h.acima) + (h.acima === 1 ? " pessoa" : " pessoas") + " acima do limite de hora extra no mês (55 h rotina, 60 h parada)" + (h.pessoas != null ? " · " + fmt(h.pessoas) + " pessoas com HE · " + fmt(h.horas || 0) + " h" : "") }; }
      if (id === 14) { if (m !== mes || S.qual.fer45 == null) return null;
        return { st: S.qual.fer45 > 0 ? "bad" : "ok", txt: fmt(S.qual.fer45) + (S.qual.fer45 === 1 ? " pessoa" : " pessoas") + " com mais de 45 dias de férias (posição de hoje, painel RH)" }; }
      // 17/11/2026: SAF e CAF tem o numero no sistema; sem a validacao do Master, vale a contagem do mes
      if (id === 15 || id === 16) { var mh0 = contract && contract.monthHistory ? contract.monthHistory[m] : null; if (!mh0) return null;
        var nq = id === 15 ? mh0.safCount : mh0.cafCount; if (nq == null) return null;
        return { st: nq > 0 ? "bad" : "ok", txt: fmt(nq) + (nq === 1 ? " ocorrência " : " ocorrências ") + (id === 15 ? "SAF" : "CAF") + " no mês (sistema)" }; }
      if (id === 7) { var t = ptM[m]; if (!t || !t.ideal) return null; var pc = t.perda / t.ideal;
        return { st: pc > 0.04 ? "bad" : "ok", txt: "perda " + moeda(t.perda) + " = " + fmt(pc * 100, 2) + "% da Receita Ideal " + moeda(t.ideal) + " (referência 4%)" }; }
      return null;
    }
    // 01/12/2026 (usuario): a situacao de cada indicador no book tem de ser IDENTICA a da Aba 1. O card da Aba 1
    // mostra a marcacao do Master ("Aderencia (Master) -- sobrepoe o calculo automatico"): Aderente, Nao aderente
    // ou N/A. Marcado = vale a marcacao; Pendente = vale o calculo. Antes o #17 (sem nota de pesquisa) e o #19
    // (manual) ficavam sempre "nao avaliado" mesmo marcados.
    var ROT_MARCA = { ok: "Aderente", bad: "Não aderente", nsa: "N/A (não se aplica no mês)" };
    function marcaMaster(id, m) {
      var k = A.qualKey ? A.qualKey(id) : ""; if (!k || !A.getQualitativeEval) return "";
      var v = A.getQualitativeEval(os, m, k);
      return v === "ADERENTE" ? "ok" : v === "NAO_ADERENTE" ? "bad" : v === "NA" ? "nsa" : "";
    }
    var inds = [];
    CATS.forEach(function (c) {
      c.ids.forEach(function (id) {
        var strip = "", m, sts = [];
        var caixa = primeiraLinha(ata(os, id, mes));
        var vals = [], diverge = [];
        for (m = 1; m <= mes; m++) {
          var st0 = inat(m) ? "" : statusMes(contract, m, id, os), v0 = inat(m) ? "sem atividade no mês (sem faturamento, custo nem efetivo)" : valorApurado(contract, m, id);
          var q0 = inat(m) ? null : apuraQual(id, m);
          if (q0) {
            if (/ainda n\u00e3o avaliada/.test(v0) || ((id === 15 || id === 16) && (!st0 || st0 === "na"))) { st0 = q0.st; v0 = q0.txt; }       // Master nao marcou: vale o numero do painel
            else if (v0.indexOf("painel RH") < 0) v0 = (v0 ? v0 + " | " : "") + "apurado: " + q0.txt   // 17/11: a caixa da Aba 1 ja traz o numero do painel RH (#13/#14)
               + (st0 && st0 !== "na" && st0 !== q0.st ? " (a marcação diverge do número)" : "");
          }
          var mk = inat(m) ? "" : marcaMaster(id, m);
          if (mk) { st0 = mk; v0 = (v0 ? v0 + " | " : "") + "marcação do Máster na Aba 1: " + ROT_MARCA[mk]; }
          sts.push(st0); vals.push(v0);
          strip += inat(m) ? "-" : ({ ok: "A", bad: "N", na: "V", nsa: "-" }[st0] || "-");
          var ap = statusApurado(contract, m, id), pc = statusCaixa(os, m, id);
          if (!inat(m) && ap && pc && ap !== "na" && pc !== "na" && ap !== pc) diverge.push(MES[m] + " (parecer: " + ({ ok: "atendeu", bad: "não atendeu", na: "não avaliado" }[pc]) + ")");
        }
        var s = sts[sts.length - 1];
        var vMes = vals[vals.length - 1];
        inds.push({ id: id, nome: NOME[id], cat: c.cat, st: s === "nsa" ? "na" : (s || "na"), strip: strip, vals: vals, diverge: diverge,
          pill: s === "ok" ? "ATENDEU" : s === "bad" ? "NÃO ATENDEU" : s === "nsa" ? "N/A" : "NÃO AVALIADO",
          val: (vMes || caixa.replace(/\s\|\s/g, " · ")).slice(0, 260) });
      });
    });
    // 01/12/2026 (usuario): redutores da meritocracia pelos NUMEROS do sistema (SAF/CAF do mes, ultima pesquisa
    // de satisfacao do ano, Boas Praticas do card); so a assertividade segue a validacao do Master (#4 da Aba 1).
    var red = { saf: [], caf: [], sat: null, bp: null };
    for (var mr = 1; mr <= mes; mr++) {
      var mhr = contract.monthHistory[mr] || {};
      red.saf.push(typeof mhr.safCount === "number" ? mhr.safCount : null);
      red.caf.push(typeof mhr.cafCount === "number" ? mhr.cafCount : null);
    }
    var satAno = (S.sat || []).filter(function (x) { return String(x[0]).indexOf(String(ano)) === 0; });
    if (satAno.length) { var su = satAno[satAno.length - 1]; red.sat = { ref: su[0], v: su[1], meta: su[2] }; }
    try {
      if (A.bpPerio && A.bpMeta) {
        var per = A.bpPerio(contract), bm = A.bpMeta();
        if (per === "S") red.bp = { per: "S", meta: bm,
          s1: mes >= 7 ? { aprov: contract.bpAprovS1 || 0, recon: contract.bpReconS1 || 0 } : A.bpSemestreAte(contract, mes),
          s2: mes >= 7 ? A.bpSemestreAte(contract, mes) : null };
        else if (per === "E") red.bp = { per: "E", meta: bm, ev: A.bpEventoAte(contract, mes) };
      }
    } catch (eB) { console.warn("BP do redutor", eB); }
    // 03/12/2026 (usuario): indicadores em ordem de numero (#1, #2, #3...), nao por categoria
    inds.sort(function (a, b) { return a.id - b.id; });
    return { contract: contract, H: H, p0: p0, mesesVal: mesesVal, semTrat: semTrat, semAtiv: semAtiv, S: S, kpi: kpi, inds: inds, red: red };
  }

  // ------------------------------------------------------------------ prompt da OS (relatório v2)
  function linhaSerie(arr, f) { return arr.map(function (v, i) { return MES[i + 1] + " " + (v == null ? "–" : (f ? f(v) : fmt(v))); }).join(" · "); }
  function rs(v) { return moeda(v); }
  function cu(v) { return v == null ? "–" : moeda(Math.abs(v)); }
  function dif(v) { return v == null ? "–" : moeda(Math.abs(v)) + (v < 0 ? " a mais" : " a menos"); }
  function difZ(v) { return v == null ? "–" : Math.round(v) === 0 ? "igual (sem revisão)" : dif(v); }
  // 07/12/2026 (usuario): separar no ano a diferenca do mes e a revisao dos meses seguintes
  function REGRA_SPLIT(P) { var m = MES[P.sp.m], r = restoNome(P.sp.m); return "Nas contas do ano, a diferença = parte de " + m + " (realizado contra o FCST anterior do mês) + revisão de " + r + " (FCST novo contra o FCST anterior nesses meses). Quando a revisão é igual (sem revisão), a diferença do ano é a mesma de " + m + ": não a apresente como um fato novo do ano; diga que o FCST novo manteve " + r + " e que o ano repete " + m + ". Quando há revisão, diga o que foi revisto em " + r + "."; }
  // 07/12/2026 (usuario): ponte para a IA com o valor do custo de cada grupo (realizado | FCST anterior | diferenca) e o custo total
  function ponteValTxt(P) {
    var gs = P.grupos.filter(function (g) { return Math.abs(g.pp) >= 0.05 || (g.r != null && Math.abs(g.r - g.b) >= 1000); }).map(function (g) {
      var s = g.r != null ? splitGrupo(P, g.g, g.r - g.b) : null;
      return g.g.replace(/^[\d.]+\s*/, "") + " " + (g.pp > 0 ? "+" : g.pp < 0 ? "−" : "") + fmt(Math.abs(g.pp), 2) + " p.p." +
        (g.r != null ? " (custo realizado " + cu(g.r) + ", FCST anterior " + cu(g.b) + ", " + dif(g.r - g.b) + (s ? "; " + MES[P.sp.m] + " " + difZ(s[0]) + "; revisão " + restoNome(P.sp.m) + " " + difZ(s[1]) : "") + ")" : "");
    }).join("; ");
    if (P.CR == null) return gs;
    var st = splitCusto(P);
    return gs + ". CUSTO TOTAL: realizado " + cu(P.CR) + ", FCST anterior " + cu(P.CB) + " (" + dif(P.CR - P.CB) + (st ? "; " + MES[P.sp.m] + " " + difZ(st[0]) + "; revisão " + restoNome(P.sp.m) + " " + difZ(st[1]) : "") + "). " + REGRA_VALORES;
  }
  var REGRA_VALORES = "Ao falar de custo, cite o valor do custo e o do FCST anterior, e só depois a diferença: só a diferença não deixa ver o tamanho do custo e, no ano, parece o mês. PADRÃO ÚNICO em todo o texto, sem exceção: período (no mês ou no ano), REALIZADO (no ano, realizado + projetado), FCST ANTERIOR e a DIFERENÇA, nessa ordem e com o rótulo de cada valor. Exemplo: \"No ano, salários: realizado + projetado R$ A, FCST anterior R$ B, R$ (A − B) a menos.\" Nunca escreva dois valores sem dizer qual é qual, nem inverta a ordem (FCST anterior antes do realizado), nem deixe o leitor adivinhar se o valor é do mês ou do ano.";
  function fatSplitTxt(P) { var s = splitFat(P); if (!s) return ""; return " Diferença do faturamento do ano: " + MES[P.sp.m] + " " + moeda(s[0]) + " | revisão de " + restoNome(P.sp.m) + " " + (Math.round(s[1]) === 0 ? "igual (sem revisão)" : moeda(s[1])) + "."; }
  // 16/11/2026 (usuario): faturamento e custo tem que acompanhar o efetivo. Faturamento por pessoa estavel; quando
  // o efetivo cai, o custo cai junto -- so no mes das demissoes o custo pode subir, pelas rescisoes, e isso e
  // apontado. Comparar so com o executivo nao basta (ele nao e corrigido mes a mes). Tolerancia de 5 p.p.
  // Devolve as linhas por mes e os meses fora, para cruzar com a justificativa do responsavel.
  var TOL_COER = 0.05;
  function coerenciaEfetivo(S) {
    var rh = S.rh || {}, fo = (S.fin && S.fin.folha) || {}, out = [], fora = [], rows = [];
    function pc(v) { return (v >= 0 ? "+" : "") + fmt(v * 100, 2) + "%"; }
    for (var i = 0; i < S.meses.length; i++) {
      var m = S.meses[i], e1 = rh.efet[i], f1 = rh.fat[i], r1 = rh.res[i], h1 = (rh.hht || [])[i];
      if (!e1 || f1 == null || r1 == null) continue;
      var c1 = f1 - r1, rc1 = Math.abs((fo.rescTot || [])[i] || 0), dem = (rh.dem || [])[i] || 0;
      // indicadores de proporcao: faturamento e custo por pessoa e por hora trabalhada
      var row = { m: m, efet: e1, hht: h1, fat: f1, custo: c1, res: r1, dem: dem, resc: rc1,
        fpp: f1 / e1, cpp: c1 / e1, fph: h1 ? f1 / h1 : null, cph: h1 ? c1 / h1 : null };
      rows.push(row);
      if (i === 0) continue;
      var e0 = rh.efet[i - 1], f0 = rh.fat[i - 1], r0 = rh.res[i - 1];
      if (!e0 || !f0 || r0 == null) continue;
      var c0 = f0 - r0;
      if (!(c0 > 0) || !(c1 > 0)) continue;
      var dE = e1 / e0 - 1, dF = f1 / f0 - 1, dC = c1 / c0 - 1;
      var rc0 = Math.abs((fo.rescTot || [])[i - 1] || 0);
      var dCs = (c0 - rc0) > 0 ? (c1 - rc1) / (c0 - rc0) - 1 : null;
      // HHT ao lado: admissao ou demissao no meio do mes mexe no efetivo da folha sem mexer no mes inteiro de horas
      var h0 = (rh.hht || [])[i - 1], dH = h0 && h1 != null ? h1 / h0 - 1 : null;
      row.dE = dE; row.dF = dF; row.dC = dC; row.dH = dH; row.dCs = dCs;
      var fatTxt, custoTxt, ruim = false;
      if (Math.abs(dF - dE) <= TOL_COER) { fatTxt = "faturamento coerente com o efetivo"; row.fatSt = "ok"; }
      else {
        fatTxt = "FATURAMENTO FORA DO ESPERADO PELO EFETIVO (" + (dF > dE ? "acima" : "abaixo") + " em " + fmt(Math.abs(dF - dE) * 100, 2) + " p.p.)";
        if (dH != null && Math.abs(dF - dH) <= TOL_COER) { fatTxt += ", mas acompanhou o HHT (" + pc(dH) + "): a diferença vem de admissão ou demissão no meio do mês, confirme na justificativa"; row.fatSt = "hht"; }
        else { if (dH != null) fatTxt += " e também fora do HHT (" + pc(dH) + ")"; row.fatSt = dF > dE ? "acima" : "abaixo"; }
        ruim = true;
      }
      var gap = dC - dE;
      if (Math.abs(gap) <= TOL_COER) { custoTxt = "custo coerente com o efetivo"; row.custoSt = "ok"; }
      else if (gap > 0) {
        if (dem > 0 && rc1 > 0 && dCs != null && Math.abs(dCs - dE) <= TOL_COER) { custoTxt = "custo acima do esperado pelo efetivo SÓ pelas rescisões do mês das demissões (" + dem + " demissões, rescisões " + rs(rc1) + "): esperado neste mês, mas tem que ser apontado"; row.custoSt = "resc"; }
        else if (dem > 0 && rc1 > 0) { custoTxt = "CUSTO ACIMA DO ESPERADO PELO EFETIVO MESMO SEM AS RESCISÕES (" + dem + " demissões, rescisões " + rs(rc1) + "; sem elas o custo variou " + (dCs == null ? "–" : pc(dCs)) + ")"; ruim = true; row.custoSt = "acima"; }
        else { custoTxt = "CUSTO ACIMA DO ESPERADO PELO EFETIVO SEM DEMISSÃO QUE EXPLIQUE"; ruim = true; row.custoSt = "acima"; }
      } else { custoTxt = "CUSTO ABAIXO DO ESPERADO PELO EFETIVO (" + (dE >= 0 ? "subiu menos que o efetivo" : "caiu mais que o efetivo") + "; conferir custo de pessoal ainda não lançado, lançamento fora do mês ou estorno)"; ruim = true; row.custoSt = "abaixo"; }
      row.ruim = ruim;
      out.push(MES[m] + ": efetivo " + fmt(e0) + "→" + fmt(e1) + " (" + pc(dE) + ")" + (dH != null ? ", HHT " + pc(dH) : "") + ", faturamento " + pc(dF) + ", custo " + pc(dC) +
        (rc1 ? " (sem rescisões " + (dCs == null ? "–" : pc(dCs)) + ")" : "") + ", resultado " + rs(r0) + "→" + rs(r1) +
        "; faturamento por pessoa " + rs(f0 / e0) + "→" + rs(f1 / e1) + ", custo por pessoa " + rs(c0 / e0) + "→" + rs(c1 / e1) +
        (h0 && h1 ? ", faturamento por hora " + rs(f0 / h0) + "→" + rs(f1 / h1) + ", custo por hora " + rs(c0 / h0) + "→" + rs(c1 / h1) : "") +
        "; demissões " + dem + (rc1 ? ", rescisões " + rs(rc1) : "") + ". Leitura: " + fatTxt + "; " + custoTxt + ".");
      if (ruim) fora.push(m);
    }
    return { linhas: out, fora: fora, rows: rows };
  }

  // 23/11/2026 (usuario): diagnostico INTEGRADO de faturamento, efetivo e custo -- nao separar o faturamento do custo.
  // ANO contra o FCST ANTERIOR de cada mes (07/12/2026; antes era o executivo): razao de volume = efetivo real / efetivo do PR;
  // faturamento e custo esperados = FCST anterior x razao. A diferenca de resultado fecha, sem sobra, em tres parcelas: VOLUME (o que o
  // efetivo a mais ou a menos traria na margem do executivo = resultado exec x (razao - 1)), FATURAMENTO POR PESSOA
  // (real - esperado) e CUSTO POR PESSOA (esperado - real; negativo = custou mais que a proporcao). Calculado mes a mes e
  // somado (o efetivo do executivo pode mudar no ano). Meses sem efetivo no executivo ficam numa parcela propria.
  // MES contra o FCST ANTERIOR: mesma conta com o efetivo do PR do mes (o PR nao guarda versao por FCST).
  function diagEfetivo(S) {
    if (!S || !S.fin || !S.fin.fc || !S.rh || !S.meses) return null;
    var rh = S.rh, fo = S.fin.folha || {}, rows = [];
    var A = { FR: 0, FE: 0, CR: 0, CE: 0, RR: 0, RE: 0, vol: 0, dFat: 0, dCus: 0, fatEsp: 0, cusEsp: 0, fatEspT: 0, cusEspT: 0, sEf: 0, sEx: 0, fV: 0, feV: 0, cV: 0, ceV: 0, n: 0, h: 0, hx: 0, hEf: 0, hEx: 0 };
    S.fin.fc.forEach(function (o) {
      var i = S.meses.indexOf(o.m);
      // 07/12/2026 (usuario): base = FCST ANTERIOR do mes (faturamento/resultado) e PR do mes (efetivo/HHT); o executivo saiu da comparacao
      if (i < 0 || o.fat == null || o.res == null || o.fatFc == null || o.resFc == null) return;
      var ef = rh.efet[i], ex = (rh.efetPR || [])[i], cr = o.fat - o.res, ce = o.fatFc - o.resFc;
      var r = { m: o.m, ef: ef, ex: ex, fat: o.fat, fe: o.fatFc, cr: cr, ce: ce, res: o.res, re: o.resFc, adm: (rh.adm || [])[i] || 0, dem: (rh.dem || [])[i] || 0,
        tin: (rh.tIn || [])[i] || 0, tout: (rh.tOut || [])[i] || 0, h: (rh.hht || [])[i], hx: (rh.hhtPR || [])[i], resc: Math.abs((fo.rescTot || [])[i] || 0), pend: o.pend || null, ajuste: o.ajuste || null };
      if (ef > 0 && ex > 0) {
        r.v = ef / ex; r.fatEsp = o.fatFc * r.v; r.cusEsp = ce * r.v; r.vol = o.resFc * (r.v - 1); r.dFat = o.fat - r.fatEsp; r.dCus = r.cusEsp - cr;
        A.vol += r.vol; A.dFat += r.dFat; A.dCus += r.dCus; A.fatEsp += r.fatEsp; A.cusEsp += r.cusEsp; A.fatEspT += r.fatEsp; A.cusEspT += r.cusEsp;
        A.sEf += ef; A.sEx += ex; A.fV += o.fat; A.feV += o.fatFc; A.cV += cr; A.ceV += ce; A.n++;
        if (r.h != null && r.hx) { A.h += r.h; A.hx += r.hx; A.hEf += ef; A.hEx += ex; }
      } else { A.fatEspT += o.fatFc; A.cusEspT += ce; }
      A.FR += o.fat; A.FE += o.fatFc; A.CR += cr; A.CE += ce; A.RR += o.res; A.RE += o.resFc;
      rows.push(r);
    });
    if (!rows.length) return null;
    A.semEx = rows.filter(function (r) { return r.v == null; }).map(function (r) { return r.m; });
    A.resto = (A.RR - A.RE) - (A.vol + A.dFat + A.dCus);
    A.efMed = A.n ? A.sEf / A.n : null; A.exMed = A.n ? A.sEx / A.n : null; A.v = A.sEx ? A.sEf / A.sEx : null;
    A.fppR = A.sEf ? A.fV / A.sEf : null; A.fppE = A.sEx ? A.feV / A.sEx : null; A.cppR = A.sEf ? A.cV / A.sEf : null; A.cppE = A.sEx ? A.ceV / A.sEx : null;
    A.hppR = A.hEf ? A.h / A.hEf : null; A.hppE = A.hEx ? A.hx / A.hEx : null;
    var com = rows.filter(function (r) { return r.ef > 0; }), comX = rows.filter(function (r) { return r.ex > 0; });
    var mov = { adm: soma(rows.map(function (r) { return r.adm; })), dem: soma(rows.map(function (r) { return r.dem; })), tin: soma(rows.map(function (r) { return r.tin; })), tout: soma(rows.map(function (r) { return r.tout; })),
      resc: soma(rows.map(function (r) { return r.resc; })), ef0: com.length ? com[0].ef : null, ef1: com.length ? com[com.length - 1].ef : null, m0: com.length ? com[0].m : null, m1: com.length ? com[com.length - 1].m : null,
      ex0: comX.length ? comX[0].ex : null, ex1: comX.length ? comX[comX.length - 1].ex : null };
    var mm = S.meses[S.meses.length - 1], im = S.meses.length - 1, fm = S.fin.fc.filter(function (o) { return o.m === mm; })[0], M = null;
    if (fm && fm.fatFc != null && fm.resFc != null && fm.fat != null && fm.res != null) {
      var efm = rh.efet[im], epm = (rh.efetPR || [])[im], hm = (rh.hht || [])[im], hpm = (rh.hhtPR || [])[im], crm = fm.fat - fm.res, cfm = fm.fatFc - fm.resFc;
      M = { m: mm, fat: fm.fat, ff: fm.fatFc, cr: crm, cf: cfm, res: fm.res, rf: fm.resFc, ef: efm, ep: epm, h: hm, hp: hpm, pend: fm.pend || null, ajuste: fm.ajuste || null,
        adm: (rh.adm || [])[im] || 0, dem: (rh.dem || [])[im] || 0, resc: Math.abs((fo.rescTot || [])[im] || 0) };
      if (efm > 0 && epm > 0) { M.v = efm / epm; M.fatEsp = fm.fatFc * M.v; M.cusEsp = cfm * M.v; M.vol = fm.resFc * (M.v - 1); M.dFat = fm.fat - M.fatEsp; M.dCus = M.cusEsp - crm; }
      if (hm != null && hpm) M.vh = hm / hpm;
    }
    return { base: "fc", ano: A, meses: rows, mov: mov, mes: M };
  }
  function pcs(v) { return v == null || !isFinite(v) ? "–" : (v >= 0 ? "+" : "") + fmt(v * 100, 2) + "%"; }
  function cusTxt(d) { return d == null ? "–" : (d < 0 ? "acima do esperado " + rs(-d) : "abaixo do esperado " + rs(d)); }
  function diagLinhas(D) {
    if (!D) return [];
    var A = D.ano, L = [], ult = MES[D.meses[D.meses.length - 1].m], mv = D.mov;
    L.push("DIAGNÓSTICO INTEGRADO EFETIVO x FATURAMENTO x CUSTO (calculado pelo app; use estes números e esta leitura; as parcelas somam exatamente a diferença de resultado):");
    if (A.n) {
      L.push("  JAN A " + ult.toUpperCase() + ", CADA MÊS CONTRA O SEU FCST ANTERIOR (efetivo e HHT contra o PR do mês): efetivo médio real " + fmt(A.efMed, 0) + " pessoas x " + fmt(A.exMed, 0) + " no PR (" + pcs(A.v - 1) + ").");
      L.push("  Faturamento real " + rs(A.FR) + " x FCST anterior " + rs(A.FE) + "; com o efetivo real, o faturamento esperado seria " + rs(A.fatEspT) + " (faturamento por pessoa-mês real " + rs(A.fppR) + " x FCST " + rs(A.fppE) + ").");
      L.push("  Custo real " + rs(A.CR) + " x FCST anterior " + rs(A.CE) + "; com o efetivo real, o custo esperado seria " + rs(A.cusEspT) + " (custo por pessoa-mês real " + rs(A.cppR) + " x FCST " + rs(A.cppE) + ").");
      L.push("  Resultado real " + rs(A.RR) + " x FCST anterior " + rs(A.RE) + " (diferença " + rs(A.RR - A.RE) + ") = volume de pessoas " + rs(A.vol) + " + faturamento por pessoa " + rs(A.dFat) +
        " + custo por pessoa " + rs(A.dCus) + " (custo " + cusTxt(A.dCus) + ")" + (Math.abs(A.resto) >= 1 ? " + meses sem efetivo no PR (" + A.semEx.map(function (m) { return MES[m]; }).join(", ") + ") " + rs(A.resto) : "") + ".");
      if (A.hppR != null) L.push("  HHT: real " + fmt(A.h, 0) + " h x PR " + fmt(A.hx, 0) + " h; horas por pessoa-mês real " + fmt(A.hppR, 1) + " x PR " + fmt(A.hppE, 1) + ".");
    } else L.push("  Sem efetivo no PR para esta OS: não dá para separar o efeito do volume de pessoas; compare faturamento e custo com o efetivo da folha mês a mês.");
    L.push("  MOVIMENTAÇÃO DO PERÍODO: admissões " + mv.adm + ", demissões " + mv.dem + ", transferências entrando " + mv.tin + " e saindo " + mv.tout + "; efetivo da folha " + (mv.m0 ? MES[mv.m0] + " " + fmt(mv.ef0) + " → " + MES[mv.m1] + " " + fmt(mv.ef1) : "–") +
      (mv.ex0 != null ? "; o PR previa " + fmt(mv.ex0) + " → " + fmt(mv.ex1) + " (variação prevista " + (mv.ex1 - mv.ex0 >= 0 ? "+" : "") + fmt(mv.ex1 - mv.ex0) + " pessoas; realizada " + (mv.ef1 - mv.ef0 >= 0 ? "+" : "") + fmt(mv.ef1 - mv.ef0) + ")" : "; sem efetivo no PR") +
      "; rescisões no período " + rs(mv.resc) + ".");
    L.push("  MÊS A MÊS (efetivo real x PR | faturamento real x esperado pelo efetivo (FCST anterior do mês × efetivo real ÷ PR) | custo real x esperado pelo efetivo | admissões/demissões | rescisões):");
    D.meses.forEach(function (r) {
      L.push("    " + MES[r.m] + ": " + fmt(r.ef) + " x " + (r.ex ? fmt(r.ex) : "–") + (r.v ? " (" + pcs(r.v - 1) + ")" : "") + " | " + rs(r.fat) + " x " + (r.fatEsp != null ? rs(r.fatEsp) + " (" + rs(r.dFat) + ")" : "–") +
        " | " + rs(r.cr) + " x " + (r.cusEsp != null ? rs(r.cusEsp) + " (" + cusTxt(r.dCus) + ")" : "–") + " | " + r.adm + "/" + r.dem + (r.resc ? " | rescisões " + rs(r.resc) : "") +
        (r.pend ? " | mês com grupos ainda sem lançamento" : "") + (r.ajuste ? " | receita em ajuste de emissão " + rs(r.ajuste) : ""));
    });
    var M = D.mes;
    if (M) {
      L.push("  MÊS DE " + MES[M.m].toUpperCase() + " contra o FCST ANTERIOR (efetivo e HHT contra o PR do mês): efetivo " + fmt(M.ef) + " x PR " + (M.ep ? fmt(M.ep) : "–") + (M.v ? " (" + pcs(M.v - 1) + ")" : "") +
        "; HHT " + fmt(M.h, 0) + " h x PR " + (M.hp ? fmt(M.hp, 0) + " h" : "–") + (M.vh ? " (" + pcs(M.vh - 1) + ")" : "") + "; admissões " + M.adm + ", demissões " + M.dem + (M.resc ? ", rescisões " + rs(M.resc) : "") + ".");
      L.push("    Faturamento " + rs(M.fat) + " x FCST " + rs(M.ff) + (M.fatEsp != null ? " (esperado pelo efetivo " + rs(M.fatEsp) + ")" : "") + "; custo " + rs(M.cr) + " x FCST " + rs(M.cf) + (M.cusEsp != null ? " (esperado pelo efetivo " + rs(M.cusEsp) + ")" : "") +
        "; resultado " + rs(M.res) + " x FCST " + rs(M.rf) + " (diferença " + rs(M.res - M.rf) + ")" + (M.vol != null ? " = volume de pessoas " + rs(M.vol) + " + faturamento por pessoa " + rs(M.dFat) + " + custo por pessoa " + rs(M.dCus) + " (custo " + cusTxt(M.dCus) + ")" : "") +
        (M.pend ? ". Há grupos de custo ainda sem lançamento no mês: compare com cautela" : "") + ".");
    } else L.push("  MÊS: sem FCST anterior para comparar.");
    return L;
  }
  var REGRA_DIAG = "DIAGNÓSTICO INTEGRADO (campo diagnostico): conte UMA história só, com o bloco DIAGNÓSTICO INTEGRADO, SEMPRE contra o FCST ANTERIOR (o executivo não entra na comparação). Comece pelo mês: efetivo e HHT contra o PR do mês, faturamento, custo e resultado contra o FCST anterior e a diferença dividida nas três parcelas (volume de pessoas, faturamento por pessoa e custo por pessoa), com os valores. Depois, de janeiro ao mês, cada mês contra o seu FCST anterior: quantas pessoas o PR previa e quantas o contrato teve, a movimentação (admissões, demissões e transferências) contra a variação prevista, o que o faturamento e o custo deveriam ser com esse efetivo e o que foram, e em quais meses a diferença apareceu. Faturamento e custo NUNCA são analisados separados um do outro.";
  function chDiag(base, A, real, rotBase) {
    var p = [{ nome: rotBase, v: base / 1000, tipo: "base" }, { nome: "Volume de pessoas", v: A.vol / 1000, tipo: "passo" }, { nome: "Faturamento por pessoa", v: A.dFat / 1000, tipo: "passo" }, { nome: "Custo por pessoa", v: A.dCus / 1000, tipo: "passo" }];
    if (Math.abs(A.resto || 0) >= 1000) p.push({ nome: "Meses sem efetivo no PR", v: A.resto / 1000, tipo: "passo" });
    p.push({ nome: "Resultado real", v: real / 1000, tipo: "base" });
    return cascata(p, { fBase: function (v) { return moeda(v * 1000); }, fPasso: function (v) { return moeda(v * 1000).replace("R$ ", ""); }, fEixo: function (v) { return fmt(v * 1000); }, h: 300, titulo: "Ponte do resultado pelo efetivo" });
  }
  function difCel(d, f) { return '<td class="' + (d != null && d < 0 ? "neg" : "") + '">' + (d == null ? "–" : (d > 0 ? "+" : "") + f(d)) + "</td>"; }
  function diagHTML(D, figura, mesN) {
    if (!D) return "";
    var A = D.ano, M = D.mes, h = "", fN = function (v) { return v == null ? "–" : fmt(v, 0); }, fH = function (v) { return v == null ? "–" : fmt(v, 1); };
    if (A.n) {
      var resEsp = A.RE + A.vol;
      var lin = function (nome, ex, esp, re, f) { return "<tr><td>" + nome + "</td><td>" + f(ex) + "</td><td>" + (esp == null ? "–" : f(esp)) + "</td><td>" + f(re) + "</td>" + difCel(esp == null || re == null ? null : re - esp, f) + "</tr>"; };
      var tab = '<div class="rl-tab"><table><thead><tr><th>Jan a ' + esc(mesN) + '</th><th>FCST anterior / PR</th><th>Esperado com o efetivo real</th><th>Realizado</th><th>Realizado − esperado</th></tr></thead><tbody>' +
        "<tr><td>Efetivo médio (pessoas)</td><td>" + fN(A.exMed) + "</td><td>–</td><td>" + fN(A.efMed) + "</td>" + difCel(A.efMed - A.exMed, fN) + "</tr>" +
        lin("Faturamento", A.FE, A.fatEspT, A.FR, moeda) + lin("Faturamento por pessoa-mês", A.fppE, A.fppE, A.fppR, moeda) +
        lin("Custo", A.CE, A.cusEspT, A.CR, moeda) + lin("Custo por pessoa-mês", A.cppE, A.cppE, A.cppR, moeda) +
        lin("Resultado", A.RE, resEsp, A.RR, moeda) +
        "<tr><td>Margem</td><td>" + pct(A.FE ? A.RE / A.FE : null) + "</td><td>" + pct(A.fatEspT ? resEsp / A.fatEspT : null) + "</td><td>" + pct(A.FR ? A.RR / A.FR : null) + "</td><td>–</td></tr>" +
        (A.hppR != null ? "<tr><td>HHT (h)</td><td>" + fN(A.hx) + "</td><td>–</td><td>" + fN(A.h) + "</td>" + difCel(A.h - A.hx, fN) + "</tr>" + lin("Horas por pessoa-mês", A.hppE, A.hppE, A.hppR, fH) : "") +
        "</tbody></table><p class=\"rl-nota\">Cada mês contra o seu FCST anterior (faturamento, custo e resultado) e o PR do mês (efetivo e HHT). Esperado = FCST anterior × (efetivo real ÷ efetivo do PR), mês a mês. Custo acima do esperado = custou mais do que o FCST anterior previa para o efetivo real. Executivo fora da comparação.</p></div>";
      h += '<div class="rl-duas">' + figura("Jan a " + mesN + " contra o FCST anterior, com o efetivo real", "o que o faturamento e o custo deveriam ser com as pessoas que o contrato teve", tab) +
        figura("De onde vem a diferença de resultado contra o FCST anterior", "jan a " + mesN + " · cada mês contra o seu FCST anterior · as parcelas somam a diferença", chDiag(A.RE, A, A.RR, "Resultado FCST anterior")) + "</div>";
    } else h += '<p class="rl-nota rl-nota-caixa">Sem efetivo no PR para este contrato: a análise abaixo compara faturamento e custo com o efetivo da folha.</p>';
    var mv = D.mov;
    var tabM = '<div class="rl-tab"><table><thead><tr><th>Mês</th><th>Efetivo real</th><th>PR</th><th>Admissões</th><th>Demissões</th><th>Faturamento</th><th>Esperado</th><th>Custo</th><th>Esperado</th><th>Custo x esperado</th><th>Rescisões</th></tr></thead><tbody>' +
      D.meses.map(function (r) {
        return "<tr><td>" + MES[r.m] + "</td><td>" + fN(r.ef) + "</td><td>" + (r.ex ? fN(r.ex) : "–") + "</td><td>" + r.adm + "</td><td>" + r.dem + "</td><td>" + moeda(r.fat) + "</td><td>" + (r.fatEsp != null ? moeda(r.fatEsp) : "–") +
          "</td><td>" + moeda(r.cr) + "</td><td>" + (r.cusEsp != null ? moeda(r.cusEsp) : "–") + '</td><td class="rl-cx">' + (r.dCus != null ? cusTxt(r.dCus) : "–") + "</td><td>" + (r.resc ? moeda(r.resc) : "–") + "</td></tr>";
      }).join("") + "</tbody></table><p class=\"rl-nota\">Movimentação no período: " + mv.adm + " admissões, " + mv.dem + " demissões, " + mv.tin + " transferências entrando e " + mv.tout + " saindo" +
      (mv.ex0 != null ? ". O PR previa " + fN(mv.ex0) + " → " + fN(mv.ex1) + " pessoas; a folha foi de " + fN(mv.ef0) + " para " + fN(mv.ef1) : "") + ".</p></div>";
    h += figura("Mês a mês: efetivo, faturamento e custo contra o esperado pelo efetivo", "esperado = FCST anterior do mês × efetivo real ÷ efetivo do PR", tabM);
    if (M) {
      var lm = function (nome, fc, esp, re, f) { return "<tr><td>" + nome + "</td><td>" + (fc == null ? "–" : f(fc)) + "</td><td>" + (esp == null ? "–" : f(esp)) + "</td><td>" + (re == null ? "–" : f(re)) + "</td>" + difCel(esp == null || re == null ? null : re - esp, f) + "</tr>"; };
      var tabX = '<div class="rl-tab"><table><thead><tr><th>' + esc(MESF[M.m]) + '</th><th>FCST anterior / PR</th><th>Esperado com o efetivo real</th><th>Realizado</th><th>Realizado − esperado</th></tr></thead><tbody>' +
        "<tr><td>Efetivo (pessoas)</td><td>" + fN(M.ep) + "</td><td>–</td><td>" + fN(M.ef) + "</td>" + difCel(M.ep ? M.ef - M.ep : null, fN) + "</tr>" +
        "<tr><td>HHT (h)</td><td>" + fN(M.hp) + "</td><td>–</td><td>" + fN(M.h) + "</td>" + difCel(M.hp ? M.h - M.hp : null, fN) + "</tr>" +
        lm("Faturamento", M.ff, M.fatEsp, M.fat, moeda) + lm("Custo", M.cf, M.cusEsp, M.cr, moeda) + lm("Resultado", M.rf, M.vol != null ? M.rf + M.vol : null, M.res, moeda) +
        "</tbody></table><p class=\"rl-nota\">Efetivo e HHT contra o PR do mês; faturamento, custo e resultado contra o FCST do mês anterior." + (M.pend ? " Há grupos de custo ainda sem lançamento no mês." : "") + "</p></div>";
      h += M.vol != null ? '<div class="rl-duas">' + figura("O mês contra o FCST anterior", "com o efetivo real", tabX) + figura("De onde vem a diferença do mês contra o FCST anterior", MESF[M.m] + " · as parcelas somam a diferença", chDiag(M.rf, { vol: M.vol, dFat: M.dFat, dCus: M.dCus, resto: 0 }, M.res, "Resultado no FCST")) + "</div>"
        : figura("O mês contra o FCST anterior", "", tabX);
    }
    return h;
  }
  // resumo do diagnostico para os grupos e a Diretoria (somas)
  function diagResumo(D) {
    if (!D) return null;
    var A = D.ano, M = D.mes || {};
    return { base: D.base || "ex", n: A.n, FR: A.FR, FE: A.FE, CR: A.CR, CE: A.CE, RR: A.RR, RE: A.RE, fatEsp: A.fatEspT, cusEsp: A.cusEspT, vol: A.vol, dFat: A.dFat, dCus: A.dCus, resto: A.resto, sEf: A.sEf, sEx: A.sEx, nm: A.n,
      efMed: A.efMed, exMed: A.exMed, adm: D.mov.adm, dem: D.mov.dem, resc: D.mov.resc, tin: D.mov.tin, tout: D.mov.tout, ef0: D.mov.ef0, ef1: D.mov.ef1, ex0: D.mov.ex0, ex1: D.mov.ex1,
      mes: D.mes ? { res: M.res, rf: M.rf, vol: M.vol == null ? null : M.vol, dFat: M.dFat == null ? null : M.dFat, dCus: M.dCus == null ? null : M.dCus, ef: M.ef, ep: M.ep, h: M.h, hp: M.hp, fat: M.fat, ff: M.ff, cr: M.cr, cf: M.cf } : null };
  }
  function somarDiag(lista) {
    var T = { FR: 0, FE: 0, CR: 0, CE: 0, RR: 0, RE: 0, fatEsp: 0, cusEsp: 0, vol: 0, dFat: 0, dCus: 0, resto: 0, adm: 0, dem: 0, resc: 0, tin: 0, tout: 0, ef0: 0, ef1: 0, ex0: 0, ex1: 0, efMed: 0, exMed: 0, n: 0, semEf: 0,
      mes: { res: 0, rf: 0, vol: 0, dFat: 0, dCus: 0, ef: 0, ep: 0, fat: 0, ff: 0, cr: 0, cf: 0, n: 0 } };
    lista.forEach(function (d) {
      if (!d) return;
      T.base = (T.base == null || T.base === (d.base || "ex")) ? (d.base || "ex") : "misto";
      ["FR", "FE", "CR", "CE", "RR", "RE", "fatEsp", "cusEsp", "vol", "dFat", "dCus", "resto", "adm", "dem", "resc", "tin", "tout", "ef0", "ef1", "ex0", "ex1"].forEach(function (k) { T[k] += d[k] || 0; });
      if (d.n) { T.efMed += d.efMed || 0; T.exMed += d.exMed || 0; T.n++; } else T.semEf++;
      if (d.mes && d.mes.rf != null) { var x = d.mes; T.mes.n++; ["res", "rf", "fat", "ff", "cr", "cf", "ef", "ep"].forEach(function (k) { T.mes[k] += x[k] || 0; });
        if (x.vol != null) { T.mes.vol += x.vol; T.mes.dFat += x.dFat; T.mes.dCus += x.dCus; } else T.mes.resto = (T.mes.resto || 0) + (x.res - x.rf); }
    });
    return T;
  }
  // 07/12/2026 (usuario): book novo compara contra o FCST anterior (resultado) e o PR (efetivo); book antigo (sem base) era contra o executivo
  function rotDiag(d) { return d && d.base === "fc" ? { r: "FCST anterior", e: "PR" } : d && d.base === "misto" ? { r: "FCST anterior (books novos) ou executivo (antigos)", e: "PR ou executivo" } : { r: "executivo", e: "executivo" }; }
  function diagLinhaGrupo(nome, d) {
    if (!d) return nome + ": sem dados para o diagnóstico.";
    var R = rotDiag(d);
    return nome + ": efetivo médio " + (d.n ? fmt(d.efMed, 0) + " x " + R.e + " " + fmt(d.exMed, 0) : "sem efetivo no " + R.e) + " | admissões " + d.adm + ", demissões " + d.dem + ", transferências entrando " + (d.tin || 0) + " e saindo " + (d.tout || 0) + " | efetivo da folha " + fmt(d.ef0) + " → " + fmt(d.ef1) + (d.ex0 || d.ex1 ? "; " + R.e + " previa " + fmt(d.ex0) + " → " + fmt(d.ex1) : "") + " | faturamento " + rs(d.FR) + " x esperado pelo efetivo " + rs(d.fatEsp) +
      " | custo " + rs(d.CR) + " x esperado " + rs(d.cusEsp) + " | resultado " + rs(d.RR) + " x " + R.r + " " + rs(d.RE) + " = volume " + rs(d.vol) + " + faturamento por pessoa " + rs(d.dFat) + " + custo por pessoa " + rs(d.dCus) +
      (Math.abs(d.resto || 0) >= 1 ? " + meses sem efetivo no " + R.e + " " + rs(d.resto) : "") + (d.mes && d.mes.rf != null ? " | mês: resultado " + rs(d.mes.res) + " x FCST " + rs(d.mes.rf) + (d.mes.vol != null ? " (volume " + rs(d.mes.vol) + ", faturamento por pessoa " + rs(d.mes.dFat) + ", custo por pessoa " + rs(d.mes.dCus) + ")" : "") + ", efetivo " + fmt(d.mes.ef) + " x PR " + fmt(d.mes.ep) : "");
  }
  function tabelaDiagGrupo(linhas, rotulo) {
    var bs = null; linhas.forEach(function (x) { var q = x.d ? (x.d.base || "ex") : null; if (q) bs = bs == null || bs === q ? q : "misto"; });
    var R = rotDiag({ base: bs });
    return '<div class="rl-tab"><table><thead><tr><th>' + rotulo + '</th><th>Efetivo médio x ' + R.e + '</th><th>Adm./dem.</th><th>Resultado − ' + R.r + '</th><th>Volume de pessoas</th><th>Faturamento por pessoa</th><th>Custo por pessoa</th><th>Mês x FCST anterior</th></tr></thead><tbody>' +
      linhas.map(function (x) {
        var d = x.d; if (!d) return "<tr><td>" + esc(x.nome) + '</td><td colspan="7">sem dados</td></tr>';
        return "<tr><td>" + esc(x.nome) + "</td><td>" + (d.n ? fmt(d.efMed, 0) + " x " + fmt(d.exMed, 0) : "sem " + R.e) + "</td><td>" + d.adm + "/" + d.dem + "</td>" + difCel(d.RR - d.RE, moeda) + difCel(d.vol, moeda) + difCel(d.dFat, moeda) + difCel(d.dCus, moeda) +
          (d.mes && d.mes.rf != null ? difCel(d.mes.res - d.mes.rf, moeda) : "<td>–</td>") + "</tr>";
      }).join("") + "</tbody></table><p class=\"rl-nota\">Volume = o que o efetivo a mais ou a menos traria na margem do " + R.r + "; faturamento e custo por pessoa = realizado contra o esperado com o efetivo real. As três parcelas somam a diferença contra o " + R.r + " (valor negativo = tirou resultado).</p></div>";
  }
  // quem justificou o mes (qualquer texto do responsavel em faturamento, resultado, assertividade, efetivo, HHT ou observacoes)
  var IDS_JUST_COER = [1, 2, 4, 9, 10, 23];
  function justificouMes(os, m) {
    return IDS_JUST_COER.some(function (id) { return !!limparAta(ata(os, id, m, "GESTOR")); });
  }
  // 17/11/2026 (usuario): a classificacao do plano e calculada aqui, nao pela IA (variava a cada geracao).
  // Episodio atual = meses seguidos sem atender ate o ultimo mes apurado (V nao interrompe). O plano comeca no
  // primeiro mes do episodio em que o responsavel escreveu algo no indicador. Regras:
  //   ultimo mes atendeu                         -> FUNCIONANDO
  //   nao atende e o responsavel nada escreveu   -> SEM PLANO
  //   plano comecou no ultimo mes                -> AGUARDANDO
  //   depois do plano, numero do indicador melhorou mais de 5% -> PARCIAL; piorou mais de 5% -> PIOROU; senao SEM EFEITO
  //   sem numero para comparar                   -> SEM EFEITO (seguiu sem atender depois da acao)
  // 17/11/2026 (usuario): OS desmobilizando ou encerrando -- absenteismo sobe e nao se cobra acao
  function emDesmobilizacao(est) { return /DESMOBILIZ|DEMOBILIZ|FINALIZ|ENCERR/i.test(String(est || "")); }
  // 17/11/2026 (usuario): so ha o que apurar (e tratativa a cobrar) no mes em que a OS teve faturamento, custo ou efetivo na folha.
  // Antes de comecar (ou depois de terminar) o mes fica sem atividade: nao e avaliado nem entra como sem tratativa.
  function mesComAtividade(S, m) {
    var i = m - 1, fat = S.rh.fat[i], res = S.rh.res[i], efet = S.rh.efet[i];
    var custo = (fat || 0) - (res || 0);
    return (fat != null && Math.abs(fat) >= 1) || (res != null && Math.abs(custo) >= 1000) || (efet != null && efet > 0);
  }
  // absenteismo do ano ponderado pelo efetivo do mes (a media simples deixava 1 pessoa com 90% pesar como o mes cheio)
  function absPonderado(S) {
    var sp = 0, se = 0; (S.rh.abs || []).forEach(function (a, i) { var e = S.rh.efet[i]; if (a != null && e > 0) { sp += a * e; se += e; } });
    return se ? sp / se : null;
  }
  var TOL_PLANO = 0.05;
  function metricaPlano(id, m, C) {
    var mh = C.contract && C.contract.monthHistory ? C.contract.monthHistory[m] : null, q = (C.S && C.S.qual) || {};
    function n(v) { return typeof v === "number" && !isNaN(v) ? v : null; }
    function r(a, b) { a = n(a); b = n(b); return a != null && b ? a / b : null; }
    var v = null, rot = "", cont = false, f = function (x) { return pct(x, 2); };
    if (id === 13) { var h = q.hex && q.hex[m]; v = h ? n(h.acima) : null; rot = "pessoas acima do limite de HE"; cont = true; f = function (x) { return fmt(x, 0); }; }
    else if (id === 7) { var t = q.pt && q.pt[m]; v = t && t.ideal ? t.perda / t.ideal : null; rot = "perda sobre a Receita Ideal"; }
    else if (mh) {
      if (id === 1) { var a1 = r(mh.fatAnoRealV, mh.fatAnoExecV); v = a1 == null ? null : Math.max(0, 1 - a1); rot = "faturamento do ano abaixo do FCST anterior"; }
      else if (id === 2) { var e2 = n(mh.resAnoExecV), x2 = n(mh.resAnoRealV); v = e2 && x2 != null ? Math.max(0, (e2 - x2) / Math.abs(e2)) : null; rot = "resultado do ano abaixo do FCST anterior"; }
      else if (id === 4) { v = n(mh.resDifMesPct) == null ? null : Math.abs(mh.resDifMesPct); rot = "desvio da margem contra o FCST anterior"; }
      else if (id === 6) { v = n(mh.perdaPctAcum); rot = "perda acumulada"; }
      else if (id === 8) { v = n(mh.indenizAcumV); rot = "indenização acumulada"; f = moeda; }
      else if (id === 9) { var a9 = r(mh.efetivoRealV, mh.efetivoExecV); v = a9 == null ? null : Math.abs(a9 - 1); rot = "desvio do efetivo"; }
      else if (id === 10) { var a10 = r(mh.hhtRealV, mh.hhtExecV); v = a10 == null ? null : Math.abs(a10 - 1); rot = "desvio do HHT"; }
      else if (id === 11) { v = n(mh.absenteismoPct); rot = "absenteísmo"; }
      else if (id === 12) { v = n(mh.turnoverPct); rot = "turnover"; }
      else if (id === 15) { v = n(mh.safCount); rot = "ocorrências SAF"; cont = true; f = function (x) { return fmt(x, 0); }; }
      else if (id === 16) { v = n(mh.cafCount); rot = "ocorrências CAF"; cont = true; f = function (x) { return fmt(x, 0); }; }
    }
    return v == null ? null : { v: v, rot: rot, cont: cont, f: f };
  }
  function classificarPlanos(os, mes, C) {
    var out = {}, estC = (C.contract && C.contract.estagio) || "", desmob = emDesmobilizacao(estC);
    (C.inds || []).forEach(function (x) {
      var s = x.strip || "";
      if (s.indexOf("N") < 0) return;
      var L = 0, i;
      for (i = s.length; i >= 1; i--) { var c = s.charAt(i - 1); if (c === "A" || c === "N") { L = i; break; } }
      if (!L) return;
      function gest(m) { return limparAta(ata(os, x.id, m, "GESTOR")) ? true : false; }
      var r = { id: x.id, nome: x.nome, ultimo: L };
      if (x.id === 11 && desmob) { r.efeito = "NÃO SE APLICA"; r.motivo = "OS em " + estC + ": o aumento de absenteísmo é próprio da desmobilização; não há tratativa nem ação a cobrar"; out[x.id] = r; return; }
      var vL = String((x.vals || [])[L - 1] || ""), div = /diverge do número/.test(vL) ? "; a marcação do Master diverge do número apurado (" + vL.replace(/^.*apurado:\s*/, "").replace(/\s*\(a marca.*$/, "").slice(0, 140) + ")" : "";
      if (s.charAt(L - 1) === "A") {
        var teve = false, k = L, ulN = 0;
        for (i = 1; i < L; i++) if (s.charAt(i - 1) === "N") { ulN = i; if (gest(i)) teve = true; }
        for (i = ulN + 1; i <= L; i++) if (s.charAt(i - 1) === "A") { k = i; break; }
        r.efeito = "FUNCIONANDO"; r.motivo = "não atendeu pela última vez em " + MES[ulN] + " e atende desde " + MES[k] + (k === L ? " (só o último mês)" : "") +
          (teve ? "; havia ação informada" : "; sem ação informada pelo responsável") + div;
        r.diverge = !!div;
        out[x.id] = r; return;
      }
      var ini = L;
      for (i = L - 1; i >= 1; i--) { var c2 = s.charAt(i - 1); if (c2 === "N" || c2 === "V") ini = i; else break; }
      while (ini < L && s.charAt(ini - 1) !== "N") ini++;
      // reincidencia: se ja nao atendeu antes deste episodio, a acao conta desde a primeira vez (ela nao segurou o indicador)
      var pri = 0; for (i = 1; i <= L; i++) if (s.charAt(i - 1) === "N") { pri = i; break; }
      var d = 0; for (i = pri; i <= L; i++) if (s.charAt(i - 1) === "N" && gest(i)) { d = i; break; }
      r.desde = d ? MES[d] : ""; r.inicio = MES[ini];
      var base = (pri < ini ? "voltou a não atender em " + MES[ini] + " (já não tinha atendido desde " + MES[pri] + ")" : "não atende desde " + MES[ini]) + div;
      if (!d) { r.efeito = "SEM PLANO"; r.motivo = base + " e o responsável não informou ação"; out[x.id] = r; return; }
      if (d === L) { r.efeito = "AGUARDANDO"; r.motivo = base + "; a ação foi informada em " + MES[d] + ", o último mês apurado, e ainda não há mês seguinte para medir"; out[x.id] = r; return; }
      var a = metricaPlano(x.id, d, C), b = metricaPlano(x.id, L, C);
      if (!a || !b) { r.efeito = "SEM EFEITO"; r.motivo = base + "; ação desde " + MES[d] + " e seguiu sem atender até " + MES[L]; out[x.id] = r; return; }
      var melhor = a.cont ? b.v < a.v : b.v < a.v * (1 - TOL_PLANO), pior = a.cont ? b.v > a.v : b.v > a.v * (1 + TOL_PLANO);
      if (!a.cont && a.v === 0) { melhor = false; pior = b.v > 0; }
      r.efeito = melhor ? "PARCIAL" : pior ? "PIOROU" : "SEM EFEITO";
      r.motivo = base + "; ação desde " + MES[d] + "; " + a.rot + " " + a.f(a.v) + " em " + MES[d] + " → " + b.f(b.v) + " em " + MES[L] +
        (melhor ? " (melhorou, mas ainda não atende)" : pior ? " (piorou)" : " (não mudou o cenário)");
      out[x.id] = r;
    });
    return out;
  }
  // aplica a classificacao calculada sobre o que a IA devolveu (a IA escreve a evidencia e a recomendacao)
  function aplicarClassePlanos(j, CL) {
    if (!j || !Array.isArray(j.planos)) return;
    j.planos.forEach(function (pl) {
      var id = parseInt(String(pl.indicador || "").replace(/[^0-9]/g, ""), 10), c = CL[id];
      if (!c) return;
      pl.efeito = c.efeito; if (c.desde) pl.desde = c.desde; if (c.diverge) pl.diverge = true;
    });
  }
  // recomendacao que manda trocar plano que nao e para trocar (ou manter um que e para trocar)
  function recomendacoesIndevidas(j) {
    var trocar = { "SEM EFEITO": 1, "PIOROU": 1, "SEM PLANO": 1 }, ruins = [];
    (Array.isArray(j.planos) ? j.planos : []).forEach(function (pl) {
      var rec = semAcento(pl.recomendacao), ef = String(pl.efeito || "").toUpperCase();
      if (pl.diverge) return;   // marcacao do Master diverge do numero: a recomendacao pode pedir revisao
      if (ef === "NÃO SE APLICA") { if (/troc|cri|ajust/.test(rec)) ruins.push(pl.indicador + " (OS em desmobilização: não cobrar ação)"); return; }
      if (!trocar[ef] && /troc/.test(rec)) ruins.push(pl.indicador + " (" + ef + ": a recomendação manda trocar)");
      else if ((ef === "SEM EFEITO" || ef === "PIOROU") && /^\s*manter/.test(rec)) ruins.push(pl.indicador + " (" + ef + ": a recomendação manda manter)");
    });
    return ruins;
  }
  function promptOS(os, ano, mes, C) {
    var S = C.S, k = C.kpi, fi = S.fin, an = analisarCustos(fi), L = [];
    function pf(v) { return fi && fi.FR ? fmt(v / fi.FR * 100, 2) + "%" : "–"; }
    L.push("Você é o controller sênior do Setor de Performance da NPE. Escreva o RELATÓRIO GERENCIAL da OS " + os + " (" + (C.H.desc || "") + ") de janeiro a " + MESF[mes] + "/" + ano + ".");
    L.push("É um relatório executivo em forma de narrativa: cada capítulo conta uma parte da mesma história e liga causa e efeito entre faturamento, custos, pessoas e contrato. Não é uma lista de indicadores.");
    L.push("ROTEIRO, de cima para baixo, cada assunto em UM lugar só. Não existe sumário que adianta o que vem depois, e nada é recontado mais abaixo: " + (C.OF
      ? "(0) o RESUMO PARA A RPCO é fixo e abre o relatório com todos os números do mês (conta a conta contra o FCST anterior) e do ano (contra o FCST anterior; meta da OS só como referência); nenhuma seção repete os valores em R$ dele, cite pelo nome (ex.: a hora extra de " + MESF[mes] + " acima do FCST); (1) situacao = a LEITURA do resumo: o que os números significam para o contrato, sem repeti-los: se o desvio do mês é pontual ou se repete (assertividade dos meses anteriores), se a projeção do restante do ano é crível (alertas e coerência da projeção com o que o contrato vem entregando), o que mudou contra o FCST anterior (volume ou margem) e, se o contrato atravessa o ano, o que isso muda; sem detalhar contas e sem comparar com o executivo;"
      : "(1) situacao = onde o contrato está: só o retrato geral (faturamento, resultado e margem do mês e do ano contra o FCST anterior, o total que os FCSTs prometeram x o entregue e a projeção do ano), sem causas;") + " (2) positivos = o que está dando certo, com o número, e o que manter; (3) pontos de atenção por tema, nesta ordem: receita, custos, pessoas e ssma; cada problema aparece uma única vez, com o número, a causa, se é gestão ou premissa de orçamento e se o responsável justificou; (4) planos = a decisão por indicador: MANTER, AJUSTAR, TROCAR ou CRIAR o plano; (5) plano = o foco do próximo mês; (6) parecerOrcamento e orcamento = o que levar para o preço. CADA VALOR EM R$ APARECE EM UMA SEÇÃO SÓ: nas seções seguintes, cite o assunto pelo nome (ex.: a perda de receita, o excesso de HE, as rescisões de agosto) sem repetir o número. O mesmo vale para o ASSUNTO: o que está nos positivos não volta nos pontos de atenção, e uma ausência (ex.: não há perdas registradas) é dita uma vez só. Cada tema fala só dele: receita = perdas, SLA, não faturáveis e faturamento; margem e custos ficam em custos.");
    L.push("VOCÊ ESCREVE COMO O SETOR DE PERFORMANCE. Este relatório é a continuação dos pareceres que o Setor de Performance já escreveu mês a mês: parta do RESUMO DO MÊS (#24) de cada mês para saber o que mais afetou o resultado, mantenha coerência com os PARECERES POR INDICADOR, atualize tudo com a APURAÇÃO REAL e diga quando um ponto já apontado melhorou, piorou ou continua igual. Se um parecer antigo concluiu diferente da apuração, vale a apuração.");
    L.push("SEPARE AS DUAS VOZES. O que o RESPONSÁVEL (gestor do contrato) respondeu é a versão do contrato: cite como \"o responsável informou\" e confronte com os números; nunca trate como conclusão. O que o SETOR DE PERFORMANCE apontou é a avaliação técnica, e é nela que este relatório se apoia e avança.");
    L.push("");
    L.push("COMO ANALISAR");
    L.push("1. Custos e margem SEMPRE contra o FCST ANTERIOR (o executivo e a meta são só referência e não entram na comparação: nunca escreva abaixo/acima da meta nem falta para a meta). No MÊS: realizado contra o FCST feito no mês anterior para o mês. No ANO: realizado até o mês + projetado até dezembro contra o FCST anterior do ano. Use a PONTE DA MARGEM DO MÊS e DO ANO (pontos que cada grupo tirou ou devolveu) e as CONTAS QUE MAIS DESCOLARAM no mês e no ano para dizer exatamente o que descolou do FCST anterior e por quê. Nunca escreva \"executivo ajustado\" nem compare conta com o executivo.");
    L.push("2. Receita e custo sem faturamento em três efeitos, sempre em R$ e em % do faturamento: PERDAS (faturamento que não entrou por recurso indisponível, por motivo), SLA (desconto contratual direto no faturamento, por item e parâmetro) e NÃO FATURÁVEIS (custo de recursos que não geram faturamento, por função) Feche com o RESULTADO POTENCIAL: real + perdas (como faturamento) + SLA (desconto direto) + não faturáveis (custo de recurso que não fatura). Os DILUÍDOS são apenas informativos: cite se relevante, mas nunca some em conta nenhuma. A comparação Receita Ideal x PR é só conferência: cite em no máximo uma frase, sem destaque.");
    L.push("3. FCST mês a mês. Use a linha do tempo para explicar o ANO: o que os FCSTs do mês anterior prometeram de resultado, o que foi entregue e quais grupos explicam a diferença. Não descreva mês a mês; cite no máximo os 2 ou 3 meses decisivos.");
    L.push("4. Movimentação de efetivo. Admissão traz custo imediato (exames, EPIs, consumíveis) e o faturamento do recurso novo normalmente só aparece no mês seguinte (HHT e faturamento sobem). Se o HHT ou o faturamento não subiram depois das admissões, aponte. Demissão traz custo rescisório.");
    L.push("5. Encargos. Seguem o salário. Separe o que é automático do que foi provocado por demissão: rescisões, aviso prévio indenizado, multa de 40% do FGTS e FGTS de rescisão (tabela FOLHA e EVENTOS). Esses itens não são proporcionais ao salário.");
    L.push("6. Acúmulo de férias, sempre em PESSOAS: quantas pessoas o contrato tem, quantas já têm 30 dias ou mais de saldo (direito a sair) e quantas passam de 45 dias (ponto de atenção), com o % das pessoas no contrato. Nunca cite o saldo total de dias de férias. O acúmulo é o que amplia o custo do dissídio (o saldo de férias e 13º é recalculado retroativamente com o salário novo, no primeiro mês do dissídio) e da reoneração (retroativo dos encargos sobre as férias acumuladas). Use os sinais dos DADOS (verbas de dissídio no contábil, pico das provisões sobre o salário); quando for inferência, escreva 'provável'.");
    L.push("7. Dissídio e reoneração da folha (janeiro/" + (ano + 1) + ") são premissas básicas do orçamento: NÃO os trate como premissa a rever nem como item para o Orçamento. O que o orçamento não consegue prever é o tamanho do ACÚMULO DE FÉRIAS, que multiplica esses dois efeitos; é isso que deve ser apontado, com as pessoas com 30 e com 45 dias ou mais. Não estime valor que não esteja nos DADOS.");
    L.push("8. Para o ORÇAMENTO, as observações que importam são: absenteísmo e turnover altos (realidade do contrato e da região), custos que ficam acima do executivo de forma padronizada, mês após mês (use RECORRÊNCIA), e acúmulo de férias (30 e 45 dias ou mais). Cada observação com o número que a sustenta.");
    L.push("10. Projeção dos próximos meses. Faça a análise futura com os números que o contrato projetou (EFETIVO PR, HHT PR, faturamento e resultado projetados). Se houver ALERTA DE PROJEÇÃO, diga com clareza que a projeção não acompanha a movimentação do último mês e peça a correção: quem admitiu tem que projetar mais efetivo e HHT (e o faturamento correspondente); quem desligou, menos.");
    L.push("11. Planos de ação informados. Para cada indicador que não atendeu em algum mês, leia mês a mês o que o RESPONSÁVEL respondeu e o que o SETOR DE PERFORMANCE apontou (blocos separados nos DADOS) e compare com a APURAÇÃO REAL dos meses seguintes. A classificação de cada plano JÁ VEM CALCULADA no bloco CLASSIFICAÇÃO DOS PLANOS: use exatamente a mesma (e o mesmo mês de início), não reclassifique; o seu trabalho é mostrar a evidência e recomendar de acordo com ela. As definições são: FUNCIONANDO (depois da ação o indicador melhorou ou voltou a atender), PARCIAL (melhorou, mas ainda não atende), SEM EFEITO (a mesma ação se repete há 2 meses ou mais e o cenário não muda: diga com todas as letras que o que está sendo feito não está mudando o cenário e que o plano precisa ser trocado), PIOROU, AGUARDANDO (a ação começou no último mês e ainda não há mês seguinte para medir o efeito) ou SEM PLANO (não atende e o gestor não informou nenhuma ação: cobre o plano; se há ação informada, nunca use SEM PLANO), ou NÃO SE APLICA (absenteísmo de OS em desmobilização ou finalizada: não cobre ação). Use o parecer do Setor de Performance como referência técnica; quando o gestor disser uma coisa e os números ou o parecer mostrarem outra, aponte. Vale para todos os indicadores, inclusive os de SSMA.");
    L.push("13. Indicadores que dependiam da marcação do Máster agora vêm apurados pelos números dos painéis: #13 Excesso de Hora Extra = pessoas acima do limite no mês (55 h rotina, 60 h parada; painel RH); #14 Acúmulo de Férias = qualquer pessoa com mais de 45 dias está fora (painel RH; só a posição de hoje); #7 Receita Ideal = perda acima de 4% da Receita Ideal não é aderente (painel Receita Ideal). Quando o Máster já marcou, vale a marcação; se o número apurado diverge dela, diga. Ao citar a série de um desses indicadores, cite TODOS os meses em que ficou fora (ex.: no #13, todo mês com pessoa acima do limite), sem pular nenhum. PBI/PBD: só o que o Máster apurou.");
    L.push("15. Coerência: os pontos de atenção, o foco do próximo mês e o orçamento seguem a classificação dos planos. Só diga trocar o plano quando ele estiver SEM EFEITO, PIOROU ou SEM PLANO; PARCIAL é ajustar; FUNCIONANDO e AGUARDANDO é manter. Nunca recomende trocar um plano que está PARCIAL.");
    L.push("16. Normalidade e justificativa: tudo o que fugir da normalidade (indicador fora, variação de faturamento, custo ou resultado de um mês para o outro, número fora do esperado) precisa de justificativa do responsável. Para cada desvio diga se ele justificou; se não justificou, aponte a falta de justificativa com todas as letras; se justificou, diga se a justificativa é coerente com os números e, se não for, aponte e diga o que falta responder. Vale para todos os indicadores e valores.");
    L.push("18. Executivo x realizado: faturamento muito acima do executivo NÃO é, por si só, executivo desatualizado. Pode ser trabalho extra previsto no contrato (horas extras, equipes spot, serviços adicionais medidos sem aditivo), e isso é POSITIVO: o gestor está aproveitando o que o contrato permite. Leia o comentário do gestor (preposto): só fale em revisão do executivo se ele indicar mudança de escopo, efetivo permanente, aditivo, ou reajuste/reoneração (que deveriam estar projetados no executivo: diferença por eles é falha de projeção); se ele não explicar, diga que falta a observação do preposto. Nunca cobre a revisão do executivo sem essa leitura.");
    L.push("17. Faturamento e resultado se explicam pelo efetivo, não só pelo FCST anterior. Use o bloco COERÊNCIA FATURAMENTO x EFETIVO x CUSTO: o faturamento deve variar na mesma variação do efetivo (faturamento por pessoa estável) e o custo deve cair quando o efetivo cai. No mês da redução de efetivo é esperado aumento de custo pelas demissões (rescisões, multa de 40%): aponte esse custo e o valor. Nos demais meses, custo fora do esperado pelo efetivo não é aceitável: aponte e cobre a justificativa. Isso vale nos dois sentidos: custo ACIMA do esperado pelo efetivo e também custo ABAIXO do esperado pelo efetivo (subiu menos ou caiu mais que o efetivo). Custo abaixo não é ganho: indica custo de pessoal ainda não lançado, lançado em outro mês ou estornado, e o mês seguinte tende a pagar a conta. Cite cada mês com custo abaixo, o percentual do custo e do efetivo, e cobre a explicação do responsável. No campo custos, cada mês com custo abaixo vai numa frase própria (separada por ponto ou ponto e vírgula), com o mês e a palavra abaixo ANTES de qualquer valor em R$ (o app separa as frases também pelo ponto de milhar). Ao explicar variação de faturamento ou de resultado no mês ou no ano, diga se houve movimentação de efetivo e se a variação (em %) acompanhou a variação do efetivo, com os dois percentuais.");
    L.push("18. " + REGRA_DIAG);
    L.push("14. Perda de receita: sempre leve o valor da perda para as contas (é faturamento que não entrou e reduz o resultado) e diga se ela está melhorando ou piorando ao longo dos meses, com os números mês a mês.");
    L.push("12. SSMA (SAF, CAF, PBI/PBD): um acidente pode parar um dia inteiro de serviço, e esse dia deixa de ser medido. Quando houver acidente ou ocorrência, procure a perda de receita do mesmo mês e diga se o evento ajuda a explicar a perda; se os DADOS não permitirem ligar os dois, diga que não há registro. Avalie se as ações de segurança informadas evitaram nova ocorrência.");
    L.push("9. Gestão ou orçamento. Para cada causa, decida: é GESTÃO (o contrato controla: hora extra, absenteísmo, demissões evitáveis, perdas por falta de mão de obra, SLA, recursos sem faturar) ou é PREMISSA DE ORÇAMENTO (o preço não previu: custo estrutural não orçado ou que fica acima do executivo todo mês, absenteísmo e turnover da região). Seja assertivo. Diga isso no próprio ponto de atenção. Se o problema é de gestão, o parecer ao Orçamento diz isso com todas as letras.");
    L.push("");
    L.push("REGRAS");
    L.push("- Use SOMENTE os números dos DADOS, escritos exatamente como neles: R$ 1.500.000 (sem centavos a partir de R$ 1.000), R$ 850,00 (com centavos abaixo de R$ 1.000), valores negativos entre parênteses, R$ (647.973), e percentuais sempre com duas casas, 10,00% e 1,00%. Nunca abrevie (nada de 'mi', 'mil' ou 'milhões'). Não invente valor, data, causa, nome ou evento; sem registro, diga que não há registro. Todo valor em R$ que você escrever tem que estar nos DADOS ou ser a soma ou a diferença de valores que você cita no mesmo trecho, com as parcelas escritas (ex.: transporte R$ 121.126 e passagens R$ 75.485, total R$ 196.611). Nunca escreva um total sem as parcelas nem um número que não venha dos DADOS.");
    L.push("- Português do Brasil, tom executivo, frases curtas, sem listas dentro dos textos. Parágrafos separados por uma linha em branco. **Negrito** só para 1 ou 2 números-chave por texto.");
    L.push("- Não compare com orçado, PR ou meta um número que não tenha essa comparação nos DADOS.");
    L.push("- Pessoas (gestor, gerente, superintendente) são citadas só pelo nome como está nos DADOS; nunca presuma gênero (não use ele/ela, dele/dela, o gestor/a gestora).");
    L.push("- NUNCA escreva \"proporção\" (nem \"fora da proporção\", \"passou da proporção\"): diga contra o quê, com os dois valores e a regra. A referência é sempre o FCST ANTERIOR (o executivo não entra na comparação). Contra o FCST: \"<conta> R$ <real> contra R$ <FCST> do FCST anterior\". Contra o efetivo: esperado pelo efetivo = FCST anterior × (efetivo real ÷ efetivo do PR); forma: \"custo R$ <real> contra R$ <esperado> esperados pelo efetivo (<efetivo real> pessoas contra <efetivo do PR> no PR)\". Use só valores dos DADOS.");   // 03/12/2026 (usuario): proporcao sem referencia nao explica nada; 07/12: contra o FCST anterior
    L.push("- Custos são sempre escritos positivos (Hospedagem R$ 308.361; custou R$ 82.396 a mais que o FCST anterior). Parênteses só para resultado ou margem negativos.");
    L.push("");
    L.push("SAÍDA: responda SOMENTE com um JSON válido, sem texto antes ou depois, sem ```:");
    L.push((function (sj) { return !C.OF ? sj : sj.replace("\"situacao\":\"(2 parágrafos, até 900 caracteres: onde o contrato está, só o retrato geral; sem causas)\"", "\"situacao\":\"(2 parágrafos, até 900 caracteres: a LEITURA do RESUMO PARA A RPCO, sem repetir os valores em R$ dele: o 1º sobre o mês, se o desvio é pontual ou se repete pela assertividade dos meses anteriores; o 2º sobre o ano, se a projeção do restante é crível e o que mudou contra o FCST anterior, volume ou margem, e o contrato quando atravessa o ano)\"")
      .replace("\"cobrar\":\"(até 300 caracteres: o que cobrar do responsável, em 2 ou 3 ações curtas separadas por ponto e vírgula, tiradas do RESUMO PARA A RPCO (margem contra o executivo e as contas acima do executivo corrigido pelo faturamento) e dos ALERTAS DA PROJEÇÃO: plano para as causas do resumo, corrigir a projeção e os meses sem justificativa; sem repetir os valores do resumo)\"", "\"cobrar\":\"(até 300 caracteres: o que cobrar do responsável, em 2 ou 3 ações curtas separadas por ponto e vírgula, tiradas do RESUMO PARA A RPCO (as contas que pesaram no mês contra o FCST anterior, a projeção a confirmar, a distância para a meta) e dos ALERTAS DA PROJEÇÃO; sem repetir os valores do resumo)\""); })('{"situacao":"(2 parágrafos, até 900 caracteres: onde o contrato está, só o retrato geral; sem causas)","positivos":[{"titulo":"(até 45 caracteres)","texto":"(até 260 caracteres: o que está dando certo, com o número, e o que manter)"}] (2 a 5 itens; se nada vai bem, 1 item dizendo isso),"cobrar":"(até 300 caracteres: o que cobrar do responsável, em 2 ou 3 ações curtas separadas por ponto e vírgula, tiradas do RESUMO PARA A RPCO (margem contra o executivo e as contas acima do executivo corrigido pelo faturamento) e dos ALERTAS DA PROJEÇÃO: plano para as causas do resumo, corrigir a projeção e os meses sem justificativa; sem repetir os valores do resumo)","diagnostico":"(3 ou 4 parágrafos, até 2400 caracteres: a história única de efetivo, faturamento e custo pelo bloco DIAGNÓSTICO INTEGRADO, sempre contra o FCST anterior e o PR: o mês com as três parcelas; depois janeiro ao mês, cada mês contra o seu FCST anterior, e a movimentação contra o PR; gestão ou orçamento; sem comparar com o executivo)","receita":"(até 1000 caracteres: SÓ perdas por motivo e a evolução mês a mês, SLA, não faturáveis, % do faturamento e resultado potencial; diluídos só como informação; não repita o diagnóstico)","custos":"(2 parágrafos, até 1500 caracteres: as CONTAS que descolaram do FCST anterior no mês e no ano (pontes da margem do mês e do ano, contas, rescisões e encargos rescisórios, multa de 40%), os meses fora do esperado, acima E abaixo do efetivo, e se o responsável justificou cada um; não reconte o diagnóstico; sem comparar com o executivo)","pessoas":"(2 ou 3 parágrafos, até 1500 caracteres: efetivo e movimentação, HHT, HE, absenteísmo, turnover, acúmulo de férias em pessoas (30 e 45 dias ou mais) e o efeito dele no dissídio e na reoneração ' + (ano + 1) + ', e a coerência da projeção dos próximos meses)","ssma":"(até 700 caracteres: segurança, satisfação do cliente e boas práticas)","coerencia":[{"mes":"(jan, fev, ...)","avaliacao":"(COERENTE, INCOERENTE ou SEM JUSTIFICATIVA)","nota":"(até 140 caracteres: o que o responsável escreveu sobre o mês e por que explica ou não o número)"}] (um item para CADA mês listado em O QUE O RESPONSÁVEL ESCREVEU NOS MESES FORA DO ESPERADO PELO EFETIVO; texto genérico, repetido de outro mês ou que não fala do desvio daquele mês é SEM JUSTIFICATIVA ou INCOERENTE, nunca COERENTE; [] se não houver mês fora),"planos":[{"indicador":"(#número e nome)","acao":"(o que o gestor informou que está fazendo, resumido, até 160 caracteres; nenhuma ação informada, se for o caso)","desde":"(mês em que a ação atual aparece pela primeira vez)","efeito":"(FUNCIONANDO, PARCIAL, SEM EFEITO, PIOROU, AGUARDANDO, SEM PLANO ou NÃO SE APLICA)","texto":"(até 300 caracteres: a evidência mês a mês pelos números do indicador (percentuais, pessoas, ocorrências) e o parecer do Setor de Performance; valores em R$ já citados acima não se repetem)","recomendacao":"(até 220 caracteres: começa com MANTER, AJUSTAR, TROCAR ou CRIAR e diz o que fazer)"}] (todos os indicadores que não atenderam em algum mês do ano, do mais grave para o menos grave, até 10 itens; [] se todos atenderam o ano todo),"plano":[{"acao":"(até 90 caracteres)","efeito":"(até 200 caracteres: o efeito esperado, citando o problema pelo nome, sem repetir valores já citados)","acompanhar":"(até 90 caracteres)"}] (3 a 5 itens: o foco do próximo mês),"parecerOrcamento":"(até 450 caracteres: o veredito para o orçamento: o que considerar no preço, ou corrigir a gestão antes; cite os assuntos pelo nome)","orcamento":[{"titulo":"(até 40 caracteres)","valor":"(até 30 caracteres: a recorrência ou o %, sem repetir valores em R$ já citados)","texto":"(até 300 caracteres)","natureza":"(GESTÃO = o contrato controla e deve corrigir antes; ORÇAMENTO = premissa a levar para o preço)"}] (0 a 5 itens, SÓ temas que NÃO estão em FATOS PARA O ORÇAMENTO, porque esses já aparecem na tabela do book: por exemplo um encargo acima do executivo, locações ou apoio de pessoal recorrentes, acúmulo de férias, se os DADOS sustentarem; dissídio e reoneração não entram como item)}'));
    L.push("");
    L.push("DADOS");
    var hOS = C.H.hist || {};
    L.push("Contrato (CTT): " + ((C.H.rotulo && C.H.rotulo.indexOf("|") > 0 && C.H.grupo) ? C.H.grupo + " (bloco: valores somados das OSs " + C.H.rotulo.split("|").join(" + ") + ")" : (C.H.desc || os)) + " | Negócio " + (C.H.neg || "–") +
      " | Gestor do contrato " + txtLinha(hOS.gestor, C.H.gestor) + " | Gerente " + txtLinha(hOS.ger, C.H.ger) + " | Superintendente " + txtLinha(hOS.sup, C.H.sup));
    if (trocasTxt(hOS).length) L.push("TROCA DE RESPONSÁVEIS NO ANO (cadastro com vigência): " + trocasTxt(hOS).join("; ") + ". Diga quem era o anterior, até quando ficou e desde quando o novo responde, e atribua cada período a quem respondia.");
    L.push("Período: janeiro a " + MESF[mes] + "/" + ano + ", analisado mês a mês. Todos os meses do período entram na análise e são avaliados pelos números do sistema, estejam fechados ou não; não comente fechamento nem validação.");
    var estOS = (C.contract && C.contract.estagio) || "";
    L.push("ESTÁGIO DA OS (CTT): " + (estOS || "não informado") + "." + (emDesmobilizacao(estOS) ? " OS EM DESMOBILIZAÇÃO OU FINALIZADA: o aumento de absenteísmo nesse período é próprio da desmobilização. Não cobre ação nem plano para o absenteísmo dessa OS: diga que a causa é a desmobilização e que não há tratativa nem ação a cobrar. Os demais indicadores seguem a análise normal." : ""));
    if (C.semAtiv && C.semAtiv.length) L.push("MESES SEM ATIVIDADE (sem faturamento, sem custo e sem efetivo na folha): " + C.semAtiv.map(function (m) { return MESF[m]; }).join(", ") + ". A OS " + (C.semAtiv[0] === 1 && C.p0 > 1 ? "começou a ter atividade em " + MESF[C.p0] : "não teve atividade nesses meses") + ". Nesses meses não há o que apurar nem tratativa a cobrar: não os cite como meses sem tratativa e não avalie indicador neles.");
    if (C.semTrat && C.semTrat.length) L.push("MESES SEM TRATATIVA (nenhum comentário do responsável e nenhum parecer do Setor de Performance em nenhum indicador): " + C.semTrat.map(function (m) { return MESF[m]; }).join(", ") + ". Nesses meses avalie todos os indicadores pelos números, do mesmo jeito que os outros; diga com todas as letras que no mês não houve tratativa (sem justificativa e sem plano de ação) e conte isso contra a avaliação do contrato.");
    var PX = C.pautaFc || null, PMx = PX && PX.ponteMes && !PX.ponteMes.vazio ? PX.ponteMes : null, PAx = PX && PX.ponteAnoFc && !PX.ponteAnoFc.vazio ? PX.ponteAnoFc : null;
    if (fi) {
      // 07/12/2026 (usuario): a comparacao e contra o FCST anterior (mes e ano); executivo so como referencia
      var fcm = (fi.fc || []).filter(function (o) { return o.m === mes; })[0];
      if (fcm && fcm.fatFc != null) L.push("MÊS DE " + MES[mes].toUpperCase() + " (contábil, contra o FCST ANTERIOR feito no mês anterior): faturamento real " + rs(fcm.fat) + " x FCST anterior " + rs(fcm.fatFc) + " | resultado real " + rs(fcm.res) + " x FCST anterior " + rs(fcm.resFc) +
        " | margem real " + pct(fcm.fat ? fcm.res / fcm.fat : null) + " x FCST anterior " + pct(fcm.fatFc ? fcm.resFc / fcm.fatFc : null) + ".");
      if (PAx) L.push("ANO " + ano + " (realizado até " + MES[mes] + " + projetado até dez, contra o FCST ANTERIOR do ano): faturamento " + rs(PAx.FR) + " x FCST anterior " + rs(PAx.FB) + " | resultado " + rs(PAx.TR) + " x FCST anterior " + rs(PAx.TB) +
        " | margem " + pct(PAx.mR / 100) + " x FCST anterior " + pct(PAx.mB / 100) + "." + fatSplitTxt(PAx));
      L.push("REFERÊNCIA (fora da comparação; não use para avaliar o contrato): executivo de janeiro a " + MES[mes] + " faturamento " + rs(fi.FE) + ", resultado " + rs(fi.resExec) + ".");
    }
    if (!C.OF) L.push("PROJEÇÃO DO ANO (caixas #1 e #2: real até o mês + FCST até dezembro): faturamento " + rs(k.fatAno) + " x meta " + rs(k.fatMeta) + " | resultado " + rs(k.resAno) + " x meta " + rs(k.resMeta) + ".");
    function ponteTxtFc(P) { return ponteValTxt(P); }
    function contasTxtFc(P, rot) { L.push(rot); P.contas.slice(0, 12).forEach(function (x) { var s = splitConta(P, x[0], x[3]); L.push("  " + String(x[0]).replace(/^\d+\s*-\s*/, "") + ": " + cu(x[1]) + " | " + cu(x[2]) + " | " + dif(x[3]) + (s ? " | " + MES[P.sp.m] + " " + difZ(s[0]) + " | revisão " + restoNome(P.sp.m) + " " + difZ(s[1]) : "")); }); }
    if (PMx || PAx) {
      L.push("");
      if (PMx) {
        L.push("PONTE DA MARGEM DO MÊS (" + MES[mes] + ": margem FCST anterior " + pct(PMx.mB / 100) + " → realizada " + pct(PMx.mR / 100) + "; pontos por grupo, negativo = o grupo custou mais que o FCST anterior): " + ponteTxtFc(PMx) + ".");
        contasTxtFc(PMx, "CONTAS QUE MAIS DESCOLARAM NO MÊS (custo realizado | FCST anterior | quanto custou a mais ou a menos que o FCST anterior):");
      }
      if (PAx) {
        L.push("PONTE DA MARGEM DO ANO (margem FCST anterior do ano " + pct(PAx.mB / 100) + " → realizada + projetada " + pct(PAx.mR / 100) + "; pontos por grupo, negativo = o grupo custa mais que o FCST anterior): " + ponteTxtFc(PAx) + ".");
        contasTxtFc(PAx, "CONTAS QUE MAIS DESCOLARAM NO ANO (custo realizado + projetado | FCST anterior do ano | quanto custa a mais ou a menos que o FCST anterior" + (PAx.sp ? " | parte de " + MES[PAx.sp.m] + " | revisão de " + restoNome(PAx.sp.m) + ", o FCST novo contra o anterior nesses meses" : "") + "):");
        if (PAx.sp) L.push(REGRA_SPLIT(PAx));
      }
    }
    if (an && fi.recorrentes && fi.recorrentes.length) L.push("RECORRÊNCIA (SÓ PARA O ORÇAMENTO: contas de custo acima do executivo de forma padronizada; meses acima / meses com valor | real | executivo): " + fi.recorrentes.map(function (x) { return x[0] + " (" + x[1] + "): " + x[2] + " de " + x[3] + " meses | " + cu(x[4]) + " | " + (x[5] ? cu(x[5]) : "não orçado"); }).join("; ") + ".");
    if (fi && fi.receita) {
      var rc = fi.receita, perda = rc.perdaRI != null ? rc.perdaRI : rc.perdaPR, pot = fi.resReal + (perda || 0) + (rc.sla || 0) + (rc.nf || 0);
      L.push("");
      L.push("RECEITA E CUSTO SEM FATURAMENTO (jan a " + MES[mes] + "):");
      L.push("Perdas de receita " + (rc.perdaRI != null ? "(Receita Ideal) " : "(PR) ") + rs(perda) + " = " + pf(perda) + " do faturamento" + (rc.perdaRI != null ? " | conferência pela PR: " + rs(rc.perdaPR) : "") + ".");
      L.push("Descontos de SLA " + rs(rc.sla) + " = " + pf(rc.sla) + " do faturamento. Por mês: " + linhaSerie(rc.slaM, rs) + ". Itens: " + (rc.slaItens.length ? rc.slaItens.map(function (x) { return x[0] + " (" + x[1] + ", " + (x[4] != null ? fmt(x[4] * 100, 2) + "% de desconto, " : "") + x[3] + " meses) " + rs(x[2]); }).join("; ") : "nenhum") + ".");
      L.push("Recursos não faturáveis (custo) " + rs(rc.nf) + " = " + pf(rc.nf) + " do faturamento. Por mês: " + linhaSerie(rc.nfM, rs) + ". Funções: " + (rc.nfItens.length ? rc.nfItens.map(function (x) { return x[0] + " (" + x[1] + ", " + x[3] + " pessoa-mês) " + rs(x[2]); }).join("; ") : "nenhuma") + ".");
      if (rc.dil != null) L.push("Recursos diluídos (APENAS INFORMATIVO, não entram em nenhuma conta nem no resultado potencial) " + rs(rc.dil) + " = " + pf(rc.dil) + " do faturamento. Por mês: " + linhaSerie(rc.dilM, rs) + ". Funções: " + (rc.dilItens.length ? rc.dilItens.map(function (x) { return x[0] + " (" + x[1] + ", " + x[3] + " pessoa-mês) " + rs(x[2]); }).join("; ") : "nenhuma") + ".");
      L.push("RESULTADO POTENCIAL (real + perdas + SLA + não faturáveis; diluídos NÃO entram): " + rs(pot) + ", margem " + pct(fi.FR ? pot / fi.FR : null) + " (real " + pct(fi.FR ? fi.resReal / fi.FR : null) + ").");
    }
    if (S.ri) {
      L.push("Perda (Receita Ideal) por mês: " + linhaSerie(S.ri.perda, rs) + " | % sobre o ideal: " + S.ri.perda.map(function (p, i) { return MES[i + 1] + " " + (S.ri.ideal[i] ? fmt(p / S.ri.ideal[i] * 100, 2) + "%" : "–"); }).join(" · ") + " (referência 4%).");
      L.push("Perda por motivo no período: " + S.ri.todos.map(function (x) { return x[0] + " " + rs(x[1]); }).join("; ") + ".");
      S.ri.top.forEach(function (x) { L.push("  " + x[0] + " por mês: " + linhaSerie(x[1], rs)); });
    }
    if (S.anos.length) L.push("PERDA DE RECEITA POR ANO (PR): " + S.anos.map(function (a) { return a[0] + " " + rs(a[1]) + " (" + (a[2] ? fmt(a[1] / a[2] * 100, 2) + "% do faturamento" : "–") + ", " + a[3] + " meses com perda)"; }).join("; ") + ".");
    if (fi && fi.fc) {
      L.push("");
      L.push("FCST DO MÊS ANTERIOR x REALIZADO (para explicar o ano; diferença por grupo = realizado − FCST, negativo piora o resultado):");
      fi.fc.forEach(function (o) {
        if (o.resFc == null) { L.push("  " + MES[o.m] + ": sem FCST anterior | faturamento " + rs(o.fat) + " | resultado " + rs(o.res) + " | referência (fora da comparação): executivo do mês, faturamento " + rs(o.fatEx) + ", resultado " + rs(o.resEx)); return; }
        L.push("  " + MES[o.m] + ": faturamento " + rs(o.fat) + " x FCST " + rs(o.fatFc) + " | resultado " + rs(o.res) + " x FCST " + rs(o.resFc) + " (diferença " + rs(o.res - o.resFc) + ") | referência (fora da comparação): executivo do mês " + rs(o.resEx) +
          (o.causas && o.causas.length ? " | explicam: " + o.causas.map(function (x) { return x[0] + (x[1] < 0 ? " piorou " : " melhorou ") + moeda(Math.abs(x[1])); }).join(", ") : ""));
      });
      var pr = fi.promessa;
      if (pr && pr.meses.length) L.push("NO ANO (" + MES[pr.meses[0]] + " a " + MES[pr.meses[pr.meses.length - 1]] + "): os FCSTs somados prometeram " + rs(pr.fc) + " de resultado e o realizado foi " + rs(pr.res) + " (diferença " + rs(pr.res - pr.fc) + "). Por grupo: " +
        pr.grupos.slice().sort(function (a, b) { return a.v - b.v; }).map(function (x) { return x.nome + " " + (x.v < 0 ? "piorou " : "melhorou ") + moeda(Math.abs(x.v)); }).join("; ") + ".");
      if (S.assert) L.push("ASSERTIVIDADE (diferença de margem real x FCST anterior, em p.p.; meta: dentro de ±5,00; tolerância: até ±" + tolAssertTxt() + ". Mês entre 5,00 e " + tolAssertTxt() + " é assertivo PELA TOLERÂNCIA: diga que ficou fora da meta e dentro da tolerância): " + linhaSerie(S.assert.dmarg, function (v) { return fmt(v, 2); }) + " | % acumulada: " + linhaSerie(S.assert.acum, function (v) { return fmt(v, 2) + "%"; }));
    }
    if (fi && fi.folha) {
      var fo = fi.folha;
      L.push("");
      L.push("FOLHA NO CONTÁBIL, MÊS A MÊS (R$; custo em valor absoluto):");
      function ab(v) { return v == null ? "–" : moeda(Math.abs(v)); }
      L.push("Salário base (conta Salários): " + linhaSerie(fo.base, ab));
      L.push("Horas extras: " + linhaSerie(fo.he, ab));
      L.push("Conta Rescisões: " + linhaSerie(fo.resc, ab) + " | encargos e ajustes rescisórios em outras contas: " + linhaSerie(fo.rescOutras, function (v) { return fmt(-v); }) + " | dos quais multa de 40% do FGTS: " + linhaSerie(fo.multa40, ab));
      L.push("Encargos (total): " + linhaSerie(fo.enc, ab) + " | encargos sem os rescisórios ÷ salário base: " + linhaSerie(fo.encR, function (v) { return fmt(v * 100, 2) + "%"; }));
      L.push("Provisões (férias, 13º e encargos): " + linhaSerie(fo.prov, ab) + " | provisão de férias: " + linhaSerie(fo.provFer, ab) + " | provisão de 13º: " + linhaSerie(fo.prov13, ab) + " | provisões ÷ salário base: " + linhaSerie(fo.provR, function (v) { return fmt(v * 100, 2) + "%"; }));
      L.push("Picos de provisão sobre o salário (acima de 12% da mediana do ano): " + (fo.picosProv.length ? fo.picosProv.map(function (p) { return MES[p.m] + " " + fmt(p.ratio * 100, 2) + "% (mediana " + fmt(p.mediana * 100, 2) + "%, excesso " + rs(-p.excesso) + ")" + ((fo.provTop[p.m] || []).length ? ": " + fo.provTop[p.m].map(function (e) { return e[1] + " " + rs(e[2]); }).join("; ") : ""); }).join(" | ") : "nenhum") + ".");
      L.push("Picos de encargos sem rescisórios sobre o salário: " + (fo.picosEnc.length ? fo.picosEnc.map(function (p) { return MES[p.m] + " " + fmt(p.ratio * 100, 2) + "% (mediana " + fmt(p.mediana * 100, 2) + "%)"; }).join(" | ") : "nenhum") + ".");
      L.push("Lançamentos de dissídio ou diferença salarial no contábil: " + (fo.diss.length ? fo.diss.map(function (d) { return MES[d[0]] + " conta " + d[1] + " '" + d[2] + "' " + rs(d[3]); }).join("; ") : "nenhum") + ".");
      L.push("Exames médicos: " + linhaSerie(fo.exa, ab) + " | EPIs e uniformes: " + linhaSerie(fo.epi, ab) + " | materiais consumíveis: " + linhaSerie(fo.con, ab));
    }
    L.push("");
    L.push("PESSOAS MÊS A MÊS (folha, ponto e cadastro):");
    L.push("Efetivo da folha: " + linhaSerie(S.rh.efet) + " | ativos no fim do mês: " + linhaSerie(S.rh.ativos));
    L.push("Admissões: " + linhaSerie(S.rh.adm) + " | Demissões: " + linhaSerie(S.rh.dem) + " | que contam no turnover: " + linhaSerie(S.rh.demTurn) + " | transferências entrada/saída: " + linhaSerie(S.rh.tIn) + " / " + linhaSerie(S.rh.tOut));
    if (S.rh.hhtPR && S.rh.hhtPR.some(function (v) { return v != null; })) L.push("HHT da PR (h): " + linhaSerie(S.rh.hhtPR));
    // efeito das admissoes calculado aqui: a IA nao deduz tendencia de HHT/faturamento sozinha
    var efe = [];
    S.meses.forEach(function (m, i) {
      var a = S.rh.adm[i] || 0; if (a < 5) return;
      if (i + 1 >= S.meses.length) { efe.push(MES[m] + ": " + a + " admissões; o mês seguinte ainda não está fechado, efeito a confirmar"); return; }
      var h0 = S.rh.hht[i], h1 = S.rh.hht[i + 1], f0 = S.rh.fat[i], f1 = S.rh.fat[i + 1];
      efe.push(MES[m] + ": " + a + " admissões e " + (S.rh.dem[i] || 0) + " demissões; em " + MES[S.meses[i + 1]] + " o HHT " + (h0 && h1 != null ? (h1 >= h0 ? "subiu " : "caiu ") + fmt(Math.abs(h1 / h0 - 1) * 100, 2) + "%" : "–") +
        " e o faturamento " + (f0 && f1 != null ? (f1 >= f0 ? "subiu " : "caiu ") + fmt(Math.abs(f1 / f0 - 1) * 100, 2) + "%" : "–") + " sobre " + MES[m]);
    });
    if (efe.length) L.push("EFEITO DAS ADMISSÕES NO MÊS SEGUINTE (calculado; use estes números, não deduza outra tendência): " + efe.join(" | ") + ".");
    L.push("HHT realizado (h): " + linhaSerie(S.rh.hht) + " | % HE: " + linhaSerie(S.rh.he, function (v) { return fmt(v, 2) + "%"; }) + " | % absenteísmo: " + linhaSerie(S.rh.abs, function (v) { return fmt(v, 2) + "%"; }));
    L.push("Faturamento do mês: " + linhaSerie(S.rh.fat, rs) + " | resultado do mês: " + linhaSerie(S.rh.res, rs));
    diagLinhas(diagEfetivo(S)).forEach(function (l) { L.push(l); });
    var coe = coerenciaEfetivo(S);
    if (coe.linhas.length) {
      L.push("COERÊNCIA FATURAMENTO x EFETIVO x CUSTO, MÊS CONTRA O MÊS ANTERIOR (calculado; custo = faturamento - resultado; tolerância de 5 p.p.; use estes números e esta leitura):");
      coe.linhas.forEach(function (l) { L.push("  " + l); });
      var just = [];
      coe.fora.forEach(function (m) {
        var g = [1, 2, 4, 9, 10].map(function (id) { var t = limparAta(ata(os, id, m, "GESTOR")); return t ? "#" + id + " " + t.slice(0, 260) : ""; }).filter(Boolean);
        var ob = limparAta(ata(os, 23, m, "GESTOR"));
        if (ob) g.push("#23 " + ob.slice(0, 260));
        just.push("  " + MES[m] + ": " + (g.length ? g.join(" || ") : "NENHUMA JUSTIFICATIVA DO RESPONSÁVEL neste mês para faturamento, resultado, efetivo ou HHT"));
      });
      if (just.length) { L.push("O QUE O RESPONSÁVEL ESCREVEU NOS MESES FORA DO ESPERADO PELO EFETIVO (faturamento, resultado, assertividade, efetivo, HHT e observações; compare com os números acima):"); just.forEach(function (l) { L.push(l); }); }
      else L.push("Nenhum mês fora do esperado pelo efetivo.");
    }
    if (S.rh.efetPR && S.rh.efetPR.some(function (v) { return v != null; })) L.push("EFETIVO PR (projetado) nos meses fechados: " + linhaSerie(S.rh.efetPR));
    if (S.proj && S.proj.meses && S.proj.meses.length) {
      L.push("PROJEÇÃO LANÇADA PELO CONTRATO PARA OS PRÓXIMOS MESES (EFETIVO PR, HHT PR, faturamento e resultado projetados): " + S.proj.meses.map(function (x) { return MES[x.m] + ": efetivo " + fmt(x.efet) + ", HHT " + fmt(x.hht) + " h, faturamento " + rs(x.fat) + ", resultado " + rs(x.res); }).join(" | ") + ".");
      if (S.proj.alerta) L.push("ALERTA DE PROJEÇÃO (calculado): " + S.proj.alerta.problemas.join("; ") + ". Chame a atenção do gestor para corrigir a projeção (efetivo, HHT e o faturamento que vem com eles); sem isso a comparação do próximo mês fica errada.");
      else if (S.proj.base) L.push("CONFERÊNCIA DA PROJEÇÃO (calculado): a projeção de " + MES[S.proj.base.prox] + " está coerente com a movimentação de " + MES[S.proj.base.mes] + " (" + S.proj.base.adm + " admissões, " + S.proj.base.dem + " demissões).");
    }
    // 05/12/2026: resumo da OS contra o FCST anterior e a meta (o bloco que abre o relatorio e vai para a RPCO)
    if (C.OF) { L.push("RESUMO PARA A RPCO (calculado; abre o relatório e vai para a página RPCO; use estes números só para a LEITURA da situacao e para o cobrar, sem repeti-los em nenhuma seção):"); blocosTxt(window.NPE_RESUMO.blocosOS(C.OF, "")).forEach(function (l) { L.push("  " + l); }); }
    if (S.regua) {
      S.regua.linhas.forEach(function (l) { L.push(l); });
      if (S.resumo && !C.OF) { L.push("RESUMO PARA A RPCO (calculado; é o bloco que vai para a página RPCO; você escreve só o campo cobrar):"); resumoLinhas(S.resumo).forEach(function (l) { L.push("  " + l); }); }
      if (S.orc && S.orc.length) { L.push("FATOS PARA O ORÇAMENTO (calculados, sempre contra a referência: executivo corrigido pelo faturamento; absenteísmo e turnover contra a meta). Eles já aparecem numa tabela fixa no book; use-os no parecerOrcamento, dizendo o que o Orçamento deve levar para a atualização no reajuste e o que é gestão a corrigir antes, e NÃO os repita nos itens de orcamento:"); S.orc.forEach(function (f) { L.push("  - " + f.tema + " [" + f.valor + "; " + (f.tipo === "gestao" ? "gestão" : "orçamento") + "]: " + f.texto); }); }
      L.push("COMO USAR A RÉGUA DE TENDÊNCIA (" + (C.OF ? "campo diagnóstico; os alertas da projeção vão também no cobrar" : "campo cobrar e diagnóstico") + "): a referência é a margem prometida no executivo, não o faturamento nem o custo isolados; faturamento e custo variam com o efetivo e a margem deve se manter. Diga se a projeção é OTIMISTA, CONSERVADORA ou COERENTE com o que o contrato vem entregando, com os números da régua. Para cada ALERTA DA PROJEÇÃO, cobre a correção da projeção (efetivo PR, HHT PR, custo ou faturamento projetado) citando o evento ou a incoerência. Diga o destino do desvio: se a projeção recupera o que ficou para trás ou se ele passa para o ano seguinte. Confira com o comentário do responsável e o parecer de performance se o desvio e a projeção estão justificados; se não estiverem, diga que falta a justificativa. Eventos previsíveis (dissídio na data-base, reajuste do contrato com o cliente, reoneração, férias vencidas) têm que aparecer na projeção do mês em que acontecem; sem variação de efetivo, um pico de custo por pessoa costuma ser um desses eventos.");
    }
    L.push("ACÚMULO DE FÉRIAS (posição de hoje, em pessoas): " + feriasTxt(S.rh.ferTot, S.rh.fer30, S.rh.fer45) + ".");
    L.push("Perda PR acumulada " + rs(k.perdaAcum) + " (" + pct(k.perdaPct) + "). Absenteísmo acumulado " + pct(k.absAcum) + " (referência " + pct(k.absMeta) + "). Turnover acumulado " + pct(k.turnAcum) + ".");
    L.push("SATISFAÇÃO DO CLIENTE (todos os anos): " + (S.sat.length ? S.sat.map(function (s) { return s[0] + " " + pct(s[1], 1) + " (meta " + pct(s[2], 1) + ")"; }).join("; ") : "nenhuma pesquisa registrada") + ". Meta do ano: " + pct(S.satMeta, 1) + ".");
    L.push("");
    L.push("INDICADORES, APURAÇÃO REAL MÊS A MÊS (números do painel; A=atendeu, N=não atendeu, V=não avaliado, -=sem apuração). A situação e os valores daqui mandam: o parecer e o comentário do gestor explicam, mas não mudam o número. Quando o parecer concluiu diferente da apuração, isso vem indicado; use a apuração e, se for relevante, diga que o parecer precisa ser revisto:");
    C.inds.forEach(function (x) {
      var vs = x.vals || [];
      L.push("#" + x.id + " " + x.nome + " | " + x.strip.split("").map(function (ch, i) { return MES[i + 1] + ":" + ch + (vs[i] ? " (" + vs[i].slice(0, 110) + ")" : ""); }).join(" · ") +
        (x.diverge && x.diverge.length ? " | parecer divergente da apuração em: " + x.diverge.join(", ") : ""));
    });
    L.push("");
    // 16/11/2026 (usuario): as duas vozes separadas -- o que o responsavel respondeu e o que o Setor de
    // Performance apontou -- e o resumo do mes (#24) de todos os meses, que ja destaca o que mais afetou.
    // 17/11/2026: classificacao dos planos calculada no app (a IA so descreve a evidencia e recomenda)
    var CLP = classificarPlanos(os, mes, C), clk = Object.keys(CLP);
    if (clk.length) {
      L.push("CLASSIFICAÇÃO DOS PLANOS (calculada pelo app a partir da apuração real e dos comentários do responsável; use exatamente esta classificação e este \"desde\" no campo planos, não reclassifique):");
      clk.forEach(function (k) { var c = CLP[k]; L.push("  #" + c.id + " " + c.nome + ": " + c.efeito + (c.desde ? " (ação desde " + c.desde + ")" : "") + " -- " + c.motivo); });
      L.push("");
    }
    L.push("RESUMO DO MÊS DO SETOR DE PERFORMANCE (#24, a última caixa de cada mês: já destaca o que mais afetou o mês):");
    var tem24 = false;
    for (var m2 = 1; m2 <= mes; m2++) { var s24 = ata(os, 24, m2); if (s24) { tem24 = true; L.push("[" + MESF[m2] + "] " + s24.replace(/\s+/g, " ").slice(0, 900)); } }
    if (!tem24) L.push("nenhum resumo do mês registrado; apoie-se nos pareceres por indicador e na apuração.");
    var obs = ata(os, 23, mes); if (obs) L.push("#23 Observações gerais (" + MES[mes] + "): " + obs.replace(/\s+/g, " ").slice(0, 700));
    L.push("");
    L.push("O QUE O SETOR DE PERFORMANCE APONTOU, por indicador e mês (parecer técnico; a situação [letra] é a da apuração real):");
    var vozG = [];
    C.inds.forEach(function (x) {
      var temN = x.strip.indexOf("N") >= 0, lp = [], lg = [];
      for (var m3 = 1; m3 <= mes; m3++) {
        var p3 = limparAta(ata(os, x.id, m3), true), g3 = limparAta(ata(os, x.id, m3, "GESTOR")), st3 = "[" + (x.strip.charAt(m3 - 1) || "-") + "]";
        if (p3) lp.push("  " + MES[m3] + " " + st3 + " " + p3.slice(0, 260));
        if (g3) lg.push("  " + MES[m3] + " " + st3 + " " + g3.slice(0, 260));
      }
      if (lp.length) { L.push("#" + x.id + " " + x.nome + ":"); (temN ? lp : lp.slice(-2)).forEach(function (l) { L.push(l); }); }
      if (lg.length) { vozG.push("#" + x.id + " " + x.nome + ":"); (temN ? lg : lg.slice(-2)).forEach(function (l) { vozG.push(l); }); }
      else if (temN) vozG.push("#" + x.id + " " + x.nome + ": não atendeu em " + (x.strip.split("N").length - 1) + " mês(es) e o responsável não respondeu nada.");
    });
    L.push("");
    L.push("O QUE O RESPONSÁVEL RESPONDEU, por indicador e mês (comentário do gestor do contrato: ações e justificativas; é a versão do contrato, não conclusão):");
    if (vozG.length) vozG.forEach(function (l) { L.push(l); }); else L.push("nenhum comentário do responsável no período.");
    return L.join("\n");
  }

  // 16/11/2026 (usuario): nenhum valor montado pela IA. Todo R$ da resposta tem que estar no prompt (DADOS)
  // ou ser soma/diferenca de 2 ou 3 valores citados no mesmo trecho. Se nao for, a IA refaz (ate 2 vezes).
  function numsBR(t) { var out = [], re = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/g, m; while ((m = re.exec(t))) out.push(Math.abs(parseFloat(m[0].replace(/\./g, "").replace(",", ".")))); return out; }
  function valoresRS(t) { var out = [], re = /R\$\s*\(?\s*-?(\d{1,3}(?:\.\d{3})+|\d{4,})(?:,\d+)?\s*\)?/g, m; while ((m = re.exec(t))) out.push({ txt: m[0].trim(), v: parseFloat(m[1].replace(/\./g, "")) }); return out; }
  function valoresSemOrigem(j, fonte) {
    var base = {}; numsBR(fonte).forEach(function (n) { base[Math.round(n)] = 1; });
    function tem(v) { var r = Math.round(v); return base[r] || base[r - 1] || base[r + 1]; }
    var itens = [];
    (function andar(v, k) {
      if (typeof v === "string") itens.push([k, v]);
      else if (Array.isArray(v)) v.forEach(function (o) { if (o && typeof o === "object") itens.push([k, Object.keys(o).map(function (q) { return String(o[q] == null ? "" : o[q]); }).join(" | ")]); else andar(o, k); });
      else if (v && typeof v === "object") Object.keys(v).forEach(function (q) { andar(v[q], k ? k + "." + q : q); });
    })(j, "");
    var ruins = [];
    itens.forEach(function (it) {
      var vs = valoresRS(it[1]), ns = vs.map(function (x) { return x.v; });
      vs.forEach(function (x) {
        if (x.v < 1000 || tem(x.v)) return;
        var ok = false, a, b, c;
        for (a = 0; a < ns.length && !ok; a++) for (b = 0; b < ns.length && !ok; b++) {
          if (a === b) continue;
          if (Math.abs(ns[a] + ns[b] - x.v) <= 2 || Math.abs(ns[a] - ns[b] - x.v) <= 2) ok = true;
          for (c = 0; c < ns.length && !ok; c++) if (c !== a && c !== b && Math.abs(ns[a] + ns[b] + ns[c] - x.v) <= 3) ok = true;
        }
        var rot = x.txt + " (" + it[0] + ")";
        if (!ok && ruins.indexOf(rot) < 0) ruins.push(rot);
      });
    });
    return ruins;
  }
  // 03/12/2026 (usuario): "proporção" sem referência. A IA reescreve (mais uma tentativa), mas o book não é reprovado só por isso.
  var MSG_PROPORCAO = "texto com \"proporção\": troque pela referência e os dois valores (executivo ajustado ao faturamento, esperado pelo efetivo ou custo por colaborador que a margem do executivo permite), sem a palavra proporção";
  function temProporcao(j) { try { return /propor[çc][aãoõ]/i.test(JSON.stringify(j || {})); } catch (e) { return false; } }
  async function gerarConferido(prompt, conferir) {
    var j = null, falta = ["tudo"], orig = [], tent = 0;
    while (tent < 3) {
      var p = prompt;
      if (tent > 0 && falta.length) p += "\n\nATENÇÃO: na resposta anterior faltaram ou vieram vazios: " + falta.join(", ") + ". Devolva o JSON COMPLETO.";
      else if (tent > 0 && orig.length) p += "\n\nATENÇÃO: estes valores da resposta anterior não estão nos DADOS nem são a soma ou a diferença dos valores citados no mesmo trecho: " + orig.join("; ") + ". Use somente valores dos DADOS; se precisar de um total, escreva as parcelas no mesmo trecho. Devolva o JSON COMPLETO.";
      var txt = await A.chamarGerarTexto("gpt41", p);
      try { j = extrairJSON(txt); falta = conferir(j); if (temProporcao(j) && tent < 2) falta.push(MSG_PROPORCAO); orig = falta.length ? [] : valoresSemOrigem(j, prompt); } catch (e) { falta = ["JSON válido: " + String((e && e.message) || e).slice(0, 160)]; orig = []; }
      tent++;
      if (!falta.length && !orig.length) break;
      if (falta.length && tent >= 2) break;
    }
    if (orig.length) try { console.warn("[BOOK] valores sem origem nos DADOS:", orig); } catch (e) {}
    var soProp = falta.length && falta.every(function (x) { return x === MSG_PROPORCAO; });
    falta = falta.filter(function (x) { return x !== MSG_PROPORCAO; });
    if (soProp && j) try { orig = valoresSemOrigem(j, prompt); } catch (e) { orig = []; }
    if (temProporcao(j)) try { console.warn("[BOOK] o texto ainda cita proporção"); } catch (e) {}
    return { j: j, falta: falta, semOrigem: orig };
  }

  // 16/11/2026: o sumario/diagnostico/parecer nao pode mandar TROCAR plano que a propria IA classificou como
  // PARCIAL, AGUARDANDO ou FUNCIONANDO. Busca por palavras do indicador nas frases com "troc".
  var CHAVES_PLANO = { 2: ["resultado ano"], 4: ["assertividade"], 6: ["perda de receita", "perdas de receita"], 7: ["receita ideal"], 9: ["plano de efetivo"], 10: ["hht"],
    11: ["absenteismo"], 12: ["turnover", "rotatividade"], 13: ["hora extra", "horas extras"], 14: ["ferias"], 15: ["saf", "seguranca", "acidente"], 16: ["caf"],
    17: ["satisfacao"], 19: ["pbi", "pbd"], 20: ["boas praticas"] };
  function semAcento(t) { return String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function trocasIndevidas(j) {
    var ok = { "SEM EFEITO": 1, "PIOROU": 1, "SEM PLANO": 1 }, ruins = [];
    var frases = [j.sumario, j.diagnostico, j.parecerOrcamento, j.situacao, (j.plano || []).map(function (p) { return (p.acao || "") + ". " + (p.efeito || ""); }).join(". ")].map(semAcento).join(" ").split(/[.;:]/).filter(function (f) { return /troc/.test(f); });
    (Array.isArray(j.planos) ? j.planos : []).forEach(function (pl) {
      if (ok[String(pl.efeito || "").toUpperCase()] || pl.diverge) return;
      var id = parseInt(String(pl.indicador || "").replace(/[^0-9]/g, ""), 10), ch = CHAVES_PLANO[id];
      if (!ch) return;
      if (frases.some(function (f) { return ch.some(function (c) { return f.indexOf(c) >= 0; }); })) ruins.push(pl.indicador + " (" + pl.efeito + ")");
    });
    return ruins;
  }
  // 17/11/2026 (usuario): roteiro sem repeticao -- cada valor em R$ (a partir de 10 mil) aparece em UMA secao so.
  function valoresRepetidos(secoes) {
    var onde = {};
    Object.keys(secoes).forEach(function (nome) {
      var txt = secoes[nome]; if (txt == null) return;
      if (typeof txt !== "string") txt = JSON.stringify(txt);
      var vistos = {}, re = /R\$\s*\(?\s*(\d{1,3}(?:\.\d{3})+)/g, m;
      while ((m = re.exec(txt))) { var v = m[1]; if (parseInt(v.replace(/\./g, ""), 10) < 10000 || vistos[v]) continue; vistos[v] = 1; (onde[v] = onde[v] || []).push(nome); }
    });
    return Object.keys(onde).filter(function (v) { return onde[v].length > 1; }).map(function (v) { return "R$ " + v + " em " + onde[v].join(" e "); });
  }
  var MSG_REPETICAO = "repetição de valores entre seções (cada valor em R$ aparece numa seção só; nas outras, cite o assunto pelo nome, sem o número): ";
  function extrairJSON(txt) {
    var t = String(txt || "").replace(/```json|```/g, "");
    var a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a < 0 || b <= a) throw new Error("A IA não devolveu um JSON.");
    return JSON.parse(t.slice(a, b + 1));
  }
  function conferirOS(j, temN) {
    var falta = [];
    if (!j || typeof j !== "object") return ["tudo"];
    if (temN && (!Array.isArray(j.planos) || !j.planos.length)) falta.push("planos");
    ["receita", "custos", "pessoas", "ssma", "parecerOrcamento"].forEach(function (k) { if (!j[k] || String(j[k]).length < 40) falta.push(k); });
    if (!j.diagnostico || String(j.diagnostico).length < 300) falta.push("diagnostico");
    if (!j.cobrar || String(j.cobrar).length < 60) falta.push("cobrar");
    if (!j.situacao || String(j.situacao).length < 200) falta.push("situacao");
    if (!Array.isArray(j.positivos) || !j.positivos.length) falta.push("positivos");
    if (!Array.isArray(j.plano) || j.plano.length < 3) falta.push("plano");
    if (!Array.isArray(j.orcamento)) falta.push("orcamento (lista de 0 a 5 itens; pode ser vazia, [])");   // 30/12/2026: o pedido diz 0 a 5 itens extras; exigir 4 recusava contrato pequeno ou encerrado
    return falta;
  }

  // 01/12/2026 (usuario): no quadro "Indicadores do mes" da pauta, a coluna e o PARECER do setor de Performance,
  // resumido: so as acoes cobradas pelo nao atendimento, sem valores. Le o parecer gravado na ATA (tipo PERFORMANCE)
  // do mes; uma chamada de IA por OS; resposta com algarismo e descartada e cai nas frases de acao do proprio parecer.
  var VERBOS_ACAO = /\b(confira|conferir|registre|registrar|descreva|descrever|corrija|corrigir|mude|mudar|identifique|identificar|fa[cç]a|fazer|revise|revisar|apresente|apresentar|informe|informar|justifique|justificar|explique|explicar|trate|tratar|acompanhe|acompanhar|defina|definir|programe|programar|reduza|reduzir|ajuste|ajustar|envie|enviar|busque|buscar|cobre|cobrar|deve|devem|precisa|precisam|preencha|preencher|lance|lan[cç]ar|atualize|atualizar)\b/i;
  function acoesSemValor(txt) {
    var fr = String(txt || "").split(/(?<=[.!?])\s+/).map(function (f) { return f.trim(); })
      .filter(function (f) { return f && !/\d/.test(f) && VERBOS_ACAO.test(f); });
    return fr.slice(0, 3).join(" ").slice(0, 320);
  }
  async function resumirPareceresAcao(os, mes, C) {
    var out = {}, alvo = [];
    C.inds.forEach(function (x) {
      var st = String(x.strip || "").charAt(mes - 1);
      if (st === "-") return;   // 01/12: inclui os que atenderam (o quadro "O que a OS precisa fazer" tambem usa o resumo)
      var bruto = String(ata(os, x.id, mes) || "").trim(); if (!bruto) return;
      if (bruto.indexOf("\n") < 0) { out[x.id] = bruto.replace(/\d[\d.,%]*/g, "").trim(); return; }   // mensagem curta (ex.: "Sem registro das acoes do mes.")
      var corpo = limparAta(bruto, true); if (!corpo) return;
      alvo.push({ id: x.id, nome: x.nome, txt: corpo });
    });
    if (!alvo.length) return out;
    var p = "Você resume pareceres do setor de Performance para a pauta de reunião com a gerência.\n" +
      "Para CADA parecer abaixo, escreva em até 220 caracteres SOMENTE as ações que o setor de Performance cobra do responsável pelo não atendimento do indicador (o que ele deve fazer).\n" +
      "Regras: português do Brasil, frases no imperativo; NÃO escreva números, valores em R$, percentuais, datas, meses ou quantidades; não descreva o resultado nem a análise; não invente ação que não esteja no parecer; se o parecer não cobrar ação nenhuma, devolva \"\".\n" +
      'Responda só com JSON: {"<id>": "texto", ...}\n\n' +
      alvo.map(function (a) { return "[" + a.id + "] " + a.nome + ": " + a.txt; }).join("\n\n");
    var j = null;
    try { j = extrairJSON(await A.chamarGerarTexto("gpt41", p)); } catch (e) { j = null; }
    // resposta vazia ou com algarismo: segunda tentativa so com esses (o parecer cobra a acao com numeros no meio)
    var refazer = alvo.filter(function (a) { var t = j && j[String(a.id)] != null ? String(j[String(a.id)]).trim() : ""; return !t || /\d/.test(t); });
    if (refazer.length) {
      var p2 = "Reescreva as AÇÕES cobradas em cada parecer abaixo, em até 220 caracteres, no imperativo, SEM NENHUM algarismo (troque números por palavras genéricas como \"o limite\", \"o valor\", \"o regime\"). Todo parecer abaixo cobra alguma ação: não devolva vazio.\n" +
        'Responda só com JSON: {"<id>": "texto", ...}\n\n' + refazer.map(function (a) { return "[" + a.id + "] " + a.nome + ": " + a.txt; }).join("\n\n");
      try { var j2 = extrairJSON(await A.chamarGerarTexto("gpt41", p2)); j = j || {}; refazer.forEach(function (a) { if (j2 && j2[String(a.id)]) j[String(a.id)] = j2[String(a.id)]; }); } catch (e2) {}
    }
    alvo.forEach(function (a) {
      var t = j && j[String(a.id)] != null ? String(j[String(a.id)]).trim() : null;
      out[a.id] = t != null && !/\d/.test(t) ? t : acoesSemValor(a.txt);
    });
    return out;
  }
  // 01/12/2026 (usuario): "executivo a revisar" nao se cobra direto. Faturamento acima do executivo pode ser extra
  // previsto no contrato (HE, equipes spot, servicos sem aditivo) -- positivo. A IA le o comentario do gestor (preposto)
  // nos indicadores de faturamento/resultado/efetivo/HHT e classifica: EXTRAS, REVISAO ou SEM_EXPLICACAO.
  async function avaliarExecutivo(os, mes, C, px) {
    var k = C.kpi || {}; if (!k.fatMeta || px == null || px.fatAno == null) return null;
    var desv = px.fatAno / k.fatMeta - 1; if (Math.abs(desv) <= PA_LIM_EXEC) return null;
    var coms = [];
    [1, 2, 3, 9, 10].forEach(function (id) {
      for (var m = Math.max(1, mes - 2); m <= mes; m++) {
        var g = limparAta(ata(os, id, m, "GESTOR")); if (g && g.length > 15) coms.push(MES[m] + " · #" + id + " " + (NOME[id] || "") + ": " + g.slice(0, 700));
      }
    });
    var base = { desv: desv, fat: px.fatAno, exec: k.fatMeta };
    if (!coms.length) return Object.assign(base, { classe: "SEM_EXPLICACAO", motivo: "" });
    var p = "Avalie a diferença entre o faturamento do ano (realizado + projetado) e o executivo de um contrato de prestação de serviços.\n" +
      "Direção: o realizado projetado está " + (desv > 0 ? "ACIMA" : "ABAIXO") + " do executivo.\n" +
      "Classifique SOMENTE pelos comentários do gestor (preposto) abaixo:\n" +
      "- EXTRAS: trabalhos extras previstos no contrato (horas extras, equipes spot, serviços adicionais medidos sem necessidade de aditivo), sem reajuste ou reoneração envolvidos. É positivo.\n" +
      "- REVISAO: mudança de escopo, efetivo permanente diferente do orçado, aditivo ou redução de escopo -- pede revisão do executivo. Reajuste contratual, reoneração e retroativos também são REVISAO: fazem parte do reajuste do contrato e deveriam estar projetados no executivo; se a diferença vem deles, é falha de projeção do executivo (mesmo que o gestor cite extras junto).\n" +
      "- SEM_EXPLICACAO: os comentários não explicam a diferença.\n" +
      "Não invente motivo que não esteja nos comentários. " + (desv < 0 ? "Abaixo do executivo não pode ser EXTRAS. " : "") +
      'Responda só com JSON: {"classe": "EXTRAS|REVISAO|SEM_EXPLICACAO", "motivo": "até 220 caracteres resumindo o que o gestor disse, sem números"}\n\n' + coms.join("\n");
    var j = null; try { j = extrairJSON(await A.chamarGerarTexto("gpt41", p)); } catch (e) { j = null; }
    var cl = j && /^(EXTRAS|REVISAO|SEM_EXPLICACAO)$/.test(String(j.classe || "")) ? String(j.classe) : "SEM_EXPLICACAO";
    if (desv < 0 && cl === "EXTRAS") cl = "SEM_EXPLICACAO";
    var mt = j && j.motivo ? String(j.motivo).trim() : ""; if (/\d/.test(mt)) mt = "";
    return Object.assign(base, { classe: cl, motivo: mt });
  }
  async function gerarOS(opts) {
    opts = opts || {};
    var os = osAtiva(), ano = anoAtivo();
    var mes = opts.mes || mesAtivo() || (A.ultimoMesFechado ? A.ultimoMesFechado(ano) : 12);
    if (!os) throw new Error("Selecione uma única OS no Power BI.");
    if (!(mes >= 1)) throw new Error("Selecione o mês no Power BI.");
    progresso("Carregando a ATA e a hierarquia…");
    if (A.garantirHierarquia) await A.garantirHierarquia();
    if (!window.HISTORICO_PRONTO && A.carregarHistoricoCompleto) await A.carregarHistoricoCompleto();
    if (!window.HISTORICO_PRONTO) throw new Error("O histórico da ATA não carregou. Tente de novo.");
    if (A.carregarResumosAnuais && !window.RESUMOS_ANUAIS) { try { await A.carregarResumosAnuais(); } catch (e) {} }
    var H = hier()[os] || {};
    var sEl = await elegMesSet(ano, mes), elO = elegiveis().filter(function (o) { return o.codigo === os; })[0] || { codigo: os };
    if (!ehElegMes(elO, sEl)) throw new Error("A OS " + os + " não é elegível em " + mes + "/" + ano + " (painel de elegibilidade: marcação manual de não elegível ou sem faturamento e custo no mês).");
    // O agente do fechamento manda login e senha (ou o token) e a URL do fluxo; na tela, pede a senha.
    var tk;
    if (opts.token) tk = { login: opts.login, token: opts.token };
    else if (opts.login && opts.senha) {
      var aa = await A.autenticarAcesso(opts.login, opts.senha);
      if (!aa.ok || String(aa.token || "").length !== 64) throw new Error(aa.erro || "O login do agente nao gerou token.");
      tk = { login: String(opts.login).toLowerCase().trim(), token: aa.token };
    } else tk = await obterToken();
    progresso("Lendo contábil, RH, Receita Ideal e histórico (NPE-Ler-Dados-Book)…");
    var elOS = elegiveis().filter(function (o) { return o.codigo === os; })[0];
    var rotBloco = (elOS && elOS.rotulo) || H.rotulo || os;
    var dados = await lerDadosFluxo(rotBloco, ano, mes, tk, opts.urlFluxo);
    var ct = (dados.ctt || {})[os];
    var hist = historicoOS(dados, os, ano, mes);
    if (ct) { H = { rotulo: codigosBloco(rotBloco) || os, grupo: ct.grupo || "", desc: ct.desc || "", neg: ct.neg || "", ger: ct.gerente || "", sup: ct.sup || "", gestor: ct.gestor || "", ctt: true }; window.OS_HIER_CTT = window.OS_HIER_CTT || {}; window.OS_HIER_CTT[os] = H; }
    try { if (window.METAS_DB && !window.METAS_DB.carregado && typeof window.carregarMetasDoFluxo === 'function') await window.carregarMetasDoFluxo(); } catch (eM) { console.warn('eventos do cadastro', eM); }
    var C = coletarOS(os, ano, mes, dados);
    if (ct) { H.hist = hist; C.H = H; }
    // 05/12/2026 (usuario): resumo e situacao da OS contra o FCST anterior e a meta, no modelo da gerencia
    try {
      progresso("Lendo o resultado da OS contra o FCST anterior e a meta…");
      var dD = await lerDirBook(ano, mes, tk, opts.urlFluxo, opts);
      C.OF = window.NPE_RESUMO && window.NPE_RESUMO.osFcst ? window.NPE_RESUMO.osFcst(dD.dir, dD.meta, ano, mes, grupoFx, String(codigosBloco(rotBloco) || os).split("|"), dados.custos) : null;
    } catch (eF) { C.OF = null; console.warn("OS x FCST", eF); }
    var resTxtOF = C.OF ? window.NPE_RESUMO.valoresOS(C.OF).map(function (n) { return moeda(n); }).join(" ") : "";
    try { progresso("Resumindo os pareceres do mês…"); C.parecerAcao = await resumirPareceresAcao(os, mes, C); } catch (eP) { C.parecerAcao = null; console.warn("parecer resumido", eP); }
    try { C.pautaFc = montarPauta(dados.pautaRaw, dados.custos, mes); } catch (ePf) { C.pautaFc = null; }   // 07/12/2026: custos e margem contra o FCST anterior
    var prompt = promptOS(os, ano, mes, C);
    progresso("A IA está escrevendo o book (" + Math.round(prompt.length / 1000) + " mil caracteres de dados)…");
    var temNx = C.inds.some(function (x) { return x.strip.indexOf("N") >= 0; });
    var coeOS = coerenciaEfetivo(C.S), nFora = coeOS.fora.length;
    var MESF = ["", "janeiro", "fevereiro", "marco", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    var mesesAbaixo = coeOS.rows.filter(function (r) { return r.custoSt === "abaixo"; }).map(function (r) { return r.m; });
    var CLP = classificarPlanos(os, mes, C);
    var gc = await gerarConferido(prompt, function (jj) {
      aplicarClassePlanos(jj, CLP);
      var f = conferirOS(jj, temNx);
      var ri = recomendacoesIndevidas(jj);
      if (ri.length) f.push("planos: a recomendação não segue a classificação calculada em " + ri.join(", ") + " (trocar só SEM EFEITO, PIOROU ou SEM PLANO; PARCIAL = ajustar; FUNCIONANDO e AGUARDANDO = manter)");
      if (nFora && (!Array.isArray(jj.coerencia) || !jj.coerencia.length)) f.push("coerencia (um item por mês fora do esperado)");
      var cx = semAcento(jj.custos).split(/[.;]/), semAbx = mesesAbaixo.filter(function (m) { return !cx.some(function (fr) { var tk = fr.split(/[^a-z]+/); return (tk.indexOf(MES[m]) >= 0 || tk.indexOf(MESF[m]) >= 0) && /abaixo|menos que o efetivo|caiu mais/.test(fr); }); });
      if (semAbx.length) f.push("custos: aponte também o custo ABAIXO do esperado pelo efetivo em " + semAbx.map(function (m) { return MES[m]; }).join(", ") + " (custo não lançado, lançado em outro mês ou estorno) e se o responsável explicou");
      var rpt = valoresRepetidos({ resumo: resTxtOF, situacao: jj.situacao, positivos: jj.positivos, diagnostico: jj.diagnostico, receita: jj.receita, custos: jj.custos, pessoas: jj.pessoas, ssma: jj.ssma,
        planos: (jj.planos || []).map(function (q) { return [q.acao, q.texto, q.recomendacao].join(" "); }).join(" "), foco: jj.plano, orcamento: [jj.parecerOrcamento, JSON.stringify(jj.orcamento || [])].join(" ") });
      if (rpt.length) f.push(MSG_REPETICAO + rpt.join("; "));
      var tr = trocasIndevidas(jj);
      if (tr.length) f.push("coerência do sumário com os planos: o texto manda trocar o plano de " + tr.join(", ") + ", mas trocar é só para SEM EFEITO, PIOROU ou SEM PLANO (PARCIAL = ajustar; FUNCIONANDO e AGUARDANDO = manter)");
      return f;
    }), j = gc.j, falta = gc.falta;
    aplicarClassePlanos(j, CLP);
    if (falta.length && falta.every(function (x) { return /^coerência do sumário|^custos: aponte também|^planos: a recomendação|^repetição de valores/.test(x); })) falta = [];   // nao derruba o book por isso; a regra ja foi cobrada na nova tentativa
    if (falta.length) throw new Error("A IA não completou o book (faltou: " + falta.join(", ") + ").");
    var s = A.sessaoAcesso ? A.sessaoAcesso() : null;
    if (!C.S.fin) throw new Error("O fluxo NPE-Ler-Dados-Book não devolveu o contábil da OS (consulta de custos).");
    var pautaX = montarPauta(dados.pautaRaw, dados.custos, mes), execAval = null;
    try { progresso("Avaliando executivo x realizado pelo comentário do gestor…"); execAval = await avaliarExecutivo(os, mes, C, pautaX); } catch (eE) { console.warn("avaliacao do executivo", eE); }
    var book = {
      v: 2, nivel: "os", os: os, rotulo: H.rotulo || os, desc: (H.rotulo && H.rotulo.indexOf("|") > 0 && H.grupo) ? H.grupo : (H.desc || C.contract.name || ""), descCtt: !!H.ctt, hist: hist, neg: H.neg || "", ger: H.ger || "", sup: H.sup || "", gestor: H.gestor || "",
      ano: ano, mes: mes, em: new Date().toISOString(), por: s ? s.login : "", p0: C.p0, mesesVal: C.mesesVal, semTrat: C.semTrat, semAtiv: C.semAtiv, estagio: (C.contract && C.contract.estagio) || "", pauta: pautaX, execAval: execAval,
      kpi: C.kpi, S: C.S, inds: C.inds, red: C.red, parecerAcao: C.parecerAcao || null, valoresSemOrigem: gc.semOrigem, coerJust: (function () { var o = {}; coerenciaEfetivo(C.S).rows.forEach(function (r) { if (r.ruim) o[r.m] = justificouMes(os, r.m); }); return o; })(),
      txt: { coerencia: Array.isArray(j.coerencia) ? j.coerencia.slice(0, 12) : [], situacao: j.situacao, positivos: j.positivos.slice(0, 5), cobrar: j.cobrar || "", diagnostico: j.diagnostico || "", receita: j.receita, custos: j.custos, pessoas: j.pessoas, ssma: j.ssma, planos: Array.isArray(j.planos) ? j.planos.slice(0, 10) : [],
        plano: j.plano.slice(0, 6), parecerOrcamento: j.parecerOrcamento, orcamento: j.orcamento.slice(0, 10), repetidos: valoresRepetidos({ situacao: j.situacao, positivos: j.positivos, receita: j.receita, custos: j.custos, pessoas: j.pessoas, ssma: j.ssma, foco: j.plano }) }
    };
    if (book.S.resumo && book.S.resumo.base) { var b0 = book.S.resumo.base; b0.os = os; b0.nome = nomeOS(os, book.desc); b0.ger = book.ger; b0.sup = book.sup; b0.neg = book.neg; book.S.resumo.rotulo = b0.nome;
      if (execAval && execAval.classe) { b0.exAv = { c: execAval.classe, m: execAval.motivo || "", d: execAval.desv }; book.S.resumo.exAv = [{ os: os, c: b0.exAv.c, m: b0.exAv.m, d: b0.exAv.d }]; } }
    if (C.OF) {
      var cobOF = String(j.cobrar || "").trim();
      try { if (execAval && execAval.classe) cobOF = window.NPE_RESUMO.cobrarExec({ nivel: "os", m: mes, exAv: [{ os: os, c: execAval.classe, m: execAval.motivo || "", d: execAval.desv }] }, cobOF, ano); } catch (eC) {}
      book.OF = C.OF; book.blocos = window.NPE_RESUMO.blocosOS(C.OF, cobOF);
    }
    if (opts.gravar === false) return book;
    progresso("Gravando no SharePoint…");
    await gravar("os", os, book);
    if (book.OF) { try { await gravarRpco("os", os, { v: 7, nivel: "os", rotulo: nomeOS(os, book.desc), m: mes, oss: [os], nOS: 1, base: book.S.resumo && book.S.resumo.base || null }, book.txt.cobrar, { nome: nomeOS(os, book.desc), ger: book.ger, sup: book.sup, neg: book.neg, ano: ano, mes: mes, blocos: book.blocos, titulo: "RESUMO PARA A RPCO · CONTRA O FCST ANTERIOR E A META" }); } catch (eR) { console.warn("resumo RPCO da OS", eR); } return book; }
    try { await gravarRpco("os", os, book.S.resumo, book.txt.cobrar, { nome: nomeOS(os, book.desc), ger: book.ger, sup: book.sup, neg: book.neg, ano: ano, mes: mes }); } catch (eR) { console.warn("resumo RPCO da OS", eR); }
    return book;
  }

  // ------------------------------------------------------------------ gráficos (SVG em texto)
  function lbl(x, y, t, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.a || "middle") + '" font-size="' + Math.round((o.s || 10.5) * 1.3 * 2) / 2 + '" font-weight="' + (o.w || 700) + '" fill="' + (o.c || COR.ink) + '"' +
      (o.halo === false ? "" : ' stroke="#fff" stroke-width="3.2" stroke-linejoin="round" paint-order="stroke"') + ">" + t + "</text>";
  }
  // 16/11/2026: rotulo de grafico de linha no lado em que a linha nao passa. Ponto mais alto que a media dos
  // vizinhos (pico) = acima; mais baixo (vale) = abaixo, desde que caiba antes do limite da faixa (yMax).
  function rotY(pts, i, yMax) {
    var p = pts[i][1], yl = i > 0 ? pts[i - 1][1] : p, yr = i < pts.length - 1 ? pts[i + 1][1] : p;
    var acima = p <= (yl + yr) / 2 + 0.5;
    if (!acima && yMax != null && p + 17 > yMax) acima = true;
    return acima ? p - 9 : p + 17;
  }
  // 03/12/2026: valor curto em mil (318 mil; 1,46 mi) e fonte que cabe numa largura (largura media do caractere ~0,58 da fonte)
  function milC(v) { var a = Math.abs(v || 0); return a >= 999500 ? fmt(a / 1e6, 2) + " mi" : fmt(Math.round(a / 1000)) + " mil"; }
  function cabe(t, w, fMax) { return Math.max(8, Math.min(fMax, Math.floor(w / (String(t).length * 0.58) * 2) / 2)); }
  function fr(W, H, m) { return { W: W, H: H, m: m, iw: W - m.l - m.r, ih: H - m.t - m.b }; }
  function grade(f, max, step, fv, y0, hh) { var s = ""; for (var v = 0; v <= max + 1e-9; v += step) { var y = y0 + hh - (v / max) * hh; s += '<line x1="' + f.m.l + '" x2="' + (f.W - f.m.r) + '" y1="' + y + '" y2="' + y + '" stroke="' + COR.line + '"/><text x="' + (f.m.l - 6) + '" y="' + (y + 3.5) + '" text-anchor="end" font-size="14" fill="' + COR.muted + '">' + fv(v) + "</text>"; } return s; }
  function eixoX(f, rot) { var bw = f.iw / rot.length; return rot.map(function (r, i) { return '<text x="' + (f.m.l + bw * i + bw / 2) + '" y="' + (f.H - 6) + '" text-anchor="middle" font-size="14.5" fill="' + COR.muted + '">' + r + "</text>"; }).join(""); }
  function svg(f, s, aria) { return '<svg viewBox="0 0 ' + f.W + " " + f.H + '" role="img" aria-label="' + esc(aria) + '">' + s + "</svg>"; }
  function spark(vals) {
    vals = (vals || []).filter(function (v) { return v != null; }); if (vals.length < 2) return "";
    var w = 120, h = 26, p = 3, mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), r = (mx - mn) || 1;
    var x = function (i) { return p + i * (w - 2 * p) / (vals.length - 1); }, y = function (v) { return h - p - (v - mn) / r * (h - 2 * p); };
    var d = vals.map(function (v, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); }).join(" ");
    return '<svg viewBox="0 0 ' + w + " " + h + '" class="bk-spark" aria-hidden="true"><path d="' + d + " L" + x(vals.length - 1) + " " + h + " L" + x(0) + " " + h + ' Z" fill="' + COR.soft + '"/><path d="' + d + '" fill="none" stroke="' + COR.navy2 + '" stroke-width="1.5"/><circle cx="' + x(vals.length - 1) + '" cy="' + y(vals[vals.length - 1]) + '" r="2.6" fill="' + COR.navy + '"/></svg>';
  }
  function chAnos(anos) {
    var f = fr(640, 260, { l: 44, r: 10, t: 36, b: 36 }), n = anos.length, bw = f.iw / n, base = f.m.t + f.ih;
    var max = niceMax(Math.max.apply(null, anos.map(function (a) { return a[1] / 1000; })) * 1.05);
    var s = grade(f, max, max / 4, function (v) { return fmt(v); }, f.m.t, f.ih);
    anos.forEach(function (a, i) {
      var h = a[1] / 1000 / max * f.ih, x = f.m.l + bw * i + bw * 0.22, w = bw * 0.56;
      s += '<rect x="' + x + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + (i === n - 1 ? COR.red : COR.pr) + '"/>';
      s += lbl(x + w / 2, base - h - 19, moeda(a[1]), { s: 12 });
      s += lbl(x + w / 2, base - h - 5, a[2] ? fmt(a[1] / a[2] * 100, 2) + "% do fat." : "", { s: 10, w: 600, c: COR.muted });
      s += '<text x="' + (x + w / 2) + '" y="' + (f.H - 20) + '" text-anchor="middle" font-size="15.5" font-weight="700" fill="' + COR.ink + '">' + a[0] + '</text><text x="' + (x + w / 2) + '" y="' + (f.H - 7) + '" text-anchor="middle" font-size="13.5" fill="' + COR.muted + '">' + a[3] + " meses com perda</text>";
    });
    return svg(f, s, "Perda por ano");
  }
  function chRiPr(meses, ri, pr) {
    var f = fr(1100, 250, { l: 44, r: 10, t: 20, b: 22 }), n = meses.length, bw = f.iw / n, base = f.m.t + f.ih;
    var max = niceMax(Math.max.apply(null, ri.concat(pr).map(function (v) { return (v || 0) / 1000; })) * 1.08);
    var sc = function (v) { return (v || 0) / 1000 / max * f.ih; };
    var s = grade(f, max, max / 4, function (v) { return fmt(v); }, f.m.t, f.ih);
    for (var i = 0; i < n; i++) {
      var x = f.m.l + bw * i, a = sc(ri[i]), b = sc(pr[i]), w = bw * 0.36;
      s += '<rect x="' + (x + bw * 0.12) + '" y="' + (base - a) + '" width="' + w + '" height="' + a + '" fill="' + COR.navy2 + '"/><rect x="' + (x + bw * 0.52) + '" y="' + (base - b) + '" width="' + w + '" height="' + b + '" fill="' + COR.pr + '"/>';
      if (ri[i] != null) s += lbl(x + bw * 0.12 + w / 2, base - a - 4, fmt(ri[i] / 1000), { s: 11.5, c: COR.navy2 });
      if (pr[i] != null) s += lbl(x + bw * 0.52 + w / 2, base - b - 4, fmt(pr[i] / 1000), { s: 11.5, c: "#5B6B8F" });
    }
    return svg(f, s + eixoX(f, meses.map(function (m) { return MES[m]; })), "Receita Ideal x PR");
  }
  function chMotivos(meses, ri) {
    var f = fr(1100, 280, { l: 62, r: 10, t: 20, b: 22 }), n = meses.length, bw = f.iw / n, base = f.m.t + f.ih;
    var max = niceMax(Math.max.apply(null, ri.perda.map(function (v) { return v / 1000; })) * 1.08), sc = function (v) { return v / 1000 / max * f.ih; };
    var s = grade(f, max, max / 4, function (v) { return fmt(v * 1000); }, f.m.t, f.ih);
    for (var i = 0; i < n; i++) {
      var y = base, x = f.m.l + bw * i + bw * 0.2, w = bw * 0.6;
      var ser = ri.top.map(function (t, k) { return [t[1][i], CORES_MOTIVO[k], "#fff"]; }).concat([[ri.demais[i], "#CBD3E0", "#334155"]]);
      // 03/12/2026 (usuario): rotulo em mil e com a fonte ajustada a largura da barra (antes passava da coluna)
      ser.forEach(function (z) { var h = sc(Math.max(0, z[0])); y -= h; if (h <= 0) return; s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + z[1] + '"/>'; var tz = milC(z[0]), fz = cabe(tz, w * 0.94, 12.5); if (z[0] >= max * 1000 * 0.05 && h >= fz + 3) s += '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + fz * 0.35) + '" text-anchor="middle" font-size="' + fz + '" font-weight="600" fill="' + z[2] + '">' + tz + "</text>"; });
      var tt = "R$ " + milC(ri.perda[i]); s += lbl(x + w / 2, y - 6, tt, { s: cabe(tt, bw * 0.96, 14.5) / 1.3 });
    }
    return svg(f, s + eixoX(f, meses.map(function (m) { return MES[m]; })), "Perda por motivo");
  }
  function chMov(meses, rh) {
    var f = fr(560, 330, { l: 30, r: 12, t: 22, b: 22 }), n = meses.length, bw = f.iw / n, ex = function (i) { return f.m.l + bw * i + bw / 2; };
    var ef = rh.efet.filter(function (v) { return v != null; }); var emn = ef.length ? Math.min.apply(null, ef) : 0, emx = ef.length ? Math.max.apply(null, ef) : 1;
    var pad = Math.max(5, (emx - emn) * 0.15); emn -= pad; emx += pad;
    var topH = f.ih * 0.36, y0 = f.m.t, ey = function (v) { return y0 + topH - (v - emn) / ((emx - emn) || 1) * topH; };
    var s = '<text x="' + f.m.l + '" y="' + (y0 - 8) + '" font-size="14" font-weight="600" fill="' + COR.muted + '">EFETIVO (FOLHA)</text>';
    var pts = []; rh.efet.forEach(function (v, i) { if (v != null) pts.push([ex(i), ey(v), v]); });
    if (pts.length) s += '<path d="' + pts.map(function (p, i) { return (i ? "L" : "M") + p[0] + " " + p[1]; }).join(" ") + '" fill="none" stroke="' + COR.navy + '" stroke-width="2.2"/>';
    pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + COR.navy + '"/>' + lbl(p[0], rotY(pts, i, y0 + topH + 14), fmt(p[2]), { s: 11, c: COR.navy }); });
    var b0 = y0 + topH + 30, hh = f.ih - topH - 30, mid = b0 + hh * 0.6, up = hh * 0.6 - 14, dn = hh * 0.4 - 14;
    var mmax = Math.max(1, Math.max.apply(null, rh.adm.concat(rh.dem).map(function (v) { return v || 0; })));
    s += '<text x="' + f.m.l + '" y="' + (b0 - 8) + '" font-size="14" font-weight="600" fill="' + COR.muted + '">MOVIMENTAÇÃO DO MÊS</text><line x1="' + f.m.l + '" x2="' + (f.W - f.m.r) + '" y1="' + mid + '" y2="' + mid + '" stroke="' + COR.muted + '" stroke-width=".7"/>';
    for (var i = 0; i < n; i++) {
      var x = f.m.l + bw * i + bw * 0.27, w = bw * 0.46, ad = rh.adm[i] || 0, de = rh.dem[i] || 0, a = ad / mmax * up, d = de / mmax * dn;
      s += '<rect x="' + x + '" y="' + (mid - a) + '" width="' + w + '" height="' + a + '" fill="' + COR.teal + '"/><rect x="' + x + '" y="' + mid + '" width="' + w + '" height="' + d + '" fill="' + COR.red + '"/>';
      s += lbl(x + w / 2, mid - a - 4, "+" + ad, { s: 10.5, c: COR.okfg }) + lbl(x + w / 2, mid + d + 12, "−" + de, { s: 10.5, c: COR.badfg });
    }
    return svg(f, s + eixoX(f, meses.map(function (m) { return MES[m]; })), "Efetivo e movimentação");
  }
  function chHHT(meses, rh) {
    var f = fr(560, 330, { l: 30, r: 12, t: 22, b: 22 }), n = meses.length, bw = f.iw / n, ex = function (i) { return f.m.l + bw * i + bw / 2; };
    var he = rh.he.filter(function (v) { return v != null; }); var hmn = he.length ? Math.min.apply(null, he) : 0, hmx = he.length ? Math.max.apply(null, he) : 1;
    hmn = Math.max(0, hmn - 1.5); hmx += 1.5;
    var topH = f.ih * 0.36, y0 = f.m.t, hy = function (v) { return y0 + topH - (v - hmn) / ((hmx - hmn) || 1) * topH; };
    var s = '<text x="' + f.m.l + '" y="' + (y0 - 8) + '" font-size="14" font-weight="600" fill="' + COR.muted + '">% HORA EXTRA</text>';
    var pts = []; rh.he.forEach(function (v, i) { if (v != null) pts.push([ex(i), hy(v), v]); });
    if (pts.length) s += '<path d="' + pts.map(function (p, i) { return (i ? "L" : "M") + p[0] + " " + p[1]; }).join(" ") + '" fill="none" stroke="' + COR.orange + '" stroke-width="2.2"/>';
    pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + COR.orange + '"/>' + lbl(p[0], rotY(pts, i, y0 + topH + 14), fmt(p[2], 2) + "%", { s: 10.5, c: COR.warnfg }); });
    var b0 = y0 + topH + 30, bh = f.ih - topH - 30, base = b0 + bh;
    var max = niceMax(Math.max.apply(null, rh.hht.map(function (v) { return (v || 0) / 1000; })) * 1.05);
    s += '<text x="' + f.m.l + '" y="' + (b0 - 8) + '" font-size="14" font-weight="600" fill="' + COR.muted + '">HHT REALIZADO (MIL H)</text>';
    for (var i = 0; i < n; i++) {
      var v = rh.hht[i]; if (v == null) continue;
      var x = f.m.l + bw * i + bw * 0.2, w = bw * 0.6, h = v / 1000 / max * bh;
      s += '<rect x="' + x + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="2" fill="' + COR.hht + '"/>' + lbl(x + w / 2, base - h + (h > 22 ? 15 : -5), fmt(v / 1000, 1), { s: 10.5, c: COR.navy, halo: h <= 22 });
    }
    return svg(f, s + eixoX(f, meses.map(function (m) { return MES[m]; })), "HHT e hora extra");
  }
  function chAssert(meses, a) {
    var f = fr(620, 330, { l: 34, r: 12, t: 24, b: 22 }), n = meses.length, bw = f.iw / n, ex = function (i) { return f.m.l + bw * i + bw / 2; };
    var topH = 84, ay = function (v) { return f.m.t + topH - ((v - 40) / 60) * (topH - 22); };
    var s = '<text x="' + f.m.l + '" y="' + (f.m.t - 10) + '" font-size="14" font-weight="600" fill="' + COR.muted + '">% ASSERTIVIDADE ACUMULADA NO ANO</text>';
    var pts = []; preencherAssertAcum(a.dmarg, a.acum).forEach(function (v, i) { if (v != null) pts.push([ex(i), ay(Math.max(40, v)), v]); });
    if (pts.length) s += '<path d="' + pts.map(function (p, i) { return (i ? "L" : "M") + p[0] + " " + p[1]; }).join(" ") + '" fill="none" stroke="' + COR.navy + '" stroke-width="2.2"/>';
    pts.forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3" fill="' + COR.navy + '"/>' + lbl(p[0], rotY(pts, i, f.m.t + topH + 12), fmt(p[2], p[2] % 1 ? 1 : 0) + "%", { s: 10.5, c: COR.navy }); });
    var vals = a.dmarg.filter(function (v) { return v != null; });
    var mn = Math.min(-10, Math.floor(Math.min.apply(null, vals.concat([0])) / 5) * 5 - 3), mx = Math.max(10, Math.ceil(Math.max.apply(null, vals.concat([0])) / 5) * 5 + 3);
    var b0 = f.m.t + topH + 52, bh = f.ih - topH - 52, y = function (v) { return b0 + (mx - v) / (mx - mn) * bh; }, z = y(0);
    s += '<text x="' + f.m.l + '" y="' + (b0 - 28) + '" font-size="14" font-weight="600" fill="' + COR.muted + '">DIFERENÇA DE MARGEM REAL x FCST (p.p.)</text>';
    s += '<text x="' + f.m.l + '" y="' + (b0 - 10) + '" font-size="13" fill="' + COR.muted + '"><tspan fill="' + COR.okfg + '" font-weight="700">verde</tspan> = meta (±5,00 p.p.) · <tspan fill="' + COR.warnfg + '" font-weight="700">laranja</tspan> = tolerância (até ±' + tolAssertTxt() + ' p.p.)</text>';
    var tA = tolAssert();
    if (tA > META_ASSERT_PP) s += '<rect x="' + f.m.l + '" y="' + y(tA) + '" width="' + f.iw + '" height="' + (y(-tA) - y(tA)) + '" fill="#FBE3BC"/>';
    s += '<rect x="' + f.m.l + '" y="' + y(META_ASSERT_PP) + '" width="' + f.iw + '" height="' + (y(-META_ASSERT_PP) - y(META_ASSERT_PP)) + '" fill="' + COR.okbg + '"/>';
    [mn, Math.round(mn / 2), 0, mx].forEach(function (v) { s += '<line x1="' + f.m.l + '" x2="' + (f.W - f.m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (v === 0 ? COR.muted : COR.line) + '"/><text x="' + (f.m.l - 6) + '" y="' + (y(v) + 3.5) + '" text-anchor="end" font-size="14" fill="' + COR.muted + '">' + fmt(v) + "</text>"; });
    a.dmarg.forEach(function (v, i) {
      if (v == null) { s += lbl(ex(i), z - 6, "sem FCST", { s: 9.5, w: 600, c: COR.muted }); return; }
      var fx = faixaAssert(v), top = Math.min(y(v), z), h = Math.abs(y(v) - z);
      s += '<rect x="' + (f.m.l + bw * i + bw * 0.25) + '" y="' + top + '" width="' + (bw * 0.5) + '" height="' + Math.max(h, 1.5) + '" fill="' + (fx === "meta" ? COR.teal : fx === "tol" ? COR.orange : COR.red) + '"/>';
      s += lbl(ex(i), v >= 0 ? y(v) - 5 : y(v) + 13, (v > 0 ? "+" : "") + fmt(v, 2) + (fx === "tol" ? " tol." : ""), { s: 10.5, c: fx === "meta" ? COR.okfg : fx === "tol" ? COR.warnfg : COR.badfg });
    });
    return svg(f, s + eixoX(f, meses.map(function (m) { return MES[m]; })), "Assertividade mês a mês");
  }
  function chSat(sat, metaAtual, anoAtual) {
    var lista = sat.map(function (x) { return [x[0].slice(0, 4), x[1] * 100, x[2] * 100]; });
    if (metaAtual != null && !lista.some(function (x) { return x[0] === String(anoAtual); })) lista.push([String(anoAtual), null, metaAtual * 100]);
    var f = fr(420, 200, { l: 30, r: 8, t: 22, b: 22 }), n = lista.length, bw = f.iw / n, base = f.m.t + f.ih;
    var mn = 50, mx = 100, y = function (v) { return f.m.t + (mx - v) / (mx - mn) * f.ih; };
    var s = ""; [60, 70, 80, 90, 100].forEach(function (v) { s += '<line x1="' + f.m.l + '" x2="' + (f.W - f.m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + COR.line + '"/><text x="' + (f.m.l - 5) + '" y="' + (y(v) + 3.5) + '" text-anchor="end" font-size="14" fill="' + COR.muted + '">' + v + "</text>"; });
    lista.forEach(function (z, i) {
      var x = f.m.l + bw * i + bw * 0.22, w = bw * 0.56;
      if (z[1] != null) s += '<rect x="' + x + '" y="' + y(z[1]) + '" width="' + w + '" height="' + (base - y(z[1])) + '" rx="2" fill="' + (z[1] >= z[2] ? COR.teal : COR.pr) + '"/>' + lbl(x + w / 2, (z[2] != null && y(z[2]) <= y(z[1]) + 3 && y(z[2]) >= y(z[1]) - 18 ? y(z[2]) : y(z[1])) - 5, fmt(z[1], 2) + "%", { s: 10.5, c: COR.navy });
      else s += '<text x="' + (x + w / 2) + '" y="' + (base - 6) + '" text-anchor="middle" font-size="13.5" fill="' + COR.muted + '">sem pesquisa</text>';
      if (z[2] != null) s += '<line x1="' + (x - 3) + '" x2="' + (x + w + 3) + '" y1="' + y(z[2]) + '" y2="' + y(z[2]) + '" stroke="' + COR.red + '" stroke-width="2"/>';
    });
    s += lbl(f.W - f.m.r - 2, f.m.t + 10, "— meta", { a: "end", s: 9.5, c: COR.badfg, w: 600 });
    return svg(f, s + eixoX(f, lista.map(function (x) { return x[0]; })), "Satisfação do cliente por ano");
  }

  // ------------------------------------------------------------------ desenho do book da OS
  // 03/12/2026: book gravado antes da ordem por numero continua aparecendo na ordem certa
  function indsOrd(xs) { return (xs || []).slice().sort(function (a, b) { return a.id - b.id; }); }
  function stripHtml(s) {
    var M = { A: "ok", N: "bad", V: "na" };
    return '<div class="bk-strip">' + String(s || "").split("").map(function (c, i) { return '<span class="' + (M[c] || "") + '" title="' + MES[i + 1] + '"></span>'; }).join("") + "<em>jan → " + MES[String(s || "").length] + "</em></div>";
  }
  // tabela fixa dos fatos para o Orcamento (calculados; referencia = executivo / meta)
  // 03/12/2026 (usuario): uma tabela so. Os itens da IA cujo tema ja esta na tabela calculada saem (repetiam a mesma
  // informacao embaixo); os de tema novo entram como linha. Natureza do item da IA: o campo "natureza" (book novo);
  // book antigo sem o campo fica sem a etiqueta, nada e deduzido do texto.
  function semAc(x) { return String(x || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  var ORC_GEN = { acima: 1, abaixo: 1, custos: 1, custo: 1, executivo: 1, contra: 1, meta: 1, mais: 1, caros: 1, fora: 1, pessoal: 1, apoio: 1, recorrente: 1 };
  function orcRepete(o, fs) {
    var tit = semAc(o.titulo), pal = tit.split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 5 && !ORC_GEN[w]; });
    return fs.some(function (f) { var te = semAc(f.tema), tx = semAc(f.texto); return pal.some(function (w) { return te.indexOf(w) >= 0; }) || (tit.length >= 8 && tx.indexOf(tit) >= 0); });
  }
  function orcTabela(fs, itens) {
    fs = fs || []; itens = (itens || []).filter(function (o) { return o && o.titulo && !orcRepete(o, fs); });
    if (!fs.length && !itens.length) return "";
    function nat(tp) { tp = semAc(tp); return tp.indexOf("gest") === 0 ? '<span class="bk-pill bad">GESTÃO</span>' : tp.indexOf("orc") === 0 ? '<span class="bk-pill na">ORÇAMENTO</span>' : "–"; }
    return '<table class="bk-orct"><colgroup><col style="width:20%"><col style="width:19%"><col><col style="width:12%"></colgroup><thead><tr><th>Tema</th><th>Real × referência</th><th>O que o Orçamento precisa saber</th><th>Natureza</th></tr></thead><tbody>' +
      fs.map(function (f) { return "<tr><td><b>" + esc(f.tema) + "</b></td><td>" + esc(f.valor) + "</td><td>" + esc(f.texto) + "</td><td>" + nat(f.tipo === "gestao" ? "gestao" : "orcamento") + "</td></tr>"; }).join("") +
      itens.map(function (o) { return "<tr><td><b>" + esc(o.titulo) + "</b></td><td>" + esc(o.valor || "") + "</td><td>" + rico(o.texto || "") + "</td><td>" + nat(o.natureza) + "</td></tr>"; }).join("") +
      '</tbody></table><p class="rl-nota">Real × referência: custos contra o executivo corrigido pelo faturamento real; absenteísmo e turnover contra a meta do contrato. "Gestão" = o contrato controla e deve corrigir antes; "Orçamento" = premissa a levar para o preço.</p>';
  }
  function renderBookOS(b) {
    var S = b.S, k = b.kpi, t = b.txt, h = [];
    var valid = (b.mesesVal || []).length;
    h.push('<header class="bk-capa"><div><div class="bk-eyebrow">Book do contrato · acumulado do acompanhamento</div><h1>' + esc(b.rotulo.replace("|", " + ")) + " - " + esc(b.desc) + '</h1><div class="bk-chips">' +
      [b.neg].filter(Boolean).map(function (c) { return '<span class="bk-chip">' + esc(c) + "</span>"; }).join("") + '</div><div class="bk-periodo">Período analisado: <b>jan a ' + MES[b.mes] + "/" + b.ano + "</b> (" + b.mes + " meses, todos avaliados pelos números) · Meses validados pelo Máster: <b>" + valid + " de " + b.mes + "</b>" +
      (b.semTrat && b.semTrat.length ? " · Sem tratativa (sem comentário nem parecer): <b>" + b.semTrat.map(function (m) { return MES[m]; }).join(", ") + "</b>" : "") + '.</div></div><dl class="bk-ficha"><dt>Gerente</dt><dd>' + esc(b.ger || "–") + "</dd><dt>Superintendente</dt><dd>" + esc(b.sup || "–") + "</dd><dt>Gerado em</dt><dd>" +
      esc(new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + "</dd><dt>Por</dt><dd>" + esc(b.por || "–") + "</dd></dl></header>");
    var marg = k.margReal != null ? k.margReal : (k.fatAno ? k.resAno / k.fatAno : null), margMeta = k.margMeta != null ? k.margMeta : (k.fatMeta ? k.resMeta / k.fatMeta : null);
    function kpi(cls, l, v, s, sp) { return '<div class="bk-kpi ' + cls + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s + "</span>" + (sp || "") + "</div>"; }
    h.push('<section class="bk-card bk-sec"><h2>A história até ' + MESF[b.mes] + ' <span class="sub">resumo executivo</span></h2><p class="bk-lead">' + rico(t.resumo) + '</p><div class="bk-kpis">' +
      kpi(k.fatAno >= k.fatMeta ? "ok" : "bad", "Faturamento ano", mi(k.fatAno), "meta " + mi(k.fatMeta) + (k.fatMeta ? " · " + (k.fatAno >= k.fatMeta ? "+" : "") + fmt((k.fatAno / k.fatMeta - 1) * 100, 2) + "%" : "")) +
      kpi(k.resAno >= k.resMeta ? "ok" : "bad", "Resultado ano", mi(k.resAno), "margem " + pct(marg) + " · meta " + pct(margMeta)) +
      kpi("bad", "Perda de receita", mi(k.perdaAcum), pct(k.perdaPct) + " do faturamento", spark(S.rh.perdaPR)) +
      kpi(assertAcumDe(k, S) != null && assertAcumDe(k, S) >= 80 ? "ok" : "warn", "Assertividade acum.", assertAcumDe(k, S) == null ? "–" : fmt(assertAcumDe(k, S), 2) + "%", "diferença de margem real x FCST", S.assert ? spark(S.assert.acum) : "") +
      kpi("warn", "Hora extra " + MES[b.mes], k.heMes == null ? "–" : fmt(k.heMes, 2) + "%", "média do ano " + (k.heMedia == null ? "–" : fmt(k.heMedia, 2) + "%"), spark(S.rh.he)) +
      kpi(k.absAcum != null && k.absMeta != null && k.absAcum <= k.absMeta ? "ok" : "bad", "Absenteísmo ano", pct(k.absAcum), "referência " + pct(k.absMeta), spark(S.rh.abs)) + "</div>");
    h.push('<div class="bk-prior">' + (t.prioridades || []).map(function (p) { return "<div><span class=\"rank\">" + esc(p.rank || "") + "</span><h3>" + esc(p.titulo || "") + "</h3><p>" + rico(p.texto || "") + "</p></div>"; }).join("") + "</div></section>");
    // receita
    var rx = [];
    if (S.anos && S.anos.length) {
      var tot = S.anos.reduce(function (a, x) { return a + x[1]; }, 0), ult = S.anos[S.anos.length - 1];
      rx.push('<div class="bk-g3"><div class="bk-chart"><h4>Perda por ano (PR)</h4><div class="cap">R$ mil · % sobre o faturamento do período · ' + ult[0] + " até " + MES[b.mes] + "</div>" + chAnos(S.anos) + "</div><div class=\"bk-acum\">" +
        '<div><span class="l">Perda até ' + MES[b.mes] + "/" + b.ano + " · PR</span><b>" + brl(ult[1]) + "</b><span>" + (ult[2] ? fmt(ult[1] / ult[2] * 100, 2) + "% do faturamento de jan a " + MES[b.mes] : "") + "</span></div>" +
        (S.ri ? '<div><span class="l">Perda até ' + MES[b.mes] + "/" + b.ano + " · Receita Ideal</span><b>" + brl(S.ri.perda.reduce(function (a, v) { return a + v; }, 0)) + "</b><span>" + fmt(S.ri.perda.reduce(function (a, v) { return a + v; }, 0) / (S.ri.ideal.reduce(function (a, v) { return a + v; }, 0) || 1) * 100, 2) + "% da receita ideal (referência 4%)</span></div>" : "") +
        '<div><span class="l">Desde ' + S.anos[0][0] + " (PR)</span><b>" + brl(tot) + "</b><span>" + S.anos.map(function (a) { return a[0] + " (" + a[3] + " meses)"; }).join(" + ") + "</span></div></div></div>");
    }
    if (S.ri) {
      rx.push('<div class="bk-chart" style="margin-top:14px"><h4>Perda por mês em ' + b.ano + ': Receita Ideal x PR</h4><div class="cap">R$ mil · a PR é o valor que alimenta o indicador #6</div>' + chRiPr(S.meses, S.ri.perda, S.rh.perdaPR) +
        '<div class="bk-leg"><span><i style="background:' + COR.navy2 + '"></i>Receita Ideal</span><span><i style="background:' + COR.pr + '"></i>PR (painel)</span></div></div>');
      rx.push('<div class="bk-chart" style="margin-top:14px"><h4>Perda por motivo, mês a mês (Receita Ideal, ' + b.ano + ')</h4><div class="cap">R$ mil · os maiores motivos do período; o resto somado em "demais"</div>' + chMotivos(S.meses, S.ri) +
        '<div class="bk-leg">' + S.ri.top.map(function (x, i) { return '<span><i style="background:' + CORES_MOTIVO[i] + '"></i>' + esc(x[0].charAt(0) + x[0].slice(1).toLowerCase()) + " · " + moeda(x[1].reduce(function (a, v) { return a + v; }, 0)) + "</span>"; }).join("") +
        '<span><i style="background:#CBD3E0"></i>Demais · R$ ' + fmt(S.ri.demais.reduce(function (a, v) { return a + v; }, 0) / 1000) + " mil</span></div></div>");
    } else rx.push('<p class="bk-vazio">A Receita Ideal não tem registro desta OS no período.</p>');
    h.push('<section class="bk-card bk-sec"><h2>Onde a receita se perde <span class="sub">perda em valor · por ano e por motivo</span></h2>' + rx.join("") + '<p class="bk-texto">' + rico(t.receita) + "</p></section>");
    // pessoas
    h.push('<section class="bk-card bk-sec"><h2>Pessoas, horas e movimentação <span class="sub">valores realizados · cadastro, rescisões, transferências, folha e ponto</span></h2><div class="bk-g2"><div class="bk-chart"><h4>Efetivo e movimentação</h4><div class="cap">Em cima: efetivo da folha · embaixo: admissões e demissões do mês</div>' + chMov(S.meses, S.rh) +
      '<div class="bk-leg"><span><i style="background:' + COR.navy + '"></i>Efetivo folha</span><span><i style="background:' + COR.teal + '"></i>Admissões</span><span><i style="background:' + COR.red + '"></i>Demissões</span></div></div><div class="bk-chart"><h4>Horas trabalhadas e hora extra</h4><div class="cap">Em cima: % de HE sobre as horas normais · embaixo: HHT realizado (mil h)</div>' + chHHT(S.meses, S.rh) +
      '<div class="bk-leg"><span><i style="background:' + COR.orange + '"></i>% HE</span><span><i style="background:' + COR.hht + '"></i>HHT realizado</span></div></div></div><p class="bk-texto">' + rico(t.pessoas) + "</p>");
    var tin = S.rh.tIn.reduce(function (a, v) { return a + (v || 0); }, 0), tout = S.rh.tOut.reduce(function (a, v) { return a + (v || 0); }, 0);
    h.push('<div class="bk-ferias"><div><b>' + (S.rh.fer30 == null ? "–" : fmt(S.rh.fer30) + " de " + fmt(S.rh.ferTot) + " pessoas") + "</b><span>com 30 dias ou mais de saldo de férias (já têm direito), posição de hoje</span></div><div><b>" + (S.rh.fer45 == null ? "–" : fmt(S.rh.fer45) + " pessoas") + "</b><span>com 45 dias ou mais de saldo de férias</span></div><div><b>" + tin + " entradas · " + tout + " saídas</b><span>transferências entre OSs no ano</span></div></div></section>");
    // indicadores
    var cards = CATS.map(function (c) {
      var its = b.inds.filter(function (x) { return x.cat === c.cat; });
      return '<div class="bk-cat"><h3>' + esc(c.cat) + '</h3><div class="bk-inds">' + its.map(function (x) {
        var grafico = (x.id === 4 && S.assert) ? chAssert(S.meses, S.assert) : (x.id === 17 && S.sat && (S.sat.length || S.satMeta != null)) ? chSat(S.sat, S.satMeta, b.ano) : "";
        var corpo = (x.ler ? '<div class="bl"><strong>Leitura</strong>' + rico(x.ler) + "</div>" : "") + (x.cam ? '<div class="bl cam"><strong>' + (x.st === "ok" ? "Manter" : "Caminho") + "</strong>" + rico(x.cam) + "</div>" : "");
        return '<article class="bk-ind ' + x.st + (grafico ? " wide" : "") + '"><div class="top"><span class="id">#' + x.id + '</span><span class="nome">' + esc(x.nome) + '</span><span class="bk-pill ' + x.st + '">' + esc(x.pill) + "</span></div>" +
          (x.val ? '<div class="val">' + esc(x.val) + "</div>" : "") + (grafico ? "" : stripHtml(x.strip)) + (grafico ? '<div class="duo"><div>' + grafico + '</div><div class="txts">' + corpo + "</div></div>" : corpo) + "</article>";
      }).join("") + "</div></div>";
    }).join("");
    h.push('<section class="bk-card bk-sec"><h2>Indicador por indicador <span class="sub">situação em ' + MESF[b.mes] + " · faixa = jan a " + MES[b.mes] + " · leitura e caminho</span></h2>" + cards + "</section>");
    h.push('<section class="bk-orc bk-sec"><span class="tag">Para o Orçamento</span><h2>O que considerar na revisão do orçamento</h2>' + orcTabela(S.orc, t.orcamento) + "</section>");
    h.push('<div class="bk-fontes">' + NOTA_ENC + 'Fontes: ATA_COMENTARIO (pareceres e sínteses), modelo RESULTADOS (folha, ponto, FCST, perdas, satisfação, cadastro, rescisões, transferências, férias) e RECEITA IDEAL. Os números dos indicadores são os das caixas do app; os textos foram escritos por IA a partir deles.</div>');
    return h.join("");
  }

  // ================================================================== RELATORIO DA OS (v2)
  // Grupos de custo para a ponte da margem: pessoal aberto por subnivel (e o que mais pesa), o resto por nivel.
  // Receita operacional e provisao de receita ficam de fora: somam 100% do faturamento nos dois lados.
  // ------------------------------------------------------------------ análise financeira do relatório (v2)
  function grupoDaConta(nivel, sub) {
    var s = String(sub || ""), n = String(nivel || "");
    if (s.indexOf("3.1.1.1.") === 0 || s.indexOf("3.1.1.5.") === 0) return null;
    if (s.indexOf("4.1.1.1.") === 0) return "Salários";
    if (s.indexOf("4.1.1.2.") === 0) return "Encargos";
    if (s.indexOf("4.1.1.3.") === 0) return "Benefícios";
    if (s.indexOf("4.1.1.4.") === 0) return "Provisões";
    if (s.indexOf("4.1.1.9.") === 0) return "Apoio de pessoal";
    if (n.indexOf("4.1.2.") === 0) return "Materiais e EPIs";
    if (n.indexOf("4.1.3.") === 0) return "Serviços de terceiros";
    if (n.indexOf("4.1.4.") === 0) return "Locação";
    if (n.indexOf("4.1.6.") === 0 || n.indexOf("4.1.7.") === 0) return "Mobilização e canteiro";
    if (n.indexOf("4.1.5.") === 0 || n.indexOf("4.1.8.") === 0) return "Despesas gerais e taxas";
    if (s.indexOf("3.1.1.2.") === 0 || n.indexOf("3.2.1.") === 0) return "Deduções e impostos";
    if (n.indexOf("5.2.1.") === 0) return "Despesas financeiras";
    return "Demais";
  }
  function codConta(c) { var m = String(c || "").match(/^(\d{8})/); return m ? m[1] : ""; }
  function soma(a) { return (a || []).reduce(function (s, v) { return s + (v || 0); }, 0); }
  function mediana(a) { var b = a.filter(function (v) { return v != null && isFinite(v); }).sort(function (x, y) { return x - y; }); if (!b.length) return null; var h = Math.floor(b.length / 2); return b.length % 2 ? b[h] : (b[h - 1] + b[h]) / 2; }
  var RX_RESC = /RESCIS|MULTA 40|AV\.?\s?PREV|INDENIZ|MULTA CONTR/i, RX_DISS = /DISS[IÍ]DIO|DIF\.?\s?SALAR|RETROAT|REONER/i;

  // Junta o contabil (conta x mes: real, executivo, FCST anterior), os eventos de folha do CT2,
  // o executivo/FCST do mes e a Receita Ideal (nao faturaveis e SLA). Tudo o que e conta fica pronto aqui;
  // a IA recebe os numeros calculados.
  function montarFin(dados, mes, S) {
    var linhas = norm(dados.custos), evt = norm(dados.evt), mx = norm(dados.mesx), r2 = norm(dados.ri2);
    if (!linhas.length) return null;
    var meses = S.meses, rh = S.rh;
    function ix(m) { return meses.indexOf(parseInt(m, 10)); }
    function zeros() { return meses.map(function () { return 0; }); }
    function arred(a) { return a.map(function (v) { return v == null ? null : Math.round(v); }); }
    var mxm = {}; mx.forEach(function (r) { mxm[parseInt(r.MesNo, 10)] = r; });
    var temFc = meses.map(function (m) { return !!(mxm[m] && mxm[m].ff != null && mxm[m].ff !== 0); });
    var porSub = {}, porConta = {}, grpFc = {}, grpR = {}, grpF = {}, ordemG = [], recGap = zeros(), recor = {};
    var GR_REC = { "Salários": 1, "Encargos": 1, "Benefícios": 1, "Provisões": 1, "Apoio de pessoal": 1, "Materiais e EPIs": 1, "Serviços de terceiros": 1, "Locação": 1, "Mobilização e canteiro": 1, "Despesas gerais e taxas": 1 };
    var ajM = zeros();
    var F = { base: zeros(), he: zeros(), resc: zeros(), enc: zeros(), prov: zeros(), provFer: zeros(), prov13: zeros(), exa: zeros(), epi: zeros(), con: zeros() };
    linhas.forEach(function (l) {
      var i = ix(l.MesNo); if (i < 0) return;
      var niv = l["Nível"], sub = String(l["Sub Nível I"] || ""), conta = l["C.Contabil - Descricao"], r = +l.r || 0, e = +l.e || 0, f = +l.f || 0, cod = codConta(conta), noMes = parseInt(l.MesNo, 10) === mes;
      var a = porSub[niv + "|" + sub] = porSub[niv + "|" + sub] || [niv, sub, 0, 0, null, null];
      a[2] += r; a[3] += e; if (noMes) { a[4] = (a[4] || 0) + r; a[5] = (a[5] || 0) + f; }
      var c = porConta[conta] = porConta[conta] || [sub, conta, 0, 0, null, null, niv];
      c[2] += r; c[3] += e; if (noMes) { c[4] = (c[4] || 0) + r; c[5] = (c[5] || 0) + f; }
      var g = grupoDaConta(niv, sub);
      if (g && GR_REC[g] && (r !== 0 || e !== 0)) { var rc0 = recor[conta] = recor[conta] || { conta: conta, g: g, acima: 0, meses: 0, real: 0, exec: 0 }; rc0.meses++; rc0.real += r; rc0.exec += e; if (e < 0 ? r < e * 1.05 : r < -100) rc0.acima++; }
      if (g) { if (!grpFc[g]) { grpFc[g] = zeros(); grpR[g] = zeros(); grpF[g] = zeros(); ordemG.push(g); } grpR[g][i] += r; grpF[g][i] += f; }
      if (temFc[i]) { if (!g) recGap[i] += r - f; else grpFc[g][i] += r - f; }
      if (cod === "31111008") ajM[i] += r;
      if (cod === "41111001") F.base[i] += r;
      if (cod === "41111002") F.he[i] += r;
      if (cod === "41111004") F.resc[i] += r;
      if (cod === "41141001") F.provFer[i] += r;
      if (cod === "41141003") F.prov13[i] += r;
      if (cod === "41191001") F.exa[i] += r;
      if (sub.indexOf("4.1.1.2.") === 0) F.enc[i] += r;
      if (sub.indexOf("4.1.1.4.") === 0) F.prov[i] += r;
      if (sub.indexOf("4.1.2.4.") === 0) F.epi[i] += r;
      if (sub.indexOf("4.1.2.2.") === 0) F.con[i] += r;
    });
    // eventos de folha (historico do lancamento contabil, texto como esta no CT2)
    var rescOutras = zeros(), rescEnc = zeros(), multa40 = zeros(), diss = [], provEv = {};
    evt.forEach(function (x) {
      var i = ix(x.MesNo); if (i < 0) return;
      var h = String(x["Histórico de Lançamento"] || ""), c = String(x["C.Contábil"] || ""), v = +x.v || 0;
      if (/MULTA 40/i.test(h)) multa40[i] += v;
      if (RX_RESC.test(h) && c !== "41111004") { rescOutras[i] += v; if (c.indexOf("4112") === 0) rescEnc[i] += v; }
      if (RX_DISS.test(h)) diss.push([meses[i], c, h, Math.round(v)]);
      if (c.indexOf("4114") === 0) (provEv[meses[i]] = provEv[meses[i]] || []).push([c, h, Math.round(v)]);
    });
    var rescTot = F.resc.map(function (v, i) { return v + rescOutras[i]; });
    var provR = F.prov.map(function (v, i) { return F.base[i] ? v / F.base[i] : null; });
    var encR = F.enc.map(function (v, i) { return F.base[i] ? (v - rescEnc[i]) / F.base[i] : null; });
    function picos(rat, val) {
      var md = mediana(rat); if (md == null) return [];
      return rat.map(function (q, i) { return q != null && Math.abs(q) > Math.abs(md) * 1.12 && Math.abs((q - md) * F.base[i]) >= 5000 ? { m: meses[i], ratio: q, mediana: md, excesso: Math.round((q - md) * F.base[i]) } : null; }).filter(Boolean);
    }
    var picosProv = picos(provR), picosEnc = picos(encR);
    var provTop = {}; picosProv.forEach(function (p) { provTop[p.m] = (provEv[p.m] || []).sort(function (a, b) { return Math.abs(b[2]) - Math.abs(a[2]); }).slice(0, 4); });
    // grupo sem lancamento real no mes, mas com valor no FCST: o mes ainda esta incompleto nesse grupo
    var pend = {};
    // FCST do mes anterior x realizado, mes a mes (alimenta a analise; o relatorio mostra so o ano)
    var fc = meses.map(function (m, i) {
      var r = mxm[m] || {}, o = { m: m, fat: rh.fat[i], fatFc: temFc[i] ? r.ff : null, res: rh.res[i], resFc: temFc[i] ? r.rf : null, fatEx: r.fe, resEx: r.re };
      if (pend[m]) o.pend = pend[m];
      if (ajM[i] > 0) o.ajuste = ajM[i];
      if (temFc[i]) {
        var lst = ordemG.filter(function (g) { return !(pend[m] && pend[m].indexOf(g) >= 0); }).map(function (g) { return [g, grpFc[g][i]]; }).concat([["Receita", recGap[i]]]);
        lst.sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); });
        o.causas = lst.slice(0, 4).filter(function (x) { return Math.abs(x[1]) >= 1000; }).map(function (x) { return [x[0], Math.round(x[1])]; });
      }
      return o;
    });
    var ok = meses.map(function (m, i) { return temFc[i] && !pend[m]; });
    var prMes = meses.filter(function (m, i) { return ok[i]; });
    function somaOk(a) { return soma(a.map(function (v, i) { return ok[i] ? v : 0; })); }
    var prRes = somaOk(fc.map(function (o) { return o.res; })), prFc = somaOk(fc.map(function (o) { return o.resFc; }));
    var prG = ordemG.map(function (g) { return { nome: g, v: somaOk(grpFc[g]) }; }).concat([{ nome: "Receita", v: somaOk(recGap) }]);
    var resid = (prRes - prFc) - soma(prG.map(function (x) { return x.v; }));
    if (Math.abs(resid) >= 1) prG.push({ nome: "Demais", v: resid });
    // Receita Ideal: nao faturaveis (custo) e SLA (desconto no faturamento)
    var slaM = zeros(), nfM = zeros(), dilM = zeros(), slaIt = {}, nfIt = {}, dilIt = {};
    r2.forEach(function (x) {
      var i = ix(x.mes); if (i < 0) return; var v = +x.valor || 0;
      if (x.tipo === "SLA") { slaM[i] += v; var k = String(x.item || "") + " | " + String(x.cat || ""); slaIt[k] = slaIt[k] || [x.item, x.cat, 0, 0, x.pct]; slaIt[k][2] += v; slaIt[k][3]++; }
      else if (x.tipo === "DIL") { dilM[i] += v; var k3 = String(x.item || "") + " | " + String(x.cat || ""); dilIt[k3] = dilIt[k3] || [x.item, x.cat, 0, 0]; dilIt[k3][2] += v; dilIt[k3][3] += (+x.n || 1); }
      else if (x.tipo === "NF") { nfM[i] += v; var k2 = String(x.item || "") + " | " + String(x.cat || ""); nfIt[k2] = nfIt[k2] || [x.item, x.cat, 0, 0]; nfIt[k2][2] += v; nfIt[k2][3] += (+x.n || 1); }
    });
    var FR = soma(rh.fat), FE = soma(mx.map(function (r) { return +r.fe || 0; })), resReal = soma(rh.res), resExec = soma(mx.map(function (r) { return +r.re || 0; }));
    var ratio = FE ? FR / FE : null;
    var contas = Object.keys(porConta).map(function (k) { return porConta[k]; })
      .filter(function (c) { return grupoDaConta(c[6], c[0]); })
      .sort(function (a, b) { return Math.abs(b[2] - b[3] * ratio) - Math.abs(a[2] - a[3] * ratio); }).slice(0, 40)
      .map(function (c) { return [c[0], c[1], Math.round(c[2]), Math.round(c[3]), c[4] == null ? null : Math.round(c[4]), c[5] == null ? null : Math.round(c[5])]; });
    var perdaRI = S.ri ? soma(S.ri.perda) : null, perdaPR = soma(rh.perdaPR);
    var fxB = null; try { fxB = flexBase(dados, mes, S); } catch (eFx) { console.warn("orcamento flexivel", eFx); }
    return {
      fx: fxB,
      FR: Math.round(FR), FE: Math.round(FE), resReal: Math.round(resReal), resExec: Math.round(resExec),
      linhas: Object.keys(porSub).map(function (k) { var a = porSub[k]; return [a[0], a[1], Math.round(a[2]), Math.round(a[3]), a[4] == null ? null : Math.round(a[4]), a[5] == null ? null : Math.round(a[5])]; }),
      contas: contas,
      fc: fc.map(function (o) { return { m: o.m, pend: o.pend || null, ajuste: o.ajuste ? Math.round(o.ajuste) : null, fat: o.fat == null ? null : Math.round(o.fat), fatFc: o.fatFc == null ? null : Math.round(o.fatFc), res: o.res == null ? null : Math.round(o.res), resFc: o.resFc == null ? null : Math.round(o.resFc), fatEx: o.fatEx == null ? null : Math.round(o.fatEx), resEx: o.resEx == null ? null : Math.round(o.resEx), causas: o.causas || null }; }),
      pend: pend,
      recorrentes: Object.keys(recor).map(function (k) { return recor[k]; }).filter(function (x) { return x.meses >= Math.min(6, meses.length) && x.acima / x.meses >= 0.75 && x.real < x.exec; })
        .sort(function (a, b) { return (b.acima / b.meses - a.acima / a.meses) || (a.real - a.exec) - (b.real - b.exec); }).slice(0, 12)
        .map(function (x) { return [x.conta, x.g, x.acima, x.meses, Math.round(x.real), Math.round(x.exec)]; }),
      promessa: { fora: meses.filter(function (m, i) { return temFc[i] && !ok[i]; }), meses: prMes, res: Math.round(prRes), fc: Math.round(prFc), grupos: prG.map(function (x) { return { nome: x.nome, v: Math.round(x.v) }; }) },
      receita: { perdaRI: perdaRI == null ? null : Math.round(perdaRI), perdaPR: Math.round(perdaPR), sla: Math.round(soma(slaM)), nf: Math.round(soma(nfM)), dil: Math.round(soma(dilM)), slaM: arred(slaM), nfM: arred(nfM), dilM: arred(dilM),
        dilItens: Object.keys(dilIt).map(function (k) { var a = dilIt[k]; return [a[0], a[1], Math.round(a[2]), a[3]]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 10),
        slaItens: Object.keys(slaIt).map(function (k) { var a = slaIt[k]; return [a[0], a[1], Math.round(a[2]), a[3], a[4]]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 8),
        nfItens: Object.keys(nfIt).map(function (k) { var a = nfIt[k]; return [a[0], a[1], Math.round(a[2]), a[3]]; }).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 10) },
      folha: { base: arred(F.base), he: arred(F.he), resc: arred(F.resc), rescOutras: arred(rescOutras), rescTot: arred(rescTot), multa40: arred(multa40), enc: arred(F.enc), rescEnc: arred(rescEnc),
        prov: arred(F.prov), provFer: arred(F.provFer), prov13: arred(F.prov13), exa: arred(F.exa), epi: arred(F.epi), con: arred(F.con),
        provR: provR.map(function (v) { return v == null ? null : Math.round(v * 10000) / 10000; }), encR: encR.map(function (v) { return v == null ? null : Math.round(v * 10000) / 10000; }),
        picosProv: picosProv, picosEnc: picosEnc, provTop: provTop, diss: diss.slice(0, 20) }
    };
  }


  // ---- ORCAMENTO FLEXIVEL (30/11/2026, usuario) -----------------------------------------------------
  // Base do resumo da RPCO: contas do MES (realizado x executivo do mes, consulta C) e do ANO (realizado +
  // projetado x executivo do ano, linhas K), agrupadas; efetivo da folha (e o projetado nos meses seguintes)
  // contra o efetivo do executivo, admissoes, demissoes e perda de receita. O resumo_rpco.js faz as contas.
  function grupoFx(cod, sub) {
    var c = String(cod || ""), s0 = String(sub || "");
    if (/^311[15]/.test(c) || /^3\.1\.1\.[15]\./.test(s0) || c === "31131006" || c === "31131010") return "FAT";
    if (/^3/.test(c)) return /^3112/.test(c) ? "IMP" : "OUT";
    if (/^41111002/.test(c)) return "HE";
    if (/^411(21|41)/.test(c)) return "ENP";
    if (/^(41111004|41191001|41191007|41711005|41711006)/.test(c)) return "MOV";
    if (/^4119100[2456]/.test(c)) return "ALO";
    if (/^4111(1001|1009|1011)/.test(c)) return "SAL";
    if (/^41131/.test(c)) return "BEN";
    if (/^41191003/.test(c)) return "PRE";
    if (/^41191008/.test(c)) return "BMS";
    if (/^412/.test(c)) return "MAT";
    if (/^413/.test(c)) return "SRV";
    if (/^414/.test(c)) return "LOC";
    if (/^41[67]/.test(c)) return "CAN";
    if (/^41[58]/.test(c) || /^5/.test(c)) return "DG";
    return "OUT";
  }
  // ---- FATOS PARA O ORCAMENTO (30/11/2026, usuario) -------------------------------------------------
  // Sempre contra a referencia (executivo; absenteismo e turnover contra a meta do contrato). O que o Orcamento
  // precisa levar para a atualizacao do preco no reajuste: turnover, rescisoes e admissoes frequentes (admite e
  // demite no mesmo mes = demissao evitavel ou contratacao ruim), absenteismo, custos mais caros que o executivo,
  // custos fora do executivo, hora extra estrutural, impostos e perda de receita. tipo: "gestao" ou "orcamento".
  function fracao(v) { v = v == null || v === "" || isNaN(v) ? null : +v; return v == null ? null : (Math.abs(v) > 1 ? v / 100 : v); }
  function orcFatos(S, md, mes) {
    var fx = S && S.fin && S.fin.fx, A = fx && fx.ano, rh = (S && S.rh) || {}, out = [];
    if (!A || !A.F || !A.Fx) return out;
    var k = A.F / A.Fx, ms = S.meses || [];
    var rk = function (v) { var a = Math.abs(v || 0); return a >= 999500 ? "R$ " + fmt(a / 1e6, 2) + " mi" : "R$ " + fmt(Math.round(a / 1000)) + " mil"; };
    var X = A.X || {}, G = A.G || {};
    // 1) movimentacao: admite e demite no mesmo mes
    // 30/11 (usuario): sem analisar datas. Mes em que se admitiu o mesmo numero ou mais do que se demitiu = o contrato
    // estava contratando, entao as demissoes daquele mes eram evitaveis; a convencao coletiva obriga o aviso de qualquer
    // forma, entao o custo vem da decisao de desligar. Custo = rescisoes lancadas nesses meses (folha do contabil).
    var adm = rh.adm || [], dem = rh.dem || [], mm = [], dEv = 0, cEv = 0, rT = (S.fin.folha && S.fin.folha.rescTot) || [];
    ms.forEach(function (m, i) { var a = +adm[i] || 0, d = +dem[i] || 0; if (d > 0 && a >= d) { dEv += d; cEv += Math.abs(+rT[i] || 0); mm.push(MES[m] + " (" + a + " adm./" + d + " dem.)"); } });
    var totCurta = null;
    var rs0 = X.resc || [0, 0], rDv = rs0[1] * k - rs0[0];
    var gE1 = G.ENP, gS1 = G.SAL || [0, 0], gH1 = G.HE || [0, 0], eR1 = gE1 && gS1[1] + gH1[1] > 0 ? gE1[0] - gE1[1] / (gS1[1] + gH1[1]) * (gS1[0] + gH1[0]) : 0;
    if (dEv || rDv <= -20000 || (eR1 >= 20000 && soma(dem))) {
      var t = [];
      if (dEv) t.push(fmt(dEv) + " demissões evitáveis: aconteceram em " + mm.length + " meses em que o contrato admitiu o mesmo número de pessoas ou mais (" + mm.slice(0, 3).join(", ") + (mm.length > 3 ? "…" : "") + ")" + (cEv >= 1000 ? " e custaram " + rk(cEv) + " em rescisões nesses meses" : "") + "; pela convenção coletiva o aviso é pago de qualquer forma, então o custo vem da decisão de desligar, e cada demissão ainda gera exames e nova admissão");
      if (rDv <= -20000) t.push("rescisões " + rk(rs0[0]) + (rs0[1] >= 1000 ? " contra " + rk(rs0[1] * k) + " do executivo corrigido pelo faturamento" : " sem previsão no executivo"));
      var gE = G.ENP, gS0 = G.SAL || [0, 0], gH0 = G.HE || [0, 0];
      if (gE && gS0[1] + gH0[1] > 0) { var eResc = gE[0] - gE[1] / (gS0[1] + gH0[1]) * (gS0[0] + gH0[0]); if (eResc >= 20000 && soma(dem)) t.push("encargos rescisórios (aviso e multa de 40% do FGTS) " + rk(eResc) + " acima do percentual de encargos do executivo sobre a folha: a projeção precisa prever aviso e multa nas demissões planejadas"); }
      out.push({ tema: "Turnover e movimentação", valor: fmt(soma(adm)) + " adm. / " + fmt(soma(dem)) + " dem." + (dEv ? " · " + fmt(dEv) + " evitáveis" : ""), texto: t.join("; ") + ".", tipo: dEv ? "gestao" : "orcamento" });
    }
    // 2) turnover contra a meta
    var tA = fracao(md && md.turnoverAcumPct), tM = fracao(md && md.turnoverMetaPct);
    if (tA != null && tM != null && tA > tM) out.push({ tema: "Turnover acima da meta", valor: pct(tA) + " × " + pct(tM), texto: "turnover acumulado acima da meta do contrato; com a movimentação acima, indica rotatividade que o preço não cobre.", tipo: "orcamento" });
    // 3) absenteismo contra a meta, mes a mes
    var aM = fracao(md && md.absenteismoMetaPct), absAc = absPonderado(S), acima = 0, nAb = 0;
    if (aM != null) (rh.abs || []).forEach(function (v) { if (v == null) return; nAb++; if (v / 100 > aM) acima++; });
    if (aM != null && absAc != null && absAc / 100 > aM) out.push({ tema: "Absenteísmo", valor: pct(absAc / 100) + " × " + pct(aM), texto: "acima da meta em " + acima + " de " + nAb + " meses; se as ações não reduzem, é característica da região e precisa entrar no preço (reserva de horas ou de efetivo).", tipo: acima >= Math.ceil(nAb * 0.6) ? "orcamento" : "gestao" });
    // 4) hora extra estrutural
    var gH = G.HE || [0, 0], gS = G.SAL || [0, 0];
    if (gS[0] && gS[1] && gH[0] / gS[0] > gH[1] / gS[1] + 0.03) out.push({ tema: "Hora extra", valor: pct(gH[0] / gS[0], 1) + " × " + pct(gH[1] / gS[1], 1), texto: "hora extra sobre o salário acima do executivo (" + rk(gH[1] * k - gH[0]) + " no ano); se é a jornada do cliente, o preço precisa prever; se é falta de efetivo, é gestão.", tipo: "gestao" });
    // 5) custos fora do executivo e mais caros que o executivo (por colaborador)
    var NOME = { ALO: "hospedagem, refeições, transporte e moradia", BEN: "benefícios", MAT: "materiais e EPI", SRV: "serviços de terceiros", LOC: "locações", CAN: "canteiro e veículos", DG: "despesas gerais e taxas", PRE: "prêmios" };
    var fora = [], caro = [];
    Object.keys(NOME).forEach(function (g) {
      var c = G[g]; if (!c) return; var dv = c[1] * k - c[0]; if (dv > -20000) return;
      // 03/12/2026 (usuario): uma linha por grupo de custo na tabela do orcamento (antes "2 grupo(s)" e os grupos no texto)
      var nmG = NOME[g].charAt(0).toUpperCase() + NOME[g].slice(1);
      if (c[1] * k < c[0] * 0.2) fora.push({ tema: nmG + " fora do executivo", valor: rk(c[0]) + (c[1] ? " × " + rk(c[1]) : " · sem previsão"), texto: "custo de " + rk(c[0]) + " de janeiro a " + MES[mes] + (c[1] ? " contra " + rk(c[1]) + " no executivo" : ", sem previsão no executivo") + ": não estava no preço e se repete no ano.", tipo: "orcamento" });
      else if (A.E && A.Ex) { var pp = (c[0] / A.E) / (c[1] / A.Ex) - 1; if (pp >= 0.15) caro.push({ tema: nmG + " acima do executivo", valor: "R$ " + fmt(Math.round(c[0] / A.E)) + " × R$ " + fmt(Math.round(c[1] / A.Ex)) + " (+" + fmt(pp * 100, 0) + "%)", texto: "custo por colaborador-mês de R$ " + fmt(Math.round(c[0] / A.E)) + " contra R$ " + fmt(Math.round(c[1] / A.Ex)) + " do executivo, de janeiro a " + MES[mes] + "; premissa a rever no preço.", tipo: "orcamento" }); }
    });
    fora.concat(caro).forEach(function (x) { out.push(x); });
    // 7) perda de receita contra a provisao do executivo
    var pv = X.perda || [0, 0], prov = pv[1] ? pv[1] : 0;   // perda prevista no executivo (custo positivo)
    if (A.pr && A.pr > Math.max(prov * k * 1.2, 20000)) out.push({ tema: "Perda de receita", valor: rk(A.pr), texto: "perda de receita de " + rk(A.pr) + " até " + MES[mes] + (prov ? " contra " + rk(prov) + " previstos no executivo para o ano" : ", sem previsão no executivo") + ".", tipo: "gestao" });
    return out;
  }
  function flexBase(dados, mes, S) {
    var r0 = function (v) { return Math.round(v || 0); };
    function per(rows) {
      var P = { F: 0, Fx: 0, R: 0, Rx: 0, G: {}, X: {} }, tem = false;
      var XC = { resc: /^41111004/, exa: /^41191001/, pas: /^41711005/, perda: /^3115/, hosp: /^41191006/, transp: /^41191004/ };
      rows.forEach(function (x) {
        var g = grupoFx(x.cod, x.sub), r = +x.r || 0, e = +x.e || 0; if (!r && !e) return; tem = true;
        P.R += r; P.Rx += e;
        Object.keys(XC).forEach(function (q) { if (XC[q].test(String(x.cod || ""))) { var b = P.X[q] = P.X[q] || [0, 0]; b[0] -= r; b[1] -= e; } });
        if (g === "FAT") { P.F += r; P.Fx += e; return; }
        var a = P.G[g] = P.G[g] || [0, 0]; a[0] -= r; a[1] -= e;   // custo positivo
      });
      if (!tem || !P.F || !P.Fx) return null;
      P.F = r0(P.F); P.Fx = r0(P.Fx); P.R = r0(P.R); P.Rx = r0(P.Rx);
      Object.keys(P.G).forEach(function (g) { P.G[g] = [r0(P.G[g][0]), r0(P.G[g][1])]; });
      Object.keys(P.X).forEach(function (q) { P.X[q] = [r0(P.X[q][0]), r0(P.X[q][1])]; });
      return P;
    }
    var rh = S.rh || {}, ms = S.meses || [], i = ms.indexOf(mes), num = function (v) { return v == null || v === "" || isNaN(v) ? null : +v; };
    var efM = function (j) { var v = num((rh.efet || [])[j]); return v != null ? v : num((rh.efetPR || [])[j]); };
    // MES: contas do mes do filtro
    var pm = per(norm(dados.custos).filter(function (x) { return +x.MesNo === +mes; }).map(function (x) {
      var d = String(x["C.Contabil - Descricao"] || ""); return { cod: codConta(d), sub: x["Sub Nível I"], r: x.r, e: x.e }; }));
    var dEvM = function (j) { var a = num((rh.adm || [])[j]) || 0, d = num((rh.dem || [])[j]) || 0; return d > 0 && a >= d ? d : 0; };
    if (pm && i >= 0) { pm.dEv = dEvM(i); pm.E = efM(i) || 0; pm.Ex = num((rh.efetEx || [])[i]) || 0; pm.adm = num((rh.adm || [])[i]) || 0; pm.dem = num((rh.dem || [])[i]) || 0; pm.pr = r0(num((rh.perdaPR || [])[i])); }
    // ANO: linhas K = ano inteiro (realizado + projetado) x executivo do ano (so quando o fluxo marca KA)
    var K = dados.pautaRaw && dados.pautaRaw.kAno === true ? dados.pautaRaw.k || [] : [];
    var pa = per(K.map(function (x) { return { cod: x.conta || codConta(x.desc), sub: x.sub, r: x.r, e: x.e }; }));
    if (pa) {
      var E = 0, Ex = 0, nx = 0;
      ms.forEach(function (m0, j) { E += efM(j) || 0; var x = num((rh.efetEx || [])[j]); if (x != null) { Ex += x; nx++; } });
      (dados.proj || []).forEach(function (q) { if (+q.m > mes) E += +q.efet || 0; });
      if (nx) Ex += (12 - ms.length) * (Ex / nx);   // executivo dos meses seguintes: media dos meses conhecidos
      pa.dEv = ms.reduce(function (t0, m0, j) { return t0 + dEvM(j); }, 0);
      pa.E = r0(E); pa.Ex = r0(Ex); pa.adm = soma(rh.adm); pa.dem = soma(rh.dem); pa.pr = r0(soma(rh.perdaPR));
    }
    return pm || pa ? { m: mes, mes: pm, ano: pa } : null;
  }

  // custos = { FR, FE, resReal, resExec, linhas: [[nivel, subnivel, realAno, execAno, realMes, fcstMes]], contas: [[subnivel, conta, real, exec, realMes, fcstMes]] }
  function analisarCustos(c) {
    if (!c || !c.FR || !c.FE) return null;
    var ratio = c.FR / c.FE, g = {}, ordem = [];
    (c.linhas || []).forEach(function (l) {
      var k = grupoDaConta(l[0], l[1]); if (!k) return;
      if (!g[k]) { g[k] = { nome: k, real: 0, exec: 0 }; ordem.push(k); }
      g[k].real += l[2] || 0; g[k].exec += l[3] || 0;
    });
    var grupos = ordem.map(function (k) {
      var x = g[k];
      x.pp = (x.real / c.FR - x.exec / c.FE) * 100;         // pontos de margem ganhos (+) ou perdidos (-)
      x.prop = x.exec * ratio;                               // orcado na proporcao do faturamento real
      x.desvio = x.real - x.prop;
      return x;
    }).sort(function (a, b) { return a.pp - b.pp; });
    var contas = (c.contas || []).map(function (l) {
      var prop = (l[3] || 0) * ratio;
      return { sub: l[0], conta: l[1], real: l[2] || 0, exec: l[3], prop: prop, desvio: (l[2] || 0) - prop, realMes: l[4], fcstMes: l[5] };
    }).sort(function (a, b) { return a.desvio - b.desvio; });
    return { FR: c.FR, FE: c.FE, ratio: ratio, grupos: grupos, contas: contas,
      margReal: c.resReal != null ? c.resReal / c.FR : null, margExec: c.resExec != null ? c.resExec / c.FE : null };
  }

  // ------------------------------------------------------------------ gráficos do relatório
  // cascata generica: passos = [{nome, v, tipo: "base"|"passo"}]
  function cascata(passos, o) {
    o = o || {};
    var acc = 0, cols = passos.map(function (p) {
      if (p.tipo === "base") { acc = p.v; return { nome: p.nome, a: 0, b: p.v, v: p.v, tipo: "base" }; }
      var a = acc; acc += p.v; return { nome: p.nome, a: a, b: acc, v: p.v, tipo: "passo" };
    });
    var vals = []; cols.forEach(function (c) { vals.push(c.a, c.b); });
    var mn = Math.min.apply(null, vals.concat([0])), mx = Math.max.apply(null, vals.concat([0]));
    var pad = (mx - mn) * 0.12 || 1; mn -= pad; mx += pad;
    var f = fr(1100, o.h || 330, { l: 70, r: 10, t: 26, b: 64 }), n = cols.length, bw = f.iw / n, y = function (v) { return f.m.t + (mx - v) / (mx - mn) * f.ih; };
    var s = "", passo = niceMax((mx - mn) / 5);
    for (var v = Math.ceil(mn / passo) * passo; v <= mx; v += passo) s += '<line x1="' + f.m.l + '" x2="' + (f.W - f.m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (Math.abs(v) < 1e-9 ? COR.muted : COR.line) + '"/><text x="' + (f.m.l - 6) + '" y="' + (y(v) + 3.5) + '" text-anchor="end" font-size="14" fill="' + COR.muted + '">' + (o.fEixo ? o.fEixo(v) : fmt(v, o.dEixo || 0)) + "</text>";
    cols.forEach(function (c, i) {
      var x = f.m.l + bw * i + bw * 0.16, w = bw * 0.68, top = y(Math.max(c.a, c.b)), h = Math.max(1.5, Math.abs(y(c.a) - y(c.b)));
      var cor = c.tipo === "base" ? COR.navy : (c.v < 0 ? COR.red : COR.teal);
      s += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + h + '" rx="2" fill="' + cor + '"/>';
      if (i < n - 1) s += '<line x1="' + (x + w) + '" x2="' + (x + bw) + '" y1="' + y(c.b) + '" y2="' + y(c.b) + '" stroke="' + COR.muted + '" stroke-dasharray="3 2"/>';
      var txt = c.tipo === "base" ? o.fBase(c.v) : (c.v > 0 ? "+" : "−") + o.fPasso(Math.abs(c.v));
      s += lbl(x + w / 2, top - 5, txt, { s: Math.min(11, cabe(txt, bw * 0.98, 14.3) / 1.3), c: c.tipo === "base" ? COR.navy : (c.v < 0 ? COR.badfg : COR.okfg) });
      // 03/12/2026 (usuario): o nome da coluna quebra pela largura da coluna, com entrelinha da propria fonte (antes as linhas se sobrepunham)
      var fN = n > 12 ? 12.5 : 13.5, porLinha = Math.max(6, Math.floor(bw * 0.96 / (fN * 0.56))), linhas = [], atual = "";
      String(c.nome).split(" ").forEach(function (p) { if ((atual + " " + p).trim().length > porLinha && atual) { linhas.push(atual); atual = p; } else atual = (atual + " " + p).trim(); });
      if (atual) linhas.push(atual);
      if (linhas.length > 3) { linhas = linhas.slice(0, 3); linhas[2] = linhas[2].slice(0, porLinha - 1) + "…"; }
      linhas.forEach(function (ln, li) { s += '<text x="' + (x + w / 2) + '" y="' + (f.H - 50 + li * fN * 1.2) + '" text-anchor="middle" font-size="' + fN + '" font-weight="' + (c.tipo === "base" ? 700 : 500) + '" fill="' + COR.ink + '">' + esc(ln) + "</text>"; });
    });
    return svg(f, s, o.titulo || "Cascata");
  }
  function chPonte(an) {
    var gs = an.grupos.filter(function (x) { return Math.abs(x.pp) >= 0.15; });
    var resto = an.grupos.filter(function (x) { return Math.abs(x.pp) < 0.15; }).reduce(function (s, x) { return s + x.pp; }, 0);
    if (Math.abs(resto) >= 0.01) gs = gs.concat([{ nome: "Demais", pp: resto }]);
    return cascata([{ nome: "Margem orçada", v: an.margExec * 100, tipo: "base" }].concat(gs.map(function (x) { return { nome: x.nome, v: x.pp, tipo: "passo" }; })).concat([{ nome: "Margem real", v: an.margReal * 100, tipo: "base" }]),
      { fBase: function (v) { return fmt(v, 2) + "%"; }, fPasso: function (v) { return fmt(v, 2); }, dEixo: 1, titulo: "Ponte da margem" });
  }
  function chPromessa(pr) {
    var gs = pr.grupos.filter(function (x) { return Math.abs(x.v) >= 10000; }).sort(function (a, b) { return a.v - b.v; });
    var resto = pr.grupos.filter(function (x) { return Math.abs(x.v) < 10000; }).reduce(function (s, x) { return s + x.v; }, 0);
    if (Math.abs(resto) >= 1000) gs.push({ nome: "Demais", v: resto });
    return cascata([{ nome: "Prometido nos FCSTs", v: pr.fc / 1000, tipo: "base" }].concat(gs.map(function (x) { return { nome: x.nome, v: x.v / 1000, tipo: "passo" }; })).concat([{ nome: "Entregue", v: pr.res / 1000, tipo: "base" }]),
      { fBase: function (v) { return moeda(v * 1000); }, fPasso: function (v) { return moeda(v * 1000).replace("R$ ", ""); }, fEixo: function (v) { return fmt(Math.round(v * 1000) || 0); }, titulo: "Prometido x entregue" });
  }
  function chPotencial(p) {
    var passos = [{ nome: "Resultado real", v: p.res / 1000, tipo: "base" }];
    if (p.perda) passos.push({ nome: "Perdas de receita", v: p.perda / 1000, tipo: "passo" });
    if (p.sla) passos.push({ nome: "Descontos de SLA", v: p.sla / 1000, tipo: "passo" });
    if (p.nf) passos.push({ nome: "Não faturáveis", v: p.nf / 1000, tipo: "passo" });
    passos.push({ nome: "Resultado potencial", v: (p.res + (p.perda || 0) + (p.sla || 0) + (p.nf || 0)) / 1000, tipo: "base" });
    return cascata(passos, { fBase: function (v) { return moeda(v * 1000); }, fPasso: function (v) { return moeda(v * 1000).replace("R$ ", ""); }, fEixo: function (v) { return fmt(v * 1000); }, h: 300, titulo: "Resultado potencial" });
  }
  // custo provocado por demissao, por mes (conta rescisoes + encargos rescisorios), com o numero de demissoes
  function chResc(meses, fo, rh) {
    // azul = conta de rescisoes; laranja = encargos/ajustes rescisorios em outras contas (liquido; credito reduz o azul)
    var a = fo.resc.map(function (v) { return Math.abs(v || 0) / 1000; }), b = fo.rescOutras.map(function (v) { return -(v || 0) / 1000; });
    var tot = a.map(function (v, i) { return Math.max(0, v + b[i]); });
    var max = niceMax(Math.max.apply(null, tot) * 1.12), f = fr(1100, 250, { l: 40, r: 8, t: 26, b: 22 });
    var n = meses.length, bw = f.iw / n, y = function (v) { return f.m.t + f.ih - v / max * f.ih; }, s = grade(f, max, max / 4, function (v) { return fmt(v * 1000); }, f.m.t, f.ih);
    meses.forEach(function (m, i) {
      var x = f.m.l + bw * i + bw * 0.25, w = bw * 0.5, az = b[i] >= 0 ? a[i] : tot[i], lj = b[i] >= 0 ? b[i] : 0;
      s += '<rect x="' + x + '" y="' + y(az) + '" width="' + w + '" height="' + (f.m.t + f.ih - y(az)) + '" fill="' + COR.navy2 + '"/>';
      if (lj > 0) s += '<rect x="' + x + '" y="' + y(az + lj) + '" width="' + w + '" height="' + (y(az) - y(az + lj)) + '" fill="' + COR.orange + '"/>';
      s += lbl(x + w / 2, y(tot[i]) - 5, moeda(tot[i] * 1000), { s: 10.5 });
      var d = rh.dem ? rh.dem[i] : null;
      if (d != null) s += '<text x="' + (x + w / 2) + '" y="' + (f.m.t - 10) + '" text-anchor="middle" font-size="14.5" fill="' + COR.muted + '">' + d + " dem.</text>";
    });
    return svg(f, s + eixoX(f, meses.map(function (m) { return MES[m]; })), "Custo de demissões");
  }

  // 16/11/2026: quadro curto de ferias e transferencias, para ficar ao lado do grafico de rescisoes
  function quadroFerias(rh) {
    var tot = rh.ferTot, f30 = rh.fer30, f45 = rh.fer45, pp = function (v) { return tot ? fmt(v / tot * 100, 2) + "% das pessoas" : ""; };
    var tin = (rh.tIn || []).reduce(function (a, v) { return a + (v || 0); }, 0), tout = (rh.tOut || []).reduce(function (a, v) { return a + (v || 0); }, 0);
    function c(l, v, s2, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s2 + "</span></div>"; }
    if (f30 == null && f45 == null) return '<p class="rl-nota">Sem registro de férias.</p>';
    return '<div class="rl-qfer">' + c("Pessoas no contrato", tot ? fmt(tot) : "–", "ativos e em férias") + c("30 dias ou mais", fmt(f30 || 0), pp(f30 || 0) + " · já podem sair", (f30 || 0) > 0 ? "bad" : "ok") +
      c("Mais de 45 dias", fmt(f45 || 0), pp(f45 || 0) + " · fora da regra (painel RH)", (f45 || 0) > 0 ? "bad" : "ok") + c("Transferências no ano", tin + " / " + tout, "entradas / saídas") + "</div>";
  }
  // 16/11/2026 (usuario): tabela mes a mes de faturamento e custo contra o efetivo e o HHT, com a leitura de
  // proporcao (5 p.p.) e se o responsavel justificou o mes fora. Sai dos numeros calculados, nao da IA.
  function tabelaCoerencia(S, b, figura) {
    if (!S || !S.rh || !S.rh.efet) return "";
    var co = coerenciaEfetivo(S);
    if (co.rows.length < 2) return "";
    var J = b.coerJust || null, VD = {};
    ((b.txt && b.txt.coerencia) || []).forEach(function (x) { var mm = MES.indexOf(String(x.mes || "").toLowerCase().slice(0, 3)); if (mm > 0) VD[mm] = { a: String(x.avaliacao || "").toUpperCase(), n: x.nota || "" }; });
    function pv(v) { return v == null ? "" : '<small class="rl-v">' + (v >= 0 ? "+" : "") + fmt(v * 100, 2) + "%</small>"; }
    function pill(cl, t) { return '<span class="bk-pill ' + cl + '">' + t + "</span>"; }
    var FAT = { ok: pill("ok", "coerente"), hht: pill("na", "segue o HHT"), acima: pill("bad", "acima"), abaixo: pill("bad", "abaixo") };
    var CUS = { ok: pill("ok", "coerente"), resc: pill("na", "rescisões do mês"), acima: pill("bad", "acima"), abaixo: pill("bad", "abaixo") };
    var linhas = co.rows.map(function (r) {
      var vd = VD[r.m], just;
      if (!r.ruim) just = "–";
      else if (vd) just = (/^COER/.test(vd.a) ? pill("ok", "coerente") : /^INCOER/.test(vd.a) ? pill("bad", "incoerente") : pill("bad", "sem justificativa")) + (vd.n ? '<small class="rl-vn">' + esc(vd.n) + "</small>" : "");
      else just = !J || J[r.m] == null ? "–" : (J[r.m] ? pill("na", "registrada") : pill("bad", "não há"));
      return "<tr><td>" + MES[r.m] + "</td><td>" + fmt(r.efet) + pv(r.dE) + "</td><td>" + (r.hht ? fmt(r.hht) : "–") + pv(r.dH) + "</td><td>" + moeda(r.fat) + pv(r.dF) + "</td><td>" + moeda(r.custo) + pv(r.dC) + "</td>" +
        "<td>" + moeda(r.fpp) + "</td><td>" + moeda(r.cpp) + "</td><td>" + moeda(r.fph) + "</td><td>" + moeda(r.cph) + "</td>" +
        "<td>" + (r.dem || 0) + "</td><td>" + (r.resc ? moeda(r.resc) : "–") + "</td><td>" + (r.fatSt ? FAT[r.fatSt] : "–") + "</td><td>" + (r.custoSt ? CUS[r.custoSt] : "–") + "</td><td>" + just + "</td></tr>";
    }).join("");
    var tab = '<div class="rl-tab rl-coer"><table><thead><tr><th>Mês</th><th>Efetivo</th><th>HHT (h)</th><th>Faturamento</th><th>Custo</th><th>Faturamento por pessoa</th><th>Custo por pessoa</th><th>Faturamento por hora</th><th>Custo por hora</th>' +
      "<th>Demissões</th><th>Rescisões</th><th>Faturamento x efetivo</th><th>Custo x efetivo</th><th>Justificativa do responsável</th></tr></thead><tbody>" + linhas + "</tbody></table>" +
      '<p class="rl-nota">Variação contra o mês anterior abaixo de cada valor. Custo = faturamento − resultado. Coerente = a variação do faturamento (ou do custo) ficou a até 5 p.p. da variação do efetivo. "Segue o HHT" = fora do efetivo, mas dentro do esperado pelas horas (HHT) (admissão ou demissão no meio do mês). "Rescisões do mês" = custo acima do esperado pelo efetivo só pelas rescisões do mês das demissões, esperado mas apontado. Justificativa = avaliação do Setor de Performance sobre o que o responsável escreveu no mês (Faturamento, Resultado, Assertividade, Efetivo, HHT e Observações): coerente com o número, incoerente ou sem justificativa.</p></div>';
    return figura("Faturamento, custo e efetivo mês a mês", "o que o contrato faturou e custou contra o quadro que teve", tab);
  }
  function renderRelatorioOSv1(b) {
    var S = b.S, k = b.kpi, t = b.txt || {}, c = S.fin || S.custos || {}, an = analisarCustos(c), h = [], fig = 0;
    function figura(titulo, cap, corpo, leg) { fig++; return '<figure class="rl-fig"><figcaption><b>Figura ' + fig + ".</b> " + esc(titulo) + (cap ? '<span>' + esc(cap) + "</span>" : "") + "</figcaption>" + corpo + (leg || "") + "</figure>"; }
    function par(txt) { return String(txt || "").split(/\n\s*\n/).filter(Boolean).map(function (p) { return '<p>' + rico(p.trim()) + "</p>"; }).join(""); }
    function pf(v) { return c.FR ? fmt(v / c.FR * 100, 2) + "%" : "–"; }
    var valid = (b.mesesVal || []).length, mesN = MESF[b.mes];
    // capa
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Relatório gerencial do contrato</span><span class="rl-per">janeiro a ' + mesN + " de " + b.ano + "</span></div>" +
      '<h1>' + (b.descCtt ? esc(b.desc) : esc(b.rotulo.replace("|", " + ")) + " · " + esc(b.desc)) + "</h1>" +
      '<div class="rl-ficha"><span>' + esc(b.neg || "") + "</span><span>Gestor do contrato: <b>" + esc(txtLinha(b.hist && b.hist.gestor, b.gestor)) + "</b></span><span>Gerente: <b>" + esc(txtLinha(b.hist && b.hist.ger, b.ger)) + "</b></span><span>Superintendente: <b>" + esc(txtLinha(b.hist && b.hist.sup, b.sup)) + "</b></span></div>" +
      (b.semAtiv && b.semAtiv.length ? '<p class="rl-nota">Sem atividade (sem faturamento, custo nem efetivo na folha): <b>' + b.semAtiv.map(function (m) { return MES[m]; }).join(", ") + "</b>. Esses meses não são avaliados.</p>" : "") +
      (b.semTrat && b.semTrat.length ? '<p class="rl-nota">Meses sem tratativa (nenhum comentário do responsável nem parecer do Setor de Performance): <b>' + b.semTrat.map(function (m) { return MES[m]; }).join(", ") + "</b>. Foram avaliados pelos números do sistema; não há justificativa nem plano de ação para eles.</p>" : "") +
      "</header>");
    // numeros-chave: o que ja aconteceu x para onde o ano vai
    function cel(l, v, s, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s + "</span></div>"; }
    var margR = c.FR ? c.resReal / c.FR : null, margE = c.FE ? c.resExec / c.FE : null;
    h.push('<section class="rl-nums"><div class="rl-nums-g"><h3>Jan a ' + MES[b.mes] + " · realizado x executivo</h3>" +
      cel("Faturamento", mi(c.FR), "executivo " + mi(c.FE) + (c.FE ? " · " + (c.FR >= c.FE ? "+" : "") + fmt((c.FR / c.FE - 1) * 100, 2) + "%" : ""), c.FR >= c.FE ? "ok" : "bad") +
      cel("Resultado", mi(c.resReal), "executivo " + mi(c.resExec), c.resReal >= c.resExec ? "ok" : "bad") +
      cel("Margem", pct(margR), "executivo " + pct(margE), margR >= margE ? "ok" : "bad") +
      '</div><div class="rl-nums-g"><h3>Projeção do ano · real até ' + MES[b.mes] + " + FCST até dez</h3>" +
      cel("Faturamento", mi(k.fatAno), "meta " + mi(k.fatMeta), k.fatAno >= k.fatMeta ? "ok" : "bad") +
      cel("Resultado", mi(k.resAno), "meta " + mi(k.resMeta), k.resAno >= k.resMeta ? "ok" : "bad") +
      cel("Margem", pct(k.fatAno ? k.resAno / k.fatAno : null), "meta " + pct(k.fatMeta ? k.resMeta / k.fatMeta : null), (k.fatAno && k.fatMeta && k.resAno / k.fatAno >= k.resMeta / k.fatMeta) ? "ok" : "bad") + "</div></section>");
    // 1. sumario
    h.push('<section class="rl-cap"><h2><span>1</span>Sumário executivo</h2>' + par(t.sumario) + "</section>");
    // 2. receita: perdas, SLA e nao faturaveis
    var rc = c.receita, r2 = par(t.receita);
    if (rc && c.FR) {
      var perda = rc.perdaRI != null ? rc.perdaRI : rc.perdaPR, pot = c.resReal + (perda || 0) + (rc.sla || 0) + (rc.nf || 0);
      var zerado = !perda && !rc.sla && !rc.nf && !rc.dil && !rc.perdaPR;
      if (zerado) r2 += '<p class="rl-nota rl-nota-caixa">Sem perdas de receita, descontos de SLA, recursos não faturáveis ou diluídos registrados de janeiro a ' + MES[b.mes] + " (Receita Ideal e PR).</p>";
      else r2 += '<div class="rl-duas">' + figura("Resultado potencial: o que o contrato entregaria sem perdas, SLA e não faturáveis", "jan a " + MES[b.mes] + " · margem real " + pct(margR) + " → potencial " + pct(pot / c.FR),
        chPotencial({ res: c.resReal, perda: perda, sla: rc.sla, nf: rc.nf })) + figura("Os efeitos sobre o resultado", "valor de janeiro a " + MES[b.mes] + " e peso sobre o faturamento",
        '<div class="rl-tab rl-tab-txt2"><table><thead><tr><th>Efeito</th><th>Natureza</th><th>Valor</th><th>% do faturamento</th></tr></thead><tbody>' +
        "<tr><td>Perdas de receita" + (rc.perdaRI != null ? " (Receita Ideal)" : " (PR)") + "</td><td>faturamento que não entrou por recurso indisponível</td><td>" + moeda(perda || 0) + "</td><td>" + pf(perda || 0) + "</td></tr>" +
        "<tr><td>Descontos de SLA</td><td>desconto contratual direto no faturamento</td><td>" + moeda(rc.sla || 0) + "</td><td>" + pf(rc.sla || 0) + "</td></tr>" +
        "<tr><td>Recursos não faturáveis</td><td>custo de quem não gera faturamento</td><td>" + moeda(rc.nf || 0) + "</td><td>" + pf(rc.nf || 0) + "</td></tr>" +
        (rc.dil != null ? "<tr><td>Recursos diluídos <i>(informativo)</i></td><td>custo de quem fica diluído nos serviços; não entra no resultado potencial</td><td>" + moeda(rc.dil || 0) + "</td><td>" + pf(rc.dil || 0) + "</td></tr>" : "") +
        "</tbody></table>" + (rc.perdaRI != null ? '<p class="rl-nota">Conferência: perda pela Receita Ideal ' + moeda(rc.perdaRI) + " · pela PR " + moeda(rc.perdaPR) + ".</p>" : "") + "</div>") + "</div>";
    }
    if (S.ri) r2 += figura("De onde vem a perda de receita", "por mês, maiores motivos do período (Receita Ideal)", chMotivos(S.meses, S.ri),
      '<div class="bk-leg">' + S.ri.top.map(function (x, i) { return '<span><i style="background:' + CORES_MOTIVO[i] + '"></i>' + esc(x[0].charAt(0) + x[0].slice(1).toLowerCase()) + " · " + moeda(x[1].reduce(function (a, v) { return a + v; }, 0)) + "</span>"; }).join("") + "</div>");
    if ((S.anos && S.anos.length) || S.assert) r2 += '<div class="rl-duas">' + (S.anos && S.anos.length ? figura("Perda de receita por ano (PR)", "valor e % sobre o faturamento do período", chAnos(S.anos)) : "") +
      (S.assert ? figura("Assertividade do FCST do resultado", "diferença de margem real x FCST do mês anterior (p.p.) e % de meses assertivos no ano", chAssert(S.meses, S.assert)) : "") + "</div>";
    h.push('<section class="rl-cap"><h2><span>2</span>Receita: o que entrou, o que se perdeu e o que custou sem faturar</h2>' + r2 + "</section>");
    // 3. custos
    if (an) {
      var tab = '<div class="rl-tab"><table><thead><tr><th>Conta</th><th>Real jan–' + MES[b.mes] + '</th><th>Orçado</th><th>Executivo ajustado ao faturamento</th><th>Desvio</th></tr></thead><tbody>' +
        an.contas.slice(0, 10).map(function (x) {
          return "<tr><td>" + esc(String(x.conta).replace(/^\d+\s*-\s*/, "")) + "</td><td>" + moeda(Math.abs(x.real)) + "</td><td>" + (!x.exec ? "não orçado" : moeda(Math.abs(x.exec))) + "</td><td>" + moeda(Math.abs(x.prop)) +
            '</td><td class="' + (x.desvio < 0 ? "neg" : "pos") + '">' + moeda(x.desvio) + "</td></tr>";
        }).join("") + "</tbody></table><p class=\"rl-nota\">Executivo ajustado = executivo × (faturamento real ÷ faturamento executivo): o que a conta poderia ter custado com o volume que de fato foi faturado. Desvio negativo = custou mais que o executivo ajustado.</p></div>";
      var pr = c.promessa, pendTxt = "", fContas = figura("As contas que mais descolaram do faturamento", "", tab);
      var fPonte = figura("Ponte da margem: do orçado ao realizado", "pontos de margem que cada grupo de custo tirou (vermelho) ou devolveu (verde), jan a " + MES[b.mes] + pendTxt, chPonte(an));
      var fProm = pr && pr.meses && pr.meses.length ? figura("O que os FCSTs prometeram e o que foi entregue no ano", "soma, de " + MES[pr.meses[0]] + " a " + MES[pr.meses[pr.meses.length - 1]] + ", do resultado previsto no FCST do mês anterior x o realizado, por grupo", chPromessa(pr)) : "";
      h.push('<section class="rl-cap"><h2><span>3</span>Custos e margem: o custo acompanhou o faturamento?</h2>' +
        '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.custos) + "</div>" + fContas + "</div>" +
        fPonte + fProm + tabelaCoerencia(S, b, figura) + "</section>");
    }
    // 4. pessoas e eventos de folha
    var fo = c.folha;
    var pa = S.proj && S.proj.alerta;
    var projBox = pa ? '<div class="rl-alerta"><b>Atenção à projeção de ' + MES[pa.prox] + '</b>' + esc(pa.problemas.join("; ")) + '. Corrija o EFETIVO PR, o HHT PR e o faturamento projetado; sem isso a comparação do próximo mês fica errada.</div>' : "";
    h.push('<section class="rl-cap"><h2><span>4</span>Pessoas: quadro, horas e o que a folha custou</h2>' + projBox + par(t.pessoas) +
      '<div class="rl-duas">' + figura("Efetivo e movimentação", "efetivo da folha; admissões e demissões do mês", chMov(S.meses, S.rh)) + figura("Horas e hora extra", "% de HE e HHT realizado (mil h)", chHHT(S.meses, S.rh)) + "</div>" +
      (fo ? par(t.eventos) : "") + '<div class="rl-duas">' +
      (fo ? figura("Custo provocado por demissão", "por mês · azul = conta de rescisões (aviso indenizado, 13º e férias de rescisão) · laranja = encargos rescisórios (multa de 40% e FGTS de rescisão) · acima, as demissões do mês", chResc(S.meses, fo, S.rh)) : "") +
      figura("Acúmulo de férias e transferências", "posição de hoje, em pessoas (ativos e em férias)", quadroFerias(S.rh)) + "</div></section>");
    // 5. ssma, cliente e contrato
    var g5 = (S.sat && (S.sat.length || S.satMeta != null)) ? '<div class="rl-lado">' + figura("Satisfação do cliente por pesquisa", "barra = resultado · traço = meta do ano", chSat(S.sat, S.satMeta, b.ano)) + "</div>" : "";
    h.push('<section class="rl-cap"><h2><span>5</span>Segurança, cliente e contrato</h2><div class="rl-flex">' + g5 + '<div class="rl-txt">' + par(t.ssma) + "</div></div></section>");
    // 6. diagnostico
    function lista(xs) { return (xs || []).map(function (x) { return '<li><div class="rl-li-t"><b>' + esc(x.titulo || "") + '</b><span>' + esc(x.valor || "") + "</span></div>" + rico(x.texto || "") + "</li>"; }).join(""); }
    var EF = { "FUNCIONANDO": "ok", "PARCIAL": "na", "AGUARDANDO": "na", "SEM EFEITO": "bad", "PIOROU": "bad", "SEM PLANO": "bad", "NÃO SE APLICA": "na" };
    var pls = t.planos || [];
    h.push('<section class="rl-cap"><h2><span>6</span>Planos informados: estão mudando o cenário?</h2>' + (pls.length ?
      '<p class="rl-nota">O que o responsável informou nos comentários, confrontado pelo Setor de Performance com a apuração real dos meses seguintes.</p><div class="rl-tab rl-tab-txt"><table><colgroup><col style="width:13%"><col style="width:24%"><col style="width:10%"><col style="width:31%"><col style="width:22%"></colgroup><thead><tr><th>Indicador</th><th>O que o responsável informou</th><th>Efeito</th><th>Avaliação do Setor de Performance</th><th>O que fazer</th></tr></thead><tbody>' +
      pls.map(function (q) { var ef = String(q.efeito || "").toUpperCase().trim(); return "<tr><td>" + esc(q.indicador || "") + '</td><td class="rl-cx">' + esc(q.acao || "") + (q.desde ? "<br><i>desde " + esc(q.desde) + "</i>" : "") + '</td><td><span class="bk-pill ' + (EF[ef] || "na") + '">' + esc(ef || "–") + '</span></td><td class="rl-cx">' + rico(q.texto || "") + '</td><td class="rl-cx">' + rico(q.recomendacao || "") + "</td></tr>"; }).join("") + "</tbody></table></div>"
      : '<p class="rl-nota">Todos os indicadores atenderam no ano, ou este relatório foi gerado antes da análise dos planos.</p>') + "</section>");
    h.push('<section class="rl-cap"><h2><span>7</span>Diagnóstico: é gestão ou é orçamento?</h2>' + par(t.diagnostico) +
      '<div class="rl-diag"><div class="rl-diag-c ges"><h4>Gestão · o contrato controla</h4><ul>' + lista(t.gestao) + '</ul></div><div class="rl-diag-c orc"><h4>Orçamento · premissa a rever</h4><ul>' + lista(t.premissas) + "</ul></div></div></section>");
    // 7. plano
    h.push('<section class="rl-cap"><h2><span>8</span>Plano de ação</h2><ol class="rl-plano">' + (t.plano || []).map(function (p) {
      return "<li><b>" + esc(p.acao || "") + "</b>" + (p.efeito ? "<span>" + rico(p.efeito) + "</span>" : "") + (p.acompanhar ? '<em>Acompanhar: ' + esc(p.acompanhar) + "</em>" : "") + "</li>";
    }).join("") + "</ol></section>");
    // 8. orcamento
    h.push('<section class="rl-cap rl-orc"><h2><span>9</span>Parecer para o Orçamento</h2>' + (t.parecerOrcamento ? '<p class="rl-veredito">' + rico(t.parecerOrcamento) + "</p>" : "") + orcTabela(S.orc, t.orcamento) + "</section>");
    // anexo
    h.push('<section class="rl-cap rl-anexo"><h2><span>A</span>Anexo · situação dos indicadores</h2><div class="rl-tab"><table><thead><tr><th>Indicador</th><th>Situação em ' + MES[b.mes] + '</th><th>Jan → ' + MES[b.mes] + '</th><th>Valores da caixa</th></tr></thead><tbody>' +
      indsOrd(b.inds).map(function (x) { return "<tr><td>#" + x.id + " " + esc(x.nome) + '</td><td><span class="bk-pill ' + x.st + '">' + esc(x.pill) + "</span></td><td>" + stripHtml(x.strip) + '</td><td class="rl-cx">' + esc(x.val || "") + "</td></tr>"; }).join("") + "</tbody></table></div></section>");
    h.push('<div class="bk-fontes">' + NOTA_ENC + 'Fontes: RESULTADOS (contábil real, executivo e FCST por conta; lançamentos da folha no contábil; folha, ponto, cadastro, rescisões, transferências, férias, perdas e satisfação), RECEITA IDEAL (perdas por motivo, não faturáveis, diluídos e SLA) e ATA_COMENTARIO. Números calculados a partir dessas fontes; textos escritos por IA. Gerado em ' +
      esc(new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (b.por ? " por " + esc(b.por) : "") + ".</div>");
    return '<article class="rl">' + h.join("") + "</article>";
  }

  // ------------------------------------------------------------------ books de Gerência e Superintendência
  // Somam os books das OSs (v2) do mesmo mês: os números do grupo batem com os das OSs e cada impacto
  // aponta as OSs que o causaram. Nomes de gerente e superintendente vêm da CTT gravada no book da OS.
  function elegiveis() { try { return (A.tab5OSElegiveis ? A.tab5OSElegiveis() : []) || []; } catch (e) { return []; } }
  // 02/12/2026 (usuario): book (OS, gerencia, superintendencia, empresa) so de OS elegivel NO MES pela dElegivelMes
  // (filtro de negocio/estagio/setor + marcacao manual ELEG_MANUAL do painel + faturamento ou custo no mes).
  // Sem a leitura da tabela, para: gerar sem o filtro traria de volta as OSs marcadas como nao elegiveis.
  async function elegMesSet(ano, mes) {
    if (!A.carregarElegiveisMes || !A.elegiveisNoMes) throw new Error("O app não expõe a elegibilidade do mês (dElegivelMes).");
    var E = await A.carregarElegiveisMes();
    if (!E || !E.carregado) throw new Error("Não consegui ler a elegibilidade do mês (NPE-Ler-Elegiveis-Mes): " + ((E && E.erro) || "sem resposta") + ".");
    var el = A.elegiveisNoMes(ano * 100 + mes), s = {};
    Object.keys(el).forEach(function (k) { s[k.toUpperCase()] = 1; (el[k].oss || []).forEach(function (c) { s[String(c).toUpperCase()] = 1; }); });
    return s;
  }
  function codigosDe(o) { var c = {}; (String(o.codigo || "") + " " + String(o.rotulo || "")).toUpperCase().replace(/[A-Z]\d{5}/g, function (x) { c[x] = 1; return x; }); return Object.keys(c); }
  function ehElegMes(o, s) { return codigosDe(o).some(function (c) { return s[c]; }); }
  async function elegiveisMes(ano, mes) { var s = await elegMesSet(ano, mes); return elegiveis().filter(function (o) { return ehElegMes(o, s); }); }
  async function listarGruposMes(nivel, ano, mes) {
    var s = await elegMesSet(ano, mes), g = {};
    elegiveis().forEach(function (o) { if (!ehElegMes(o, s)) return; var k = String((nivel === "ger" ? o.ger : o.sup) || "").trim().toUpperCase(); if (k) (g[k] = g[k] || []).push(o.codigo); });
    return Object.keys(g).sort().map(function (k) { return { nome: k, oss: g[k].slice().sort(porCodigoOS) }; });
  }
  // grupos pela hierarquia das OSs elegíveis do acompanhamento
  function listarGrupos(nivel) {
    var g = {};
    elegiveis().forEach(function (o) { var k = String((nivel === "ger" ? o.ger : o.sup) || "").trim().toUpperCase(); if (k) (g[k] = g[k] || []).push(o.codigo); });
    return Object.keys(g).sort().map(function (k) { return { nome: k, oss: g[k].slice().sort(porCodigoOS) }; });
  }
  // Dados de uma OS direto do painel (o mesmo fluxo do book da OS, sem IA)
  async function resumoOS(o, ano, mes, tk, urlFluxo) {
    var dados = await lerDadosFluxo(o.rotulo || o.codigo, ano, mes, tk, urlFluxo);
    var S = montarSeries(dados, mes);
    S.fin = montarFin(dados, mes, S);
    if (!S.fin) throw new Error("sem dados contábeis");
    if (dados.fer) { S.rh.fer30 = dados.fer.f30; S.rh.fer45 = dados.fer.f45; S.rh.ferSaldo = dados.fer.saldo; S.rh.ferTot = dados.fer.tot; }
    if (dados.ferRH && dados.ferRH.f45 != null) S.rh.fer45 = dados.ferRH.f45;   // 16/11: mais de 45 dias pela regra do painel RH (igual ao #14)
    var proj = (dados.proj || []).slice().sort(function (x, y) { return x.m - y.m; });
    S.proj = conferirProjecao(S, proj.slice(0, 3));
    var ct = (dados.ctt || {})[o.codigo] || {}, f = S.fin, hist = historicoOS(dados, o.codigo, ano, mes), blocoCod = codigosBloco(o.rotulo || o.codigo);
    function med(a) { var v = a.filter(function (x) { return x != null; }); return v.length ? soma(v) / v.length / 100 : null; }
    var kpi = { fatAno: f.FR + soma(proj.map(function (x) { return x.fat; })), resAno: f.resReal + soma(proj.map(function (x) { return x.res; })),
      fatMeta: f.FE + soma((dados.projx || []).map(function (x) { return x.fe; })), resMeta: f.resExec + soma((dados.projx || []).map(function (x) { return x.re; })),
      absAcum: absPonderado(S) == null ? null : absPonderado(S) / 100, turnAcum: null };   // 07/12/2026: fracao, igual ao book da OS (saia 584,87%)
    // 08/12/2026 (decisao de 05/12): gerencia/superintendencia da OS pela hierarquia (CTT), a mesma que monta os grupos;
    // o cadastro de responsaveis so entra quando a hierarquia nao tem. Antes o book da superintendencia (Flavio) trocava
    // SIDLEY x REGINALDO nos blocos POR OS/POR GERENCIA enquanto o quadro seguia a CTT.
    var bk = { v: 2, os: o.codigo, rotulo: o.rotulo || o.codigo, hist: hist, desc: (blocoCod.indexOf("|") > 0 && ct.grupo) ? ct.grupo : (ct.desc || o.desc || o.codigo), gestor: atualDe(hist.gestor) || ct.gestor || "", ger: o.ger || atualDe(hist.ger) || ct.gerente || "", sup: o.sup || atualDe(hist.sup) || ct.sup || "", neg: ct.neg || "", ano: ano, mes: mes, S: S, kpi: kpi };
    try { S.regua = reguaTendencia(S, dados, mes, o.codigo, ano, hier()[o.codigo] || {}); bk.base = resumoBase(S, S.regua, { os: o.codigo, nome: nomeOS(o.codigo, bk.desc), ger: bk.ger, sup: bk.sup, neg: bk.neg }); } catch (eB) { bk.base = null; }
    try { var ctO = contratoDa(o.codigo); bk.orc = orcFatos(S, ctO && ctO.monthHistory ? ctO.monthHistory[mes] || {} : {}, mes); } catch (eO) { bk.orc = []; }
    try { bk.pauta = montarPauta(dados.pautaRaw, dados.custos, mes); } catch (eP) { bk.pauta = null; }   // 07/12/2026: contas contra o FCST anterior para o grupo
    return bk;
  }
  // Ferias contadas em pessoas: efetivo, quantas com 30+ dias (ja tem direito) e, dentro delas, quantas com 45+ (atencao).
  function feriasTxt(efet, f30, f45) {
    function pp(v) { return efet ? " (" + fmt(v / efet * 100, 2) + "% das pessoas)" : ""; }
    if (f30 == null && f45 == null) return "sem registro de férias";
    return (efet ? fmt(efet) + " pessoas no contrato (ativos e em férias; afastados e demitidos fora); " : "") + fmt(f30 || 0) + " com 30 dias ou mais de saldo, já com direito a sair" + pp(f30 || 0) + "; pela regra do painel RH, " + fmt(f45 || 0) + " com mais de 45 dias, fora da regra" + pp(f45 || 0);
  }
  // Responsavel vigente pelo cadastro do acompanhamento (PARAM_ELEGIBILIDADE). Decisao do usuario (12/11):
  // o cadastro define a gerencia/superintendencia de cada OS; a CTT so entra quando nao ha cadastro.
  function atualDe(lt) { return lt && lt.length ? lt[lt.length - 1].nome : ""; }
  function maisComum(xs) { var c = {}, best = "", n = 0; xs.forEach(function (x) { if (!x) return; c[x] = (c[x] || 0) + 1; if (c[x] > n) { n = c[x]; best = x; } }); return best; }
  function linhaOS(b) {
    var f = b.S.fin, rc = f.receita || {}, an = analisarCustos(f), S = b.S, k = b.kpi || {}, n = S.meses.length - 1;
    var perda = rc.perdaRI != null ? rc.perdaRI : rc.perdaPR, he = an ? an.contas.filter(function (x) { return /^41111002/.test(x.conta); })[0] : null;
    var pot = f.resReal + (perda || 0) + (rc.sla || 0) + (rc.nf || 0);
    return { os: b.os, rot: b.rotulo || b.os, desc: b.desc, planos: b.planos || null, estagio: b.estagio || "", gestor: b.gestor || "", ger: b.ger || "", sup: b.sup || "", FR: f.FR, FE: f.FE, res: f.resReal, rex: f.resExec, gap: f.resReal - f.resExec,
      perda: perda || 0, sla: rc.sla || 0, nf: rc.nf || 0, dil: rc.dil || 0, pot: pot, heDesvio: he ? Math.round(he.desvio) : 0,
      rescTot: f.folha ? -soma(f.folha.rescTot) : 0, multa40: f.folha ? -soma(f.folha.multa40) : 0,
      efet: S.rh.efet[n], adm: soma(S.rh.adm), dem: soma(S.rh.dem), he: S.rh.he[n], abs: k.absAcum, turn: k.turnAcum, demTurn: soma(S.rh.demTurn || []),
      f30: S.rh.fer30, f45: S.rh.fer45, ferTot: S.rh.ferTot, alerta: S.proj && S.proj.alerta ? S.proj.alerta.problemas : null,
      fatAno: k.fatAno, fatMeta: k.fatMeta, resAno: k.resAno, resMeta: k.resMeta, diag: (b.txt && (b.txt.diagnostico || [b.txt.situacao].concat((b.txt.positivos || []).map(function (q) { return "positivo: " + q.titulo; })).join(" "))) || "", trocas: trocasTxt(b.hist),
      mm: (f.fc || []).map(function (o) { return [o.m, o.fat, o.res, o.fatEx, o.resEx, o.resFc, o.fatFc == null ? null : o.fatFc]; }), efetM: S.rh.efet.slice(), neg: b.neg || "", dg: S.rh && S.rh.efetPR ? diagResumo(diagEfetivo(S)) : null,
      // 07/12/2026: ano e mes contra o FCST anterior (os mesmos numeros do Resumo para a RPCO da OS)
      T: b.OF && b.OF.T ? { fa: b.OF.T.fa, fp: b.OF.T.fp, ra: b.OF.T.ra, rp: b.OF.T.rp, fm: b.OF.T.fm, fmp: b.OF.T.fmp, rm: b.OF.T.rm, rmp: b.OF.T.rmp } : null };
  }
  function agregarGrupo(books) {
    var A2 = { FR: 0, FE: 0, resReal: 0, resExec: 0, linhas: [], contas: [], receita: { perda: 0, sla: 0, nf: 0, dil: 0, perdaPR: 0 }, promessa: { res: 0, fc: 0, grupos: [], n: 0 },
      kpi: { fatAno: 0, fatMeta: 0, resAno: 0, resMeta: 0 }, f30: 0, f45: 0, efet: 0, resc: 0, multa40: 0 };
    var sub = {}, cont = {}, pg = {}, rec = {};
    books.forEach(function (b) {
      var f = b.S.fin, an = analisarCustos(f), rc = f.receita || {}, k = b.kpi || {};
      A2.FR += f.FR; A2.FE += f.FE; A2.resReal += f.resReal; A2.resExec += f.resExec;
      (f.linhas || []).forEach(function (l) { var key = l[0] + "|" + l[1]; var a = sub[key] = sub[key] || [l[0], l[1], 0, 0, null, null]; a[2] += l[2] || 0; a[3] += l[3] || 0; });
      if (an) an.contas.forEach(function (x) { var c = cont[x.conta] = cont[x.conta] || { conta: x.conta, real: 0, exec: 0, desvio: 0, oss: [] }; c.real += x.real; c.exec += x.exec || 0; c.desvio += x.desvio; c.oss.push([nomeOS(b.os, b.desc), Math.round(x.desvio)]); });
      A2.receita.perda += rc.perdaRI != null ? rc.perdaRI : (rc.perdaPR || 0); A2.receita.perdaPR += rc.perdaPR || 0; A2.receita.sla += rc.sla || 0; A2.receita.nf += rc.nf || 0; A2.receita.dil += rc.dil || 0;
      if (f.promessa && f.promessa.meses && f.promessa.meses.length) { A2.promessa.n++; A2.promessa.res += f.promessa.res; A2.promessa.fc += f.promessa.fc; f.promessa.grupos.forEach(function (x) { pg[x.nome] = (pg[x.nome] || 0) + x.v; }); }
      ["fatAno", "fatMeta", "resAno", "resMeta"].forEach(function (q) { A2.kpi[q] += k[q] || 0; });
      A2.f30 += b.S.rh.fer30 || 0; A2.f45 += b.S.rh.fer45 || 0; A2.efet += b.S.rh.ferTot || 0;
      if (f.folha) { A2.resc += -soma(f.folha.rescTot); A2.multa40 += -soma(f.folha.multa40); }
      (f.recorrentes || []).forEach(function (x) { var r = rec[x[0]] = rec[x[0]] || { conta: x[0], oss: [], real: 0, exec: 0 }; r.oss.push(nomeOS(b.os, b.desc)); r.real += x[4]; r.exec += x[5]; });
    });
    A2.linhas = Object.keys(sub).map(function (k) { return sub[k]; });
    A2.contas = Object.keys(cont).map(function (k) { var c = cont[k]; c.oss.sort(function (a, b) { return a[1] - b[1]; }); c.oss = c.oss.slice(0, 4); c.real = Math.round(c.real); c.exec = Math.round(c.exec); c.desvio = Math.round(c.desvio); return c; })
      .sort(function (a, b) { return a.desvio - b.desvio; }).slice(0, 12);
    A2.promessa.grupos = Object.keys(pg).map(function (k) { return { nome: k, v: Math.round(pg[k]) }; });
    A2.promessa.meses = A2.promessa.n ? [1] : [];
    A2.recorrentes = Object.keys(rec).map(function (k) { return rec[k]; }).sort(function (a, b) { return b.oss.length - a.oss.length || (a.real - a.exec) - (b.real - b.exec); }).slice(0, 10);
    A2.linhasOS = books.map(linhaOS).sort(function (a, b) { return a.gap - b.gap; });
    var mm = {};
    A2.linhasOS.forEach(function (o) { o.mm.forEach(function (x) { var t = mm[x[0]] = mm[x[0]] || [x[0], 0, 0, 0, 0, 0, 0]; t[1] += x[1] || 0; t[2] += x[2] || 0; t[3] += x[3] || 0; t[4] += x[4] || 0; if (x[5] != null) { t[5] += x[5]; t[6]++; } }); });
    A2.mesAMes = Object.keys(mm).map(function (k) { return mm[k]; }).sort(function (a, b) { return a[0] - b[0]; });
    A2.diag = somarDiag(A2.linhasOS.map(function (o) { return o.dg; }));
    // 07/12/2026 (usuario): ponte e contas do grupo contra o FCST anterior (mes e ano), somando as linhas por conta das OSs
    var rowsK = {};
    function somaK(campo) {
      var acc = {}, ok = 0;
      books.forEach(function (b) {
        var ls = b.pauta && b.pauta[campo]; if (!ls) return; ok++;
        ls.forEach(function (l) { var key = l[2] + "|" + l[3], a = acc[key] = acc[key] || { nivel: l[0], sub: l[1], conta: l[2], desc: l[3], r: 0, b: 0, oss: [] }; a.r += l[4]; a.b += l[5]; if (Math.abs(l[4] - l[5]) >= 1000) a.oss.push([nomeOS(b.os, b.desc), Math.round(l[4] - l[5])]); });
      });
      if (!ok) return null;
      var rows = Object.keys(acc).map(function (k) { return acc[k]; }), P = ponteGrupos(rows);
      rowsK[campo] = rows;
      if (P.vazio) return P;
      var mapa = {}; rows.forEach(function (x) { mapa[x.desc] = x.oss.sort(function (a, b) { return a[1] - b[1]; }).slice(0, 4); });
      P.contas.forEach(function (c) { c.push(mapa[c[0]] || []); });
      P.nOS = ok; P.nTot = books.length;
      return P;
    }
    A2.ponteMesFc = somaK("kMes"); A2.ponteAnoFc = somaK("kAno");
    anexarSplit(A2.ponteAnoFc, rowsK.kMes, books.length ? +books[0].mes : 0);
    return A2;
  }

  function promptGrupo(nivel, nome, ano, mes, G, extra) {
    var L = [], ger = nivel === "ger", an = analisarCustos(G), quem = ger ? "Gerência " + nome : "Superintendência " + nome;
    function pf(v) { return G.FR ? fmt(v / G.FR * 100, 2) + "%" : "–"; }
    L.push("Você é o controller sênior do Setor de Performance da NPE. Escreva o RELATÓRIO da " + quem + " de janeiro a " + MESF[mes] + "/" + ano + ", analisado mês a mês, com os dados de todas as OSs elegíveis do acompanhamento. Todos os meses do período entram, fechados ou não, avaliados pelos números do sistema; não comente fechamento nem validação.");
    L.push(ger ? "É para o gerente: mais resumido que o da OS, por OS. Mostre os contratos piores e melhores, as alavancas (custo, faturamento, perda, absenteísmo, folha) e a solução, sempre dizendo quais OSs causam cada impacto."
      : "É para o superintendente: estratégico e mais resumido que o da gerência, por gerência. Mostre onde estão os impactos globais, quais gerências e OSs os causam e as decisões que cabem a ele.");
    var SF = extra && extra.SF;   // 04/12/2026: superintendencia contra o FCST anterior e a meta (situacao e quadro)
    L.push("ROTEIRO, de cima para baixo, cada assunto em UM lugar só. Não existe sumário que adianta o que vem depois, e nada é recontado mais abaixo: " + (SF
      ? "(1) situacao = onde " + (ger ? "a gerência" : "a superintendência") + " está: COMECE PELO MÊS de " + MESF[mes] + " contra o FCST anterior (resultado, margem e faturamento); depois o ANO (realizado até " + MESF[mes] + " + projetado até dezembro), UMA VEZ SÓ, contra o FCST anterior (a meta " + (ger ? "do gerente" : "do superintendente") + " é só referência: não compare com ela); sem causas detalhadas, sem citar OS e sem comparar com o executivo; (2) quadro = a leitura do quadro " + (ger ? "dos contratos" : "das gerências e das OSs") + " pelo bloco SITUAÇÃO E QUADRO: quem sustenta e quem puxa para baixo no mês e no ano contra o FCST anterior, só com os nomes (os números estão nas tabelas e não se repetem); (3)"
      : "(1) situacao = onde " + (ger ? "a gerência" : "a superintendência") + " está: só o retrato geral do grupo (faturamento, resultado e margem do mês e do ano contra o FCST anterior, o total que os FCSTs prometeram x o entregue e a projeção), sem causas e sem citar OS; (2) quadro = a leitura do quadro " + (ger ? "dos contratos" : "das gerências") + ": quem sustenta o resultado e quem puxa para baixo, só com os nomes (os números estão na tabela e não se repetem); (3)") + " positivos = o que está dando certo, com os números e as OSs, e o que manter; (4) pontos de atenção por tema, nesta ordem: receita, custos e pessoas; cada problema aparece uma única vez, com o número, a causa, as OSs que causam e se é gestão ou premissa de orçamento; (5) planos = a decisão por contrato e indicador: MANTER, AJUSTAR, TROCAR ou CRIAR o plano, citando o problema pelo nome; (6) plano = o foco do próximo mês. CADA VALOR EM R$ APARECE EM UMA SEÇÃO SÓ: nas seções seguintes, cite o assunto pelo nome sem repetir o número. O mesmo vale para o ASSUNTO: o que está nos positivos não volta nos pontos de atenção, e uma ausência (ex.: não há perdas registradas) é dita uma vez só. Cada tema fala só dele: receita = perdas, SLA, não faturáveis e faturamento; margem e custos ficam em custos.");
    L.push("");
    L.push("REGRAS");
    L.push("- Use SOMENTE os números dos DADOS, como estão: R$ 1.500.000 (sem centavos a partir de R$ 1.000), R$ 850,00 abaixo disso, negativos entre parênteses, R$ (647.973); percentuais com duas casas, 10,00%. Nunca abrevie (nada de 'mi' ou 'mil'). Custos sempre positivos.");
    L.push("- Analise o ano mês a mês: use o MÊS A MÊS do grupo e de cada OS para mostrar quando o resultado melhorou ou piorou e por quê; os totais fecham a história.");
    L.push("- NUNCA escreva \"proporção\" (nem \"fora da proporção\", \"passou da proporção\"): diga contra o quê, com os dois valores e a regra. A referência é sempre o FCST ANTERIOR (o executivo não entra na comparação). Contra o FCST: \"<conta> R$ <real> contra R$ <FCST> do FCST anterior\". Contra o efetivo: esperado pelo efetivo = FCST anterior × (efetivo real ÷ efetivo do PR). Use só valores dos DADOS.");
    L.push("- Custos e margem SEMPRE contra o FCST ANTERIOR: no mês, realizado contra o FCST feito no mês anterior; no ano, realizado + projetado contra o FCST anterior do ano. Use as PONTES DA MARGEM e as CONTAS QUE MAIS DESCOLARAM do mês e do ano, com as OSs que mais contribuíram. Nunca escreva \"executivo ajustado\" nem compare com o executivo.");
    L.push("- Blocos de OSs (ex.: 'M00100 + M05100 - CBMM - ARAXA') têm os valores somados: cite sempre o bloco com a composição. Quando houver TROCA DE RESPONSÁVEIS NO ANO, diga quem era o anterior, até quando ficou e desde quando o novo responde.");
    L.push("- Pessoas (gerentes, gestores, superintendentes) são citadas só pelo nome como está nos DADOS; nunca presuma gênero (não use ele/ela, dele/dela, o gerente/a gerente): escreva 'a gerência de NOME' ou 'as OSs de NOME'.");
    L.push("- Toda afirmação de impacto cita as OSs que o causam" + (ger ? "." : " e a gerência delas.") + " Sempre cite a OS com código e descrição, como está nos DADOS (ex.: 'M03100 - NEXA - TRES MARIAS'), nunca só o número; isso vale também para os campos oss e acompanhar.");
    L.push("- PLANOS INFORMADOS: cada OS traz a avaliação dos planos que o gestor informou nos comentários, cruzada com o parecer do Setor de Performance (FUNCIONANDO, PARCIAL, SEM EFEITO, PIOROU, SEM PLANO). Diga em quais contratos o que está sendo feito não está mudando o cenário (SEM EFEITO, PIOROU) ou não existe plano (SEM PLANO), em quais indicadores, e cobre a troca do plano. Vale para todos os indicadores, inclusive SSMA (acidente pode parar um dia de serviço e esse dia deixa de ser medido).");
    L.push("- Ao falar de contratos, um contrato por linha: cada linha começa com o código e a descrição da OS (ex.: 'M03100 - NEXA - TRES MARIAS: ...') e termina antes do próximo contrato; quebre a linha (\\n) a cada contrato. Nunca deixe o código de um contrato no fim da linha de outro." + (ger ? "" : " O mesmo vale para as gerências: uma gerência por linha, começando pelo nome."));
    L.push("- OSs com estágio DESMOBILIZAÇÃO ou FINALIZADA nos DADOS: o aumento de absenteísmo nesse período é próprio da desmobilização. Não cobre ação nem plano para o absenteísmo dessa OS: diga que a causa é a desmobilização e que não há tratativa nem ação a cobrar. Os demais indicadores seguem a análise normal.");
    L.push("- Férias sempre em PESSOAS, por contrato: quantas pessoas o contrato tem, quantas já têm 30 dias ou mais de saldo (direito a sair) e quantas passam de 45 dias (ponto de atenção), com o % das pessoas no contrato. Nunca cite saldo total de dias de férias: esse número não orienta o gestor.");
    L.push("- Acúmulo de férias (30 e 45 dias ou mais) é ponto de atenção: amplia o dissídio e a reoneração. Alertas de projeção (EFETIVO PR/HHT PR que não acompanham a movimentação) devem ser cobrados das OSs citadas.");
    L.push("- Português do Brasil, tom executivo, frases curtas, sem listas dentro dos textos, parágrafos separados por linha em branco, **negrito** só para 1 ou 2 números por texto. Não invente nada; sem registro, diga que não há registro. Todo valor em R$ que você escrever tem que estar nos DADOS ou ser a soma ou a diferença de valores que você cita no mesmo trecho, com as parcelas escritas (ex.: transporte R$ 121.126 e passagens R$ 75.485, total R$ 196.611). Nunca escreva um total sem as parcelas nem um número que não venha dos DADOS.");
    L.push("");
    L.push("SAÍDA: responda SOMENTE com um JSON válido, sem texto antes ou depois, sem ```:");
    var saidaG = (ger ? '{"situacao":"(2 parágrafos, até 900 caracteres)","quadro":"(até 700 caracteres: quais OSs sustentam o resultado e quais puxam para baixo, só os nomes, um contrato por linha; cada OS aparece em um grupo só)","positivos":[{"titulo":"(até 45 caracteres)","texto":"(até 260 caracteres: o que vai bem, com o número, e o que manter)","oss":"(códigos)"}] (2 a 5 itens),"diagnostico":"(3 parágrafos, até 2000 caracteres: a história única de efetivo, faturamento e custo pelo DIAGNÓSTICO INTEGRADO, sempre contra o FCST anterior e o PR: o mês com as três parcelas e as OSs que explicam cada uma; depois janeiro ao mês, cada mês contra o seu FCST anterior, e a movimentação contra o PR; sem comparar com o executivo)","receita":"(até 900 caracteres: SÓ perdas, SLA, não faturáveis e resultado potencial, com as OSs que causam; não repita o diagnóstico)","custos":"(até 1500 caracteres: contas que descolaram do FCST anterior no mês e no ano, com o valor real e o do FCST anterior e as OSs que mais contribuíram, recorrências, rescisões e multa de 40%, o FCST prometido x entregue por grupo de custo, com as OSs)","pessoas":"(até 1000 caracteres: efetivo, HE, absenteísmo, turnover, férias em pessoas por contrato (efetivo, 30 dias ou mais, 45 dias ou mais) e alertas de projeção, com as OSs)","planos":"(uma linha por contrato com problema, começando pelo código e descrição da OS: para cada indicador, MANTER, AJUSTAR, TROCAR ou CRIAR o plano, citando o problema pelo nome, sem repetir valores; até 1300 caracteres)","plano":[{"acao":"(até 90 caracteres)","efeito":"(até 200 caracteres: o efeito esperado, citando o problema pelo nome, sem repetir valores)","acompanhar":"(até 90 caracteres)","oss":"(códigos)"}] (3 a 5 itens: o foco do próximo mês)}'
      : '{"situacao":"(2 parágrafos, até 800 caracteres)","quadro":"(até 700 caracteres: quais gerências sustentam o resultado e quais puxam para baixo, só os nomes, uma gerência por linha; cada gerência aparece em um grupo só)","positivos":[{"titulo":"(até 45 caracteres)","texto":"(até 240 caracteres: o que vai bem, com o número, a gerência e as OSs, e o que manter)","oss":"(gerência e códigos)"}] (2 a 4 itens),"diagnostico":"(2 ou 3 parágrafos, até 1600 caracteres: a história única de efetivo, faturamento e custo pelo DIAGNÓSTICO INTEGRADO, com as gerências e OSs que explicam cada parcela, e o mês contra o FCST anterior)","receita":"(até 800 caracteres: SÓ perdas, SLA, não faturáveis e resultado potencial, com gerências e OSs; não repita o diagnóstico)","custos":"(até 1200 caracteres: contas que descolaram do FCST anterior no mês e no ano, com o valor real e o do FCST anterior e as gerências e OSs que mais contribuíram, recorrências e rescisões, com gerências e OSs)","pessoas":"(até 700 caracteres: férias, absenteísmo, turnover e alertas de projeção, com gerências e OSs)","planos":"(uma linha por gerência, começando pelo nome: os contratos e indicadores em que o plano tem de ser trocado ou criado, e onde deve ser mantido ou ajustado, citando o problema pelo nome; até 1000 caracteres)","plano":[{"acao":"(até 90 caracteres)","efeito":"(até 200 caracteres)","acompanhar":"(até 90 caracteres)","oss":"(gerência e códigos)"}] (3 a 5 itens: as decisões do superintendente para o próximo mês)}');
    if (SF && ger) saidaG = saidaG.replace('"situacao":"(2 parágrafos, até 900 caracteres)"', '"situacao":"(2 parágrafos, até 900 caracteres: o 1º é o mês de ' + MESF[mes] + ' contra o FCST anterior; o 2º é o ano, uma vez só, contra o FCST anterior; a meta é só referência)"')
      .replace('"quadro":"(até 700 caracteres: quais OSs sustentam o resultado e quais puxam para baixo', '"quadro":"(até 700 caracteres: quais OSs sustentam o resultado e quais puxam para baixo no mês e no ano contra o FCST anterior')
      .replace(/\}$/, ',"cobrar":"(até 220 caracteres: no máximo duas ações, separadas por ponto e vírgula, citando a OS (código e descrição) e o que corrigir, pelo bloco SITUAÇÃO E QUADRO; sem repetir os valores)"}');
    else if (SF) saidaG = saidaG.replace('"situacao":"(2 parágrafos, até 800 caracteres)"', '"situacao":"(2 parágrafos, até 900 caracteres: o 1º é o mês de ' + MESF[mes] + ' contra o FCST anterior; o 2º é o ano, uma vez só, contra o FCST anterior; a meta é só referência)"')
      .replace('"quadro":"(até 700 caracteres: quais gerências sustentam o resultado e quais puxam para baixo', '"quadro":"(até 700 caracteres: quais gerências sustentam o resultado e quais puxam para baixo no mês e no ano contra o FCST anterior, e quais OSs explicam a diferença')
      .replace(/\}$/, ',"cobrar":"(até 200 caracteres: no máximo uma ação por gerência, separadas por ponto e vírgula, citando a gerência, a OS (código e descrição) e o que corrigir, pelo bloco SITUAÇÃO E QUADRO; sem repetir os valores)"}');
    L.push(saidaG);
    L.push("");
    L.push("DADOS (" + quem + ", " + G.linhasOS.length + " OSs elegíveis" + (extra.semBook && extra.semBook.length ? "; sem dados no painel: " + extra.semBook.join(", ") : "") + ")");
    if (SF) {
      L.push("");
      dadosSuperFcst(SF, mes).forEach(function (x) { L.push(x); });
      L.push("");
      L.push("DADOS PARA OS PONTOS DE ATENÇÃO, OS POSITIVOS E OS PLANOS (não use na situacao, no quadro nem no cobrar):");
    }
    // 07/12/2026 (usuario): mes e ano contra o FCST anterior (soma das OSs, mesmos numeros do Resumo para a RPCO); executivo so referencia
    var TT = { fa: 0, fp: 0, ra: 0, rp: 0, fm: 0, fmp: 0, rm: 0, rmp: 0, n: 0 }; G.linhasOS.forEach(function (o) { if (o.T) { ["fa", "fp", "ra", "rp", "fm", "fmp", "rm", "rmp"].forEach(function (q) { TT[q] += o.T[q] || 0; }); TT.n++; } });
    var mG = (G.mesAMes || []).filter(function (t) { return t[0] === mes; })[0];
    if (TT.n) L.push("MÊS DE " + MES[mes].toUpperCase() + " (somando " + TT.n + " OSs, contra o FCST ANTERIOR feito no mês anterior): faturamento " + rs(TT.fm) + " x FCST anterior " + rs(TT.fmp) + " | resultado " + rs(TT.rm) + " x FCST anterior " + rs(TT.rmp) + " (diferença " + rs(TT.rm - TT.rmp) + ") | margem " + pct(TT.fm ? TT.rm / TT.fm : null) + " x FCST anterior " + pct(TT.fmp ? TT.rmp / TT.fmp : null) + ".");
    else if (mG && mG[6]) L.push("MÊS DE " + MES[mes].toUpperCase() + " (somando as OSs com FCST, contra o FCST ANTERIOR): resultado real " + rs(mG[2]) + " x FCST anterior " + rs(mG[5]) + " (diferença " + rs(mG[2] - mG[5]) + ").");
    if (TT.n) L.push("ANO " + ano + " (realizado até " + MES[mes] + " + projetado até dez, contra o FCST ANTERIOR do ano, somando " + TT.n + " OSs): faturamento " + rs(TT.fa) + " x FCST anterior " + rs(TT.fp) + " | resultado " + rs(TT.ra) + " x FCST anterior " + rs(TT.rp) + " (diferença " + rs(TT.ra - TT.rp) + ") | margem " + pct(TT.fa ? TT.ra / TT.fa : null) + " x FCST anterior " + pct(TT.fp ? TT.rp / TT.fp : null) + ".");
    L.push("REFERÊNCIA (fora da comparação; não use para avaliar): executivo de janeiro a " + MES[mes] + " faturamento " + rs(G.FE) + ", resultado " + rs(G.resExec) + ".");
    if (G.mesAMes && G.mesAMes.length) L.push("MÊS A MÊS DO GRUPO (resultado real x FCST do mês anterior | faturamento real): " + G.mesAMes.map(function (t) { return MES[t[0]] + ": " + rs(t[2]) + (t[6] ? " x FCST " + rs(t[5]) : " (sem FCST anterior)") + " | " + rs(t[1]); }).join(" · ") + ".");
    L.push("PROJEÇÃO DO ANO (real até o mês + projetado no painel até dezembro, somando as OSs): faturamento " + rs(G.kpi.fatAno) + " | resultado " + rs(G.kpi.resAno) + " (referência das caixas #1/#2, fora da comparação: faturamento " + rs(G.kpi.fatMeta) + ", resultado " + rs(G.kpi.resMeta) + ").");
    if (G.diag) {
      L.push("DIAGNÓSTICO INTEGRADO EFETIVO x FATURAMENTO x CUSTO (calculado pelo app, somando as OSs; cada mês contra o seu FCST anterior e o PR; as parcelas somam a diferença de resultado contra o FCST anterior):");
      L.push("  GRUPO: " + diagLinhaGrupo("total", Object.assign({ n: G.diag.n, efMed: G.diag.efMed, exMed: G.diag.exMed }, G.diag)) + (G.diag.semEf ? " (" + G.diag.semEf + " OS(s) sem efetivo no PR)" : ""));
      G.linhasOS.forEach(function (o) { L.push("  " + diagLinhaGrupo(nomeOS(o.os, o.desc) + (ger ? "" : " (gerência " + (o.ger || "–") + ")"), o.dg)); });
      L.push("  " + REGRA_DIAG + " No grupo, diga quais OSs explicam cada parcela.");
    }
    var GPMp = G.ponteMesFc && !G.ponteMesFc.vazio ? G.ponteMesFc : null, GPAp = G.ponteAnoFc && !G.ponteAnoFc.vazio ? G.ponteAnoFc : null;
    var pTxt = function (P) { return ponteValTxt(P); };
    var cTxt = function (P) { return P.contas.slice(0, 10).map(function (c) { var s = splitConta(P, c[0], c[3]); return String(c[0]).replace(/^\d+\s*-\s*/, "") + " " + cu(c[1]) + " contra " + cu(c[2]) + " do FCST anterior (" + dif(c[3]) + (s ? "; " + MES[P.sp.m] + " " + difZ(s[0]) + "; revisão " + restoNome(P.sp.m) + " " + difZ(s[1]) : "") + (c[5] && c[5].length ? "; OSs: " + c[5].map(function (o) { return o[0] + " " + moeda(o[1]); }).join(", ") : "") + ")"; }).join("; "); };
    if (GPMp) { L.push("PONTE DA MARGEM DO MÊS (" + MES[mes] + ", somando as OSs: margem FCST anterior " + pct(GPMp.mB / 100) + " → realizada " + pct(GPMp.mR / 100) + "; negativo = o grupo custou mais que o FCST anterior): " + pTxt(GPMp) + "."); L.push("CONTAS QUE MAIS DESCOLARAM NO MÊS (custo realizado contra o FCST anterior; a diferença; as OSs que mais contribuíram, em R$ de resultado: negativo = a OS custou mais que o FCST anterior): " + cTxt(GPMp) + "."); }
    if (GPAp) { L.push("PONTE DA MARGEM DO ANO (somando as OSs: margem FCST anterior do ano " + pct(GPAp.mB / 100) + " → realizada + projetada " + pct(GPAp.mR / 100) + "): " + pTxt(GPAp) + "."); L.push("CONTAS QUE MAIS DESCOLARAM NO ANO (custo realizado + projetado contra o FCST anterior do ano; a diferença; as OSs que mais contribuíram, em R$ de resultado: negativo = a OS custa mais que o FCST anterior): " + cTxt(GPAp) + "." + fatSplitTxt(GPAp)); if (GPAp.sp) L.push(REGRA_SPLIT(GPAp)); }
    if (!GPMp && !GPAp) {
      if (an) L.push("PONTE DA MARGEM DO GRUPO (p.p. por grupo de custo; negativo = custou mais que o executivo ajustado ao faturamento): " + an.grupos.map(function (g) { return g.nome + " " + (g.pp > 0 ? "+" : "") + fmt(g.pp, 2); }).join("; ") + ".");
      L.push("CONTAS QUE MAIS PESARAM (quanto custaram a mais que o executivo ajustado ao faturamento, somando as OSs; e as OSs que mais contribuíram): " + G.contas.slice(0, 10).map(function (c) { return c.conta + " " + dif(c.desvio) + " (" + c.oss.filter(function (o) { return o[1] < 0; }).map(function (o) { return o[0] + " " + moeda(Math.abs(o[1])); }).join(", ") + ")"; }).join("; ") + ".");
      if (G.recorrentes.length) L.push("CUSTOS ACIMA DO EXECUTIVO DE FORMA RECORRENTE (conta: OSs): " + G.recorrentes.map(function (r) { return r.conta + ": " + r.oss.join(", "); }).join("; ") + ".");
    }
    var rc = G.receita, pot = G.resReal + rc.perda + rc.sla + rc.nf;
    L.push("RECEITA E CUSTO SEM FATURAMENTO: perdas " + rs(rc.perda) + " (" + pf(rc.perda) + ") | SLA " + rs(rc.sla) + " (" + pf(rc.sla) + ") | não faturáveis " + rs(rc.nf) + " (" + pf(rc.nf) + ") | resultado potencial (real + perdas + SLA + não faturáveis) " + rs(pot) + ", margem " + pct(G.FR ? pot / G.FR : null) + ". Diluídos, apenas informativo e fora de qualquer conta: " + rs(rc.dil) + ".");
    if (G.promessa.n) L.push("FCST: somando as OSs, os FCSTs do mês anterior prometeram " + rs(G.promessa.fc) + " e o realizado foi " + rs(G.promessa.res) + " (diferença " + rs(G.promessa.res - G.promessa.fc) + "). Por grupo: " + G.promessa.grupos.slice().sort(function (a, b) { return a.v - b.v; }).map(function (x) { return x.nome + (x.v < 0 ? " piorou " : " melhorou ") + moeda(Math.abs(x.v)); }).join("; ") + ".");
    L.push("FOLHA: rescisões e encargos rescisórios " + rs(G.resc) + ", dos quais multa de 40% do FGTS " + rs(G.multa40) + ". FÉRIAS (somando as OSs): " + feriasTxt(G.efet, G.f30, G.f45) + ".");
    if (!ger && extra.porGer) {
      L.push("");
      L.push("POR GERÊNCIA (ano realizado + projetado x FCST anterior do ano: faturamento | resultado | margem; perdas | férias | OSs com alerta de projeção):");
      extra.porGer.forEach(function (g) { L.push("  " + g.nome + " (" + g.n + " OSs): " + (g.nT ? rs(g.fa) + " x " + rs(g.fp) + " | " + rs(g.ra) + " x " + rs(g.rp) + " | " + pct(g.fa ? g.ra / g.fa : null) + " x " + pct(g.fp ? g.rp / g.fp : null) : "sem FCST anterior do ano") + " | " + rs(g.perda) + " | " + feriasTxt(g.efet, g.f30, g.f45) + " | " + (g.alertas.length ? g.alertas.join(", ") : "nenhuma")); });
    }
    L.push("");
    L.push("POR OS (do pior para o melhor resultado do ano contra o FCST anterior):");
    G.linhasOS.slice().sort(function (a, b) { var ga = a.T ? a.T.ra - a.T.rp : 0, gb = b.T ? b.T.ra - b.T.rp : 0; return ga - gb; }).forEach(function (o) {
      L.push("  " + (String(o.desc).indexOf(o.os) === 0 ? o.desc : o.os + " " + o.desc) + (ger ? "" : " [" + o.ger + "]") + " | gestor " + (o.gestor || "–") + (o.estagio ? " | estágio " + o.estagio : "") + (o.T ? " | ano (realizado + projetado x FCST anterior): faturamento " + rs(o.T.fa) + " x " + rs(o.T.fp) + " | resultado " + rs(o.T.ra) + " x " + rs(o.T.rp) + " (diferença " + rs(o.T.ra - o.T.rp) + ") | margem " + pct(o.T.fa ? o.T.ra / o.T.fa : null) + " x " + pct(o.T.fp ? o.T.rp / o.T.fp : null) + " | mês: resultado " + rs(o.T.rm) + " x FCST anterior " + rs(o.T.rmp) : " | faturamento jan a " + MES[mes] + " " + rs(o.FR) + " | resultado " + rs(o.res) + " (sem FCST anterior do ano)") +
        " | perdas " + rs(o.perda) + " | SLA " + rs(o.sla) + " | não faturáveis " + rs(o.nf) + " | diluídos (informativo) " + rs(o.dil) + " | HE no mês " + (o.he == null ? "–" : fmt(o.he, 2) + "%") + " | rescisões " + rs(o.rescTot) +
        " | efetivo " + fmt(o.efet) + " (" + o.adm + " admissões, " + o.dem + " demissões no ano, " + o.demTurn + " contam no turnover) | absenteísmo do ano (ponderado pelo efetivo) " + pct(o.abs) + " | férias: " + feriasTxt(o.ferTot, o.f30, o.f45) + (o.alerta ? " | ALERTA DE PROJEÇÃO: " + o.alerta.join("; ") : "") + (o.trocas && o.trocas.length ? " | TROCA DE RESPONSÁVEIS NO ANO: " + o.trocas.join("; ") : ""));
      L.push("    resultado mês a mês (real x FCST anterior do mês): " + o.mm.map(function (x) { return MES[x[0]] + " " + rs(x[2]) + (x[5] != null ? " x " + rs(x[5]) : " (sem FCST)"); }).join(" · "));
      if (o.planos) { var pr0 = o.planos.filter(function (q) { return q.efeito !== "FUNCIONANDO"; }); L.push("    planos informados: " + (o.planos.length ? o.planos.map(function (q) { return q.indicador + " " + q.efeito; }).join("; ") : "todos os indicadores atenderam") + (pr0.length ? " | detalhe: " + pr0.slice(0, 5).map(function (q) { return q.indicador + ": " + String(q.acao).slice(0, 110) + " -> " + String(q.recomendacao).slice(0, 110); }).join(" / ") : "")); }
      else L.push("    planos informados: sem avaliação no book da OS");
      if (ger && o.diag) L.push("    diagnóstico da OS: " + String(o.diag).replace(/\s+/g, " ").slice(0, 420));
    });
    return L.join("\n");
  }
  // 04/12/2026: bloco da superintendencia contra o FCST anterior e a meta (mesmas regras da empresa)
  function dadosSuperFcst(S, mes) {
    var T = S.T, O = T.op, EN = T.enc, mt = S.meta, L = [], mg = function (r, f) { return pct(f ? r / f : null); };
    var resto = mes >= 12 ? "" : mes === 11 ? "dezembro" : mes === 10 ? "novembro e dezembro" : MESF[mes + 1] + " a dezembro";
    var ctD = function (ct) { if (!ct) return ""; return " (contrato que atravessa o ano: resultado do contrato " + rs(ct.rT) + ", faturamento " + rs(ct.fT) + (Math.abs(ct.rAnt) >= 1000 || Math.abs(ct.fAnt) >= 1000 ? "; anos anteriores resultado " + rs(ct.rAnt) : "") + (Math.abs(ct.rDep) >= 1000 || Math.abs(ct.fDep) >= 1000 ? "; depois de " + S.ano + " resultado " + rs(ct.rDep) : "") + ")"; };
    var credG = function (x) { return x.e > 0 || x.r > 0; }, ladoG = function (v) { return v > 0 ? "crédito de " + rs(v) : "custo de " + rs(-v); };
    L.push("SITUAÇÃO E QUADRO (contra o FCST anterior; use SÓ estes números na situacao, no quadro e no cobrar; sem encargos financeiros). Regras: toda comparação traz o valor de referência junto; a META e o executivo são só REFERÊNCIA, fora da comparação: nunca escreva abaixo/acima da meta, falta para a meta nem distância para a meta; quando o contrato atravessa o ano (PARADA), diga o efeito no ano e, junto, o resultado do contrato; OS nova em mobilização tem o custo antes do faturamento e não é desvio de gestão.");
    L.push(MESF[mes].toUpperCase() + ": faturamento " + rs(T.fm) + " x FCST " + rs(T.fmp) + " | resultado " + rs(T.rm) + " x FCST " + rs(T.rmp) + " (" + rs(T.dM) + ") | margem " + mg(T.rm, T.fm) + " x " + mg(T.rmp, T.fmp) + "." + (S.fat.queda ? " Maior queda de faturamento: " + S.fat.queda.nome + " " + rs(S.fat.queda.d) + "." : ""));
    S.ger.forEach(function (g) { if (Math.abs(g.A.rm) < 1000 && Math.abs(g.A.rmp) < 1000 && !g.mesOS.length) return; L.push("  gerência " + g.nome + (g.nOS ? "" : " (só OSs encerradas)") + ": " + MESF[mes] + " " + rs(g.A.rm) + " x FCST " + rs(g.A.rmp) + (g.mesOS.length ? " (OSs: " + g.mesOS.map(function (i) { return i.nome + " " + rs(i.dM) + (mes < 12 && i.dR * i.dM < 0 && Math.abs(i.dR) >= 0.5 * Math.abs(i.dM) ? ", projeção " + rs(i.dR) : ""); }).join("; ") + ")" : "") + " | ano total " + rs(g.A.ra) + " x FCST anterior " + rs(g.A.rp) + (g.nOS ? " | OSs ativas " + rs(g.op.ra) : "") + (g.enc && Math.abs(g.enc.ra) >= 1000 ? " | encerradas " + rs(g.enc.ra) : "") + "."); });
    L.push("GRUPOS DE CONTAS EM " + MESF[mes].toUpperCase() + " (custo positivo; real x FCST; com o faturamento e as diferenças menores, fecham a diferença do mês):");
    S.custos.filter(function (x) { return Math.abs(x.d) >= 50000; }).sort(function (a, b) { return a.d - b.d; }).forEach(function (x) {
      L.push("  " + (NOME_GRUPO_E[x.g] || x.g) + ": " + (credG(x) ? ladoG(x.r) + " x " + ladoG(x.e) + " previsto" : rs(-x.r) + " x " + rs(-x.e)) + " (efeito no resultado " + rs(x.d) + ")" + (x.oss.length ? "; OSs: " + x.oss.map(function (o) { return o.nome + " " + rs(o.d) + (o.semFc ? " sem FCST" : ""); }).join(", ") : "") + ".");
    });
    L.push("ANO " + S.ano + " (realizado até " + MESF[mes] + " + projetado até dezembro): total faturamento " + rs(T.fa) + " x FCST anterior " + rs(T.fp) + " | total resultado " + rs(T.ra) + " x FCST anterior " + rs(T.rp) + " (" + rs(T.dA) + " = " + MESF[mes] + " " + rs(T.dM) + (resto ? " + projeção de " + resto + " " + rs(T.dR) : "") + ") | margem " + mg(T.ra, T.fa) + " x " + mg(T.rp, T.fp) + ".");
    var qM = S.nivel === "ger" ? "DO GERENTE" : "DO SUPERINTENDENTE";
    if (S.its) { L.push("OSs DA GERÊNCIA (" + MESF[mes] + " real x FCST | ano x FCST anterior | meta da OS só como referência):"); S.its.forEach(function (i) { L.push("  " + i.nome + (i.enc ? " (encerrada)" : "") + ": " + MESF[mes] + " " + rs(i.rm) + " x " + rs(i.rm - i.dM) + " | ano " + rs(i.ra) + " x " + rs(i.ra - i.dA) + (i.metaR != null ? " | referência: meta " + rs(i.metaR) : "") + ctD(i.ct)); }); }
    // 07/12/2026 (usuario): a meta saiu da comparacao; vai so como referencia
    if (mt) L.push("REFERÊNCIA (fora da comparação; não use para avaliar): meta " + qM.toLowerCase() + " (OSs ativas e atuais" + (S.loc ? "; LOCACOES = o negócio inteiro" : "") + ") faturamento " + rs(mt.f) + ", resultado " + rs(mt.r) + ", margem " + mg(mt.r, mt.f) + ".");
    if (EN) L.push("OSs ENCERRADAS (incluídas no total): " + EN.n + " OSs, resultado " + rs(EN.ra) + ", faturamento " + rs(EN.fa) + (S.enc.length ? "; maiores: " + S.enc.slice(0, 3).map(function (i) { return i.nome + " " + rs(i.ra) + ctD(i.ct); }).join("; ") : "") + ".");
    if (S.vf.top.length) L.push("  contra o FCST anterior (ano " + rs(T.dA) + "): " + S.vf.top.map(function (i) { return i.nome + " " + rs(i.ra) + " x " + rs(i.ra - i.dA) + " (" + MESF[mes] + " " + rs(i.dM) + ", projeção " + rs(i.dR) + (i.semFc ? ", OS nova" : "") + (i.enc ? ", encerrada" : "") + ")" + ctD(i.ct); }).join("; ") + ".");
    if (S.vf.confirmar.length) L.push("  a confirmar (o mês e a projeção andaram em sentidos opostos): " + S.vf.confirmar.map(function (i) { return i.nome + " " + MESF[mes] + " " + rs(i.dM) + ", projeção " + rs(i.dR) + ctD(i.ct); }).join("; ") + ".");
    if (S.novas.length) { L.push("OSs NOVAS (não estavam no FCST anterior): somam resultado " + rs(S.nv.ra) + " e faturamento " + rs(S.nv.fa) + " no ano."); S.novas.forEach(function (x) { L.push("  " + x.nome + " (estágio " + (x.est || "–") + (x.ini ? ", início " + x.ini.split("-").reverse().join("/") : "") + "): " + MESF[mes] + " faturamento " + rs(x.fm) + ", resultado " + rs(x.rm) + "; ano faturamento " + rs(x.fa) + ", resultado " + rs(x.ra) + (x.mobiliz ? " — em mobilização: custo antes do faturamento" : "") + (x.negDepois ? " — projeção negativa mesmo faturando" : "") + "."); }); }
    return L;
  }
  function conferirGrupo(j, nivel) {
    var falta = [];
    if (!j || typeof j !== "object") return ["tudo"];
    ["situacao", "quadro", "receita", "custos", "pessoas", "planos"].forEach(function (k) { if (!j[k] || String(j[k]).length < 60) falta.push(k); });
    if (!j.diagnostico || String(j.diagnostico).length < 250) falta.push("diagnostico");
    if (!Array.isArray(j.positivos) || !j.positivos.length) falta.push("positivos");
    if (!Array.isArray(j.plano) || j.plano.length < 2) falta.push("plano");
    var rpt = valoresRepetidos({ situacao: j.situacao, quadro: j.quadro, positivos: j.positivos, receita: j.receita, custos: j.custos, pessoas: j.pessoas, planos: j.planos, foco: j.plano });
    if (rpt.length) falta.push(MSG_REPETICAO + rpt.join("; "));
    return falta;
  }
  function porGerencia(linhas) {
    var g = {};
    linhas.forEach(function (o) { var k = o.ger || "(sem gerente)"; var x = g[k] = g[k] || { nome: k, n: 0, fa: 0, fp: 0, ra: 0, rp: 0, nT: 0, FR: 0, FE: 0, res: 0, rex: 0, perda: 0, f30: 0, f45: 0, efet: 0, alertas: [] }; x.n++; if (o.T) { x.fa += o.T.fa || 0; x.fp += o.T.fp || 0; x.ra += o.T.ra || 0; x.rp += o.T.rp || 0; x.nT++; } x.FR += o.FR; x.FE += o.FE; x.res += o.res; x.rex += o.rex; x.perda += o.perda; x.f30 += o.f30 || 0; x.f45 += o.f45 || 0; x.efet += o.ferTot || 0; if (o.alerta) x.alertas.push(nomeOS(o.os, o.desc)); });
    return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return (a.res - a.rex) - (b.res - b.rex); });
  }
  async function gerarGrupo(nivel, nome, opts) {
    opts = opts || {};
    var ano = opts.ano || anoAtivo(), mes = opts.mes || mesAtivo() || (A.ultimoMesFechado ? A.ultimoMesFechado(ano) : 0);
    if (!(mes >= 1)) throw new Error("Selecione o mês no Power BI.");
    if (A.garantirHierarquia) await A.garantirHierarquia();
    try { if (window.METAS_DB && !window.METAS_DB.carregado && typeof window.carregarMetasDoFluxo === 'function') await window.carregarMetasDoFluxo(); } catch (eM) {}
    var alvo = String(nome).toUpperCase(), lista = (await elegiveisMes(ano, mes)).filter(function (o) { return String((nivel === "ger" ? o.ger : o.sup) || "").trim().toUpperCase() === alvo; });
    if (!lista.length) throw new Error("Nenhuma OS elegível em " + mes + "/" + ano + " para " + nome + ".");
    var tk;
    if (opts.token) tk = { login: opts.login, token: opts.token };
    else if (opts.login && opts.senha) {
      var aa = await A.autenticarAcesso(opts.login, opts.senha);
      if (!aa.ok || String(aa.token || "").length !== 64) throw new Error(aa.erro || "O login do agente nao gerou token.");
      tk = { login: String(opts.login).toLowerCase().trim(), token: aa.token };
    } else tk = await obterToken();
    var res = [], falhas = [], fila = lista.slice(), feitas = 0;
    async function trabalhador() {
      while (fila.length) {
        var o = fila.shift();
        try { res.push(await resumoOS(o, ano, mes, tk, opts.urlFluxo)); } catch (e) { falhas.push(o); }
        feitas++; progresso("Lendo os dados das OSs de " + nome + " no painel: " + feitas + " de " + lista.length + "…");
      }
    }
    await Promise.all([trabalhador(), trabalhador(), trabalhador()]);
    // segunda tentativa, uma por vez, guardando o motivo de quem falhar de novo
    // OS sem contabil no ano e legitima (fica listada como "sem dados"); erro de acesso ou de tempo nao:
    // nesse caso o relatorio NAO e gravado pela metade (11/11: gerencia gravada com 1 de 6 OSs).
    var semDados = [], naoLidas = [];
    for (var fi = 0; fi < falhas.length; fi++) {
      var ult = null;
      for (var tt = 0; tt < 2; tt++) {
        if (tt) await new Promise(function (r) { setTimeout(r, 4000); });
        try { res.push(await resumoOS(falhas[fi], ano, mes, tk, opts.urlFluxo)); ult = null; break; } catch (e) { ult = e; }
      }
      if (!ult) continue;
      var msg = String(ult && ult.message || ult);
      if (/sem dados cont[aá]beis/i.test(msg)) semDados.push(nomeOS(falhas[fi].codigo, falhas[fi].desc) + " (sem contábil no ano)");
      else naoLidas.push(nomeOS(falhas[fi].codigo, falhas[fi].desc) + " (" + msg.slice(0, 100) + ")");
    }
    if (naoLidas.length) throw new Error("Não consegui ler " + naoLidas.length + " OS(s) de " + nome + ", nada foi gravado: " + naoLidas.join("; "));
    if (!res.length) throw new Error("O painel não devolveu dados para as OSs de " + nome + ".");
    // planos de acao avaliados no book de cada OS (gerado antes, na mesma rodada)
    try {
      var mapaOS = await lerNivel("os", true);
      res.forEach(function (b) { var r0 = mapaOS[String(b.os).toUpperCase()]; var d0 = r0 && r0.d; if (d0 && d0.estagio) b.estagio = d0.estagio;
        // 07/12/2026: o grupo usa os numeros contra o FCST anterior gravados no book da OS do mesmo mes (ano x FCST anterior e contas por conta);
        // sem isso a ponte e as contas do grupo caiam na comparacao contra o executivo ajustado
        if (d0 && d0.ano === ano && d0.mes === mes) { if (d0.OF && d0.OF.T) b.OF = d0.OF; if (d0.pauta && (d0.pauta.kMes || d0.pauta.kAno)) b.pauta = d0.pauta; }
        if (d0 && d0.ano === ano && d0.mes === mes && d0.execAval && d0.execAval.classe && b.base) b.base.exAv = { c: d0.execAval.classe, m: d0.execAval.motivo || "", d: d0.execAval.desv }; if (d0 && d0.ano === ano && d0.mes === mes && d0.txt && Array.isArray(d0.txt.planos)) b.planos = d0.txt.planos.map(function (q) { return { indicador: q.indicador || "", efeito: String(q.efeito || "").toUpperCase().trim(), acao: q.acao || "", recomendacao: q.recomendacao || "" }; }); });
    } catch (e) {}
    var G = agregarGrupo(res), extra = { semBook: semDados };
    var titulo = maisComum(res.map(function (b) { return nivel === "ger" ? b.ger : b.sup; })) || nome;
    var basesG = res.map(function (b) { return b.base; }).filter(Boolean), RG = null;
    // 30/11 (usuario): fatos do Orcamento por OS, simplificados, e o que se repete na gerencia (problema da regiao)
    var orcOS = res.map(function (b) { return { nome: nomeOS(b.os, b.desc), f: (b.orc || []).map(function (x) { return { tema: x.tema, valor: x.valor, tipo: x.tipo }; }) }; }).filter(function (o) { return o.f.length; });
    var orcCont = {}; orcOS.forEach(function (o) { o.f.forEach(function (x) { orcCont[x.tema] = (orcCont[x.tema] || 0) + 1; }); });
    var orcReg = Object.keys(orcCont).filter(function (k0) { return orcCont[k0] >= 2 && orcCont[k0] >= res.length * 0.4; }).map(function (k0) { return { tema: k0, n: orcCont[k0], de: res.length }; });
    try { RG = window.NPE_RESUMO ? window.NPE_RESUMO.deBases(basesG, nivel, titulo) : null; } catch (eG) { RG = null; }
    // 04/12/2026 (usuario): superintendencia no modelo aprovado da empresa -- resumo da RPCO, situacao e quadro contra o
    // FCST anterior (mes e ano) e a meta do superintendente; os demais capitulos seguem como estavam
    var SF = null;
    // 05/12/2026: gerencia tambem (OSs e meta pelo codigo do gerente)
    var fnF = window.NPE_RESUMO ? (nivel === "ger" ? window.NPE_RESUMO.gerenciaFcst : window.NPE_RESUMO.superFcst) : null;
    if (fnF) {
      try { progresso("Lendo o resultado de " + titulo + " contra o FCST anterior e a meta…"); var dD = await lerDadosFluxo("-", ano, mes, tk, opts.urlFluxo, { diretoria: "1" }); SF = fnF(dD.dir, dD.meta, ano, mes, grupoFx, titulo, lista.map(function (o) { return o.codigo; })); }
      catch (eS) { SF = null; console.warn("superintendencia x FCST", eS); }
      // 05/12 (usuario): ate a troca ser registrada com o mes, vale a CTT no ano todo -- o titulo segue o codigo do gerente da CTT
      if (SF && nivel === "ger" && SF.nomeCod && SF.nomeCod.toUpperCase() !== String(titulo).toUpperCase()) { titulo = SF.nomeCod; SF.rotulo = titulo; if (RG) RG.rotulo = titulo; }
      // 08/12/2026: na superintendencia o titulo segue o nome da CTT (a hierarquia traz o nome curto, ex. FLAVIO)
      if (SF && nivel === "sup" && SF.rotulo && String(SF.rotulo).trim().toUpperCase() !== String(titulo).trim().toUpperCase()) { titulo = String(SF.rotulo).trim(); if (RG) RG.rotulo = titulo; }
      if (SF) extra.SF = SF;
    }
    // 08/12/2026 (decisao de 05/12): na superintendencia, a gerencia de cada OS (POR OS, planos, totais por gerencia e a tabela)
    // segue a CTT, a mesma do bloco SITUACAO E QUADRO; sem a CTT (fluxo da diretoria falhou) fica a da hierarquia
    if (nivel === "sup" && SF && SF.gerOS) G.linhasOS.forEach(function (o) { var cs = [String(o.os || "").toUpperCase()].concat(codigosBloco(o.rot).split("|")), g0 = "";
      cs.forEach(function (c) { if (!g0 && c && SF.gerOS[c]) g0 = SF.gerOS[c]; }); if (g0) o.ger = g0; });
    // 08/12/2026 (usuario): na superintendencia a troca de gerente do cadastro sai da linha de trocas (prompt e quadro da tela);
    // a gerencia segue a CTT no ano todo ate a troca ser registrada com o mes, e o cadastro ainda tem SIDLEY x REGINALDO trocados
    if (nivel === "sup") G.linhasOS.forEach(function (o) { if (o.trocas && o.trocas.length) o.trocas = o.trocas.filter(function (t) { return !/^Gerente:/.test(t); }); });
    if (nivel === "sup") extra.porGer = porGerencia(G.linhasOS);
    var prompt = promptGrupo(nivel, titulo, ano, mes, G, extra) + (RG && !SF ? promptCobrar(RG, nivel === "ger" ? 220 : 160, nivel === "ger" ? "2 ações" : "1 ação", nivel === "ger" ? "as OSs" : "as gerências e OSs") : "");
    progresso("A IA está escrevendo o relatório de " + titulo + " (" + res.length + " OSs)…");
    var gc = await gerarConferido(prompt, function (jj) { var fx = conferirGrupo(jj, nivel); if ((RG || SF) && jj && (!jj.cobrar || String(jj.cobrar).length < 40)) fx.push("cobrar"); return fx; }), j = gc.j, falta = gc.falta;
    if (falta.length && falta.every(function (x) { return /^repetição de valores/.test(x); })) falta = [];   // nao derruba o relatorio; a regra ja foi cobrada nas novas tentativas
    if (falta.length) throw new Error("A IA não completou o relatório (faltou: " + falta.join(", ") + ").");
    var s2 = A.sessaoAcesso ? A.sessaoAcesso() : null;
    // o que vai para o SharePoint: sem o detalhe dos planos e sem o diagnostico de cada OS (so o prompt usa)
    var Gs = Object.assign({}, G, { linhasOS: G.linhasOS.map(function (o) { var c = Object.assign({}, o); delete c.diag; c.planos = o.planos ? o.planos.map(function (q) { return { indicador: q.indicador, efeito: q.efeito }; }) : null; return c; }) });
    var book = { v: 2, nivel: nivel, chave: alvo, nome: titulo, sup: nivel === "ger" ? maisComum(res.map(function (b) { return b.sup; })) : titulo, ano: ano, mes: mes, em: new Date().toISOString(), por: s2 ? s2.login : "",
      G: Gs, porGer: extra.porGer || null, semBook: semDados, orcOS: nivel === "ger" ? orcOS : null, orcReg: nivel === "ger" ? orcReg : null,
      resumo: RG, SF: SF, blocos: SF ? window.NPE_RESUMO.blocosSuper(SF, String(j.cobrar || "").trim()) : null, txt: { situacao: j.situacao, quadro: j.quadro, positivos: j.positivos.slice(0, 5), diagnostico: j.diagnostico || "", receita: j.receita, custos: j.custos, pessoas: j.pessoas, planos: j.planos || "", plano: j.plano.slice(0, 6), cobrar: j.cobrar || "" } };
    if (opts.gravar === false) return book;
    progresso("Gravando no SharePoint…");
    await gravar(nivel, alvo, book);
    try {
      if (SF) await gravarRpco(nivel, alvo, { v: 6, nivel: nivel, rotulo: titulo, m: mes, oss: RG ? RG.oss : res.map(function (b) { return b.os; }), nOS: RG ? RG.nOS : res.length }, j.cobrar, { nome: titulo, sup: book.sup, ano: ano, mes: mes, bases: basesLeves(basesG), blocos: book.blocos, titulo: "RESUMO PARA A RPCO · CONTRA O FCST ANTERIOR E A META" });
      else await gravarRpco(nivel, alvo, RG, j.cobrar, { nome: titulo, sup: book.sup, ano: ano, mes: mes, bases: basesLeves(basesG) });
    } catch (eR) { console.warn("resumo RPCO do grupo", eR); }
    return book;
  }

  // resultado do grupo mes a mes: barra = real, traco = executivo
  function chMesGrupo(mm) {
    if (!mm || !mm.length) return "";
    var vals = []; mm.forEach(function (t) { vals.push(t[2], t[4]); });
    var mn = Math.min.apply(null, vals.concat([0])), mx = Math.max.apply(null, vals.concat([0])), pad = (mx - mn) * 0.15 || 1; mn -= pad; mx += pad;
    var f = fr(1100, 300, { l: 80, r: 10, t: 24, b: 26 }), n = mm.length, bw = f.iw / n, y = function (v) { return f.m.t + (mx - v) / (mx - mn) * f.ih; };
    var s = "", passo = niceMax((mx - mn) / 5);
    for (var v = Math.ceil(mn / passo) * passo; v <= mx; v += passo) s += '<line x1="' + f.m.l + '" x2="' + (f.W - f.m.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="' + (Math.abs(v) < 1e-9 ? COR.muted : COR.line) + '"/><text x="' + (f.m.l - 6) + '" y="' + (y(v) + 3.5) + '" text-anchor="end" font-size="14" fill="' + COR.muted + '">' + fmt(v) + "</text>";
    mm.forEach(function (t, i) {
      var x = f.m.l + bw * i + bw * 0.25, w = bw * 0.5, r = t[2], e = t[4], top = y(Math.max(0, r)), h = Math.abs(y(r) - y(0));
      s += '<rect x="' + x + '" y="' + top + '" width="' + w + '" height="' + Math.max(1.5, h) + '" rx="2" fill="' + (r >= e ? COR.teal : COR.red) + '"/>';
      s += '<line x1="' + (x - 6) + '" x2="' + (x + w + 6) + '" y1="' + y(e) + '" y2="' + y(e) + '" stroke="' + COR.navy + '" stroke-width="3"/>';
      var ly = r >= 0 ? top - 6 : y(r) + 14, ye = y(e);
      if (r >= 0 && ye <= ly + 4 && ye >= ly - 14) ly = ye - 6;
      if (r < 0 && ye >= ly - 12 && ye <= ly + 4) ly = ye + 15;
      s += lbl(x + w / 2, ly, moeda(r), { s: 10 });
    });
    return svg(f, s + eixoX(f, mm.map(function (t) { return MES[t[0]]; })), "Resultado mês a mês");
  }
  // 23/11/2026 (usuario): nomes saiam cortados a esquerda (M00100 + M05100 - CBMM - ARAXA). Agora o nome e o mesmo
  // da tabela (nomeOS), quebra em duas linhas quando e longo (codigos | descricao) e a margem acompanha o maior nome.
  function quebrarNomeOS(n) {
    n = String(n || "");
    if (n.length <= 30) return [n];
    var m = /^((?:[A-Z]\d{5}\s*\+\s*)*[A-Z]\d{5})\s*-\s*(.+)$/.exec(n);
    if (m) return [m[1], m[2].length > 34 ? m[2].slice(0, 33) + "…" : m[2]];
    var corte = n.lastIndexOf(" ", 30); if (corte < 10) corte = 30;
    var r = n.slice(corte).trim();
    return [n.slice(0, corte).trim(), r.length > 34 ? r.slice(0, 33) + "…" : r];
  }
  function chGap(linhas) {
    var xs = linhas.slice(0, 14), max = Math.max.apply(null, xs.map(function (o) { return Math.abs(o.gap); }).concat([1]));
    var rot = xs.map(function (o) { return quebrarNomeOS(nomeOS(o.os, o.desc)); });
    var dupla = rot.some(function (r) { return r.length > 1; });
    var maior = Math.max.apply(null, rot.map(function (r) { return Math.max.apply(null, r.map(function (l) { return l.length; })); }).concat([8]));
    var lh = dupla ? 44 : 30, fs = 15.5, ml = Math.min(470, Math.max(160, Math.round(maior * fs * 0.58) + 24));
    var f = fr(1100, 20 + xs.length * lh, { l: ml, r: 160, t: 10, b: 10 }), mid = f.m.l + f.iw / 2, sc = function (v) { return Math.abs(v) / max * (f.iw / 2 - 10); };
    var s = '<line x1="' + mid + '" x2="' + mid + '" y1="' + f.m.t + '" y2="' + (f.H - f.m.b) + '" stroke="' + COR.muted + '"/>';
    xs.forEach(function (o, i) {
      var y = f.m.t + i * lh, w = sc(o.gap), neg = o.gap < 0, yc = y + lh / 2;
      var r = rot[i];
      if (r.length === 1) s += '<text x="' + (f.m.l - 10) + '" y="' + (yc + 5) + '" text-anchor="end" font-size="' + fs + '" fill="' + COR.ink + '">' + esc(r[0]) + "</text>";
      else s += '<text x="' + (f.m.l - 10) + '" y="' + (yc - 4) + '" text-anchor="end" font-size="' + fs + '" font-weight="700" fill="' + COR.ink + '">' + esc(r[0]) + "</text>" +
                '<text x="' + (f.m.l - 10) + '" y="' + (yc + 14) + '" text-anchor="end" font-size="' + (fs - 1) + '" fill="' + COR.ink + '">' + esc(r[1]) + "</text>";
      s += '<rect x="' + (neg ? mid - w : mid) + '" y="' + (yc - 9) + '" width="' + w + '" height="18" rx="2" fill="' + (neg ? COR.red : COR.teal) + '"/>';
      s += '<text x="' + (f.W - 6) + '" y="' + (yc + 6) + '" text-anchor="end" font-size="16.5" font-weight="700" fill="' + (neg ? COR.badfg : COR.okfg) + '">' + moeda(o.gap) + "</text>";
    });
    return svg(f, s, "Resultado contra o executivo por OS");
  }
  function renderRelatorioGrupoV1(b) {
    var G = ordenarOSdoGrupo(b.G), t = b.txt || {}, ger = b.nivel === "ger", an = analisarCustos(G), h = [], fig = 0, nc = 0;
    var MN = mapaNomesOS(G.linhasOS);
    function nm(o) { return nomeOS(o.os, o.desc); }
    function xo(txt) { return expandirOSs(txt, MN); }
    function figura(titulo, cap, corpo) { fig++; return '<figure class="rl-fig"><figcaption><b>Figura ' + fig + ".</b> " + esc(titulo) + (cap ? '<span>' + esc(cap) + "</span>" : "") + "</figcaption>" + corpo + "</figure>"; }
    function par(txt) { return xo(txt).split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) { return '<p>' + rico(p) + "</p>"; }).join(""); }
    function cap(n, tit, corpo, cls) { return '<section class="rl-cap' + (cls ? " " + cls : "") + '"><h2><span>' + n + "</span>" + tit + "</h2>" + corpo + "</section>"; }
    function cel(l, v, s2, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s2 + "</span></div>"; }
    var margR = G.FR ? G.resReal / G.FR : null, margE = G.FE ? G.resExec / G.FE : null, k = G.kpi;
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Relatório da ' + (ger ? "Gerência" : "Superintendência") + '</span><span class="rl-per">janeiro a ' + MESF[b.mes] + " de " + b.ano + "</span></div>" +
      "<h1>" + esc(b.nome) + "</h1>" + '<div class="rl-ficha">' + (ger ? "<span>Superintendente: <b>" + esc(b.sup || "–") + "</b></span>" : "") + "<span>OSs elegíveis: <b>" + G.linhasOS.length + "</b></span>" +
      (b.porGer ? "<span>Gerências: <b>" + b.porGer.length + "</b></span>" : "") + (b.semBook && b.semBook.length ? "<span>Sem dados no painel: <b>" + esc(b.semBook.join(", ")) + "</b></span>" : "") + "</div>" +
      (function () { var tr = G.linhasOS.filter(function (o) { return o.trocas && o.trocas.length; }); return tr.length ? '<div class="rl-alerta" style="margin-top:12px"><b>Trocas de responsáveis no ano</b>' + tr.map(function (o) { return esc(o.desc + ": " + o.trocas.join("; ")); }).join("<br>") + "</div>" : ""; })() + "</header>");
    h.push('<section class="rl-nums"><div class="rl-nums-g"><h3>Jan a ' + MES[b.mes] + " · realizado x executivo</h3>" +
      cel("Faturamento", moeda(G.FR), "executivo " + moeda(G.FE), G.FR >= G.FE ? "ok" : "bad") + cel("Resultado", moeda(G.resReal), "executivo " + moeda(G.resExec), G.resReal >= G.resExec ? "ok" : "bad") + cel("Margem", pct(margR), "executivo " + pct(margE), margR >= margE ? "ok" : "bad") +
      '</div><div class="rl-nums-g"><h3>Projeção do ano · real + projetado até dez</h3>' +
      cel("Faturamento", moeda(k.fatAno), "meta " + moeda(k.fatMeta), k.fatAno >= k.fatMeta ? "ok" : "bad") + cel("Resultado", moeda(k.resAno), "meta " + moeda(k.resMeta), k.resAno >= k.resMeta ? "ok" : "bad") +
      cel("Margem", pct(k.fatAno ? k.resAno / k.fatAno : null), "meta " + pct(k.fatMeta ? k.resMeta / k.fatMeta : null), (k.fatAno && k.fatMeta && k.resAno / k.fatAno >= k.resMeta / k.fatMeta) ? "ok" : "bad") + "</div></section>");
    h.push(cap(++nc, "Sumário executivo", '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.sumario) + "</div>" + figura("Resultado do mês, somando as OSs", "barra = realizado (verde acima do executivo, vermelho abaixo) · traço = executivo do mês", chMesGrupo(G.mesAMes)) + "</div>"));
    // ranking / gerencias
    var tabOS = '<div class="rl-tab"><table><thead><tr><th>OS</th>' + (ger ? "<th>Gestor</th>" : "<th>Gerente</th>") + "<th>Faturamento</th><th>x executivo</th><th>Resultado</th><th>Executivo</th><th>Margem</th><th>Perdas</th><th>Potencial</th></tr></thead><tbody>" +
      G.linhasOS.map(function (o) {
        return "<tr><td>" + esc(nm(o)) + "</td><td class=\"rl-cx\">" + esc(ger ? o.gestor : o.ger) + "</td><td>" + moeda(o.FR) + "</td><td>" + (o.FE ? (o.FR >= o.FE ? "+" : "") + fmt((o.FR / o.FE - 1) * 100, 2) + "%" : "–") + '</td><td class="' + (o.res < o.rex ? "neg" : "pos") + '">' + moeda(o.res) + "</td><td>" + moeda(o.rex) + "</td><td>" + pct(o.FR ? o.res / o.FR : null) + "</td><td>" + moeda(o.perda) + "</td><td>" + moeda(o.pot) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    if (ger) h.push(cap(++nc, "Contratos: onde está o resultado", par(t.ranking) + figura("Resultado contra o executivo, por OS", "jan a " + MES[b.mes] + " · vermelho = abaixo do executivo", chGap(G.linhasOS)) + figura("As OSs da gerência", "do pior para o melhor resultado contra o executivo", tabOS)));
    else {
      var tabG = '<div class="rl-tab"><table><thead><tr><th>Gerência</th><th>OSs</th><th>Faturamento</th><th>x executivo</th><th>Resultado</th><th>Executivo</th><th>Margem</th><th>Perdas</th><th>Férias 45+</th><th>Alertas de projeção</th></tr></thead><tbody>' +
        (b.porGer || []).map(function (g) { return "<tr><td>" + esc(g.nome) + "</td><td>" + g.n + "</td><td>" + moeda(g.FR) + "</td><td>" + (g.FE ? (g.FR >= g.FE ? "+" : "") + fmt((g.FR / g.FE - 1) * 100, 2) + "%" : "–") + '</td><td class="' + (g.res < g.rex ? "neg" : "pos") + '">' + moeda(g.res) + "</td><td>" + moeda(g.rex) + "</td><td>" + pct(g.FR ? g.res / g.FR : null) + "</td><td>" + moeda(g.perda) + "</td><td>" + fmt(g.f45) + "</td><td class=\"rl-cx\">" + esc(g.alertas.map(function (c) { return MN[c] || c; }).join(", ") || "–") + "</td></tr>"; }).join("") + "</tbody></table></div>";
      h.push(cap(++nc, "Gerências: onde está o resultado", par(t.gerencias) + figura("As gerências", "da pior para a melhor contra o executivo", tabG) + figura("As OSs que mais pesam", "as 14 piores contra o executivo", chGap(G.linhasOS))));
    }
    // impactos
    var rc = G.receita, pot = G.resReal + rc.perda + rc.sla + rc.nf;
    var tabC = '<div class="rl-tab"><table><thead><tr><th>Conta</th><th>Custou a mais que o executivo ajustado ao faturamento</th><th>OSs que mais contribuíram</th></tr></thead><tbody>' +
      G.contas.filter(function (c) { return c.desvio < 0; }).slice(0, 8).map(function (c) { return "<tr><td>" + esc(String(c.conta).replace(/^\d+\s*-\s*/, "")) + '</td><td class="neg">' + moeda(-c.desvio) + '</td><td class="rl-cx">' + esc(c.oss.filter(function (o) { return o[1] < 0; }).map(function (o) { return (MN[o[0]] || o[0]) + " " + moeda(-o[1]); }).join(" · ")) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    var fPot = figura("Resultado potencial do grupo", "sem perdas, SLA e não faturáveis · margem real " + pct(margR) + " → potencial " + pct(G.FR ? pot / G.FR : null), chPotencial({ res: G.resReal, perda: rc.perda, sla: rc.sla, nf: rc.nf }));
    h.push(cap(++nc, "Impactos: o que tirou resultado e quem causou",
      '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.impactos) + "</div>" + figura("As contas que mais pesaram", "", tabC) + "</div>" +
      (an ? '<div class="rl-duas">' + figura("Ponte da margem do grupo", "pontos percentuais de margem por grupo de custo, somando as OSs", chPonte(an)) + fPot + "</div>" : fPot)));
    // pessoas
    var tabP = '<div class="rl-tab"><table><thead><tr><th>OS</th><th>Efetivo</th><th>Adm./dem. no ano</th><th>HE no mês</th><th>Absenteísmo do ano</th><th>Demissões (turnover)</th><th>Férias 30+</th><th>Férias 45+</th><th>Projeção</th></tr></thead><tbody>' +
      G.linhasOS.map(function (o) { return "<tr><td>" + esc(nm(o)) + "</td><td>" + fmt(o.efet) + "</td><td>" + o.adm + " / " + o.dem + "</td><td>" + (o.he == null ? "–" : fmt(o.he, 2) + "%") + "</td><td>" + pct(o.abs) + "</td><td>" + o.demTurn + "</td><td>" + fmt(o.f30) + (o.ferTot && o.f30 != null ? " (" + fmt(o.f30 / o.ferTot * 100, 2) + "%)" : "") + '</td><td class="' + ((o.f45 || 0) > 0 ? "neg" : "") + '">' + fmt(o.f45) + (o.ferTot && o.f45 != null ? " (" + fmt(o.f45 / o.ferTot * 100, 2) + "%)" : "") + '</td><td class="' + (o.alerta ? "neg" : "") + '">' + (o.alerta ? "corrigir" : "ok") + "</td></tr>"; }).join("") + "</tbody></table></div>";
    var al = G.linhasOS.filter(function (o) { return o.alerta; });
    h.push(cap(++nc, "Pessoas, férias e projeção", (al.length ? '<div class="rl-alerta"><b>Projeção a corrigir em ' + al.length + (al.length > 1 ? " OSs" : " OS") + "</b>" + al.map(function (o) { return esc(nm(o) + ": " + o.alerta[0]); }).join("<br>") + "</div>" : "") + par(t.pessoas) + figura("Pessoas por OS", "férias em pessoas: com 30 dias ou mais de saldo (já têm direito) e com 45 dias ou mais (ponto de atenção), entre parênteses o % das pessoas no contrato (ativos e em férias; afastados e demitidos fora)", tabP)));
    // planos informados pelos gestores, avaliados no book de cada OS
    var comPl = G.linhasOS.filter(function (o) { return o.planos; });
    if (comPl.length || t.planos) {
      var conta = function (o, ef) { return (o.planos || []).filter(function (q) { return ef.indexOf(q.efeito) >= 0; }).length; };
      var tabPl = '<div class="rl-tab"><table><thead><tr><th>OS</th><th>Funcionando</th><th>Parcial</th><th>Sem efeito / piorou</th><th>Sem plano</th><th>Indicadores a trocar o plano</th></tr></thead><tbody>' +
        comPl.map(function (o) { var ruins = (o.planos || []).filter(function (q) { return ["SEM EFEITO", "PIOROU", "SEM PLANO"].indexOf(q.efeito) >= 0; }); return "<tr><td>" + esc(nm(o)) + "</td><td>" + conta(o, ["FUNCIONANDO"]) + "</td><td>" + conta(o, ["PARCIAL"]) + '</td><td class="' + (conta(o, ["SEM EFEITO", "PIOROU"]) ? "neg" : "") + '">' + conta(o, ["SEM EFEITO", "PIOROU"]) + '</td><td class="' + (conta(o, ["SEM PLANO"]) ? "neg" : "") + '">' + conta(o, ["SEM PLANO"]) + '</td><td class="rl-cx">' + esc(ruins.map(function (q) { return q.indicador; }).join(" · ") || "–") + "</td></tr>"; }).join("") + "</tbody></table></div>";
      h.push(cap(++nc, "Planos informados: estão mudando o cenário?", par(t.planos) + (comPl.length ? figura("Planos por OS", "o que o gestor informou nos comentários, cruzado com o parecer do Setor de Performance e com os números dos meses seguintes", tabPl) : "")));
    }
    // alavancas e plano
    h.push(cap(++nc, "Alavancas", '<div class="bk-orcgrid">' + (t.alavancas || []).map(function (o) { return '<div class="bk-orci"><h4>' + esc(o.alavanca || "") + "<span>" + esc(o.valor || "") + "</span></h4><p>" + rico(xo(o.texto || "")) + "</p>" + (o.oss ? '<p class="rl-nota">' + esc(xo(o.oss)) + "</p>" : "") + "</div>"; }).join("") + "</div>"));
    h.push(cap(++nc, "Plano de ação", '<ol class="rl-plano">' + (t.plano || []).map(function (p) { return "<li><b>" + esc(p.acao || "") + "</b>" + (p.efeito ? "<span>" + rico(xo(p.efeito)) + "</span>" : "") + (p.acompanhar || p.oss ? '<em>' + (p.acompanhar ? "Acompanhar: " + esc(xo(p.acompanhar)) : "") + (p.oss ? " · " + esc(xo(p.oss)) : "") + "</em>" : "") + "</li>"; }).join("") + "</ol>"));
    h.push('<div class="bk-fontes">' + NOTA_ENC + 'Dados de todas as OSs elegíveis do acompanhamento, direto do painel (RESULTADOS, RECEITA IDEAL e CTT). ' + NOTA_OSREL + 'Período: janeiro a ' + MESF[b.mes] + ". Textos escritos por IA. Gerado em " + esc(new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (b.por ? " por " + esc(b.por) : "") + ".</div>");
    return '<article class="rl">' + h.join("") + "</article>";
  }

  // 17/11/2026 (usuario): roteiro de cima para baixo, cada assunto num lugar so -- Onde esta, quadro/indicadores,
  // destaques positivos, pontos de atencao por tema, planos (manter/ajustar/trocar/criar), foco do proximo mes
  // e (so na OS) o orcamento. Book antigo (com sumario) continua abrindo no formato v1.
  function renderRelatorioOS(b) { var t0 = b.txt || {}; return t0.situacao ? renderRelatorioOSv3(b) : renderRelatorioOSv1(b); }
  // 18/11/2026: na reuniao as OSs vao em ordem crescente de codigo (M01009, M01010, M01011...)
  function porCodigoOS(a, b) { return String(a || "").localeCompare(String(b || "")); }
  function ordenarOSdoGrupo(G) { return G && G.linhasOS ? Object.assign({}, G, { linhasOS: G.linhasOS.slice().sort(function (x, y) { return porCodigoOS(x.os, y.os); }) }) : G; }
  function renderRelatorioGrupo(b) { var t0 = b.txt || {}; return t0.situacao ? renderRelatorioGrupoV3(b) : renderRelatorioGrupoV1(b); }
  function cardsPositivos(xs, xo) {
    xo = xo || function (s) { return s; };
    if (!xs || !xs.length) return '<p class="rl-nota">Nenhum destaque positivo no período.</p>';
    return '<div class="bk-orcgrid rl-pos">' + xs.map(function (o) { return '<div class="bk-orci"><h4>' + esc(o.titulo || "") + "</h4><p>" + rico(xo(o.texto || "")) + "</p>" + (o.oss ? '<p class="rl-nota">' + esc(xo(o.oss)) + "</p>" : "") + "</div>"; }).join("") + "</div>";
  }
  function renderRelatorioOSv3(b) {
    var S = b.S, k = b.kpi, t = b.txt || {}, c = S.fin || S.custos || {}, an = analisarCustos(c), h = [], fig = 0;
    function figura(titulo, cap, corpo, leg) { fig++; return '<figure class="rl-fig"><figcaption><b>Figura ' + fig + ".</b> " + esc(titulo) + (cap ? '<span>' + esc(cap) + "</span>" : "") + "</figcaption>" + corpo + (leg || "") + "</figure>"; }
    function par(txt) { return String(txt || "").split(/\n\s*\n/).filter(Boolean).map(function (p) { return '<p>' + rico(p.trim()) + "</p>"; }).join(""); }
    function pf(v) { return c.FR ? fmt(v / c.FR * 100, 2) + "%" : "–"; }
    function sub(tit) { return '<h3 class="rl-sub">' + tit + "</h3>"; }
    var mesN = MESF[b.mes];
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Relatório gerencial do contrato</span><span class="rl-per">janeiro a ' + mesN + " de " + b.ano + "</span></div>" +
      '<h1>' + (b.descCtt ? esc(b.desc) : esc(b.rotulo.replace("|", " + ")) + " · " + esc(b.desc)) + "</h1>" +
      '<div class="rl-ficha"><span>' + esc(b.neg || "") + "</span><span>Gestor do contrato: <b>" + esc(txtLinha(b.hist && b.hist.gestor, b.gestor)) + "</b></span><span>Gerente: <b>" + esc(txtLinha(b.hist && b.hist.ger, b.ger)) + "</b></span><span>Superintendente: <b>" + esc(txtLinha(b.hist && b.hist.sup, b.sup)) + "</b></span></div>" +
      (b.semAtiv && b.semAtiv.length ? '<p class="rl-nota">Sem atividade (sem faturamento, custo nem efetivo na folha): <b>' + b.semAtiv.map(function (m) { return MES[m]; }).join(", ") + "</b>. Esses meses não são avaliados.</p>" : "") +
      (b.semTrat && b.semTrat.length ? '<p class="rl-nota">Meses sem tratativa (nenhum comentário do responsável nem parecer do Setor de Performance): <b>' + b.semTrat.map(function (m) { return MES[m]; }).join(", ") + "</b>. Foram avaliados pelos números do sistema; não há justificativa nem plano de ação para eles.</p>" : "") +
      "</header>");
    // 1. onde o contrato esta
    function cel(l, v, s, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s + "</span></div>"; }
    var margR = c.FR ? c.resReal / c.FR : null, margE = c.FE ? c.resExec / c.FE : null;
    var nums = '<div class="rl-nums"><div class="rl-nums-g"><h3>Jan a ' + MES[b.mes] + " · realizado x executivo</h3>" +
      cel("Faturamento", mi(c.FR), "executivo " + mi(c.FE) + (c.FE ? " · " + (c.FR >= c.FE ? "+" : "") + fmt((c.FR / c.FE - 1) * 100, 2) + "%" : ""), c.FR >= c.FE ? "ok" : "bad") +
      cel("Resultado", mi(c.resReal), "executivo " + mi(c.resExec), c.resReal >= c.resExec ? "ok" : "bad") +
      cel("Margem", pct(margR), "executivo " + pct(margE), margR >= margE ? "ok" : "bad") +
      '</div><div class="rl-nums-g"><h3>Projeção do ano · real até ' + MES[b.mes] + " + FCST até dez</h3>" +
      cel("Faturamento", mi(k.fatAno), "meta " + mi(k.fatMeta), k.fatAno >= k.fatMeta ? "ok" : "bad") +
      cel("Resultado", mi(k.resAno), "meta " + mi(k.resMeta), k.resAno >= k.resMeta ? "ok" : "bad") +
      cel("Margem", pct(k.fatAno ? k.resAno / k.fatAno : null), "meta " + pct(k.fatMeta ? k.resMeta / k.fatMeta : null), (k.fatAno && k.fatMeta && k.resAno / k.fatAno >= k.resMeta / k.fatMeta) ? "ok" : "bad") + "</div></div>";
    var pa = S.proj && S.proj.alerta;
    var projBox = pa ? '<div class="rl-alerta"><b>Atenção à projeção de ' + MES[pa.prox] + '</b>' + esc(pa.problemas.join("; ")) + '. Corrija o EFETIVO PR, o HHT PR e o faturamento projetado; sem isso a comparação do próximo mês fica errada.</div>' : "";
    var tendBox = S.regua ? '<h3 class="rl-sub">Tendência do ano: projeção contra a margem prometida</h3>' + reguaHTML(S.regua) : "";
    // 02/12/2026 (Celso/usuario): farol vermelho quando a leitura do gestor pede revisao do executivo; prazo = proximo fechamento
    var exA = b.execAval, farol = exA && exA.classe === "REVISAO" ? '<div class="rl-alerta rl-farol"><b>Farol vermelho · executivo desatualizado</b>Realizado projetado do ano ' + moeda(exA.fat) + " × executivo " + moeda(exA.exec) +
      (exA.desv != null ? " (" + (exA.desv > 0 ? "+" : "−") + fmt(Math.abs(exA.desv) * 100, 2) + "%)" : "") + (exA.motivo ? ". Segundo o gestor: " + esc(exA.motivo) : "") +
      ". Enquanto o executivo não for revisado, a comparação com ele fica distorcida. Prazo para revisar: até o fechamento de " + proxFech(b.mes, b.ano) + ".</div>" : "";
    var idxBox = idxTabelaRL(idxCalc(idxOS(b)), MESF[b.mes]);
    // 05/12/2026 (usuario): resumo e situacao contra o FCST anterior e a meta; a tendencia contra a margem do executivo
    // passa para o capitulo do Orcamento (que segue contra o executivo)
    var OF = b.OF && b.OF.v === 7 && b.blocos ? b.OF : null;
    if (OF) { h.push(resumoOSHTML(b)); nums = numsOSFcst(OF, b.mes, cel); }
    else if (S.resumo) h.push(resumoHTML(S.resumo, t.cobrar || "", "", b.ano));
    h.push('<section class="rl-cap"><h2><span>1</span>Onde o contrato está</h2>' + farol + nums + idxBox + par(t.situacao) + projBox + (OF ? "" : tendBox) + "</section>");
    // 2. indicadores mes a mes
    h.push('<section class="rl-cap"><h2><span>2</span>Indicadores mês a mês</h2><div class="rl-tab"><table><thead><tr><th>Indicador</th><th>Situação em ' + MES[b.mes] + '</th><th>Jan → ' + MES[b.mes] + '</th><th>Valores do mês</th></tr></thead><tbody>' +
      indsOrd(b.inds).map(function (x) { return "<tr><td>#" + x.id + " " + esc(x.nome) + '</td><td><span class="bk-pill ' + x.st + '">' + esc(x.pill) + "</span></td><td>" + stripHtml(x.strip) + '</td><td class="rl-cx">' + esc(x.val || "") + "</td></tr>"; }).join("") +
      '</tbody></table><p class="rl-nota">Todos os meses avaliados pelos números do sistema, com ou sem comentário.</p></div>' +
      // 16/12/2026 (usuario): o quadro dos Redutores da Meritocracia, que so aparecia na Gerencia, tambem no book da OS
      '<div class="pa pa-embed">' + paRedutores(b) + "</div></section>");
    // 3. destaques positivos
    h.push('<section class="rl-cap"><h2><span>3</span>Destaques positivos: o que manter</h2>' + cardsPositivos(t.positivos) + "</section>");
    // 4. pontos de atencao
    var p4 = "";
    // 23/11/2026: o diagnostico integrado vem antes de receita e custos (book antigo sem o texto mostra so os quadros)
    var DG = (S.rh && S.rh.efetPR) ? diagEfetivo(S) : null;   // 07/12/2026: contra o FCST anterior e o PR (executivo fora)
    if (DG) p4 += sub("Diagnóstico: efetivo, faturamento e custo, contra o FCST anterior") + par(t.diagnostico) + diagHTML(DG, figura, MES[b.mes]);
    var rc = c.receita, r2 = par(t.receita);
    if (rc && c.FR) {
      var perda = rc.perdaRI != null ? rc.perdaRI : rc.perdaPR, pot = c.resReal + (perda || 0) + (rc.sla || 0) + (rc.nf || 0);
      var zerado = !perda && !rc.sla && !rc.nf && !rc.dil && !rc.perdaPR;
      if (zerado) r2 += '<p class="rl-nota rl-nota-caixa">Sem perdas de receita, descontos de SLA, recursos não faturáveis ou diluídos registrados de janeiro a ' + MES[b.mes] + " (Receita Ideal e PR).</p>";
      else r2 += '<div class="rl-duas">' + figura("Resultado potencial: o que o contrato entregaria sem perdas, SLA e não faturáveis", "jan a " + MES[b.mes] + " · margem real " + pct(margR) + " → potencial " + pct(pot / c.FR),
        chPotencial({ res: c.resReal, perda: perda, sla: rc.sla, nf: rc.nf })) + figura("Os efeitos sobre o resultado", "valor de janeiro a " + MES[b.mes] + " e peso sobre o faturamento",
        '<div class="rl-tab rl-tab-txt2"><table><thead><tr><th>Efeito</th><th>Natureza</th><th>Valor</th><th>% do faturamento</th></tr></thead><tbody>' +
        "<tr><td>Perdas de receita" + (rc.perdaRI != null ? " (Receita Ideal)" : " (PR)") + "</td><td>faturamento que não entrou por recurso indisponível</td><td>" + moeda(perda || 0) + "</td><td>" + pf(perda || 0) + "</td></tr>" +
        "<tr><td>Descontos de SLA</td><td>desconto contratual direto no faturamento</td><td>" + moeda(rc.sla || 0) + "</td><td>" + pf(rc.sla || 0) + "</td></tr>" +
        "<tr><td>Recursos não faturáveis</td><td>custo de quem não gera faturamento</td><td>" + moeda(rc.nf || 0) + "</td><td>" + pf(rc.nf || 0) + "</td></tr>" +
        (rc.dil != null ? "<tr><td>Recursos diluídos <i>(informativo)</i></td><td>custo de quem fica diluído nos serviços; não entra no resultado potencial</td><td>" + moeda(rc.dil || 0) + "</td><td>" + pf(rc.dil || 0) + "</td></tr>" : "") +
        "</tbody></table>" + (rc.perdaRI != null ? '<p class="rl-nota">Conferência: perda pela Receita Ideal ' + moeda(rc.perdaRI) + " · pela PR " + moeda(rc.perdaPR) + ".</p>" : "") + "</div>") + "</div>";
    }
    if (S.ri) r2 += figura("De onde vem a perda de receita", "por mês, maiores motivos do período (Receita Ideal)", chMotivos(S.meses, S.ri),
      '<div class="bk-leg">' + S.ri.top.map(function (x, i) { return '<span><i style="background:' + CORES_MOTIVO[i] + '"></i>' + esc(x[0].charAt(0) + x[0].slice(1).toLowerCase()) + " · " + moeda(x[1].reduce(function (a, v) { return a + v; }, 0)) + "</span>"; }).join("") + "</div>");
    if ((S.anos && S.anos.length) || S.assert) r2 += '<div class="rl-duas">' + (S.anos && S.anos.length ? figura("Perda de receita por ano (PR)", "valor e % sobre o faturamento do período", chAnos(S.anos)) : "") +
      (S.assert ? figura("Assertividade do FCST do resultado", "diferença de margem real x FCST do mês anterior (p.p.) e % de meses assertivos no ano", chAssert(S.meses, S.assert)) : "") + "</div>";
    p4 += sub("Receita: o que entrou, o que se perdeu e o que custou sem faturar") + r2;
    var XP = b.pauta, PM = XP && XP.ponteMes && !XP.ponteMes.vazio ? comValores(XP.ponteMes, XP.kMes, null) : null, PA = XP && XP.ponteAnoFc && !XP.ponteAnoFc.vazio ? comValores(XP.ponteAnoFc, XP.kAno, XP.kMes) : null;
    if (an && (PM || PA)) {
      // 07/12/2026 (usuario): contas e ponte da margem contra o FCST anterior -- mes (realizado x FCST do mes anterior) e ano (realizado + projetado x FCST anterior do ano)
      var mN = MES[b.mes], prF = c.promessa, fo1 = c.folha;
      var tcM = tabContasFc(PM, "Realizado · " + mN, "FCST anterior · " + mN), tcA = tabContasFc(PA, "Realizado + projetado · ano " + b.ano, "FCST anterior · ano " + b.ano);
      var fContasF = (tcM ? figura("As contas que mais descolaram no mês · " + mN, "realizado × FCST anterior (o FCST feito no mês anterior para " + mN + ")", tcM) : "") +
        (tcA ? figura("As contas que mais descolaram no ano · " + b.ano, "realizado até " + mN + " + projetado × FCST anterior do ano", tcA) : "") + (tcM || tcA ? NOTA_CONTAS_FC : "");
      var tgM = tabGruposFc(PM, "Realizado · " + mN, "FCST anterior · " + mN), tgA = tabGruposFc(PA, "Realizado + projetado · ano " + b.ano, "FCST anterior · ano " + b.ano);
      var fValF = (tgM ? figura("O mês em valores · " + mN, "faturamento, custo por grupo e resultado: realizado × FCST anterior (o FCST feito no mês anterior para " + mN + ")", tgM) : "") +
        (tgA ? figura("O ano em valores · " + b.ano, "faturamento, custo por grupo e resultado do ano inteiro: realizado até " + mN + " + projetado até dez × FCST anterior do ano", tgA) : "") + (tgM || tgA ? NOTA_VAL_FC : "");
      var fPonteF = (PM ? figura("Ponte da margem do mês · " + mN, "do FCST anterior ao realizado: pontos de margem que cada grupo de custo tirou (vermelho) ou devolveu (verde)", chPonteFc(PM, "Margem FCST anterior", "Margem realizada", "Ponte da margem do mês")) : "") +
        (PA ? figura("Ponte da margem do ano · " + b.ano, "do FCST anterior do ano ao realizado + projetado, por grupo de custo", chPonteFc(PA, "Margem FCST anterior", "Margem realizada + projetada", "Ponte da margem do ano"))
          : '<p class="rl-nota">A ponte do ano contra o FCST anterior aparece quando o book desta OS for gerado de novo.</p>');
      var fPromF = prF && prF.meses && prF.meses.length ? figura("O que os FCSTs prometeram e o que foi entregue no ano", "soma, de " + MES[prF.meses[0]] + " a " + MES[prF.meses[prF.meses.length - 1]] + ", do resultado previsto no FCST do mês anterior x o realizado, por grupo", chPromessa(prF)) : "";
      p4 += sub("Custos e margem: o custo acompanhou o FCST anterior?") +
        '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.custos) + "</div><div>" + fContasF + "</div></div>" +
        fValF + fPonteF + fPromF +
        (fo1 ? figura("Custo provocado por demissão", "por mês · azul = conta de rescisões (aviso indenizado, 13º e férias de rescisão) · laranja = encargos rescisórios (multa de 40% e FGTS de rescisão) · acima, as demissões do mês", chResc(S.meses, fo1, S.rh)) : "") +
        tabelaCoerencia(S, b, figura);
    }
    else if (an) {
      var tab = '<div class="rl-tab"><table><thead><tr><th>Conta</th><th>Real jan–' + MES[b.mes] + '</th><th>Orçado</th><th>Executivo ajustado ao faturamento</th><th>Desvio</th></tr></thead><tbody>' +
        an.contas.slice(0, 10).map(function (x) {
          return "<tr><td>" + esc(String(x.conta).replace(/^\d+\s*-\s*/, "")) + "</td><td>" + moeda(Math.abs(x.real)) + "</td><td>" + (!x.exec ? "não orçado" : moeda(Math.abs(x.exec))) + "</td><td>" + moeda(Math.abs(x.prop)) +
            '</td><td class="' + (x.desvio < 0 ? "neg" : "pos") + '">' + moeda(x.desvio) + "</td></tr>";
        }).join("") + "</tbody></table><p class=\"rl-nota\">Executivo ajustado = executivo × (faturamento real ÷ faturamento executivo): o que a conta poderia ter custado com o volume que de fato foi faturado. Desvio negativo = custou mais que o executivo ajustado.</p></div>";
      var pr = c.promessa, fContas = figura("As contas que mais descolaram do faturamento", "", tab);
      var fPonte = figura("Ponte da margem: do orçado ao realizado", "pontos de margem que cada grupo de custo tirou (vermelho) ou devolveu (verde), jan a " + MES[b.mes], chPonte(an));
      var fProm = pr && pr.meses && pr.meses.length ? figura("O que os FCSTs prometeram e o que foi entregue no ano", "soma, de " + MES[pr.meses[0]] + " a " + MES[pr.meses[pr.meses.length - 1]] + ", do resultado previsto no FCST do mês anterior x o realizado, por grupo", chPromessa(pr)) : "";
      var fo0 = c.folha;
      p4 += sub("Custos e margem: o custo acompanhou o faturamento e o efetivo?") +
        '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.custos) + "</div>" + fContas + "</div>" +
        fPonte + fProm +
        (fo0 ? figura("Custo provocado por demissão", "por mês · azul = conta de rescisões (aviso indenizado, 13º e férias de rescisão) · laranja = encargos rescisórios (multa de 40% e FGTS de rescisão) · acima, as demissões do mês", chResc(S.meses, fo0, S.rh)) : "") +
        tabelaCoerencia(S, b, figura);
    }
    p4 += sub("Pessoas: quadro, horas, ausências e férias") + par(t.pessoas) +
      '<div class="rl-duas">' + figura("Efetivo e movimentação", "efetivo da folha; admissões e demissões do mês", chMov(S.meses, S.rh)) + figura("Horas e hora extra", "% de HE e HHT realizado (mil h)", chHHT(S.meses, S.rh)) + "</div>" +
      figura("Acúmulo de férias e transferências", "posição de hoje, em pessoas (ativos e em férias)", quadroFerias(S.rh));
    var g5 = (S.sat && (S.sat.length || S.satMeta != null)) ? '<div class="rl-lado">' + figura("Satisfação do cliente por pesquisa", "barra = resultado · traço = meta do ano", chSat(S.sat, S.satMeta, b.ano)) + "</div>" : "";
    p4 += sub("Segurança, cliente e contrato") + '<div class="rl-flex">' + g5 + '<div class="rl-txt">' + par(t.ssma) + "</div></div>";
    h.push('<section class="rl-cap"><h2><span>4</span>Pontos de atenção: o que precisa melhorar</h2>' + p4 + "</section>");
    // 5. planos
    var EF = { "FUNCIONANDO": "ok", "PARCIAL": "na", "AGUARDANDO": "na", "SEM EFEITO": "bad", "PIOROU": "bad", "SEM PLANO": "bad", "NÃO SE APLICA": "na" };
    var pls = t.planos || [];
    h.push('<section class="rl-cap"><h2><span>5</span>Planos de ação: manter, ajustar, trocar ou criar</h2>' + (pls.length ?
      '<p class="rl-nota">O que o responsável informou nos comentários, confrontado com a apuração real dos meses seguintes. A situação do plano é calculada pelo app.</p><div class="rl-tab rl-tab-txt"><table><colgroup><col style="width:13%"><col style="width:24%"><col style="width:10%"><col style="width:31%"><col style="width:22%"></colgroup><thead><tr><th>Indicador</th><th>O que o responsável informou</th><th>Situação</th><th>Evidência</th><th>Decisão</th></tr></thead><tbody>' +
      pls.map(function (q) { var ef = String(q.efeito || "").toUpperCase().trim(); return "<tr><td>" + esc(q.indicador || "") + '</td><td class="rl-cx">' + esc(q.acao || "") + (q.desde ? "<br><i>desde " + esc(q.desde) + "</i>" : "") + '</td><td><span class="bk-pill ' + (EF[ef] || "na") + '">' + esc(ef || "–") + '</span></td><td class="rl-cx">' + rico(q.texto || "") + '</td><td class="rl-cx">' + rico(q.recomendacao || "") + "</td></tr>"; }).join("") + "</tbody></table></div>"
      : '<p class="rl-nota">Todos os indicadores atenderam no ano.</p>') + "</section>");
    // 6. foco
    h.push('<section class="rl-cap"><h2><span>6</span>Foco do próximo mês</h2><ol class="rl-plano">' + (t.plano || []).map(function (p) {
      return "<li><b>" + esc(p.acao || "") + "</b>" + (p.efeito ? "<span>" + rico(p.efeito) + "</span>" : "") + (p.acompanhar ? '<em>Acompanhar: ' + esc(p.acompanhar) + "</em>" : "") + "</li>";
    }).join("") + "</ol></section>");
    // 7. orcamento
    h.push('<section class="rl-cap rl-orc"><h2><span>7</span>Para o orçamento</h2>' + (t.parecerOrcamento ? '<p class="rl-veredito">' + rico(t.parecerOrcamento) + "</p>" : "") + orcTabela(S.orc, t.orcamento) + (OF ? tendBox : "") + "</section>");
    h.push('<div class="bk-fontes">' + NOTA_ENC + 'Fontes: RESULTADOS (contábil real, executivo e FCST por conta; lançamentos da folha no contábil; folha, ponto, cadastro, rescisões, transferências, férias, perdas e satisfação), RECEITA IDEAL (perdas por motivo, não faturáveis, diluídos e SLA) e ATA_COMENTARIO. Números calculados a partir dessas fontes; textos escritos por IA. Gerado em ' +
      esc(new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (b.por ? " por " + esc(b.por) : "") + ".</div>");
    return '<article class="rl">' + h.join("") + "</article>";
  }
  // 05/12/2026: numeros da OS contra o FCST anterior (mes e ano) e a meta da OS
  function numsOSFcst(S, m, cel) {
    var T = S.T, mt = S.meta, mg = function (r, f) { return pct(f ? r / f : null); }, mesN = MESF[m];
    // 07/12/2026 (usuario): meta so como referencia (sem diferenca e sem farol), como o executivo
    var cMeta = !mt ? "" : cel("Meta da OS (referência)", moeda(mt.r), "margem " + mg(mt.r, mt.f) + (S.ativa ? "" : " · OS " + esc(String(S.st || "encerrada").toLowerCase()) + ", fora da apuração"), "");
    return '<div class="rl-nums" style="grid-template-columns:1fr"><div class="rl-nums-g"><h3>' + esc(mesN.charAt(0).toUpperCase() + mesN.slice(1)) + " · realizado x FCST anterior</h3>" +
      cel("Faturamento", moeda(T.fm), "FCST " + moeda(T.fmp), T.fm >= T.fmp ? "ok" : "bad") + cel("Resultado", moeda(T.rm), "FCST " + moeda(T.rmp), T.rm >= T.rmp ? "ok" : "bad") + cel("Margem", mg(T.rm, T.fm), "FCST " + mg(T.rmp, T.fmp), "") +
      '</div><div class="rl-nums-g"><h3>Ano · realizado + projetado até dez</h3>' +
      cel("Resultado do ano", moeda(T.ra), (S.semFc ? "OS nova, sem FCST anterior" : "FCST anterior " + moeda(T.rp)) + " · margem " + mg(T.ra, T.fa), S.semFc ? "" : (T.ra >= T.rp ? "ok" : "bad")) + cMeta +
      (S.ct ? cel("Resultado do contrato", moeda(S.ct.rT), "todos os anos · margem " + mg(S.ct.rT, S.ct.fT), S.ct.rT >= 0 ? "ok" : "bad") : "") + "</div></div>";
  }
  // 04/12/2026: superintendencia contra o FCST anterior (mes e ano) e a meta do superintendente
  function numsSuperFcst(S, m, cel) {
    var T = S.T, O = T.op, mt = S.meta, mg = function (r, f) { return pct(f ? r / f : null); }, mesN = MESF[m];
    return '<div class="rl-nums" style="grid-template-columns:1fr"><div class="rl-nums-g"><h3>' + esc(mesN.charAt(0).toUpperCase() + mesN.slice(1)) + " · realizado x FCST anterior</h3>" +
      cel("Faturamento", moeda(T.fm), "FCST " + moeda(T.fmp), T.fm >= T.fmp ? "ok" : "bad") + cel("Resultado", moeda(T.rm), "FCST " + moeda(T.rmp), T.rm >= T.rmp ? "ok" : "bad") + cel("Margem", mg(T.rm, T.fm), "FCST " + mg(T.rmp, T.fmp), "") +
      '</div><div class="rl-nums-g"><h3>Ano · realizado + projetado até dez</h3>' +
      cel("Resultado total", moeda(T.ra), "FCST anterior " + moeda(T.rp) + " · margem " + mg(T.ra, T.fa), T.ra >= T.rp ? "ok" : "bad") +
      (mt ? cel("Meta (referência)", moeda(mt.r), "OSs ativas e atuais · margem " + mg(mt.r, mt.f), "") : "") +
      (T.enc ? cel("OSs encerradas", moeda(T.enc.ra), "incluídas no total · faturamento " + moeda(T.enc.fa), "") : "") + "</div></div>";
  }
  function quadroGerFcst(S, m, figura) {
    var dif = function (v) { return '<td class="' + (v < 0 ? "neg" : v > 0 ? "pos" : "") + '">' + (v > 0 ? "+" : "") + moeda(v) + "</td>"; };
    // encerradas: so as que pesam (ano >= 100 mil ou mes >= 50 mil); as demais numa linha so
    var xs = (S.its || []).filter(function (i) { return !i.enc || Math.abs(i.ra) >= 100000 || Math.abs(i.rm) >= 50000; }).sort(function (a, b) { return a.dA - b.dA; });
    var rs = (S.its || []).filter(function (i) { return xs.indexOf(i) < 0 && (Math.abs(i.ra) >= 1000 || Math.abs(i.rm) >= 1000); });
    if (!xs.length && !rs.length) return "";
    var cM = function (v) { return '<td class="' + (v < 0 ? "neg" : v > 0 ? "pos" : "") + '">'; };
    var linR = "";
    if (rs.length) { var e = { rm: 0, dM: 0, ra: 0, dA: 0 }; rs.forEach(function (i) { e.rm += i.rm; e.dM += i.dM; e.ra += i.ra; e.dA += i.dA; });
      linR = '<tr><td style="min-width:190px">Outras ' + rs.length + " OSs encerradas <small>(valores pequenos)</small></td>" + "<td>" + moeda(e.rm) + "</td>" + dif(e.dM) + "<td>" + moeda(e.ra) + "</td>" + dif(e.dA) + "<td>–</td></tr>"; }
    return figura("As OSs da gerência", "mês e ano contra o FCST anterior · meta da OS só como referência · da maior queda no ano contra o FCST à maior alta",
      '<div class="rl-tab"><table><thead><tr><th>OS</th><th>' + MES[m] + " real</th><th>" + MES[m] + " x FCST</th><th>Ano</th><th>Ano x FCST</th><th>Meta da OS (referência)</th></tr></thead><tbody>" +
      xs.map(function (i) { return '<tr><td style="min-width:190px">' + esc(i.nome) + (i.enc ? " <small>(encerrada)</small>" : "") + (i.ct ? "<br><small>contrato " + moeda(i.ct.rT) + "</small>" : "") + "</td>" + "<td>" + moeda(i.rm) + "</td>" + dif(i.dM) + "<td>" + moeda(i.ra) + "</td>" + dif(i.dA) + "<td>" + (i.metaR != null ? moeda(i.metaR) : "–") + "</td></tr>"; }).join("") + linR + "</tbody></table>" +
      '<p class="rl-nota">A meta da OS e a do gerente' + (S.meta ? " (OSs ativas e atuais, " + moeda(S.meta.r) + ")" : "") + " aparecem só como referência, fora da comparação; as encerradas aparecem marcadas. Contrato = todos os anos do contrato, quando ele atravessa o ano.</p></div>");
  }
  function quadroSuperFcst(S, m, figura, MN, porGer, semGer) {
    var dif = function (v) { return '<td class="' + (v < 0 ? "neg" : "pos") + '">' + (v > 0 ? "+" : "") + moeda(v) + "</td>"; };
    function tab(cab, linhas, nota) { return '<div class="rl-tab"><table><thead><tr>' + cab.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + linhas.join("") + "</tbody></table>" + (nota ? '<p class="rl-nota">' + nota + "</p>" : "") + "</div>"; }
    var gA = S.ger.filter(function (g) { return g.nOS; }), gE = S.ger.filter(function (g) { return !g.nOS; });
    var lin = gA.map(function (g) {
      return "<tr><td>" + esc(g.nome) + "</td><td>" + g.nOS + '</td><td class="' + (g.A.rm < g.A.rmp ? "neg" : "pos") + '">' + moeda(g.A.rm) + "</td><td>" + moeda(g.A.rmp) + '</td><td class="' + (g.A.ra < g.A.rp ? "neg" : "pos") + '">' + moeda(g.A.ra) + "</td><td>" + moeda(g.A.rp) + "</td>" + dif(g.A.dA) + "<td>" + moeda(g.op.ra) + "</td><td>" + (g.enc && Math.abs(g.enc.ra) >= 1000 ? moeda(g.enc.ra) : "–") + "</td></tr>"; });
    if (gE.length) { var e = { rm: 0, rmp: 0, ra: 0, rp: 0 }; gE.forEach(function (g) { e.rm += g.A.rm; e.rmp += g.A.rmp; e.ra += g.A.ra; e.rp += g.A.rp; });
      if (Math.abs(e.ra) >= 1000 || Math.abs(e.rm) >= 1000) lin.push("<tr><td>OSs encerradas de outras gerências</td><td>–</td><td>" + moeda(e.rm) + "</td><td>" + moeda(e.rmp) + "</td><td>" + moeda(e.ra) + "</td><td>" + moeda(e.rp) + "</td>" + dif(e.ra - e.rp) + "<td>–</td><td>" + moeda(e.ra) + "</td></tr>"); }
    var h = semGer ? "" : figura("As gerências", "mês e ano contra o FCST anterior; gerência = Gerente Regional da CTT da OS",
      tab(["Gerência", "OSs ativas", MES[m] + " real", MES[m] + " FCST", "Ano (total)", "FCST anterior", "Ano x FCST", "Resultado das OSs ativas", "Encerradas"], lin,
        (S.meta ? "Meta do superintendente (OSs ativas e atuais) " + moeda(S.meta.r) + ", só como referência, fora da comparação. " : "") + "Perdas, férias e alertas de projeção estão em Pontos de atenção."));
    // 07/12/2026 (usuario): a figura "Contra a meta: as OSs que mais pesaram" saiu (meta so como referencia)
    var vf = S.vf, lf = vf.top.concat(vf.confirmar.filter(function (c) { return !vf.top.some(function (x) { return x.os === c.os; }); }));
    if (lf.length) h += figura("Contra o FCST anterior: as OSs que mais mudaram", "ano " + moeda(S.T.ra) + " contra " + moeda(S.T.rp) + " (" + (S.T.dA > 0 ? "+" : "") + moeda(S.T.dA) + ")",
      tab(["OS", "Resultado do ano", "FCST anterior", "Diferença", MES[m] + " x FCST", "Projeção x FCST"], lf.map(function (i) {
        var nota = vf.confirmar.some(function (c) { return c.os === i.os; }) ? (i.dM < 0 ? " · confirmar a recuperação" : " · confirmar o corte da projeção") : (i.semFc ? " · OS nova" : i.enc ? " · encerrada" : "");
        return "<tr><td>" + esc(i.nome) + esc(nota) + "</td><td>" + moeda(i.ra) + "</td><td>" + moeda(i.ra - i.dA) + "</td>" + dif(i.dA) + dif(i.dM) + dif(i.dR) + "</tr>";
      })));
    if (S.novas.length) h += figura("OSs novas (não estavam no FCST anterior)", "somam " + moeda(S.nv.ra) + " de resultado e " + moeda(S.nv.fa) + " de faturamento no ano",
      tab(["OS", "Estágio · início", "Faturamento de " + MES[m], "Resultado de " + MES[m], "Faturamento do ano", "Resultado do ano"], S.novas.map(function (x) {
        return "<tr><td>" + esc(x.nome) + (x.mobiliz ? "<br><small>em mobilização: o custo entra antes do faturamento</small>" : "") + (x.negDepois ? "<br><small>projeção negativa mesmo faturando: cobrar quando vira positiva</small>" : "") + "</td><td>" + esc((x.est || "–") + (x.ini ? " · " + x.ini.split("-").reverse().join("/") : "")) + "</td><td>" + moeda(x.fm) + "</td><td>" + moeda(x.rm) + "</td><td>" + moeda(x.fa) + '</td><td class="' + (x.ra < 0 ? "neg" : "pos") + '">' + moeda(x.ra) + "</td></tr>";
      })));
    return h;
  }
  function renderRelatorioGrupoV3(b) {
    var G = ordenarOSdoGrupo(b.G), t = b.txt || {}, ger = b.nivel === "ger", an = analisarCustos(G), h = [], fig = 0, nc = 0;
    var MN = mapaNomesOS(G.linhasOS);
    function nm(o) { return nomeOS(o.os, o.desc); }
    function xo(txt) { return expandirOSs(txt, MN); }
    function figura(titulo, cap, corpo) { fig++; return '<figure class="rl-fig"><figcaption><b>Figura ' + fig + ".</b> " + esc(titulo) + (cap ? '<span>' + esc(cap) + "</span>" : "") + "</figcaption>" + corpo + "</figure>"; }
    function par(txt) { return xo(txt).split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) { return '<p>' + rico(p) + "</p>"; }).join(""); }
    function cap(n, tit, corpo, cls) { return '<section class="rl-cap' + (cls ? " " + cls : "") + '"><h2><span>' + n + "</span>" + tit + "</h2>" + corpo + "</section>"; }
    function sub(tit) { return '<h3 class="rl-sub">' + tit + "</h3>"; }
    function cel(l, v, s2, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s2 + "</span></div>"; }
    var margR = G.FR ? G.resReal / G.FR : null, margE = G.FE ? G.resExec / G.FE : null, k = G.kpi;
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Relatório da ' + (ger ? "Gerência" : "Superintendência") + '</span><span class="rl-per">janeiro a ' + MESF[b.mes] + " de " + b.ano + "</span></div>" +
      "<h1>" + esc(b.nome) + "</h1>" + '<div class="rl-ficha">' + (ger ? "<span>Superintendente: <b>" + esc(b.sup || "–") + "</b></span>" : "") + "<span>OSs elegíveis: <b>" + G.linhasOS.length + "</b></span>" +
      (b.porGer ? "<span>Gerências: <b>" + b.porGer.length + "</b></span>" : "") + (b.semBook && b.semBook.length ? "<span>Sem dados no painel: <b>" + esc(b.semBook.join(", ")) + "</b></span>" : "") + "</div>" +
      (function () { var tr = G.linhasOS.filter(function (o) { return o.trocas && o.trocas.length; }); return tr.length ? '<div class="rl-alerta" style="margin-top:12px"><b>Trocas de responsáveis no ano</b>' + tr.map(function (o) { return esc(o.desc + ": " + o.trocas.join("; ")); }).join("<br>") + "</div>" : ""; })() + "</header>");
    // 1. onde esta
    var nums = '<div class="rl-nums"><div class="rl-nums-g"><h3>Jan a ' + MES[b.mes] + " · realizado x executivo</h3>" +
      cel("Faturamento", moeda(G.FR), "executivo " + moeda(G.FE), G.FR >= G.FE ? "ok" : "bad") + cel("Resultado", moeda(G.resReal), "executivo " + moeda(G.resExec), G.resReal >= G.resExec ? "ok" : "bad") + cel("Margem", pct(margR), "executivo " + pct(margE), margR >= margE ? "ok" : "bad") +
      '</div><div class="rl-nums-g"><h3>Projeção do ano · real + projetado até dez</h3>' +
      cel("Faturamento", moeda(k.fatAno), "meta " + moeda(k.fatMeta), k.fatAno >= k.fatMeta ? "ok" : "bad") + cel("Resultado", moeda(k.resAno), "meta " + moeda(k.resMeta), k.resAno >= k.resMeta ? "ok" : "bad") +
      cel("Margem", pct(k.fatAno ? k.resAno / k.fatAno : null), "meta " + pct(k.fatMeta ? k.resMeta / k.fatMeta : null), (k.fatAno && k.fatMeta && k.resAno / k.fatAno >= k.resMeta / k.fatMeta) ? "ok" : "bad") + "</div></div>";
    var idxG = idxSoma(G.linhasOS.map(function (o) {
      var e = (o.mm || []).filter(function (x) { return x[0] === b.mes; })[0];
      return { mes: e && e.length > 6 ? { fr: e[1], rr: e[2], fp: e[6], rp: e[5] } : {}, ano: { fr: o.fatAno, rr: o.resAno, fp: o.fatMeta, rp: o.resMeta } };
    }));
    var semMesG = !G.linhasOS.some(function (o) { return (o.mm || []).some(function (x) { return x.length > 6; }); });
    var SF = b.SF && b.SF.v === 6 ? b.SF : null;
    if (SF) nums = numsSuperFcst(SF, b.mes, cel);
    nums += idxTabelaRL(idxCalc(idxG), MESF[b.mes], semMesG ? "o índice do mês aparece quando o book do grupo for gerado de novo" : "sem FCST anterior para comparar");
    if (SF) h.push(cap(++nc, ger ? "Onde a gerência está" : "Onde a superintendência está", nums + '<div class="rl-txt">' + par(t.situacao) + "</div>"));
    else h.push(cap(++nc, ger ? "Onde a gerência está" : "Onde a superintendência está", nums + '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.situacao) + "</div>" + figura("Resultado do mês, somando as OSs", "barra = realizado (verde acima do executivo, vermelho abaixo) · traço = executivo do mês", chMesGrupo(G.mesAMes)) + "</div>"));
    // 2. quadro
    var tabOS = '<div class="rl-tab"><table><thead><tr><th>OS</th>' + (ger ? "<th>Gestor</th>" : "<th>Gerente</th>") + "<th>Faturamento</th><th>x executivo</th><th>Resultado</th><th>Executivo</th><th>Margem</th><th>Perdas</th><th>Potencial</th></tr></thead><tbody>" +
      G.linhasOS.map(function (o) {
        return "<tr><td>" + esc(nm(o)) + "</td><td class=\"rl-cx\">" + esc(ger ? o.gestor : o.ger) + "</td><td>" + moeda(o.FR) + "</td><td>" + (o.FE ? (o.FR >= o.FE ? "+" : "") + fmt((o.FR / o.FE - 1) * 100, 2) + "%" : "–") + '</td><td class="' + (o.res < o.rex ? "neg" : "pos") + '">' + moeda(o.res) + "</td><td>" + moeda(o.rex) + "</td><td>" + pct(o.FR ? o.res / o.FR : null) + "</td><td>" + moeda(o.perda) + "</td><td>" + moeda(o.pot) + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    if (ger && SF) h.push(cap(++nc, "Quadro dos contratos", par(t.quadro) + quadroGerFcst(SF, b.mes, figura) + quadroSuperFcst(SF, b.mes, figura, MN, null, true)));
    else if (ger) h.push(cap(++nc, "Quadro dos contratos", par(t.quadro) + figura("Resultado contra o executivo, por OS", "jan a " + MES[b.mes] + " · vermelho = abaixo do executivo", chGap(G.linhasOS)) + figura("As OSs da gerência", "do pior para o melhor resultado contra o executivo", tabOS)));
    else {
      var tabG = '<div class="rl-tab"><table><thead><tr><th>Gerência</th><th>OSs</th><th>Faturamento</th><th>x executivo</th><th>Resultado</th><th>Executivo</th><th>Margem</th><th>Perdas</th><th>Férias 45+</th><th>Alertas de projeção</th></tr></thead><tbody>' +
        (b.porGer || []).map(function (g) { return "<tr><td>" + esc(g.nome) + "</td><td>" + g.n + "</td><td>" + moeda(g.FR) + "</td><td>" + (g.FE ? (g.FR >= g.FE ? "+" : "") + fmt((g.FR / g.FE - 1) * 100, 2) + "%" : "–") + '</td><td class="' + (g.res < g.rex ? "neg" : "pos") + '">' + moeda(g.res) + "</td><td>" + moeda(g.rex) + "</td><td>" + pct(g.FR ? g.res / g.FR : null) + "</td><td>" + moeda(g.perda) + "</td><td>" + fmt(g.f45) + "</td><td class=\"rl-cx\">" + esc(g.alertas.map(function (c) { return MN[c] || c; }).join(", ") || "–") + "</td></tr>"; }).join("") + "</tbody></table></div>";
      if (SF) h.push(cap(++nc, "Quadro das gerências", par(t.quadro) + quadroSuperFcst(SF, b.mes, figura, MN, b.porGer)));
      else h.push(cap(++nc, "Quadro das gerências", par(t.quadro) + figura("As gerências", "da pior para a melhor contra o executivo", tabG) + figura("As OSs que mais pesam", "as 14 piores contra o executivo", chGap(G.linhasOS))));
    }
    // 3. positivos
    h.push(cap(++nc, "Destaques positivos: o que manter", cardsPositivos(t.positivos, xo)));
    // 4. pontos de atencao
    var rc = G.receita, pot = G.resReal + rc.perda + rc.sla + rc.nf, p4 = "";
    // 23/11/2026: diagnostico integrado do grupo (somas das OSs) antes de receita e custos
    if (G.diag || (G.linhasOS || []).some(function (o) { return o.dg; })) {
      var GD = G.diag || somarDiag(G.linhasOS.map(function (o) { return o.dg; }));
      var linD = G.linhasOS.map(function (o) { return { nome: nm(o), d: o.dg }; });
      p4 += sub("Diagnóstico: efetivo, faturamento e custo, contra o FCST anterior") + par(t.diagnostico) +
        (GD.n ? '<div class="rl-duas">' + figura("De onde vem a diferença de resultado contra o FCST anterior", "jan a " + MES[b.mes] + " · cada mês contra o seu FCST anterior · soma das OSs", chDiag(GD.RE, GD, GD.RR, "Resultado FCST anterior")) +
          (GD.mes && GD.mes.n ? figura("O mês contra o FCST anterior", MESF[b.mes] + " · soma das OSs com FCST", chDiag(GD.mes.rf, { vol: GD.mes.vol, dFat: GD.mes.dFat, dCus: GD.mes.dCus, resto: GD.mes.resto || 0 }, GD.mes.res, "Resultado no FCST")) : "") + "</div>" : "") +
        figura("Por OS: efetivo e as três parcelas da diferença", "jan a " + MES[b.mes] + " e o mês, contra o FCST anterior e o PR", tabelaDiagGrupo(linD, "OS"));
    }
    var fPot = figura("Resultado potencial do grupo", "sem perdas, SLA e não faturáveis · margem real " + pct(margR) + " → potencial " + pct(G.FR ? pot / G.FR : null), chPotencial({ res: G.resReal, perda: rc.perda, sla: rc.sla, nf: rc.nf }));
    p4 += sub("Receita: perdas, SLA e não faturáveis") + '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.receita) + "</div>" + fPot + "</div>";
    var GPM = G.ponteMesFc && !G.ponteMesFc.vazio ? G.ponteMesFc : null, GPA = G.ponteAnoFc && !G.ponteAnoFc.vazio ? G.ponteAnoFc : null;
    if (GPM || GPA) {
      // 07/12/2026 (usuario): contas e ponte da margem do grupo contra o FCST anterior (mes e ano), somando as OSs; executivo fora
      var tabCG = function (P, colR, colB) {
        return '<div class="rl-tab"><table><thead><tr><th>Conta</th><th>' + colR + "</th><th>" + colB + "</th><th>Diferença no resultado</th>" + thSplit(P) + "<th>OSs que mais contribuíram</th></tr></thead><tbody>" +
          P.contas.slice(0, 10).map(function (x) { return "<tr><td>" + esc(String(x[0]).replace(/^\d+\s*-\s*/, "")) + "</td><td>" + moeda(Math.abs(x[1])) + "</td><td>" + moeda(Math.abs(x[2])) + '</td><td class="' + (x[3] < 0 ? "neg" : "pos") + '">' + moeda(x[3]) + "</td>" + tdsSplit(P, x) + '<td class="rl-cx">' + esc((x[5] || []).map(function (o) { return (MN[o[0]] || o[0]) + " " + moeda(o[1]); }).join(" · ") || "–") + "</td></tr>"; }).join("") + "</tbody></table></div>" + notaSplit(P);
      };
      var parc = function (P) { return P.nOS < P.nTot ? " · " + P.nOS + " de " + P.nTot + " OSs (as demais aparecem quando o book da OS for gerado de novo)" : ""; };
      p4 += sub("Custos e margem: o custo acompanhou o FCST anterior?") + '<div class="rl-txt">' + par(t.custos) + "</div>" +
        (GPM ? figura("As contas que mais descolaram no mês · " + MES[b.mes], "realizado × FCST anterior, somando as OSs" + parc(GPM), tabCG(GPM, "Realizado · " + MES[b.mes], "FCST anterior · " + MES[b.mes])) : "") +
        (GPA ? figura("As contas que mais descolaram no ano · " + b.ano, "realizado até " + MES[b.mes] + " + projetado × FCST anterior do ano, somando as OSs" + parc(GPA), tabCG(GPA, "Realizado + projetado · ano " + b.ano, "FCST anterior · ano " + b.ano)) : "") + NOTA_CONTAS_FC +
        (GPM && GPM.CR != null ? figura("O mês em valores · " + MES[b.mes], "faturamento, custo por grupo e resultado: realizado × FCST anterior, somando as OSs" + parc(GPM), tabGruposFc(GPM, "Realizado · " + MES[b.mes], "FCST anterior · " + MES[b.mes])) : "") +
        (GPA && GPA.CR != null ? figura("O ano em valores · " + b.ano, "ano inteiro: realizado até " + MES[b.mes] + " + projetado até dez × FCST anterior do ano, somando as OSs" + parc(GPA), tabGruposFc(GPA, "Realizado + projetado · ano " + b.ano, "FCST anterior · ano " + b.ano)) : "") + (GPM || GPA ? NOTA_VAL_FC : "") +
        (GPM ? figura("Ponte da margem do mês · " + MES[b.mes], "do FCST anterior ao realizado, por grupo de custo, somando as OSs", chPonteFc(GPM, "Margem FCST anterior", "Margem realizada", "Ponte da margem do mês")) : "") +
        (GPA ? figura("Ponte da margem do ano · " + b.ano, "do FCST anterior do ano ao realizado + projetado, por grupo de custo, somando as OSs", chPonteFc(GPA, "Margem FCST anterior", "Margem realizada + projetada", "Ponte da margem do ano")) : "");
    } else {
    var tabC = '<div class="rl-tab"><table><thead><tr><th>Conta</th><th>Custou a mais que o executivo ajustado ao faturamento</th><th>OSs que mais contribuíram</th></tr></thead><tbody>' +
      G.contas.filter(function (c) { return c.desvio < 0; }).slice(0, 8).map(function (c) { return "<tr><td>" + esc(String(c.conta).replace(/^\d+\s*-\s*/, "")) + '</td><td class="neg">' + moeda(-c.desvio) + '</td><td class="rl-cx">' + esc(c.oss.filter(function (o) { return o[1] < 0; }).map(function (o) { return (MN[o[0]] || o[0]) + " " + moeda(-o[1]); }).join(" · ")) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    p4 += sub("Custos e margem") + '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.custos) + "</div>" + figura("As contas que mais pesaram", "", tabC) + "</div>" +
      (an ? figura("Ponte da margem do grupo", "pontos percentuais de margem por grupo de custo, somando as OSs", chPonte(an)) : "");
    }
    var tabP = '<div class="rl-tab"><table><thead><tr><th>OS</th><th>Efetivo</th><th>Adm./dem. no ano</th><th>HE no mês</th><th>Absenteísmo do ano</th><th>Demissões (turnover)</th><th>Férias 30+</th><th>Férias 45+</th><th>Projeção</th></tr></thead><tbody>' +
      G.linhasOS.map(function (o) { return "<tr><td>" + esc(nm(o)) + "</td><td>" + fmt(o.efet) + "</td><td>" + o.adm + " / " + o.dem + "</td><td>" + (o.he == null ? "–" : fmt(o.he, 2) + "%") + "</td><td>" + pct(o.abs) + "</td><td>" + o.demTurn + "</td><td>" + fmt(o.f30) + (o.ferTot && o.f30 != null ? " (" + fmt(o.f30 / o.ferTot * 100, 2) + "%)" : "") + '</td><td class="' + ((o.f45 || 0) > 0 ? "neg" : "") + '">' + fmt(o.f45) + (o.ferTot && o.f45 != null ? " (" + fmt(o.f45 / o.ferTot * 100, 2) + "%)" : "") + '</td><td class="' + (o.alerta ? "neg" : "") + '">' + (o.alerta ? "corrigir" : "ok") + "</td></tr>"; }).join("") + "</tbody></table></div>";
    var al = G.linhasOS.filter(function (o) { return o.alerta; });
    p4 += sub("Pessoas, férias e projeção") + (al.length ? '<div class="rl-alerta"><b>Projeção a corrigir em ' + al.length + (al.length > 1 ? " OSs" : " OS") + "</b>" + al.map(function (o) { return esc(nm(o) + ": " + o.alerta[0]); }).join("<br>") + "</div>" : "") + par(t.pessoas) +
      figura("Pessoas por OS", "férias em pessoas: com 30 dias ou mais de saldo (já têm direito) e com 45 dias ou mais (ponto de atenção), entre parênteses o % das pessoas no contrato (ativos e em férias; afastados e demitidos fora)", tabP);
    h.push(cap(++nc, "Pontos de atenção: o que precisa melhorar", p4));
    // 5. planos
    var comPl = G.linhasOS.filter(function (o) { return o.planos; });
    var conta = function (o, ef) { return (o.planos || []).filter(function (q) { return ef.indexOf(q.efeito) >= 0; }).length; };
    var tabPl = comPl.length ? '<div class="rl-tab"><table><thead><tr><th>OS</th><th>Funcionando</th><th>Parcial</th><th>Sem efeito / piorou</th><th>Sem plano</th><th>Indicadores a trocar ou criar o plano</th></tr></thead><tbody>' +
      comPl.map(function (o) { var ruins = (o.planos || []).filter(function (q) { return ["SEM EFEITO", "PIOROU", "SEM PLANO"].indexOf(q.efeito) >= 0; }); return "<tr><td>" + esc(nm(o)) + "</td><td>" + conta(o, ["FUNCIONANDO"]) + "</td><td>" + conta(o, ["PARCIAL"]) + '</td><td class="' + (conta(o, ["SEM EFEITO", "PIOROU"]) ? "neg" : "") + '">' + conta(o, ["SEM EFEITO", "PIOROU"]) + '</td><td class="' + (conta(o, ["SEM PLANO"]) ? "neg" : "") + '">' + conta(o, ["SEM PLANO"]) + '</td><td class="rl-cx">' + esc(ruins.map(function (q) { return q.indicador; }).join(" · ") || "–") + "</td></tr>"; }).join("") + "</tbody></table></div>" : "";
    var semAval = G.linhasOS.filter(function (o) { return !o.planos; }).map(nm);
    h.push(cap(++nc, "Planos de ação: manter, ajustar, trocar ou criar", par(t.planos) + (tabPl ? figura("Planos por OS", "o que o gestor informou nos comentários, cruzado com os números dos meses seguintes (situação calculada pelo app)", tabPl) : "") +
      (semAval.length ? '<p class="rl-nota">Sem book da OS no mês (planos não avaliados): ' + esc(semAval.join(", ")) + ".</p>" : "")));
    // 6. foco
    if (ger && b.orcOS && b.orcOS.length) h.push(cap(++nc, "Para o orçamento · por OS",
      (b.orcReg && b.orcReg.length ? '<p class="rl-veredito"><b>Na gerência como um todo:</b> ' + b.orcReg.map(function (r) { return esc(r.tema) + " em " + r.n + " de " + r.de + " OSs"; }).join("; ") + ". Quando se repete em várias OSs da mesma gerência, é característica da região e o Orçamento precisa considerar no preço.</p>" : "") +
      '<table class="bk-orct"><thead><tr><th>OS</th><th>Pontos para o Orçamento (real × referência)</th></tr></thead><tbody>' +
      b.orcOS.map(function (o) { return "<tr><td><b>" + esc(o.nome) + "</b></td><td>" + o.f.map(function (x) { return esc(x.tema) + ' <span class="rl-nota">(' + esc(x.valor) + ", " + (x.tipo === "gestao" ? "gestão" : "orçamento") + ")</span>"; }).join("; ") + "</td></tr>"; }).join("") +
      "</tbody></table>"));
    h.push(cap(++nc, "Foco do próximo mês", '<ol class="rl-plano">' + (t.plano || []).map(function (p) { return "<li><b>" + esc(p.acao || "") + "</b>" + (p.efeito ? "<span>" + rico(xo(p.efeito)) + "</span>" : "") + (p.acompanhar || p.oss ? '<em>' + (p.acompanhar ? "Acompanhar: " + esc(xo(p.acompanhar)) : "") + (p.oss ? " · " + esc(xo(p.oss)) : "") + "</em>" : "") + "</li>"; }).join("") + "</ol>"));
    h.push('<div class="bk-fontes">' + NOTA_ENC + 'Dados de todas as OSs elegíveis do acompanhamento, direto do painel (RESULTADOS, RECEITA IDEAL e CTT). ' + NOTA_OSREL + 'Período: janeiro a ' + MESF[b.mes] + ". Textos escritos por IA. Gerado em " + esc(new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (b.por ? " por " + esc(b.por) : "") + ".</div>");
    if (b.blocos || b.resumo) h.splice(1, 0, resumoGrupoHTML(b));
    return '<article class="rl">' + h.join("") + "</article>";
  }

  // ------------------------------------------------------------------ Pauta da reuniao (Gerencia / Superintendencia)
  // 17/11/2026 (usuario): a reuniao mensal e OS a OS; a regional fica no fim. Tudo sem encargos financeiros.
  // Le os books das OSs do MES DO FILTRO. Cobranca so com registro no mes, pela regra de cada indicador; acoes no fim
  // de cada OS, sempre com o dado. Valores: FCST anterior (mes e acumulado = arquivo FCST do mes), realizado projetado
  // (BASE CONSOLIDADA), contrato (CD) e ponte da margem por conta -- vindos do fluxo (linhas T1/T2/T3/K).
  // ponte da margem por grupo de custo: linhas {nivel, sub, conta, desc, r, b} -> realizado (r) x base (b)
  function ponteGrupos(rows) {
    var isFat = function (x) { return /^3\.1\.1\.[15]/.test(x.sub) || x.conta === "31131006" || x.conta === "31131010"; };
    var FR = 0, FB = 0, TR = 0, TB = 0;
    rows.forEach(function (x) { TR += x.r; TB += x.b; if (isFat(x)) { FR += x.r; FB += x.b; } });
    if (!FR || !FB) return { vazio: !FR ? "fat" : "base" };
    var G = {};
    rows.filter(function (x) { return !isFat(x); }).forEach(function (x) {
      var g = grpK(x), o = G[g] = G[g] || { g: g, pp: 0, r: 0, b: 0, contas: [] };
      var pp = (x.r / FR - x.b / FB) * 100;
      o.pp += pp; o.r += x.r; o.b += x.b; o.contas.push([x.desc, pp, x.r - x.b * FR / FB, x.r - x.b, x.r, x.b]);
    });
    // 07/12/2026 (usuario): alem da diferenca, o valor do custo (realizado/projetado e FCST anterior) por grupo e por conta
    var grupos = Object.keys(G).map(function (q) { return G[q]; }).sort(function (a, b) { return Math.abs(b.pp) - Math.abs(a.pp); })
      .map(function (g) { return { g: g.g, pp: g.pp, r: Math.round(g.r), b: Math.round(g.b), top: g.contas.filter(function (c) { return Math.abs(c[1]) >= 0.05; }).sort(function (a, b) { return Math.abs(b[1]) - Math.abs(a[1]); }).slice(0, 4).map(function (c) { return [c[0], c[1], Math.round(c[2]), Math.round(c[3]), Math.round(c[4]), Math.round(c[5])]; }) }; });
    var contas = rows.filter(function (x) { return !isFat(x) && Math.abs(x.r - x.b) >= 1000; }).sort(function (a, b) { return Math.abs(b.r - b.b) - Math.abs(a.r - a.b); }).slice(0, 12)
      .map(function (x) { return [x.desc, Math.round(x.r), Math.round(x.b), Math.round(x.r - x.b), (x.r / FR - x.b / FB) * 100]; });
    return { FR: FR, FB: FB, TR: TR, TB: TB, CR: Math.round(TR - FR), CB: Math.round(TB - FB), mR: TR / FR * 100, mB: TB / FB * 100, grupos: grupos, contas: contas };
  }
  // 07/12/2026 (usuario): no ano, cada conta separa a diferenca do mes e a revisao dos meses seguintes. Quando o FCST novo
  // repete nov-dez do anterior, a diferenca do ano e so a do mes (caso M03500/out: salarios 53.794 no mes e no ano).
  function isFatK(x) { return /^3\.1\.1\.[15]/.test(x.sub) || x.conta === "31131006" || x.conta === "31131010"; }
  function grpK(x) { return /^3\./.test(x.nivel) ? "3.1.1. DEDUCOES DA RECEITA" : x.nivel; }
  function anexarSplit(PA, rowsMes, mes) {
    if (!PA || PA.vazio || !rowsMes || !(mes >= 1 && mes < 12)) return PA;
    var c = {}, g = {}, f = 0, t = 0;
    rowsMes.forEach(function (x) { var d = (+x.r || 0) - (+x.b || 0); if (isFatK(x)) f += d; else { c[x.desc] = (c[x.desc] || 0) + d; g[grpK(x)] = (g[grpK(x)] || 0) + d; t += d; } });
    var u = {}; Object.keys(c).forEach(function (k) { if (Math.abs(c[k]) >= 0.5) u[k] = Math.round(c[k]); });
    var ug = {}; Object.keys(g).forEach(function (k) { ug[k] = Math.round(g[k]); });
    PA.sp = { m: mes, fat: Math.round(f), c: u, g: ug, cus: Math.round(t) };
    return PA;
  }
  // book gravado antes de 07/12 22h: a ponte nao tinha o valor do custo por grupo; refaz pelas linhas por conta guardadas no book
  function linK(ls) { return (ls || []).map(function (l) { return { nivel: l[0], sub: l[1], conta: l[2], desc: l[3], r: +l[4] || 0, b: +l[5] || 0 }; }); }
  function comValores(P, lsAno, lsMes) {
    if (!P || P.vazio) return P;
    var N = P;
    if (P.CR == null && lsAno && lsAno.length) { var R = ponteGrupos(linK(lsAno)); if (!R.vazio) { R.sp = P.sp; if (P.nOS != null) { R.nOS = P.nOS; R.nTot = P.nTot; } N = R; } }
    if (N.sp && !N.sp.g && lsMes && lsMes.length) anexarSplit(N, linK(lsMes), N.sp.m);
    return N;
  }
  // diferenca do grupo / do custo total no ano separada em [mes, revisao dos meses seguintes]
  function splitGrupo(P, g, vAno) { if (!P || !P.sp || !P.sp.g) return null; var dm = P.sp.g[g] || 0, r = Math.round(vAno) - dm; return [dm, Math.abs(r) <= 2 ? 0 : r]; }
  function splitCusto(P) { if (!P || !P.sp || P.sp.cus == null) return null; var dm = P.sp.cus, r = Math.round(P.CR - P.CB) - dm; return [dm, Math.abs(r) <= 2 ? 0 : r]; }
  function restoNome(m) { return m === 11 ? MES[12] : MES[m + 1] + "–" + MES[12]; }
  // diferenca da conta no ano separada em [mes, revisao dos meses seguintes]; null sem os dados do mes
  function splitConta(PA, desc, vAno) { if (!PA || !PA.sp) return null; var dm = PA.sp.c[desc] || 0, r = Math.round(vAno) - dm; return [dm, Math.abs(r) <= 2 ? 0 : r]; }
  function splitFat(PA) { if (!PA || !PA.sp) return null; var dm = PA.sp.fat || 0, r = Math.round(PA.FR - PA.FB) - dm; return [dm, Math.abs(r) <= 2 ? 0 : r]; }
  // 07/12/2026 (usuario): custos e margem do book contra o FCST anterior (mes e ano); o executivo fica so como referencia
  function chPonteFc(P, rotBase, rotReal, tit) {
    var gs = P.grupos.filter(function (x) { return Math.abs(x.pp) >= 0.15; }).map(function (x) { return { nome: x.g.replace(/^[\d.]+\s*/, ""), pp: x.pp }; });
    var resto = P.grupos.filter(function (x) { return Math.abs(x.pp) < 0.15; }).reduce(function (s, x) { return s + x.pp; }, 0);
    if (Math.abs(resto) >= 0.01) gs.push({ nome: "Demais", pp: resto });
    return cascata([{ nome: rotBase, v: P.mB, tipo: "base" }].concat(gs.map(function (x) { return { nome: x.nome, v: x.pp, tipo: "passo" }; })).concat([{ nome: rotReal, v: P.mR, tipo: "base" }]),
      { fBase: function (v) { return fmt(v, 2) + "%"; }, fPasso: function (v) { return fmt(v, 2); }, dEixo: 1, titulo: tit || "Ponte da margem" });
  }
  function tdSplit(v) { return '<td class="' + (Math.round(v) < 0 ? "neg" : Math.round(v) > 0 ? "pos" : "") + '">' + (Math.round(v) === 0 ? "sem revisão" : moeda(v)) + "</td>"; }
  function thSplit(P) { return P && P.sp ? "<th>· em " + MES[P.sp.m] + "</th><th>· revisão " + restoNome(P.sp.m) + "</th>" : ""; }
  function tdsSplit(P, x) { var s = splitConta(P, x[0], x[3]); return s ? '<td class="' + (s[0] < 0 ? "neg" : s[0] > 0 ? "pos" : "") + '">' + moeda(s[0]) + "</td>" + tdSplit(s[1]) : ""; }
  function tabContasFc(P, colR, colB) {
    if (!P || P.vazio || !(P.contas || []).length) return "";
    return '<div class="rl-tab"><table><thead><tr><th>Conta</th><th>' + colR + "</th><th>" + colB + "</th><th>Diferença no resultado</th>" + thSplit(P) + "<th>Pontos de margem</th></tr></thead><tbody>" +
      P.contas.slice(0, 10).map(function (x) {
        return "<tr><td>" + esc(String(x[0]).replace(/^\d+\s*-\s*/, "")) + "</td><td>" + moeda(Math.abs(x[1])) + "</td><td>" + moeda(Math.abs(x[2])) + '</td><td class="' + (x[3] < 0 ? "neg" : "pos") + '">' + moeda(x[3]) + "</td>" + tdsSplit(P, x) + "<td>" + (x[4] > 0 ? "+" : x[4] < 0 ? "−" : "") + fmt(Math.abs(x[4]), 2) + " p.p.</td></tr>";
      }).join("") + "</tbody></table></div>" + notaSplit(P);
  }
  // 07/12/2026 (usuario): o ano em valores -- faturamento, custo por grupo, custo total e resultado, realizado (+ projetado)
  // x FCST anterior, com a diferenca; so a diferenca dava a impressao de que o ano era o mes
  function tdDif(v) { return '<td class="' + (Math.round(v) < 0 ? "neg" : Math.round(v) > 0 ? "pos" : "") + '">' + moeda(v) + "</td>"; }
  function tabGruposFc(P, colR, colB) {
    if (!P || P.vazio || P.CR == null) return "";
    var sp = !!(P.sp && P.sp.g), vazio = sp ? "<td></td><td></td>" : "";
    var tdS = function (s) { return s ? tdDif(s[0]) + tdSplit(s[1]) : vazio; };
    var pp = function (v) { var z = Math.abs(v) < 0.005; return '<td class="' + (!z && v < 0 ? "neg" : "") + '">' + (z ? "" : v > 0 ? "+" : "−") + fmt(Math.abs(v), 2) + " p.p.</td>"; };
    var gs = P.grupos.slice().sort(function (a, b) { return Math.abs(b.r - b.b) - Math.abs(a.r - a.b); });
    var tdV = function (v, neg) { return '<td class="' + (neg ? "neg" : "") + '"><b>' + v + "</b></td>"; };
    var lin = "<tr><td><b>Faturamento</b></td>" + tdV(moeda(P.FR), P.FR < 0) + tdV(moeda(P.FB), P.FB < 0) + tdDif(P.FR - P.FB) + tdS(splitFat(P)) + "<td></td></tr>" +
      gs.map(function (g) { return "<tr><td>" + esc(g.g.replace(/^[\d.]+\s*/, "")) + "</td><td>" + moeda(Math.abs(g.r)) + "</td><td>" + moeda(Math.abs(g.b)) + "</td>" + tdDif(g.r - g.b) + tdS(splitGrupo(P, g.g, g.r - g.b)) + pp(g.pp) + "</tr>"; }).join("") +
      "<tr><td><b>Custo total</b></td>" + tdV(moeda(Math.abs(P.CR))) + tdV(moeda(Math.abs(P.CB))) + tdDif(P.CR - P.CB) + tdS(splitCusto(P)) + pp(P.mR - P.mB) + "</tr>" +
      "<tr><td><b>Resultado</b></td>" + tdV(moeda(P.TR), P.TR < 0) + tdV(moeda(P.TB), P.TB < 0) + tdDif(P.TR - P.TB) + vazio + "<td></td></tr>" +
      "<tr><td><b>Margem</b></td>" + tdV(fmt(P.mR, 2) + "%", P.mR < 0) + tdV(fmt(P.mB, 2) + "%", P.mB < 0) + pp(P.mR - P.mB) + vazio + "<td></td></tr>";
    return '<div class="rl-tab"><table><thead><tr><th>' + (/ano/i.test(colR) ? "Ano" : "Mês") + "</th><th>" + colR + "</th><th>" + colB + "</th><th>Diferença no resultado</th>" + (sp ? "<th>· em " + MES[P.sp.m] + "</th><th>· revisão " + restoNome(P.sp.m) + "</th>" : "") + "<th>Pontos de margem</th></tr></thead><tbody>" + lin + "</tbody></table></div>";
  }
  function notaSplit(P) {
    if (!P || !P.sp) return "";
    var sf = splitFat(P), r = restoNome(P.sp.m), m = MES[P.sp.m];
    return '<p class="rl-nota">Ano = diferença de ' + m + " (realizado × FCST anterior do mês) + revisão de " + r + " (FCST novo × FCST anterior nesses meses). Sem revisão, a diferença do ano é a mesma de " + m + "." +
      (sf ? " Faturamento: " + m + " " + moeda(sf[0]) + "; revisão de " + r + " " + (Math.round(sf[1]) === 0 ? "sem revisão" : moeda(sf[1])) + "." : "") + "</p>";
  }
  var NOTA_VAL_FC = '<p class="rl-nota">Custo em valor absoluto; faturamento, resultado e as diferenças com sinal. Diferença no resultado: negativo = tirou resultado (faturou menos ou custou mais que o FCST anterior), positivo = deu resultado. O ano soma o realizado de janeiro até o mês e o projetado até dezembro (BASE CONSOLIDADA), contra o ano inteiro do FCST anterior. Sem encargos financeiros.</p>';
  var NOTA_CONTAS_FC = '<p class="rl-nota">Custo em valor absoluto. Diferença no resultado = custo realizado − custo do FCST anterior: negativo = custou mais que o FCST anterior (tirou resultado), positivo = custou menos. Pontos de margem = peso da conta no faturamento do FCST anterior menos o peso no realizado. Executivo só como referência, fora da comparação. Sem encargos financeiros.</p>';
  function montarPauta(P, custos, mes) {
    if (!P || !P.t1) return null;
    var tp = String(P.t1.c || "");
    // ano: contas do ano inteiro (BASE CONSOLIDADA) x executivo do ano -- o fluxo devolve sempre o ano em K
    var pAno = ponteGrupos(P.k.map(function (x) { return { nivel: x.nivel, sub: x.sub, conta: x.conta, desc: x.desc, r: x.r, b: x.e }; }));
    // 07/12/2026 (usuario): o comparativo do ano e contra o FCST anterior do ano (K.f = [_mCOMP ANO - FCST ANTERIOR]); executivo so referencia
    var temFcAno = P.k.some(function (x) { return x.f != null; });
    var rAnoFc = temFcAno ? P.k.map(function (x) { return { nivel: x.nivel, sub: x.sub, conta: x.conta, desc: x.desc, r: x.r, b: +x.f || 0 }; }) : null;
    var pAnoFc = rAnoFc ? ponteGrupos(rAnoFc) : null;
    // mes: contas do mes do filtro, realizado x FCST anterior (consulta de custos do book)
    var rMes = (custos || []).filter(function (x) { return +x.MesNo === +mes; }).map(function (x) {
      var dsc = String(x["C.Contabil - Descricao"] || ""); return { nivel: String(x["Nível"] || ""), sub: String(x["Sub Nível I"] || ""), conta: dsc.split(" ")[0], desc: dsc, r: +x.r || 0, b: +x.f || 0 }; });
    var pMes = ponteGrupos(rMes);
    anexarSplit(pAnoFc, rMes, +mes);
    // 07/12/2026: linhas por conta guardadas no book da OS para a gerencia/superintendencia somar (ponte e contas contra o FCST anterior)
    var cpt = function (rows) { return rows ? rows.filter(function (x) { return Math.abs(x.r) + Math.abs(x.b) >= 1; }).map(function (x) { return [x.nivel, x.sub, x.conta, x.desc, Math.round(x.r), Math.round(x.b)]; }) : null; };
    return { tp: tp, fatAno: P.t1.r, resAno: P.t1.e, fatFcAc: P.t1.f, resFcAc: P.t1.g,
      ct: P.t2 ? { fatR: P.t2.r, resR: P.t2.e, fatE: P.t2.f, resE: P.t2.g } : null,
      ind: P.t3 ? { mes: P.t3.r, ac: P.t3.e, custo: P.t3.f, meta: P.t3.g } : null,
      ponteMes: pMes, ponteAno: pAno, ponteAnoFc: pAnoFc, ponteAnoOk: P.kAno === true, kMes: cpt(rMes), kAno: cpt(rAnoFc) };
  }
  var PA_LIM_EXEC = 0.20;
  function paRs(v) { return v == null || !isFinite(v) ? "–" : (Math.round(v) < 0 ? "R$ (" + fmt(Math.abs(v), 0) + ")" : "R$ " + fmt(Math.abs(v), 0)); }
  function paPc(v) { return v == null || !isFinite(v) ? "–" : fmt(v * 100, 2) + "%"; }
  function paPp(v) { return v == null || !isFinite(v) ? "–" : (v >= 0 ? "+" : "−") + fmt(Math.abs(v * 100), 2) + " p.p."; }
  function paMg(r, f) { return f ? r / f : null; }
  function paDif(a, b) { return a == null || b == null ? null : a - b; }
  function paNeg(v) { return /^R\$ \(|^−|^-/.test(v) ? " pa-neg" : ""; }
  function paLista(linhas, cab) {
    var n3 = linhas.some(function (l) { return l.length > 2; });
    return '<table class="pa-std' + (n3 ? " pa-t4" : "") + '"><colgroup><col class="pa-cn"><col class="pa-clab"><col>' + (n3 ? '<col class="pa-c3">' : "") + "</colgroup>" +
      (cab ? "<thead><tr><th></th>" + cab.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead>" : "") + "<tbody>" +
      linhas.map(function (l, i) { return '<tr><td class="pa-num">' + (i + 1) + '</td><td class="pa-lab">' + l[0] + "</td><td>" + l[1] + "</td>" + (n3 ? "<td>" + (l[2] || "") + "</td>" : "") + "</tr>"; }).join("") + "</tbody></table>";
  }
  function paGrade(tit, sub, cab, linhas, gaps) {
    return '<div class="pa-col"><h4>' + tit + '</h4><p class="pa-sub">' + sub + '</p><table class="pa-gr"><thead><tr><th></th>' + cab.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" +
      linhas.map(function (l) { return '<tr><td class="pa-l">' + l[0] + "</td>" + l.slice(1).map(function (v, i) { return '<td class="' + (i === 0 ? "pa-rl" : i === 1 ? "pa-fc" : "pa-ex") + paNeg(v) + '">' + v + "</td>"; }).join("") + "</tr>"; }).join("") +
      '</tbody></table><div class="pa-gap">' + gaps.map(function (g) { return "<div><span>" + g[0] + '</span><b class="' + (g[1] == null ? "" : g[1] < 0 ? "pa-neg" : "pa-pos") + '">' + (g[2] === "rs" ? paRsSin(g[1]) : paPp(g[1])) + "</b></div>"; }).join("") + "</div></div>";
  }
  function paRsSin(v) { return v == null ? "–" : (Math.round(v) > 0 ? "+" : Math.round(v) < 0 ? "−" : "") + paRs(Math.abs(v)); }
  // 07/12/2026 (usuario): a pauta usa os MESMOS numeros do Resumo para a RPCO (d.OF, gravado pelo book da OS):
  // mes = realizado x FCST anterior; ano = realizado + projetado x FCST anterior x meta da OS. Sem executivo e sem acumulado.
  function paOF(d) { var o = d && d.OF; return o && o.v >= 7 && o.T ? o : null; }
  function paValAno(d, id) {
    var o = paOF(d); if (!o || (id !== 1 && id !== 2)) return null;
    var T = o.T, M = o.meta, f = id === 1;
    var real = f ? T.fa : T.ra, fc = f ? T.fp : T.rp, mt = M ? (f ? M.f : M.r) : null;
    return "ano (realizado + projetado) " + paRs(real) + " × FCST anterior " + paRs(fc) + " (" + paRsSin(real - fc) + ")" +
      (mt != null ? " · × meta da OS " + paRs(mt) + " (" + paRsSin(real - mt) + ")" : " · OS sem meta no cadastro") +
      (!f && T.fa ? " · margem " + paPc(T.ra / T.fa) + (M && M.f ? " × meta " + paPc(M.r / M.f) : "") : "");
  }
  function paSemAtiv(d) { if (d.semAtiv) return d.semAtiv; var s = []; for (var m = 1; m <= d.mes; m++) if (!mesComAtividade(d.S, m)) s.push(m); return s; }
  function paCartao(d) {
    var f = d.S.fin || {}, k = d.kpi || {}, m = d.mes, X = d.pauta || {}, fcm = (f.fc || []).filter(function (x) { return x.m === m; })[0] || {};
    var fatM = d.S.rh.fat[m - 1], resM = d.S.rh.res[m - 1], arq = "FCST" + (m < 10 ? "0" : "") + m;
    var c1 = paGrade("Resultado do mês · " + MES[m], "FCST anterior = o FCST feito no mês anterior para " + MES[m] + " (base da assertividade)", ["Realizado", "FCST anterior", "Executivo"],
      [["Faturamento", paRs(fatM), paRs(fcm.fatFc), paRs(fcm.fatEx)], ["Resultado", paRs(resM), paRs(fcm.resFc), paRs(fcm.resEx)], ["Margem", paPc(paMg(resM, fatM)), paPc(paMg(fcm.resFc, fcm.fatFc)), paPc(paMg(fcm.resEx, fcm.fatEx))]],
      [["Realizado − FCST anterior", paDif(paMg(resM, fatM), paMg(fcm.resFc, fcm.fatFc))], ["Realizado − executivo", paDif(paMg(resM, fatM), paMg(fcm.resEx, fcm.fatEx))]]);
    var c2 = paGrade("Resultado acumulado · jan–" + MES[m], "FCST anterior = arquivo " + arq + ", de jan a " + MES[m], ["Realizado", "FCST anterior", "Executivo"],
      [["Faturamento", paRs(f.FR), paRs(X.fatFcAc), paRs(f.FE)], ["Resultado", paRs(f.resReal), paRs(X.resFcAc), paRs(f.resExec)], ["Margem", paPc(paMg(f.resReal, f.FR)), paPc(paMg(X.resFcAc, X.fatFcAc)), paPc(paMg(f.resExec, f.FE))]],
      [["Realizado − FCST anterior", paDif(paMg(f.resReal, f.FR), paMg(X.resFcAc, X.fatFcAc))], ["Realizado − executivo", paDif(paMg(f.resReal, f.FR), paMg(f.resExec, f.FE))]]);
    var c3 = paGrade("Projeção do ano" + (d.ano ? " · " + d.ano : ""), "Faturamento Ano e Resultado Ano da BASE CONSOLIDADA (realizado + projetado até dez)", ["Realizado até " + MES[m], "Realizado projetado", "Executivo"],
      [["Faturamento", paRs(f.FR), paRs(X.fatAno), paRs(k.fatMeta)], ["Resultado", paRs(f.resReal), paRs(X.resAno), paRs(k.resMeta)], ["Margem", paPc(paMg(f.resReal, f.FR)), paPc(paMg(X.resAno, X.fatAno)), paPc(paMg(k.resMeta, k.fatMeta))]],
      [["Realizado projetado − executivo", paDif(paMg(X.resAno, X.fatAno), paMg(k.resMeta, k.fatMeta))]]);
    var ct = X.ct, c4 = X.tp === "CD" && ct ? paGrade("Resultado do contrato · início ao fim", "BASE CONSOLIDADA e EXECUTIVO do contrato, sem corte de ano · sem encargos financeiros", ["Realizado projetado", "Executivo", ""],
      [["Faturamento", paRs(ct.fatR), paRs(ct.fatE), ""], ["Resultado", paRs(ct.resR), paRs(ct.resE), ""], ["Margem", paPc(paMg(ct.resR, ct.fatR)), paPc(paMg(ct.resE, ct.fatE)), ""]],
      [["Realizado projetado − executivo", paDif(paMg(ct.resR, ct.fatR), paMg(ct.resE, ct.fatE))]]) : "<div></div>";
    var desv = k.fatMeta && X.fatAno != null ? X.fatAno / k.fatMeta - 1 : null, desat = desv != null && Math.abs(desv) > PA_LIM_EXEC;
    var alerta = desat ? paExecAviso(d, X.fatAno, k.fatMeta, desv) : "";
    var ib = paIdxBox(idxCalc(idxOS(d)), MES[m]), vazio = c4 === "<div></div>";   // 02/12 (Celso): custo relativo e indices
    var o = paOF(d);
    if (o) {   // 07/12/2026: os mesmos numeros do Resumo para a RPCO
      var T = o.T, M = o.meta || null, cto = o.ct;
      var m1 = paGrade("Resultado do mês · " + MES[m], "realizado × FCST anterior (o FCST feito no mês anterior para " + MES[m] + ") · os mesmos números do Resumo para a RPCO", ["Realizado", "FCST anterior", ""],
        [["Faturamento", paRs(T.fm), paRs(T.fmp), ""], ["Resultado", paRs(T.rm), paRs(T.rmp), ""], ["Margem", paPc(paMg(T.rm, T.fm)), paPc(paMg(T.rmp, T.fmp)), ""]],
        [["Resultado − FCST anterior", T.rm - T.rmp, "rs"], ["Margem − FCST anterior", paDif(paMg(T.rm, T.fm), paMg(T.rmp, T.fmp))]]);
      var m2 = paGrade("Resultado do ano" + (d.ano ? " · " + d.ano : ""), "realizado até " + MES[m] + " + projetado até dez × FCST anterior · meta da OS (cadastro) só como referência · os mesmos números do Resumo para a RPCO", ["Realizado + projetado", "FCST anterior", "Meta da OS (referência)"],
        [["Faturamento", paRs(T.fa), paRs(T.fp), M ? paRs(M.f) : "sem meta"], ["Resultado", paRs(T.ra), paRs(T.rp), M ? paRs(M.r) : "sem meta"], ["Margem", paPc(paMg(T.ra, T.fa)), paPc(paMg(T.rp, T.fp)), M ? paPc(paMg(M.r, M.f)) : "–"]],
        [["Resultado − FCST anterior", T.ra - T.rp, "rs"], ["Margem − FCST anterior", paDif(paMg(T.ra, T.fa), paMg(T.rp, T.fp))]]);
      var m3 = cto ? paGrade("Resultado do contrato · todos os anos", "contrato por demanda: o ano sozinho não mostra o resultado do contrato" + (Math.abs(cto.fDep || 0) >= 1000 || Math.abs(cto.rDep || 0) >= 1000 ? "; o total inclui o que vem depois de " + d.ano : ""), ["Anos anteriores", "Ano " + (d.ano || ""), "Contrato"],
        [["Faturamento", paRs(cto.fAnt), paRs(T.fa), paRs(cto.fT)], ["Resultado", paRs(cto.rAnt), paRs(T.ra), paRs(cto.rT)], ["Margem", paPc(paMg(cto.rAnt, cto.fAnt)), paPc(paMg(T.ra, T.fa)), paPc(paMg(cto.rT, cto.fT))]], []) : "";
      return { html: alerta + '<div class="pa-cartao">' + m1 + m2 + '</div><div class="pa-cartao">' + ib + (m3 || "<div></div>") + "</div>", desat: desat ? { fcst: X.fatAno, exec: k.fatMeta, desv: desv } : null };
    }
    return { html: (d.pauta ? "" : '<div class="pa-alerta">Este book foi gerado antes da pauta: FCST anterior acumulado, realizado projetado, contrato e ponte da margem aparecem depois de gerar o book da OS de novo.</div>') + alerta +
      '<div class="pa-cartao">' + c1 + c2 + '</div><div class="pa-cartao">' + c3 + (vazio ? ib : c4) + "</div>" + (vazio ? "" : '<div class="pa-cartao">' + ib + "<div></div></div>"), desat: desat ? { fcst: X.fatAno, exec: k.fatMeta, desv: desv } : null };
  }
  // 01/12/2026: executivo x realizado pela leitura do comentario do gestor (book.execAval)
  function paExecTxt(fat, exe, desv) { return "realizado projetado do ano " + paRs(fat) + " × executivo " + paRs(exe) + " (" + (desv > 0 ? "+" : "−") + paPc(Math.abs(desv)) + ")"; }
  function paExecAviso(d, fat, exe, desv) {
    var E = d.execAval, cl = E ? E.classe : "", mt = E && E.motivo ? " Segundo o gestor: " + esc(E.motivo) : "";
    if (cl === "EXTRAS") return '<div class="pa-positivo"><b>Extras previstos no contrato:</b> ' + paExecTxt(fat, exe, desv) + "." + mt + " O gestor está aproveitando o que o contrato permite, sem precisar de aditivo: ponto positivo.</div>";
    if (cl === "REVISAO") return '<div class="pa-alerta"><span class="pa-farol">Farol vermelho</span><b>Sugestão de revisão do executivo:</b> ' + paExecTxt(fat, exe, desv) + "." + mt + " Prazo para revisar: até o fechamento de " + proxFech(d.mes, d.ano) + ".</div>";
    return '<div class="pa-avaliar"><b>Executivo × realizado a avaliar:</b> ' + paExecTxt(fat, exe, desv) + "." + mt + " Falta a observação do preposto para saber se são extras previstos no contrato (horas extras, equipes spot) ou mudança de escopo que pede revisão do executivo.</div>";
  }
  // diferenca em texto: custo (rec=false) positivo = abaixo do FCST anterior; faturamento (rec=true) positivo = acima
  function paSpDir(v, rec) { if (Math.round(v) === 0) return "igual"; var ac = rec ? v > 0 : v < 0; return paRs(Math.abs(v)) + (ac ? " acima" : " abaixo"); }
  // 07/12/2026 (usuario): padrao unico em todo o book e na pauta -- periodo, REALIZADO (ou realizado + projetado),
  // FCST ANTERIOR e a diferenca, nessa ordem e sempre com o rotulo de cada valor (nada de "R$ x × R$ y" solto)
  function paPonteCaixa(P, o) {
    var dm = P.mR - P.mB, sinal = function (v) { return (v > 0 ? "+" : v < 0 ? "−" : "") + fmt(Math.abs(v), 2) + " p.p."; };
    var semReal = o.semReal || {}, nSR = 0, pc = o.perC, rr = o.real, bb = o.baseTxt;
    var par3 = function (r, b, d, rec) { return rr + " " + paRs(Math.abs(r)) + " · " + bb + " " + paRs(Math.abs(b)) + " · " + paSpDir(d, rec) + (Math.round(d) === 0 ? "" : " do " + bb); };
    var spTxt = function (s, rec) { return s ? "; " + MES[P.sp.m] + " " + paSpDir(s[0], rec) + "; " + restoNome(P.sp.m) + " " + (Math.round(s[1]) === 0 ? "sem revisão" : paSpDir(s[1], rec)) : ""; };
    var linhas = P.grupos.filter(function (g) { return Math.abs(g.pp) >= 0.05; }).map(function (g) {
      var sr = semReal[g.g]; if (sr) nSR++;
      var gv = g.r != null ? "<br><small>" + par3(g.r, g.b, g.r - g.b, false) + spTxt(splitGrupo(P, g.g, g.r - g.b), false) + "</small>" : "";
      return [esc(g.g.replace(/^[\d.]+\s*/, "")) + (sr ? '<br><small class="pa-prov">sem lançamento real no mês · ' + bb + " previa " + paRs(-sr) + "</small>" : ""), '<span class="pa-ppv ' + (g.pp < 0 ? "pa-neg" : "pa-pos") + '">' + sinal(g.pp) + "</span>" + gv,
        g.top.map(function (c) {
          var sp = c[3] != null ? c[3] : (o.simples && o.simples[c[0]] != null ? o.simples[c[0]] : null), v = sp != null ? sp : c[2];
          var dif = c[4] != null && sp != null && Math.abs((c[4] - c[5]) - sp) <= 2 ? par3(c[4], c[5], sp, false)
            : (Math.round(v) === 0 ? "igual ao " + bb : (v < 0 ? paRs(-v) + " acima" : paRs(v) + " abaixo") + " do " + bb + (sp != null ? "" : " corrigido pelo faturamento"));
          if (sp != null) dif += spTxt(splitConta(P, c[0], sp), false);
          return esc(String(c[0]).replace(/^\d+\s*-\s*/, "")) + ' <span class="' + (c[1] < 0 ? "pa-neg" : "pa-pos") + '">' + sinal(c[1]) + "</span> <small>(" + dif + ")</small>"; }).join("<br>")];
    });
    // quadro do periodo: realizado | FCST anterior | diferenca (e, no ano, a parte do mes e a revisao dos meses seguintes)
    var sp = !!(P.sp && P.sp.g), cel = function (t) { return '<td class="' + paNeg(t) + '">' + t + "</td>"; };
    var sTd = function (s) { return sp ? (s ? cel(paRs(s[0])) + cel(Math.round(s[1]) === 0 ? "sem revisão" : paRs(s[1])) : "<td></td><td></td>") : ""; };
    var lq = function (nome, r, b, d, s, fr) { return '<tr><td class="pa-l">' + nome + "</td>" + cel(fr ? fr(r) : paRs(r)) + cel(fr ? fr(b) : paRs(b)) + cel(d) + sTd(s) + "</tr>"; };
    var quadro = '<table class="pa-gr"><thead><tr><th>' + pc.charAt(0).toUpperCase() + pc.slice(1) + "</th><th>" + rr.charAt(0).toUpperCase() + rr.slice(1) + "</th><th>" + bb + "</th><th>Diferença no resultado</th>" + (sp ? "<th>· em " + MES[P.sp.m] + "</th><th>· revisão " + restoNome(P.sp.m) + "</th>" : "") + "</tr></thead><tbody>" +
      lq("Faturamento", P.FR, P.FB, paRs(P.FR - P.FB), splitFat(P)) +
      (P.CR != null ? lq("Custo total", Math.abs(P.CR), Math.abs(P.CB), paRs(P.CR - P.CB), splitCusto(P)) + lq("Resultado", P.TR, P.TB, paRs(P.TR - P.TB), null) : "") +
      lq("Margem", P.mR / 100, P.mB / 100, sinal(dm), null, paPc) + "</tbody></table>";
    return '<div class="pa-box pa-larga pa-ponte"><h5>' + o.nome + "</h5>" +
      '<p class="pa-esc"><span><b>Período:</b> ' + o.per + '</span><span><b>Comparação:</b> ' + o.cmp + '</span><span>sem encargos financeiros</span></p>' + quadro +
      '<p class="pa-nota">Em todos os valores desta caixa: primeiro o ' + rr + ", depois o " + bb + " e por último a diferença, sempre do período (" + pc + ")." +
      (P.sp ? " <b>Ano</b> = diferença de " + MES[P.sp.m] + " + revisão de " + restoNome(P.sp.m) + " (FCST novo × FCST anterior nesses meses; o FCST anterior congela, a projeção continua aberta); sem revisão, a diferença do ano é a mesma de " + MES[P.sp.m] + "." : "") +
      " <b>Pontos de margem</b> = peso do custo no faturamento do " + bb + " menos o peso no " + rr + ": (+) o grupo aumentou a margem, (−) reduziu. <b>Diferença</b> de custo = custo " + rr + " menos o custo do " + bb + (o.simples ? " (o mesmo valor da página COMPARATIVO)" : "") + "; onde aparece \"corrigido pelo faturamento\", o custo do " + bb + " foi ajustado ao faturamento " + rr + ".</p>" +
      (nSR ? '<p class="pa-alerta">Há grupo sem nenhum lançamento real no mês (marcado abaixo): confirmar com a OS se o custo ainda vai entrar (lançamento atrasado) ou se de fato não houve gasto. Se o lançamento entrar depois, a margem do mês muda.</p>' : "") +
      (linhas.length ? paLista(linhas, ["Grupo de custo", "Pontos de margem e custo · " + pc, "Principais contas · " + pc]) : '<p class="pa-nota">Nenhum grupo moveu a margem em 0,05 p.p. ou mais.</p>') + "</div>";
  }
  function paPonte(d) {
    var X0 = d.pauta; if (!X0) return "";
    var X = Object.assign({}, X0, { ponteMes: X0.ponteMes && !X0.ponteMes.vazio ? comValores(X0.ponteMes, X0.kMes, null) : X0.ponteMes, ponteAnoFc: X0.ponteAnoFc && !X0.ponteAnoFc.vazio ? comValores(X0.ponteAnoFc, X0.kAno, X0.kMes) : X0.ponteAnoFc });
    if (!X.ponteMes && !X.ponteAno) return X.ponte ? '<div class="pa-alerta">A explicação da margem por grupo de custo agora é do mês (× FCST anterior) e do ano (× executivo): gere o book desta OS de novo para aparecer.</div>' : "";
    var m = MES[d.mes], h = "";
    var vz = X.ponteMes && X.ponteMes.vazio;
    // grupo sem lancamento real no mes (ex.: deducoes ainda nao lancadas) -- pelas linhas do mes do book
    var semReal = {}, acc = {};
    ((d.S.fin || {}).linhas || []).forEach(function (l) {
      var niv = String(l[0] || ""), sub = String(l[1] || ""); if (/^3\.1\.1\.[15]/.test(sub)) return;
      var g = /^3\./.test(niv) ? "3.1.1. DEDUCOES DA RECEITA" : niv, a = acc[g] = acc[g] || { r: 0, f: 0 }; a.r += +l[4] || 0; a.f += +l[5] || 0; });
    Object.keys(acc).forEach(function (g) { if (Math.abs(acc[g].r) < 1 && acc[g].f <= -1) semReal[g] = acc[g].f; });
    var simplesMes = {};
    ((d.S.fin || {}).contas || []).forEach(function (c) { if (c[4] != null || c[5] != null) simplesMes[c[1]] = (+c[4] || 0) - (+c[5] || 0); });
    h += X.ponteMes && !vz ? paPonteCaixa(X.ponteMes, { nome: "Margem do mês por grupo de custo · " + m, per: m + " (só o mês)", cmp: "realizado × FCST ANTERIOR (o FCST feito no mês anterior para " + m + ")", base: "FCST anterior", baseTxt: "FCST anterior", real: "realizado", perC: m, semReal: semReal, simples: simplesMes })
      : '<div class="pa-box pa-larga"><h5>Margem do mês por grupo de custo · ' + m + '</h5><p class="pa-nota">' + (vz === "fat" ? "Sem faturamento realizado em " + m + ": não há margem do mês para explicar." : "Sem FCST anterior por conta para " + m + ": não há com o que comparar.") + "</p></div>";
    if (X.ponteAnoFc && X.ponteAnoFc.vazio) h += '<div class="pa-box pa-larga"><h5>Margem do ano por grupo de custo · ' + (d.ano || "") + '</h5><p class="pa-nota">' + (X.ponteAnoFc.vazio === "fat" ? "Sem faturamento no ano." : "Sem FCST anterior do ano por conta: não há com o que comparar.") + "</p></div>";
    // 07/12/2026 (usuario): o ano por grupo de custo e contra o FCST anterior do ano (X.ponteAnoFc, do fluxo novo); a versao contra o executivo saiu
    else if (X.ponteAnoFc && !X.ponteAnoFc.vazio) h += paPonteCaixa(X.ponteAnoFc, { nome: "Margem do ano por grupo de custo · " + (d.ano || ""), per: "ano " + (d.ano || "") + " inteiro, jan a dez (realizado até " + m + " + projetado)", cmp: "realizado + projetado × FCST ANTERIOR do ano", base: "FCST anterior", baseTxt: "FCST anterior do ano", real: "realizado + projetado", perC: "ano " + (d.ano || "") });
    else if (X.ponteAno) h += '<div class="pa-box pa-larga"><h5>Margem do ano por grupo de custo · ' + (d.ano || "") + '</h5><p class="pa-nota">A comparação do ano por grupo de custo agora é contra o FCST anterior do ano. Ela aparece quando o book desta OS for gerado de novo.</p></div>';
    return h;
  }
  function paGrafico(d, semAtiv) {
    var f = d.S.fin || {}, m = d.mes, ms = []; for (var i = 1; i <= m; i++) ms.push(i);
    var fcd = function (mm, k) { var x = (f.fc || []).filter(function (z) { return z.m === mm; })[0]; return x ? x[k] : null; };
    var r = ms.map(function (mm) { return semAtiv.indexOf(mm) >= 0 ? null : d.S.rh.res[mm - 1]; }), fc = ms.map(function (mm) { return fcd(mm, "resFc"); }), ex = ms.map(function (mm) { return fcd(mm, "resEx"); });
    var vals = r.concat(fc, ex).filter(function (v) { return v != null; }); var mx = Math.max.apply(null, [0].concat(vals)), mn = Math.min.apply(null, [0].concat(vals)), H = 140, W = 1100, l = 8, bw = (W - l * 2) / ms.length;
    var y = function (v) { return 12 + (mx - v) / ((mx - mn) || 1) * (H - 28); };
    var s = '<line x1="' + l + '" x2="' + (W - l) + '" y1="' + y(0) + '" y2="' + y(0) + '" class="pa-ax"/>';
    ms.forEach(function (mm, i) {
      var x = l + i * bw + bw * 0.3, w = bw * 0.4;
      if (r[i] != null) s += '<rect x="' + x + '" y="' + Math.min(y(r[i]), y(0)) + '" width="' + w + '" height="' + Math.max(1.5, Math.abs(y(r[i]) - y(0))) + '" rx="2" class="' + (r[i] < 0 ? "pa-bneg" : "pa-bpos") + '"><title>' + MES[mm] + ": realizado " + paRs(r[i]) + (fc[i] != null ? " · FCST anterior " + paRs(fc[i]) : "") + (ex[i] != null ? " · executivo " + paRs(ex[i]) : "") + "</title></rect>";
      if (fc[i] != null) s += '<line x1="' + (x - 6) + '" x2="' + (x + w + 6) + '" y1="' + y(fc[i]) + '" y2="' + y(fc[i]) + '" class="pa-mfc"/>';
      if (ex[i] != null) s += '<circle cx="' + (x + w / 2) + '" cy="' + y(ex[i]) + '" r="3.4" class="pa-mex"/>';
      s += '<text x="' + (x + w / 2) + '" y="' + (H - 2) + '" text-anchor="middle" class="pa-tx">' + MES[mm] + (semAtiv.indexOf(mm) >= 0 ? " ·" : "") + "</text>";
    });
    return '<figure class="pa-box pa-larga pa-fig"><h5>Evolução do resultado · jan–' + MES[m] + '</h5><figcaption>Barra = realizado (vermelho = negativo) · traço = FCST anterior · ponto = executivo' + (semAtiv.length ? " · “·” = sem atividade" : "") + '</figcaption><svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img">' + s + "</svg></figure>";
  }
  var PA_EFP = { "SEM PLANO": "criar plano", "SEM EFEITO": "trocar o plano", "PIOROU": "trocar o plano", "PARCIAL": "ajustar o plano" };
  // 03/12/2026 (usuario): o book e uma fotografia da Aba 1 no dia em que foi gerado. Se o Master remarca depois, o book
  // fica diferente da Aba 1 (Hexion/CAF: book de 01/12, remarcado em 02/12). Le a marcacao atual da ATA pelo mesmo fluxo
  // do historico da Aba 1 e aponta onde o book diverge. So entra mes com A/N/V no book (mes sem atividade fica fora).
  var _marcAba1 = {};
  async function lerMarcacoesAba1(d) {
    var url = window.FLOW_HISTORICO_URL;
    if (!url || !d || !d.os || !d.ano) return null;
    var anc = String(d.os).toUpperCase(), cods = [anc];
    String(d.rotulo || "").split("|").forEach(function (c) { c = c.trim().toUpperCase(); if (c && cods.indexOf(c) < 0) cods.push(c); });
    var mapa = {};
    for (var i = 0; i < cods.length; i++) {
      var ck = cods[i] + "_" + d.ano, ca = _marcAba1[ck], rows = ca && Date.now() - ca.t < 120000 ? ca.rows : null;
      for (var t = 0; t < 4 && rows === null; t++) {
        if (t) await new Promise(function (r) { setTimeout(r, 1500 * Math.pow(2, t - 1)); });
        try {
          var resp = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ os: cods[i], ano: d.ano }) });
          if (resp.ok) { var j = await resp.json(); rows = Array.isArray(j) ? j : (j == null ? [] : null); }
        } catch (e) {}
      }
      if (rows === null) return null;
      _marcAba1[ck] = { t: Date.now(), rows: rows };
      rows.forEach(function (r) {
        if (parseInt(r.ano, 10) !== d.ano) return;
        var q = String(r.qual || "").toUpperCase().trim(), k = parseInt(r.topico, 10) + "_" + parseInt(r.mes, 10);
        if ((q === "ADERENTE" || q === "NAO_ADERENTE") && !(k in mapa)) mapa[k] = q;   // a ancora do bloco vem primeiro
      });
    }
    return mapa;
  }
  function divergenciasAba1(d, mapa) {
    var out = [];
    (d.inds || []).forEach(function (x) {
      var st = String(x.strip || "");
      for (var m = 1; m <= d.mes; m++) {
        var q = mapa[x.id + "_" + m], ch = st.charAt(m - 1);
        if (!q || "ANV".indexOf(ch) < 0 || !ch) continue;
        var exp = q === "ADERENTE" ? "A" : "N";
        if (ch !== exp) out.push({ id: x.id, nome: x.nome, mes: m, book: ch, aba1: q });
      }
    });
    return out;
  }
  async function conferirAba1(d) { var mp = await lerMarcacoesAba1(d); return mp ? divergenciasAba1(d, mp) : null; }
  // Pauta: a situacao do indicador passa a ser a da Aba 1 de hoje; o texto da IA continua sendo o do book (o aviso diz isso)
  function aplicarAba1(d, divs) {
    if (!divs || !divs.length) return d;
    var inds = d.inds.map(function (x) {
      var dx = divs.filter(function (v) { return v.id === x.id; });
      if (!dx.length) return x;
      var s = String(x.strip || "").split(""), vals = (x.vals || []).slice();
      dx.forEach(function (v) {
        s[v.mes - 1] = v.aba1 === "ADERENTE" ? "A" : "N";
        if (vals[v.mes - 1] != null) vals[v.mes - 1] = String(vals[v.mes - 1]).replace(/\s*\(a marcação diverge do número\)/g, "").replace(/marcação do Máster na Aba 1: [^|]*/, "marcação do Máster na Aba 1: " + (v.aba1 === "ADERENTE" ? "Aderente" : "Não aderente"));
      });
      return Object.assign({}, x, { strip: s.join(""), vals: vals, val: vals[d.mes - 1] != null ? vals[d.mes - 1] : x.val });
    });
    return Object.assign({}, d, { inds: inds, _divAba1: divs });
  }
  function avisoAba1(d, divs, naPauta) {
    if (!divs || !divs.length) return "";
    var SIT = { A: "atendeu", N: "não atendeu", V: "não avaliado" }, em = d.em ? new Date(d.em) : null;
    var quando = em && !isNaN(em) ? em.toLocaleDateString("pt-BR") + " às " + em.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "–";
    return '<div class="pa-alerta bk-alerta-aba1"><b>A Aba 1 desta OS foi remarcada depois deste book</b> (gerado em ' + esc(quando) + "): " +
      divs.map(function (v) { return "#" + v.id + " " + esc(v.nome) + " em " + MES[v.mes] + " — book: " + SIT[v.book] + ", Aba 1 hoje: " + (v.aba1 === "ADERENTE" ? "aderente" : "não aderente"); }).join("; ") + ". " +
      (naPauta ? "A pauta já mostra a marcação de hoje; os textos e pareceres são do book. " : "") + "Refaça o book desta OS para alinhar tudo.</div>";
  }
  function paCobranca(d, x) {
    var m = d.mes, i = m - 1, c = (x.strip || "").charAt(i), S = d.S, rh = S.rh, efet = rh.efet[i];
    if (c !== "N") return null;
    var projFut = (S.proj && S.proj.meses) || [], semProj = projFut.length && projFut.every(function (p) { return p.efet == null; });
    var fcm = (S.fin && S.fin.fc || []).filter(function (z) { return z.m === m; })[0] || {}, dd;
    switch (x.id) {
      case 9: dd = "efetivo real " + fmt(efet, 0) + " × projetado " + fmt(rh.efetPR[i], 0) + (semProj ? "; sem projeção de " + MES[projFut[0].m] + " a " + MES[projFut[projFut.length - 1].m] : "");
        return { txt: "Revisar a projeção: " + dd, dado: dd, acao: "revisar a projeção de efetivo" };
      case 10: dd = "HHT real " + fmt(rh.hht[i], 0) + " h × projetado " + fmt(rh.hhtPR[i], 0) + " h"; return { txt: "Revisar a projeção: " + dd, dado: dd, acao: "revisar a projeção de HHT" };
      case 13: { var h = S.qual && S.qual.hex && S.qual.hex[m]; if (!h || !h.acima) return null; var lim = /PARADA/i.test(d.neg || "") ? 60 : 55;
        dd = fmt(h.acima, 0) + (h.acima === 1 ? " funcionário" : " funcionários") + " acima do limite legal de " + lim + " h = " + paPc(efet ? h.acima / efet : null) + " do efetivo (" + fmt(efet, 0) + ")";
        return { txt: dd, acao: "reduzir o número de funcionários acima do limite legal de hora extra" }; }
      case 14: { var q = S.qual && S.qual.fer45 != null ? S.qual.fer45 : rh.fer45; if (!q) return null;
        dd = fmt(q, 0) + (q === 1 ? " pessoa" : " pessoas") + " com mais de 45 dias de férias = " + paPc(efet ? q / efet : null) + " do efetivo (" + fmt(efet, 0) + ")";
        return { txt: dd, acao: "programar a saída de férias de quem passa de 45 dias" }; }
      case 4: { var mr = paMg(rh.res[i], rh.fat[i]), mf = paMg(fcm.resFc, fcm.fatFc); dd = "margem real " + paPc(mr) + " × FCST anterior " + paPc(mf) + " (" + paPp(paDif(mr, mf)) + ")";
        return { txt: dd, acao: "justificar o desvio do FCST de " + MES[m] }; }
      case 11: if (emDesmobilizacao(d.estagio)) return null; dd = "absenteísmo " + paPc(rh.abs[i] != null ? rh.abs[i] / 100 : null) + " × referência " + paPc(d.kpi && d.kpi.absMeta); return { txt: dd, acao: "reduzir o absenteísmo" };
      case 8: { var I = d.pauta && d.pauta.ind; if (!I || I.ac == null) return { txt: String(x.val || ""), acao: "explicar a indenização: " + String(x.val || "") };
        var kp = I.custo ? I.ac / I.custo : null, li = I.custo ? I.meta * I.custo : null;
        dd = "indenização acumulada " + paRs(I.ac) + " = " + paPc(kp) + " do custo de obra (" + paRs(I.custo) + ") × meta " + paPc(I.meta) + " (limite " + paRs(li) + ")" + (I.mes ? "; em " + MES[m] + " " + paRs(I.mes) : "");
        return { txt: dd, acao: "explicar as indenizações" + (I.mes ? " de " + MES[m] + " (" + paRs(I.mes) + ")" : "") + " e trazer o acumulado de " + paPc(kp) + " para a meta de " + paPc(I.meta) + " do custo de obra" }; }
      default: { var va = paValAno(d, x.id) || String(x.val || ""); return { txt: va, acao: String(x.nome || "").toLowerCase() + ": " + va }; }
    }
  }
  function paPlanoDe(d, id) { var p = ((d.txt && d.txt.planos) || []).filter(function (q) { return new RegExp("#" + id + "\\b").test(q.indicador); })[0]; return p ? String(p.efeito || "").toUpperCase() : null; }
  function paIndicadores(d, cob, semAtiv) {
    var M = { A: "pa-sa", N: "pa-sn", V: "pa-sv" }, i = d.mes - 1;
    var stDe = function (x) { return String(x.strip || "").split("").map(function (ch, k) { return semAtiv.indexOf(k + 1) >= 0 ? "-" : ch; }).join("").charAt(i); };
    // 03/12/2026 (usuario): so entra o que NAO atendeu no mes; nao avaliado, atendido e sem apuracao saem da lista
    var lista = d.inds.filter(function (x) { return stDe(x) === "N"; });
    var ok = d.inds.filter(function (x) { return stDe(x) === "A" && !cob[x.id]; }), sa = d.inds.filter(function (x) { return stDe(x) === "-" && !cob[x.id]; });
    var rod = '<p class="pa-nota">' + (ok.length ? "Atenderam em " + MES[d.mes] + " e ficaram fora da lista (" + ok.length + "): " + ok.map(function (x) { return "#" + x.id + " " + esc(x.nome); }).join(", ") + "." : "") +
      (sa.length ? (ok.length ? " " : "") + (semAtiv.indexOf(d.mes) >= 0 ? "Sem atividade em " : "Sem apuração em ") + MES[d.mes] + " (" + sa.length + "): " + sa.map(function (x) { return "#" + x.id + " " + esc(x.nome); }).join(", ") + "." : "") + "</p>";
    if (paOF(d) && lista.some(function (x) { return x.id === 1 || x.id === 2; })) rod += '<p class="pa-nota">#1 e #2: o “não atendeu” vem da apuração da Aba 1; o valor ao lado é o ano contra o FCST anterior e a meta da OS, os mesmos números do Resumo para a RPCO.</p>';
    if (!lista.length) return '<p class="pa-nota">Nenhum indicador fora em ' + MES[d.mes] + ".</p>" + rod;
    return '<table class="pa-ind"><colgroup><col class="pa-c-ind"><col class="pa-c-strip"><col class="pa-c-sit"><col class="pa-c-val"><col class="pa-c-cob"></colgroup><thead><tr><th>Indicador</th><th>jan → ' + MES[d.mes] + "</th><th>" + MES[d.mes] + "</th><th>Valor apurado</th><th>" + (d.parecerAcao ? "Parecer do setor de Performance" : "Cobrança do mês") + "</th></tr></thead><tbody>" +
      lista.map(function (x) {
        var strip = String(x.strip || "").split("").map(function (ch, k) { return semAtiv.indexOf(k + 1) >= 0 ? "-" : ch; }).join(""), st = strip.charAt(i), co = cob[x.id];
        var pill = st === "A" ? '<span class="pa-pill pa-ok">atendeu</span>' : st === "N" ? '<span class="pa-pill pa-bad">não atendeu</span>' : st === "-" ? '<span class="pa-pill pa-x">' + (semAtiv.indexOf(d.mes) >= 0 ? "sem atividade" : "sem apuração") + "</span>" : '<span class="pa-pill pa-na">não avaliado</span>';
        var val = st === "-" ? "–" : (paValAno(d, x.id) || String((x.vals && x.vals[i]) || x.val || ""));   // 07/12: #1/#2 = ano x FCST anterior e meta (numeros do Resumo para a RPCO)
        var viroN = (d._divAba1 || []).some(function (v) { return v.id === x.id && v.mes === d.mes && v.aba1 === "NAO_ADERENTE"; });
        return "<tr><td>#" + x.id + " " + esc(x.nome) + '</td><td><span class="pa-strip">' + strip.split("").map(function (ch, k) { return '<i class="' + (M[ch] || "") + '" title="' + MES[k + 1] + '"></i>'; }).join("") + "</span></td><td>" + pill + "</td><td>" + esc(val) + (d.parecerAcao
          ? '</td><td class="' + (d.parecerAcao[x.id] && !viroN ? "pa-cob" : "pa-sem") + '">' + (viroN ? "Marcado como não aderente na Aba 1 depois do book: refaça o book para ter o parecer." : d.parecerAcao[x.id] ? esc(d.parecerAcao[x.id]) : "–") + "</td></tr>"
          : '</td><td class="' + (co ? "pa-cob" : "pa-sem") + '">' + (co ? esc(co.txt) : "–") + "</td></tr>");
      }).join("") + "</tbody></table>" + rod;
  }
  function paBmsi(d) {
    // 01/12/2026 (usuario): o quadro era dificil de entender (saldo do ano sem dizer o periodo e uma "compensacao"
    // com contas que nao tem relacao com o BMSI). Agora: mes x FCST anterior e acumulado x executivo, conta BMSI.
    var an = analisarCustos(d.S.fin), bs = an ? an.contas.filter(function (c) { return /BMSI/i.test(c.conta); }) : [];
    var soma = function (k) { var t = null; bs.forEach(function (c) { if (c[k] != null) t = (t || 0) + c[k]; }); return t; };
    return { v: soma("real") || 0, exec: soma("exec"), mes: soma("realMes"), fcst: soma("fcstMes"), contas: bs.map(function (c) { return c.conta; }) };
  }

  function paRedutores(d) {
    if (d.red) return paRedutoresNum(d);
    var ind = function (id) { return d.inds.filter(function (x) { return x.id === id; })[0] || {}; };
    var nN = function (id) { return String(ind(id).strip || "").split("").filter(function (c) { return c === "N"; }).length; };
    var s4 = String(ind(4).strip || "").split(""), aval = s4.filter(function (c) { return c === "A" || c === "N"; }).length, ass = s4.filter(function (c) { return c === "A"; }).length;
    var it = [["SSMA · SAF", nN(15) ? nN(15) + " mês(es) com ocorrência" : "sem ocorrência no ano", nN(15) ? "bad" : "ok"],
      ["SSMA · CAF", nN(16) ? nN(16) + " mês(es) com ocorrência" : "sem ocorrência no ano", nN(16) ? "bad" : "ok"],
      ["Cliente", ind(17).st === "na" || !ind(17).st ? "sem pesquisa no ano" : String(ind(17).val || ""), ind(17).st || "na"],
      ["Boas Práticas", String(ind(20).val || "–"), ind(20).st || "na"],
      ["Assertividade", aval ? ass + " de " + aval + " mês(es) assertivo(s) = " + paPc(ass / aval) : "sem mês com FCST para comparar", aval ? (ass / aval >= 0.5 ? "ok" : "bad") : "na"]];
    return '<div class="pa-box"><h5>Redutores da Meritocracia</h5>' + paLista(it.map(function (x) { return [x[0], '<span class="pa-pill pa-' + x[2] + '">' + (x[2] === "ok" ? "dentro" : x[2] === "bad" ? "em risco" : "sem dado") + "</span> " + esc(x[1])]; })) + '<p class="pa-nota">Faixa de cada redutor pela lista MERITOCRACIA.</p></div>';
  }
  // 01/12/2026: redutores pelos numeros do sistema; assertividade pela #4 validada na Aba 1
  function paRedutoresNum(d) {
    var R = d.red, mm = d.mes, ateTxt = "jan a " + MES[mm];
    var ocorr = function (arr, nome) {
      var tot = 0, ms = []; (arr || []).forEach(function (v, k) { if (v > 0) { tot += v; ms.push(MES[k + 1] + (v > 1 ? " (" + v + ")" : "")); } });
      return tot ? [fmt(tot, 0) + (tot === 1 ? " ocorrência " : " ocorrências ") + nome + " em " + ateTxt + ": " + ms.join(", "), "bad"] : ["nenhuma ocorrência " + nome + " em " + ateTxt, "ok"];
    };
    var sf = ocorr(R.saf, "SAF"), cf = ocorr(R.caf, "CAF");
    var cl = R.sat ? ["pesquisa " + esc(R.sat.ref) + ": " + paPc(R.sat.v) + " (meta " + paPc(R.sat.meta) + ")", R.sat.v >= R.sat.meta ? "ok" : "bad"] : ["sem pesquisa de satisfação em " + (d.ano || ""), "na"];
    var bp = ["sem Tp Contrato na CTT para apurar", "na"], b = R.bp;
    if (b && b.per === "S") {
      var at = function (x) { return x && x.aprov >= b.meta.aprov && x.recon >= b.meta.recon; }, tx = function (x) { return x.aprov + " aprov. · " + x.recon + " reconh."; };
      var f1 = mm >= 7;
      bp = ["S1 " + (f1 ? "fechado" : "em curso") + ": " + tx(b.s1) + (f1 ? (at(b.s1) ? " — atingiu" : " — NÃO atingiu") : "") + (b.s2 ? " · S2 em curso: " + tx(b.s2) : "") + " (meta " + b.meta.aprov + " aprov. + " + b.meta.recon + " reconh. por semestre)",
        f1 && !at(b.s1) ? "bad" : (f1 ? "ok" : "na")];
    } else if (b && b.per === "E") {
      var ok = b.ev && b.ev.aprov >= b.meta.aprov && b.ev.recon >= b.meta.recon;
      bp = ["evento: " + (b.ev ? b.ev.aprov + " aprov. · " + b.ev.recon + " reconh." : "–") + " (meta " + b.meta.aprov + " aprov. + " + b.meta.recon + " reconh.)" + (ok ? " — atingiu" : " — em andamento"), ok ? "ok" : "na"];
    }
    var i4 = d.inds.filter(function (x) { return x.id === 4; })[0] || {};
    var s4 = String(i4.strip || "").split(""), aval = s4.filter(function (c) { return c === "A" || c === "N"; }).length, ass = s4.filter(function (c) { return c === "A"; }).length;
    var it = [["SSMA · SAF", sf[0], sf[1]], ["SSMA · CAF", cf[0], cf[1]], ["Cliente", cl[0], cl[1]], ["Boas Práticas", bp[0], bp[1]],
      ["Assertividade", aval ? ass + " de " + aval + " mês(es) assertivo(s) = " + paPc(ass / aval) + " (validação da Aba 1)" : "sem mês avaliado na Aba 1", aval ? (ass / aval >= 0.5 ? "ok" : "bad") : "na"]];
    return '<div class="pa-box"><h5>Redutores da Meritocracia</h5>' + paLista(it.map(function (x) { return [x[0], '<span class="pa-pill pa-' + x[2] + '">' + (x[2] === "ok" ? "dentro" : x[2] === "bad" ? "em risco" : "sem dado") + "</span> " + x[1]]; })) +
      '<p class="pa-nota">SAF, CAF, pesquisa de satisfação e Boas Práticas pelos números do sistema (sem marcação); assertividade pela #4 validada na Aba 1. Faixa de cada redutor pela lista MERITOCRACIA.</p></div>';
  }
  function paBlocoOS(d, n, mesPauta) {
    if (!d) return "";
    var semAtiv = paSemAtiv(d), semTrat = (d.semTrat || []).filter(function (m) { return semAtiv.indexOf(m) < 0; }), t = d.txt || {}, ca = paCartao(d), cob = {};
    d.inds.forEach(function (x) { var dx = Object.assign({}, x, { strip: String(x.strip || "").split("").map(function (ch, k) { return semAtiv.indexOf(k + 1) >= 0 ? "-" : ch; }).join("") }); var c = paCobranca(d, dx); if (c) cob[x.id] = c; });
    var b = paBmsi(d), ac = [];
    if (ca.desat) {
      var clE = d.execAval ? d.execAval.classe : "";
      if (clE === "REVISAO") ac.push(["Executivo", paExecTxt(ca.desat.fcst, ca.desat.exec, ca.desat.desv), "avaliar com a Operação a revisão do executivo" + (d.execAval.motivo ? " (" + esc(d.execAval.motivo) + ")" : "") + " até o fechamento de " + proxFech(d.mes, d.ano)]);
      else if (clE !== "EXTRAS") ac.push(["Executivo", paExecTxt(ca.desat.fcst, ca.desat.exec, ca.desat.desv), "registrar a observação do preposto: extras previstos no contrato (horas extras, equipes spot) ou mudança de escopo"]);
    }
    // 01/12/2026 (usuario): "O que fazer" = resumo do parecer do setor de Performance (igual ao quadro de indicadores)
    // 01/12/2026 (usuario): sem o complemento "trocar/ajustar o plano" e sem o item "Justificativa do mes" (fora de contexto)
    indsOrd(d.inds).forEach(function (x) { var c = cob[x.id]; if (!c) return;
      var oq = d.parecerAcao && d.parecerAcao[x.id] ? esc(d.parecerAcao[x.id]) : esc(c.acao);
      ac.push(["#" + x.id + " " + esc(x.nome), esc(c.dado || c.txt), oq]); });
    if (semTrat.indexOf(d.mes) >= 0) ac.push(["Tratativa", "nenhum comentário nem parecer em " + MES[d.mes], "registrar comentários e planos do mês"]);
    // valor da conta BMSI: negativo = custo recebido de outras OSs; positivo = custo repassado a outras OSs
    var bmsiV = function (v) { return !v || Math.round(v) === 0 ? "sem lançamento" : v < 0 ? paRs(-v) + " de custo recebido de outras OSs" : paRs(v) + " de custo repassado a outras OSs"; };
    var bmsiCmp = function (real, prev, nomePrev) {
      if (prev == null || Math.round(prev) === 0) return nomePrev + " sem BMSI previsto";
      var dif = (real || 0) - prev;
      return nomePrev + " previa " + paRs(Math.abs(prev)) + ((real || 0) * prev < 0 ? (prev < 0 ? " de custo recebido" : " de custo repassado") : "") + (Math.round(dif) === 0 ? " (igual ao previsto)" : " (" + paRs(Math.abs(dif)) + (dif > 0 ? " a menos de custo que o previsto)" : " a mais de custo que o previsto)"));
    };
    var bmsiLin = [[MES[d.mes], esc(bmsiV(b.mes) + " · " + bmsiCmp(b.mes, b.fcst, "FCST anterior"))],
      ["Jan a " + MES[d.mes], esc(bmsiV(b.v) + " no saldo do período")]];   // 07/12/2026: sem comparacao com o executivo
    var outroMes = d.mes !== mesPauta ? '<div class="pa-alerta">Book de ' + MES[d.mes] + ", não de " + MES[mesPauta] + ": gere o book desta OS para o mês do filtro.</div>" : "";
    return '<section class="pa-os" id="pa-os-' + esc(d.os) + '"><header><span class="pa-n">' + (n + 1) + "</span><div><h2>" + esc(d.desc || d.os) + "</h2><p>Responsável <b>" + esc(d.gestor || "–") + "</b> · Estágio <b>" + esc(d.estagio || "–") + "</b>" +
      (semAtiv.length ? " · Sem atividade <b>" + semAtiv.map(function (m) { return MES[m]; }).join(", ") + "</b>" : "") + (semTrat.length ? " · Sem tratativa <b>" + semTrat.map(function (m) { return MES[m]; }).join(", ") + "</b>" : "") + "</p></div></header>" +
      avisoAba1(d, d._divAba1, true) + outroMes + ca.html + paPonte(d) +
      // 03/12/2026 (usuario): volta o quadro "Indicadores do mes" com a acao de cada indicador sem atender (o de 02/12
      // tirou o quadro errado). O "O que a OS precisa fazer" fica so com o que nao e indicador (executivo, tratativa).
      '<div class="pa-box pa-larga pa-indbox"><h5>Indicadores do mês · ' + MES[d.mes] + " · não atendidos</h5>" + paIndicadores(d, cob, semAtiv) + "</div>" +
      '<div class="pa-box pa-larga"><h5>Pontos fortes a manter</h5>' + ((t.positivos || []).length ? paLista(t.positivos.map(function (p) { return [esc(p.titulo), esc(p.texto)]; })) : '<p class="pa-nota">Sem destaques no book desta OS.</p>') + "</div>" +
      '<div class="pa-duas"><div class="pa-box"><h5>BMSI · custos transferidos entre OSs</h5>' + paLista(bmsiLin) + '<p class="pa-nota">Conta ' + esc(b.contas.length ? b.contas.join(", ") : "BMSI - CUSTOS") + ": custo recebido de outra OS entra como despesa desta OS; custo repassado entra como crédito. Sem encargos financeiros.</p></div>" + paRedutores(d) + "</div>" +
      (function () { var outros = ac.filter(function (a) { return a[0].charAt(0) !== "#"; });
        return outros.length ? '<div class="pa-box pa-larga pa-acoes"><h5>O que a OS precisa fazer além dos indicadores <span class="pa-cnt">' + outros.length + "</span></h5>" + paLista(outros, ["Item", "Situação em " + MES[d.mes], "O que fazer"]) + "</div>" : ""; })() + "</section>";
  }
  // 07/12/2026 (usuario): resultado do grupo pelos totais do book da gerencia/superintendencia (o mesmo Resumo para a RPCO
  // do grupo): mes x FCST anterior; ano x FCST anterior x meta do gerente/superintendente. Sem book do grupo: soma das OSs, sem meta.
  function paRegCartoes(ds, grupo, nreg, mesPauta, anoR) {
    var SF = grupo && grupo.SF && grupo.SF.T ? grupo.SF : null, T, M = null, rotM = "Meta";
    if (SF) { T = SF.T; M = SF.meta && (SF.meta.f || SF.meta.r) ? SF.meta : null; rotM = grupo.nivel === "sup" ? "Meta do superintendente (referência)" : "Meta do gerente (referência)"; }
    else { T = { fm: 0, fmp: 0, rm: 0, rmp: 0, fa: 0, fp: 0, ra: 0, rp: 0 }; ds.forEach(function (d) { var o = paOF(d); if (o) Object.keys(T).forEach(function (k) { T[k] += +o.T[k] || 0; }); }); }
    var orig = SF ? "os mesmos números do Resumo para a RPCO do grupo" : "somando as OSs (o book do grupo ainda não foi gerado)";
    return '<div class="pa-cartao">' + paGrade("Resultado do mês " + nreg + " · " + MES[mesPauta], "realizado × FCST anterior · " + orig, ["Realizado", "FCST anterior", ""],
        [["Faturamento", paRs(T.fm), paRs(T.fmp), ""], ["Resultado", paRs(T.rm), paRs(T.rmp), ""], ["Margem", paPc(paMg(T.rm, T.fm)), paPc(paMg(T.rmp, T.fmp)), ""]],
        [["Resultado − FCST anterior", T.rm - T.rmp, "rs"], ["Margem − FCST anterior", paDif(paMg(T.rm, T.fm), paMg(T.rmp, T.fmp))]]) +
      paGrade("Resultado do ano " + nreg + anoR, "realizado até " + MES[mesPauta] + " + projetado até dez × FCST anterior · meta só como referência · " + orig, ["Realizado + projetado", "FCST anterior", M ? rotM : ""],
        [["Faturamento", paRs(T.fa), paRs(T.fp), M ? paRs(M.f) : ""], ["Resultado", paRs(T.ra), paRs(T.rp), M ? paRs(M.r) : ""], ["Margem", paPc(paMg(T.ra, T.fa)), paPc(paMg(T.rp, T.fp)), M ? paPc(paMg(M.r, M.f)) : ""]],
        [["Resultado − FCST anterior", T.ra - T.rp, "rs"], ["Margem − FCST anterior", paDif(paMg(T.ra, T.fa), paMg(T.rp, T.fp))]]) + "</div>";
  }
  function renderPauta(nivel, nome, oss, mapaOS, mesPauta, grupo) {
    var books = oss.map(function (c) { var r = mapaOS[String(c).toUpperCase()]; return r && r.d && r.d.v >= 2 ? r.d : null; });
    var falta = oss.filter(function (c, i) { return !books[i]; });
    var ds = books.filter(Boolean).sort(function (a, b) { return porCodigoOS(a.os, b.os); });
    if (!ds.length) return '<p class="bk-vazio">Ainda não há book das OSs de ' + esc(nome) + ". Use “☁ Gerar pela nuvem”: o agente gera os books das OSs do mês e a pauta fica pronta.</p>";
    var idx = ds.map(function (d, i) { var nc = d.inds.filter(function (x) { return x.strip && x.strip.charAt(d.mes - 1) === "N"; }).length, X = d.pauta || {}, dv = d.kpi && d.kpi.fatMeta && X.fatAno != null ? X.fatAno / d.kpi.fatMeta - 1 : 0;
      return '<a href="#pa-os-' + esc(d.os) + '" onclick="var e=document.getElementById(\'pa-os-' + esc(d.os) + '\');if(e){e.scrollIntoView({block:\'start\'});}return false;"><span class="pa-n">' + (i + 1) + "</span><b>" + esc(d.desc || d.os) + "</b><small>" + nc + " indicador(es) fora em " + MES[d.mes] + (Math.abs(dv) > PA_LIM_EXEC ? " · <em>" + ((d.execAval || {}).classe === "EXTRAS" ? "extras previstos no contrato" : (d.execAval || {}).classe === "REVISAO" ? "sugestão de revisar o executivo" : "executivo × realizado a avaliar") + "</em>" : "") + "</small></a>"; }).join("");
    // regional: soma das OSs (sem encargos financeiros)
    var T = { FR: 0, FE: 0, RR: 0, RE: 0, fa: 0, ra: 0, fm: 0, rm: 0, bm: 0, cr: 0 };
    ds.forEach(function (d) { var f = d.S.fin || {}, X = d.pauta || {}, k = d.kpi || {}; T.FR += f.FR || 0; T.FE += f.FE || 0; T.RR += f.resReal || 0; T.RE += f.resExec || 0; T.fa += X.fatAno || 0; T.ra += X.resAno || 0; T.fm += k.fatMeta || 0; T.rm += k.resMeta || 0; var b = paBmsi(d).v; T.bm += b; if (b > 0) T.cr++; });
    var nreg = nivel === "ger" ? "da regional" : "da superintendência", anoR = ds[0].ano ? " · " + ds[0].ano : "";
    var reg = '<section class="pa-os" id="pa-regional"><header><span class="pa-n">R</span><div><h2>Resultado da ' + (nivel === "ger" ? "regional" : "superintendência") + "</h2><p>" + esc(nome) + " · " + ds.length + " OSs · jan a " + MES[mesPauta] + "</p></div></header>" +
      paRegCartoes(ds, grupo, nreg, mesPauta, anoR) +
      (function () {   // 02/12 (Celso): custo relativo e indices do grupo (soma das OSs) e as OSs com IC do ano abaixo de 1,00
        var bs = ds.map(idxOS), I = idxCalc(idxSoma(bs));
        var baixo = ds.map(function (d, i) { return { d: d, x: idxCalc(bs[i]).Y }; }).filter(function (o) { return o.x && o.x.ic < 1; }).sort(function (a, b2) { return a.x.ic - b2.x.ic; });
        return '<div class="pa-cartao">' + paIdxBox(I, MES[mesPauta], "somando as OSs · fórmulas do Painel Indicadores de Desempenho") +
          '<div class="pa-box"><h5>OSs com IC do ano abaixo de 1,00</h5>' + (baixo.length ? paLista(baixo.map(function (o) { return [esc(o.d.desc || o.d.os), "IC " + fmt(o.x.ic, 2) + " · custo " + (o.x.dif > 0 ? paRs(o.x.dif) + " acima" : paRs(-o.x.dif) + " abaixo") + " do relativo"]; })) : '<p class="pa-nota">Todas as OSs com IC do ano a partir de 1,00.</p>') + "</div></div>";
      })() +
      // 07/12/2026 (usuario): por OS, o ano contra o FCST anterior e a meta (numeros do Resumo para a RPCO), sem executivo
      '<h3>Resultado do ano por OS</h3><table class="pa-ind pa-reg"><thead><tr><th>OS</th><th>Faturamento (real + proj.)</th><th>Resultado (real + proj.)</th><th>Margem</th><th>FCST anterior</th><th>Meta da OS</th><th>BMSI</th></tr></thead><tbody>' +
      ds.map(function (d) { var o = paOF(d), b = paBmsi(d).v; if (!o) return "<tr><td>" + esc(d.desc || d.os) + '</td><td colspan="6">book sem o resumo da RPCO: gere o book desta OS de novo</td></tr>';
        var T = o.T, M = o.meta; return "<tr><td>" + esc(d.desc || d.os) + "</td><td>" + paRs(T.fa) + "</td><td>" + paRs(T.ra) + "</td><td>" + paPc(paMg(T.ra, T.fa)) + "</td><td>" + paRs(T.rp) + " (" + paRsSin(T.ra - T.rp) + ")</td><td>" + (M ? paRs(M.r) + " (" + paRsSin(T.ra - M.r) + ")" : "sem meta") + "</td><td>" + (b ? (b < 0 ? "débito " + paRs(-b) : "crédito " + paRs(b)) : "–") + "</td></tr>"; }).join("") + "</tbody></table>" +
      '<div class="pa-box pa-larga"><h5>BMSI ' + nreg + '</h5>' + paLista([["Saldo", (T.bm < 0 ? "Débito de " + paRs(-T.bm) : "Crédito de " + paRs(T.bm)) + (T.bm && !T.cr ? ". Nenhuma OS do grupo tem crédito: a contrapartida está em OSs de outras regionais." : "")]]) + "</div></section>";
    return '<div class="pa"><div class="pa-top"><h1>Pauta da reunião · ' + (nivel === "ger" ? "Gerência " : "Superintendência ") + esc(nome) + "</h1><p>" + MES[mesPauta] + "/" + anoAtivo() + " · " + ds.length + " OSs · começa pelas OSs; o resultado do grupo fica no fim · todos os valores sem encargos financeiros</p>" +
      (falta.length ? '<div class="pa-alerta">Sem book gerado: ' + esc(falta.join(", ")) + ". Use “☁ Gerar pela nuvem” para gerar os books que faltam.</div>" : "") + "</div>" +
      '<nav class="pa-idx">' + idx + '<a href="#pa-regional" onclick="var e=document.getElementById(\'pa-regional\');if(e){e.scrollIntoView({block:\'start\'});}return false;"><span class="pa-n">R</span><b>Resultado do grupo</b><small>consolidado e BMSI</small></a></nav>' +
      ds.map(function (d, i) { return paBlocoOS(d, i, mesPauta); }).join("") + reg + "</div>";
  }
  // 04/12: legenda dos indices (vale no relatorio e na pauta; PA_CSS entra no head depois do CSS do book)
  // 07/12/2026: vermelho só para negativo; aviso no fundo (td.pa-cob e .pa-cnt com texto normal sobre fundo claro)
  var PA_CSS = "\n.idx-leg{margin-top:10px;font-size:16px;line-height:1.45;color:#24324D}.idx-leg ul{margin:4px 0 0;padding-left:20px}.idx-leg li{margin:2px 0}.idx-leg summary{cursor:pointer;color:#1F4E9A;margin-top:4px}.pa .idx-leg{font-size:16.5px;color:var(--pa-mut)}" + "\n.pa{--pa-ink:#16233F;--pa-mut:#24324D;--pa-line:#E2E7F0;--pa-bg:#F4F6FA;--pa-navy:#14204A;--pa-ok:#0B7A55;--pa-okb:#E3F4EC;--pa-bad:#B4232A;--pa-badb:#FBE7E8;--pa-na:#7A5B00;--pa-nab:#FFF4D6;color:var(--pa-ink);font-size:20.5px;line-height:1.45}" +
    ".pa-top h1{font-size:31px;margin:0 0 2px;color:var(--pa-navy)}.pa-top p{margin:0 0 8px;color:var(--pa-mut)}" +
    ".pa-idx{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 16px}.pa-idx a{flex:1 1 210px;display:grid;grid-template-columns:42px 1fr;gap:0 8px;background:#fff;border:1px solid var(--pa-line);border-radius:10px;padding:8px 10px;color:var(--pa-ink);text-decoration:none}.pa-idx small{grid-column:2;color:var(--pa-mut)}.pa-idx em{color:var(--pa-navy);font-style:normal;font-weight:700}" +
    ".pa-n{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;background:var(--pa-navy);color:#fff;font-weight:700;font-size:19px}" +
    ".pa-os{background:#fff;border:1px solid var(--pa-line);border-radius:14px;padding:18px 20px;margin-bottom:18px}.pa-os>header{display:flex;gap:12px;align-items:center;margin-bottom:12px}.pa-os h2{margin:0;font-size:27px;color:var(--pa-navy)}.pa-os>header p{margin:1px 0 0;color:var(--pa-mut)}" +
    ".pa-cartao{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.pa-col{border:1px solid var(--pa-line);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;min-width:0}.pa-col h4{margin:0;font-size:18.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--pa-navy)}.pa-sub{margin:0 0 4px;font-size:17px;color:var(--pa-mut);min-height:38px}" +
    ".pa-gr{width:100%;border-collapse:collapse;table-layout:fixed}.pa-gr th{font-size:15.5px;color:var(--pa-mut);font-weight:600;text-align:right;padding:2px 4px}.pa-gr th:first-child{width:128px}.pa-gr td{padding:5px 4px;border-top:1px dashed var(--pa-line);text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums;font-size:18.5px}.pa-gr td.pa-l{text-align:left;color:var(--pa-mut)}.pa-gr td.pa-rl{font-size:21px;font-weight:700}.pa-gr td.pa-fc{font-weight:600}.pa-gr td.pa-ex{color:var(--pa-mut)}" +
    ".pa-gap{display:flex;gap:8px;margin-top:auto;padding-top:8px}.pa-gap div{flex:1;background:var(--pa-bg);border-radius:8px;padding:5px 8px}.pa-gap span{display:block;font-size:15.5px;color:var(--pa-mut)}.pa-gap b{font-size:29px;font-variant-numeric:tabular-nums}" +
    ".pa-neg,.pa-gr td.pa-neg{color:var(--pa-bad)}.pa-pos{color:var(--pa-ok)}.pa-alerta{background:#FFF1E8;border:1px solid #F5C6A5;color:#7C2D12;border-radius:10px;padding:8px 12px;margin:0 0 10px}.pa-positivo{background:#E8F7F1;border:1px solid #A7DCC8;color:#0B5E4C;border-radius:10px;padding:8px 12px;margin:0 0 10px}.pa-avaliar{background:#EEF2FA;border:1px solid #C5CEDC;color:#24324D;border-radius:10px;padding:8px 12px;margin:0 0 10px}" +
    ".pa-fig{margin:12px 0 0;display:block}.pa-fig figcaption{font-size:17.5px;color:var(--pa-mut)}.pa-fig svg{width:100%;height:140px;display:block}.pa-ax{stroke:#AAB4C5}.pa-bpos{fill:#2F8F6B}.pa-bneg{fill:#C2434A}.pa-mfc{stroke:#334155;stroke-width:3}.pa-mex{fill:#fff;stroke:var(--pa-navy);stroke-width:2}.pa-tx{font-size:17px;fill:var(--pa-mut)}" +
    ".pa h3{margin:16px 0 6px;font-size:18.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--pa-navy)}" +
    ".pa-ind{width:100%;border-collapse:collapse;table-layout:fixed;font-size:18.5px}.pa-ind th{text-align:left;color:var(--pa-mut);font-weight:600;border-bottom:1px solid var(--pa-line);padding:4px 6px}.pa-ind td{border-bottom:1px solid var(--pa-line);padding:5px 6px;vertical-align:middle;line-height:1.35}.pa-ind td:nth-child(2),.pa-ind td:nth-child(3){white-space:nowrap}" +
    "col.pa-c-ind{width:17%}col.pa-c-strip{width:170px}col.pa-c-sit{width:150px}col.pa-c-val{width:27%}col.pa-c-cob{width:34%}td.pa-cob{background:#FDEEEE;font-weight:600}td.pa-sem{color:#475569}.pa-reg{margin-top:12px}.pa-reg{table-layout:auto}.pa-reg td:not(:first-child),.pa-reg th:not(:first-child){text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}" +
    ".pa-strip{display:inline-flex;gap:2px;vertical-align:middle}.pa-strip i{width:14px;height:14px;border-radius:2px;background:#E2E6EE}.pa-strip i.pa-sa{background:#2F8F6B}.pa-strip i.pa-sn{background:#C2434A}.pa-strip i.pa-sv{background:#E3C766}" +
    ".pa-pill{display:inline-block;border-radius:10px;padding:0 7px;font-size:17px;font-weight:700;white-space:nowrap}.pa-ok{background:var(--pa-okb);color:var(--pa-ok)}.pa-bad{background:var(--pa-badb);color:var(--pa-bad)}.pa-na{background:var(--pa-nab);color:var(--pa-na)}.pa-x{background:#EEF1F5;color:#334155}" +
    ".pa-duas{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.pa-box{border:1px solid var(--pa-line);border-radius:10px;padding:8px 12px;min-width:0}.pa-box.pa-larga{margin-top:12px}.pa-box h5{margin:0 0 4px;font-size:18.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--pa-navy)}.pa-esc{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 8px}.pa-esc span{background:var(--pa-bg);border:1px solid var(--pa-line);border-radius:6px;padding:2px 8px;font-size:17px;color:var(--pa-ink)}.pa-ponte-res{margin:0 0 4px;font-size:21.5px}.pa-prov{color:#7C2D12;font-weight:600}.pa-ponte-res span{font-weight:700}" +
    ".pa-std{width:100%;border-collapse:collapse;table-layout:fixed}.pa-std col.pa-cn{width:48px}.pa-std col.pa-clab{width:340px}.pa-std col.pa-c3{width:34%}.pa-std th{text-align:left;font-size:17px;color:var(--pa-mut);font-weight:600;padding:3px 6px;border-bottom:1px solid var(--pa-line)}.pa-std td{padding:6px;border-top:1px solid var(--pa-line);vertical-align:top;line-height:1.4}.pa-std td.pa-num{color:var(--pa-mut);text-align:right;padding-right:10px}.pa-std td.pa-lab{font-weight:700;color:var(--pa-navy)}" +
    ".pa-acoes em{color:var(--pa-navy);font-style:normal;font-weight:700;text-decoration:underline}.pa-cnt{background:var(--pa-badb);color:inherit;border-radius:10px;padding:0 7px;font-size:18px}.pa-nota{font-size:17px;color:var(--pa-mut);margin:4px 0 0}.pa-ponte .pa-std col.pa-c3{width:auto}.pa-ponte .pa-std.pa-t4 col:nth-child(3){width:190px}.pa-ppv{font-size:23px;font-weight:700}.pa-ponte td small{color:var(--pa-mut)}" +
    ".bk-vista{display:inline-flex;border:1px solid #CBD5E1;border-radius:8px;overflow:hidden;margin-left:8px}.bk-vista button{border:0;background:#fff;padding:6px 12px;font-size:18.5px;cursor:pointer;color:#14204A}.bk-vista button.on{background:#14204A;color:#fff}" +
    ".pa-farol{display:inline-block;background:#B4232A;color:#fff;border-radius:10px;padding:0 9px;margin-right:8px;font-weight:700;font-size:17px}" +
    // 03/12/2026 (usuario): caixas se perdiam no branco. Fundo azul-acinzentado na pauta, cada OS num cartao com faixa
    // de titulo e cada caixa com borda e barra de titulo (mesma paleta navy), linhas alternadas nas tabelas.
    ".pa{background:#E9EEF5;padding:14px 16px;border-radius:12px}.pa-os{border:1px solid #C3CEDD;border-top:6px solid var(--pa-navy);padding:0 20px 20px;margin-bottom:30px;box-shadow:0 3px 10px rgba(20,32,74,.12)}" +
    ".pa-os>header{margin:0 -20px 16px;padding:14px 20px;background:#E3E9F4;border-bottom:1px solid #C3CEDD;border-radius:8px 8px 0 0}" +
    ".pa-box,.pa-col{background:#fff;border:1px solid #C3CEDD;box-shadow:0 1px 4px rgba(20,32,74,.08);overflow:hidden;padding:0 14px 12px}" +
    ".pa-box h5,.pa-col h4{margin:0 -14px 10px;padding:8px 14px;background:#EDF1F8;border-bottom:1px solid #C3CEDD}" +
    ".pa-box.pa-larga{margin-top:18px}.pa-cartao,.pa-duas{gap:18px;margin-top:18px}.pa-idx a{border-color:#C3CEDD;box-shadow:0 1px 3px rgba(20,32,74,.08)}" +
    ".pa-ind tbody tr:nth-child(even) td,.pa-std tbody tr:nth-child(even) td{background:#F5F7FB}.pa-indbox .pa-ind{margin-top:2px}" +
    ".pa h3{padding-bottom:4px;border-bottom:2px solid var(--pa-navy)}" +
    "@media(max-width:1100px){.pa-cartao,.pa-duas{grid-template-columns:1fr}}" +
    ".pa.pa-embed{background:transparent;padding:0;border-radius:0;margin-top:18px}";
  (function () { var s = document.createElement("style"); s.id = "paCss"; s.textContent = PA_CSS; document.head.appendChild(s); })();


  // ------------------------------------------------------------------ book da Diretoria (empresa por negócio)
  var NEGOCIOS = ["ROTINA", "PARADA", "LOCACOES", "OFICINA", "OVERHEAD"];
  function montarDiretoria(dir, mes) {
    var N = {};
    NEGOCIOS.forEach(function (k) { N[k] = { neg: k, m: {}, linhas: [], oss: [], enc: null }; });
    norm(dir).forEach(function (x) {
      var n = N[String(x.a || "").toUpperCase()]; if (!n) return;
      var m = parseInt(x.mes, 10) || 0;
      if (x.tipo === "D1") { var a = n.m[m] = n.m[m] || {}; a.fr = +x.r || 0; a.fe = +x.e || 0; a.ff = x.f == null ? null : +x.f; a.pr = +x.g || 0; }
      else if (x.tipo === "D2") { var b2 = n.m[m] = n.m[m] || {}; b2.rr = +x.r || 0; b2.re = +x.e || 0; b2.rf = x.f == null ? null : +x.f; }
      else if (x.tipo === "DG") n.linhas.push([x.b, x.c, +x.r || 0, +x.e || 0]);
      else if (x.tipo === "DO") n.oss.push({ os: x.b, desc: x.c || x.b, fr: +x.r || 0, fe: +x.e || 0, rr: +x.f || 0, re: +x.g || 0 });
      else if (x.tipo === "DE") n.enc = { fr: Math.round(+x.r || 0), rr: Math.round(+x.e || 0), n: parseInt(x.f, 10) || 0 };   // OSs encerradas (ja nos totais)
    });
    return NEGOCIOS.map(function (k) {
      var n = N[k], z = { neg: k, FR: 0, FE: 0, RR: 0, RE: 0, perda: 0, fcRes: 0, fcReal: 0, fcFat: 0, fcFatReal: 0, nFc: 0, fatAno: 0, fatMeta: 0, resAno: 0, resMeta: 0, mm: [] };
      for (var m = 1; m <= 12; m++) {
        var a = n.m[m] || {};
        z.fatAno += a.fr || 0; z.fatMeta += a.fe || 0; z.resAno += a.rr || 0; z.resMeta += a.re || 0;
        if (m > mes) continue;
        z.FR += a.fr || 0; z.FE += a.fe || 0; z.RR += a.rr || 0; z.RE += a.re || 0; z.perda += a.pr || 0;
        if (a.rf != null && a.rf !== 0) { z.fcRes += a.rf; z.fcReal += a.rr || 0; z.nFc++; }
        if (a.ff != null && a.ff !== 0) { z.fcFat += a.ff; z.fcFatReal += a.fr || 0; }
        z.mm.push([m, Math.round(a.fr || 0), Math.round(a.rr || 0), Math.round(a.fe || 0), Math.round(a.re || 0), a.rf == null ? null : Math.round(a.rf), a.ff == null ? null : Math.round(a.ff)]);
      }
      var g = {}; n.linhas.forEach(function (l) { var gr = grupoDaConta(l[0], l[1]); if (!gr) return; var x = g[gr] = g[gr] || { nome: gr, real: 0, exec: 0 }; x.real += l[2]; x.exec += l[3]; });
      z.grupos = Object.keys(g).map(function (q) { var x = g[q]; return { nome: q, real: Math.round(x.real), exec: Math.round(x.exec), dif: Math.round(x.real - x.exec) }; }).sort(function (p, q) { return p.dif - q.dif; });
      z.ponte = (z.FR && z.FE) ? analisarCustos({ FR: z.FR, FE: z.FE, resReal: z.RR, resExec: z.RE, linhas: n.linhas }) : null;
      var oss = n.oss.filter(function (o) { return o.fr || o.rr || o.re; }).map(function (o) { o.gap = o.rr - o.re; return o; }).sort(function (p, q) { return p.gap - q.gap; });
      z.piores = oss.slice(0, 6).filter(function (o) { return o.gap < 0; }).map(function (o) { return [o.os, o.desc, Math.round(o.fr), Math.round(o.fe), Math.round(o.rr), Math.round(o.re)]; });
      z.melhores = oss.slice(-4).reverse().filter(function (o) { return o.gap > 0; }).map(function (o) { return [o.os, o.desc, Math.round(o.fr), Math.round(o.fe), Math.round(o.rr), Math.round(o.re)]; });
      z.nOS = oss.length;
      z.enc = n.enc;
      ["FR", "FE", "RR", "RE", "perda", "fcRes", "fcReal", "fcFat", "fcFatReal", "fatAno", "fatMeta", "resAno", "resMeta"].forEach(function (q) { z[q] = Math.round(z[q]); });
      if (z.ponte) z.ponteG = z.ponte.grupos.map(function (x) { return [x.nome, Math.round(x.pp * 100) / 100]; });
      delete z.ponte;
      return z;
    });
  }
  function promptDiretoria(ano, mes, D) {
    var L = [], T = { FR: 0, FE: 0, RR: 0, RE: 0, fatAno: 0, fatMeta: 0, resAno: 0, resMeta: 0 };
    D.forEach(function (z) { Object.keys(T).forEach(function (q) { T[q] += z[q] || 0; }); });
    L.push("Você é o controller sênior do Setor de Performance da NPE. Escreva o RELATÓRIO DA DIRETORIA de janeiro a " + MESF[mes] + "/" + ano + ": o resultado da empresa por negócio (ROTINA, PARADA, LOCACOES, OFICINA e OVERHEAD), analisado mês a mês, contra o Executivo e o FCST do mês anterior. Todos os meses do período entram, fechados ou não, avaliados pelos números do sistema; não comente fechamento nem validação.");
    L.push("É estratégico e o mais resumido de todos: mostre onde a empresa ganha e perde resultado, quais negócios e quais OSs (com código e descrição) explicam, e as decisões que cabem à diretoria.");
    L.push("");
    L.push("REGRAS");
    L.push("- Use SOMENTE os números dos DADOS, como estão: R$ 1.500.000 (sem centavos a partir de R$ 1.000), R$ 850,00 abaixo disso, negativos entre parênteses, R$ (647.973); percentuais com duas casas. Nunca abrevie (nada de 'mi' ou 'mil'). Custos sempre positivos.");
    L.push("- Compare com o que houver: se o negócio não tem Executivo, compare com o FCST e diga que não há Executivo; o OVERHEAD é custo (resultado negativo): compare o custo real com o Executivo e o FCST e diga se gastou mais ou menos.");
    L.push("- Ao falar de negócios ou OSs, um por linha: cada linha começa com o nome do negócio ou com o código e a descrição da OS; quebre a linha (\\n) a cada um.");
    L.push("- Pessoas são citadas só pelo nome; nunca presuma gênero. Não invente nada; sem registro, diga que não há registro. Todo valor em R$ que você escrever tem que estar nos DADOS ou ser a soma ou a diferença de valores que você cita no mesmo trecho, com as parcelas escritas (ex.: transporte R$ 121.126 e passagens R$ 75.485, total R$ 196.611). Nunca escreva um total sem as parcelas nem um número que não venha dos DADOS.");
    L.push("- Português do Brasil, tom executivo, frases curtas. **Negrito** só para 1 ou 2 números por texto.");
    L.push("- " + REGRA_DIAG + " Na Diretoria, use o DIAGNÓSTICO INTEGRADO de cada negócio (soma das OSs com book) dentro do texto do negócio, dizendo que cobre só essas OSs.");
    L.push("");
    L.push("SAÍDA: responda SOMENTE com um JSON válido, sem texto antes ou depois, sem ```:");
    L.push('{"sumario":"(2 parágrafos, até 900 caracteres: a empresa no período e no ano)","negocios":{' + NEGOCIOS.map(function (k) { return '"' + k + '":"(até 900 caracteres: o negócio contra o Executivo e o FCST, mês a mês quando relevante; efetivo, faturamento e custo juntos pelo diagnóstico, com as parcelas; e as OSs que explicam)"'; }).join(",") + '},"riscos":"(até 700 caracteres: o que ameaça o resultado do ano)","decisoes":[{"acao":"(até 90 caracteres)","efeito":"(até 200 caracteres)","negocio":"(negócio e OSs)"}] (3 a 5 itens)}');
    L.push("");
    L.push("DADOS");
    L.push("EMPRESA (soma dos 5 negócios), JAN A " + MES[mes].toUpperCase() + ": faturamento " + rs(T.FR) + " x executivo " + rs(T.FE) + " | resultado " + rs(T.RR) + " x executivo " + rs(T.RE) + " | margem " + pct(T.FR ? T.RR / T.FR : null) + " x " + pct(T.FE ? T.RE / T.FE : null) + ".");
    L.push("EMPRESA, ANO (real até o mês + projetado no painel até dezembro): faturamento " + rs(T.fatAno) + " x executivo do ano " + rs(T.fatMeta) + " | resultado " + rs(T.resAno) + " x executivo do ano " + rs(T.resMeta) + ".");
    D.forEach(function (z) {
      L.push("");
      L.push("NEGÓCIO " + z.neg + " (" + z.nOS + " OSs/centros com valor):");
      L.push("  jan a " + MES[mes] + ": faturamento " + rs(z.FR) + " x executivo " + (z.FE ? rs(z.FE) : "sem Executivo") + " | resultado " + rs(z.RR) + " x executivo " + (z.FE || z.RE ? rs(z.RE) : "sem Executivo") + " | margem " + pct(z.FR ? z.RR / z.FR : null) + (z.FE ? " x " + pct(z.RE / z.FE) : "") + " | perdas de receita (PR) " + rs(z.perda) + ".");
      if (z.nFc) L.push("  FCST do mês anterior, somando os meses com FCST: prometeu resultado " + rs(z.fcRes) + " e o realizado foi " + rs(z.fcReal) + " (diferença " + rs(z.fcReal - z.fcRes) + "); faturamento previsto " + rs(z.fcFat) + " x realizado " + rs(z.fcFatReal) + ".");
      L.push("  ano: faturamento " + rs(z.fatAno) + " x executivo " + (z.fatMeta ? rs(z.fatMeta) : "sem Executivo") + " | resultado " + rs(z.resAno) + " x executivo " + (z.resMeta ? rs(z.resMeta) : "sem Executivo") + ".");
      L.push("  mês a mês (resultado real x executivo | FCST anterior): " + z.mm.map(function (t) { return MES[t[0]] + " " + rs(t[2]) + " x " + rs(t[4]) + (t[5] != null && t[5] !== 0 ? " | FCST " + rs(t[5]) : ""); }).join(" · ") + ".");
      if (z.ponteG) L.push("  ponte da margem (p.p.; negativo = custou mais que o executivo ajustado ao faturamento): " + z.ponteG.map(function (x) { return x[0] + " " + (x[1] > 0 ? "+" : "") + fmt(x[1], 2); }).join("; ") + ".");
      L.push("  grupos de custo, real x executivo (custo positivo): " + z.grupos.slice(0, 8).map(function (x) { return x.nome + " " + cu(x.real) + " x " + cu(x.exec); }).join("; ") + ".");
      if (z.piores.length) L.push("  OSs que mais tiraram resultado (resultado real x executivo): " + z.piores.map(function (o) { return o[1] + " " + rs(o[4]) + " x " + rs(o[5]); }).join("; ") + ".");
      if (z.diag) {
        L.push("  DIAGNÓSTICO INTEGRADO (soma das " + z.diagOS.length + " OSs do acompanhamento com book de " + MES[mes] + "; não cobre o negócio inteiro): " + diagLinhaGrupo("total dessas OSs", z.diag));
        z.diagOS.slice().sort(function (a, b) { return (a.d.RR - a.d.RE) - (b.d.RR - b.d.RE); }).slice(0, 6).forEach(function (x) { L.push("    " + diagLinhaGrupo(x.nome, x.d)); });
      } else L.push("  DIAGNÓSTICO INTEGRADO: sem books de OS deste negócio no mês (OVERHEAD e LOCACOES não têm OSs no acompanhamento).");
      if (z.melhores.length) L.push("  OSs que mais somaram: " + z.melhores.map(function (o) { return o[1] + " " + rs(o[4]) + " x " + rs(o[5]); }).join("; ") + ".");
    });
    return L.join("\n");
  }
  function conferirDiretoria(j) {
    var falta = [];
    if (!j || typeof j !== "object") return ["tudo"];
    if (!j.sumario || String(j.sumario).length < 200) falta.push("sumario");
    if (!j.negocios || NEGOCIOS.some(function (k) { return !j.negocios[k]; })) falta.push("negocios");
    if (!j.riscos) falta.push("riscos");
    if (!Array.isArray(j.decisoes) || j.decisoes.length < 2) falta.push("decisoes");
    return falta;
  }
  // ------------------------------------------------------------------ EMPRESA contra o FCST anterior e a meta (04/12/2026)
  // Usuario aprovou o modelo: mes e ano sempre contra o FCST anterior; o ano tambem contra a meta do painel
  // Acompanhamento Operacional; executivo so referencia. Destaques por negocio no resumo; OSs (ate 3 por negocio),
  // OSs novas e superintendencias na parte de baixo. O calculo fica no resumo_rpco.js (NPE_RESUMO.empresaFcst).
  var NEG_EMP = ["ROTINA", "PARADA", "LOCACOES", "OFICINA"];
  var NOME_GRUPO_E = { ALO: "hospedagem, refeições e transporte", HE: "horas extras", ENP: "encargos e provisões", MOV: "demissões e rescisões", SAL: "salário base", BEN: "benefícios",
    MAT: "materiais e EPI", SRV: "serviços de terceiros", LOC: "locações", CAN: "canteiro e veículos", DG: "despesas gerais", BMS: "BMSI", PRE: "prêmios", OUT: "outras contas" };
  function promptEmpresa(ano, mes, E) {
    var T = E.T, MT = E.metaT, L = [], mg = function (r, f) { return pct(f ? r / f : null); }, O = T.op || T, EN = T.enc;
    var resto = mes >= 12 ? "" : mes === 11 ? "dezembro" : mes === 10 ? "novembro e dezembro" : MESF[mes + 1] + " a dezembro";
    var ctD = function (ct) { if (!ct) return ""; return " (contrato que atravessa o ano: resultado do contrato " + rs(ct.rT) + ", faturamento " + rs(ct.fT) + (Math.abs(ct.rAnt) >= 1000 || Math.abs(ct.fAnt) >= 1000 ? "; anos anteriores resultado " + rs(ct.rAnt) + ", faturamento " + rs(ct.fAnt) : "") + (Math.abs(ct.rDep) >= 1000 || Math.abs(ct.fDep) >= 1000 ? "; depois de " + ano + " resultado " + rs(ct.rDep) : "") + ")"; };
    var credG = function (x) { return x.e > 0 || x.r > 0; }, ladoG = function (v) { return v > 0 ? "crédito de " + rs(v) : "custo de " + rs(-v); };
    // 30/12/2026: por OS vai o resultado x FCST anterior e a diferenca com nome (antes ia so a diferenca e a IA a escrevia como o resultado do mes)
    var parOS = function (r, d) { return "resultado " + rs(r) + " x FCST anterior " + rs(r - d) + " (diferença " + rs(d) + ")"; };
    var mesT = function (i) { return MESF[mes] + " " + parOS(i.rm, i.dM); }, projT = function (i) { return "diferença da projeção de " + resto + " contra o FCST anterior " + rs(i.dR); };
    L.push("Você é o controller sênior do Setor de Performance da NPE. Escreva o RELATÓRIO DA EMPRESA de " + MESF[mes] + "/" + ano + " (ROTINA, PARADA, LOCACOES e OFICINA, como no painel). COMECE PELO MÊS de " + MESF[mes] + " contra o FCST anterior; depois o ANO (realizado até " + MESF[mes] + " + projetado até dezembro), UMA VEZ SÓ: contra o FCST anterior. A META do painel Acompanhamento Operacional e o executivo são só REFERÊNCIA: não compare nada com eles (nunca abaixo/acima da meta, falta para a meta ou distância para a meta).");
    L.push("Estratégico e curto: onde a empresa ganha e perde resultado, quais negócios e OSs explicam (código e descrição como estão nos DADOS) e o que a diretoria precisa decidir. Não repita o mesmo número em dois textos.");
    L.push("");
    L.push("REGRAS");
    L.push("- Use SOMENTE os números dos DADOS, como estão: R$ 1.500.000 (sem centavos a partir de R$ 1.000), R$ 850,00 abaixo disso, negativos entre parênteses, R$ (647.973); percentuais com duas casas. Nunca abrevie (nada de 'mi' ou 'mil'). Custos sempre positivos; quando o FCST previa crédito, diga crédito.");
    L.push("- Toda comparação traz o valor de referência junto: real × FCST anterior, e a diferença. Nunca só a diferença.");
    L.push("- Por OS, no mês e no ano, escreva o resultado x o FCST anterior. A diferença, inclusive a da projeção, só aparece com a palavra diferença; nunca a escreva como se fosse o resultado do mês ou o valor da projeção.");
    L.push("- META (07/12/2026): a meta é a do cadastro e aparece só como REFERÊNCIA, fora da comparação, como o executivo. Pode citar o valor da meta, nunca a diferença para ela. As OSs encerradas entram no total e aparecem no detalhamento do negócio.");
    L.push("- CONTRATO: quando a OS tem um contrato que atravessa o ano (PARADA), o ano sozinho não é o resultado dela. Diga o efeito no ano e, junto, o resultado do contrato, para não parecer que o número do ano é o resultado da OS.");
    L.push("- OS nova (não estava no FCST anterior) em mobilização: o custo entra antes do faturamento; não trate como desvio de gestão. Se a projeção continua negativa depois de começar a faturar, peça ao gestor quando ela vira positiva.");
    L.push("- Ao falar de negócios ou OSs, um por linha: cada linha começa com o nome do negócio ou com o código e a descrição da OS; quebre a linha (\\n) a cada um.");
    L.push("- Pessoas são citadas só pelo nome; nunca presuma gênero. Não invente nada; sem registro, diga que não há registro. Todo valor em R$ que você escrever tem que estar nos DADOS ou ser a soma ou a diferença de valores que você cita no mesmo trecho, com as parcelas escritas. Nunca escreva um total sem as parcelas nem um número que não venha dos DADOS.");
    L.push("- Português do Brasil, tom executivo, frases curtas. **Negrito** só para 1 ou 2 números por texto. Não use a palavra proporção.");
    L.push("");
    L.push("SAÍDA: responda SOMENTE com um JSON válido, sem texto antes ou depois, sem ```:");
    L.push('{"sumario":"(2 parágrafos, até 900 caracteres: o 1º parágrafo é o mês contra o FCST anterior; o 2º é o ano, uma vez só, contra o FCST anterior)","negocios":{' + NEG_EMP.map(function (k) { return '"' + k + '":"(até 700 caracteres: o mês e o ano do negócio contra o FCST anterior, com as OSs que explicam)"'; }).join(",") + '},"riscos":"(até 600 caracteres: o que ameaça o resultado do ano)","decisoes":[{"acao":"(até 90 caracteres)","efeito":"(até 200 caracteres)","negocio":"(negócio e OSs)"}] (3 a 5 itens),"cobrar":"(até 240 caracteres: no máximo uma ação por negócio, separadas por ponto e vírgula, citando o negócio, o superintendente quando os DADOS ligam a OS a ele, a OS e o que corrigir; sem repetir os valores)"}');
    L.push("");
    L.push("DADOS (sem encargos financeiros)");
    L.push("EMPRESA, " + MESF[mes].toUpperCase() + ": faturamento " + rs(T.fm) + " x FCST " + rs(T.fmp) + " | resultado " + rs(T.rm) + " x FCST " + rs(T.rmp) + " (" + rs(T.dM) + ") | margem " + mg(T.rm, T.fm) + " x " + mg(T.rmp, T.fmp) + ". Impostos no mês " + (E.fat.imp >= 0 ? "menores" : "maiores") + " que o FCST em " + rs(Math.abs(E.fat.imp)) + "; faturamento menos impostos " + rs(E.fat.d + E.fat.imp) + "." + (E.fat.queda ? " Maior queda de faturamento: " + E.fat.queda.nome + " " + rs(E.fat.queda.d) + "." : ""));
    L.push("GRUPOS DE CONTAS EM " + MESF[mes].toUpperCase() + " (custo positivo; real x FCST; a soma de todos com o faturamento menos impostos fecha a diferença do resultado):");
    E.custos.filter(function (x) { return Math.abs(x.d) >= 100000; }).sort(function (a, b) { return a.d - b.d; }).forEach(function (x) {
      L.push("  " + (NOME_GRUPO_E[x.g] || x.g) + ": " + (credG(x) ? ladoG(x.r) + " x " + ladoG(x.e) + " previsto" : rs(-x.r) + " x " + rs(-x.e)) + " (efeito no resultado " + rs(x.d) + ")" + (x.oss.length ? "; OSs: " + x.oss.map(function (o) { return o.nome + " " + rs(o.d) + (o.semFc ? " sem FCST" : ""); }).join(", ") : x.neg ? "; principalmente " + x.neg.n : "") + ".");
    });
    L.push("");
    L.push("EMPRESA, ANO " + ano + " (realizado até " + MESF[mes] + " + projetado até dezembro): total faturamento " + rs(T.fa) + " x FCST anterior " + rs(T.fp) + " | total resultado " + rs(T.ra) + " x FCST anterior " + rs(T.rp) + " | margem " + mg(T.ra, T.fa) + " x " + mg(T.rp, T.fp) + ".");
    if (MT) L.push("REFERÊNCIA (fora da comparação; não use para avaliar): Meta Operacional (soma das metas dos negócios) faturamento " + rs(MT.f) + ", resultado " + rs(MT.r) + ", margem " + mg(MT.r, MT.f) + ".");
    L.push("ANO x FCST ANTERIOR: resultado " + rs(T.dA) + " = " + MESF[mes] + " " + rs(T.dM) + " + projeção de " + resto + " " + rs(T.dR) + ". Faturamento do ano " + rs(T.fa - T.fp) + ".");
    if (E.novas.length) {
      L.push("OSs NOVAS (não estavam no FCST anterior): somam resultado " + rs(E.nv.ra) + " e faturamento " + rs(E.nv.fa) + " no ano; as OSs que já existiam variaram " + rs(T.dA - E.nv.ra) + ".");
      E.novas.forEach(function (x) { L.push("  " + x.nome + " (estágio " + (x.est || "–") + (x.ini ? ", início " + x.ini.split("-").reverse().join("/") : "") + "): " + MESF[mes] + " faturamento " + rs(x.fm) + ", resultado " + rs(x.rm) + "; ano faturamento " + rs(x.fa) + ", resultado " + rs(x.ra) + (x.mobiliz ? " — em mobilização: custo antes do faturamento" : "") + (x.negDepois ? " — projeção negativa mesmo faturando" : "") + "."); });
    }
    E.N.forEach(function (z) {
      var A = z.A, Op = z.op || A;
      L.push("");
      L.push("NEGÓCIO " + z.neg + ": " + MESF[mes] + " resultado " + rs(A.rm) + " x FCST " + rs(A.rmp) + (z.mesOS && z.mesOS.length ? " (OSs: " + z.mesOS.map(function (i) { return i.nome + ": " + mesT(i) + (resto && i.dR * i.dM < 0 && Math.abs(i.dR) >= 0.5 * Math.abs(i.dM) ? ", " + projT(i) : ""); }).join("; ") + ")" : "") + ". Ano total: faturamento " + rs(A.fa) + " x FCST anterior " + rs(A.fp) + " | resultado " + rs(A.ra) + " x FCST anterior " + rs(A.rp) + ".");
      if (z.meta) L.push("  referência (fora da comparação): meta do negócio faturamento " + rs(z.meta.f) + ", resultado " + rs(z.meta.r) + ".");
      if (z.enc && (Math.abs(z.enc.ra) >= 1000 || Math.abs(z.enc.fa) >= 1000)) L.push("  OSs encerradas (incluídas no total): " + z.enc.n + " OSs, resultado " + rs(z.enc.ra) + ", faturamento " + rs(z.enc.fa) + (z.enc.its.some(function (i) { return i.ct; }) ? "; " + z.enc.its.filter(function (i) { return i.ct; }).slice(0, 2).map(function (i) { return i.nome + " ano " + rs(i.ra) + ctD(i.ct); }).join("; ") : "") + ".");
      if (z.vf.top.length) L.push("  contra o FCST anterior (diferença do negócio no ano " + rs(A.dA) + "): " + z.vf.top.map(function (i) { return i.nome + ": ano " + parOS(i.ra, i.dA) + " (" + mesT(i) + (resto ? ", " + projT(i) : "") + (i.semFc ? ", OS nova" : "") + ")" + ctD(i.ct); }).join("; ") + ".");
      if (z.vf.confirmar.length) L.push("  a confirmar (o mês e a projeção andaram em sentidos opostos): " + z.vf.confirmar.map(function (i) { return i.nome + ": " + mesT(i) + ", " + projT(i) + ctD(i.ct); }).join("; ") + ".");
    });
    if (E.sup && E.sup.length) {
      L.push("");
      L.push("SUPERINTENDÊNCIAS (OSs da CTT de cada superintendente; LOCACOES = o negócio inteiro):");
      E.sup.forEach(function (s) { var A = s.A, Op = s.op || A; L.push("  " + s.nome + ": " + MESF[mes] + " " + rs(A.rm) + " x FCST " + rs(A.rmp) + " | ano total " + rs(A.ra) + " x FCST anterior " + rs(A.rp) + (s.meta ? " | referência (fora da comparação): meta " + rs(s.meta.r) : "") + (s.enc ? " | encerradas (incluídas no total) " + rs(s.enc.ra) : "") + (s.topMes.length ? " | no mês: " + s.topMes.map(function (o) { return o.nome + " " + parOS(o.rm, o.dM); }).join("; ") : "") + "."); });
    }
    return L.join("\n");
  }
  function conferirEmpresa(j) {
    var falta = [];
    if (!j || typeof j !== "object") return ["tudo"];
    if (!j.sumario || String(j.sumario).length < 200) falta.push("sumario");
    if (!j.negocios || NEG_EMP.some(function (k) { return !j.negocios[k]; })) falta.push("negocios");
    if (!j.riscos) falta.push("riscos");
    if (!Array.isArray(j.decisoes) || j.decisoes.length < 2) falta.push("decisoes");
    if (!j.cobrar || String(j.cobrar).length < 40) falta.push("cobrar");
    return falta;
  }
  // 30/12/2026: linhas em que a diferenca de uma OS aparece sem ser chamada de diferenca
  function difComoValor(j, E) {
    var ruins = [], txt = [j.sumario, j.riscos].concat(NEG_EMP.map(function (k) { return (j.negocios || {})[k]; })).join("\n").split(/\n|;/), its = {};
    E.N.forEach(function (z) { (z.mesOS || []).concat(z.vf.top, z.vf.confirmar).forEach(function (i) { its[i.os] = i; }); });
    Object.keys(its).forEach(function (c) {
      var i = its[c];
      [["dM", i.rm], ["dR", null]].forEach(function (q) {
        var d = i[q[0]]; if (!d || Math.abs(d) < 1000 || (q[1] != null && Math.abs(d - q[1]) < 1)) return;
        var v = rs(d);
        txt.forEach(function (l) { if (l.indexOf(c) >= 0 && l.indexOf(v) >= 0 && !/diferen|a mais|a menos|acima|abaixo|melhor|pior|caiu|subiu|queda|efeito/i.test(l)) ruins.push(c + " " + v); });
      });
    });
    return ruins.filter(function (x, n) { return ruins.indexOf(x) === n; });
  }
  async function gerarEmpresaFcst(opts, ano, mes, D, E) {
    try { E.oss = Object.keys(await elegMesSet(ano, mes)).sort(); } catch (eS) { E.oss = []; }   // a RPCO reconhece a empresa pelas OSs elegiveis
    progresso("A IA está escrevendo o relatório da empresa…");
    var jaPediu = false, confE = function (x) {
      var f = conferirEmpresa(x), d = f.length ? [] : difComoValor(x, E);
      if (d.length) { if (!jaPediu) { jaPediu = true; f.push("resultado da OS x FCST anterior (estes valores são a diferença, não o resultado: " + d.join("; ") + ")"); } else console.warn("[BOOK] diferença escrita como resultado:", d); }
      return f;
    };
    var gc = await gerarConferido(promptEmpresa(ano, mes, E), confE), j = gc.j, falta = gc.falta;
    if (falta.length) throw new Error("A IA não completou o relatório (faltou: " + falta.join(", ") + ").");
    var cobrar = String(j.cobrar || "").trim(), blocos = window.NPE_RESUMO.blocosEmpresa(E, cobrar);
    var s2 = A.sessaoAcesso ? A.sessaoAcesso() : null;
    var book = { v: 3, nivel: "dir", nome: "EMPRESA", ano: ano, mes: mes, em: new Date().toISOString(), por: s2 ? s2.login : "", D: D, E: E, blocos: blocos,
      txt: { sumario: j.sumario, negocios: j.negocios, riscos: j.riscos, decisoes: j.decisoes.slice(0, 5), cobrar: cobrar } };
    if (opts.gravar === false) return book;
    progresso("Gravando no SharePoint…");
    await gravar("dir", "EMPRESA", book);
    try { await gravarRpco("dir", "EMPRESA", { v: 5, nivel: "dir", rotulo: "EMPRESA", m: mes, oss: E.oss, nOS: E.oss.length }, cobrar, { nome: "EMPRESA", ano: ano, mes: mes, blocos: blocos, titulo: "RESUMO PARA A RPCO · CONTRA O FCST ANTERIOR E A META" }); } catch (eR) { console.warn("resumo RPCO da empresa", eR); }
    return book;
  }
  function renderEmpresaFcst(b) {
    var E = b.E, T = E.T, MT = E.metaT, t = b.txt || {}, h = [], nc = 0, m = b.mes, mesN = MESF[m], fig = 0;
    var mg = function (r, f) { return pct(f ? r / f : null); }, dif = function (v) { return '<td class="' + (v < 0 ? "neg" : "pos") + '">' + (v > 0 ? "+" : "") + moeda(v) + "</td>"; };
    function par(txt) { return String(txt || "").split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) { return "<p>" + rico(p) + "</p>"; }).join(""); }
    function cap(n, tit, corpo) { return '<section class="rl-cap"><h2><span>' + n + "</span>" + tit + "</h2>" + corpo + "</section>"; }
    function figura(titulo, sub, corpo) { fig++; return '<figure class="rl-fig"><figcaption><b>Figura ' + fig + ".</b> " + esc(titulo) + (sub ? "<span>" + esc(sub) + "</span>" : "") + "</figcaption>" + corpo + "</figure>"; }
    function cel(l, v, s2, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s2 + "</span></div>"; }
    function tab(cab, linhas, nota) { return '<div class="rl-tab"><table><thead><tr>' + cab.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + linhas.join("") + "</tbody></table>" + (nota ? '<p class="rl-nota">' + nota + "</p>" : "") + "</div>"; }
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Relatório da Diretoria</span><span class="rl-per">' + mesN + " de " + b.ano + '</span></div><h1>Resultado da empresa contra o FCST anterior</h1><div class="rl-ficha"><span>ROTINA · PARADA · LOCACOES · OFICINA · valores sem encargos financeiros</span></div></header>');
    // 04/12/2026 (usuario): comeca pelo mes; no ano, o total contra o FCST anterior e so as OSs novas, ativas e atuais contra a meta
    // 05/12/2026 (usuario): o quadro mes x FCST anterior e ano x FCST anterior abre o relatorio (antes do resumo para a RPCO);
    // cada cartao mostra quanto ficou acima (verde) ou abaixo (vermelho) do FCST; o aviso vai no fundo do cartao e o valor
    // fica na cor normal (vermelho so para negativo). Margem: diferenca em pontos percentuais.
    var Op = T.op || T;
    function varCel(l, v, p, fmtV, ehMg, ehMeta) {
      var d = ehMg ? (v - p) * 100 : (p ? (v - p) / Math.abs(p) * 100 : null), rf = ehMeta ? "da meta" : "do FCST";
      var txt = d == null ? "" : (d > 0 ? "+" : d < 0 ? "−" : "") + Math.abs(d).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + (ehMg ? " p.p." : "%") + (d > 0 ? " acima " + rf : d < 0 ? " abaixo " + rf : " igual " + (ehMeta ? "à meta" : "ao FCST"));
      return '<div class="rl-num ' + (v >= p ? "ok" : "bad") + '"><span class="l">' + l + '</span><span class="v">' + fmtV(v) + '</span><span class="s">' + (ehMeta ? "Meta " : "FCST anterior ") + fmtV(p) + "</span>" +
        (txt ? '<span class="d ' + (d > 0 ? "up" : d < 0 ? "dn" : "") + '">' + txt + "</span>" : "") + "</div>";
    }
    var temFp = T.fp != null && isFinite(T.fp);
    h.push('<section class="rl-nums rl-nums-fcst"><div class="rl-nums-g"><h3>' + esc(mesN.charAt(0).toUpperCase() + mesN.slice(1)) + " · realizado x FCST anterior</h3>" +
      varCel("Faturamento", T.fm, T.fmp, moeda) + varCel("Resultado", T.rm, T.rmp, moeda) + (T.fm && T.fmp ? varCel("Margem", T.rm / T.fm, T.rmp / T.fmp, pct, true) : "") +
      '</div><div class="rl-nums-g"><h3>Ano · realizado + projetado até dez x FCST anterior</h3>' +
      (temFp ? varCel("Faturamento", T.fa, T.fp, moeda) : "") + varCel("Resultado", T.ra, T.rp, moeda) + (temFp && T.fa && T.fp ? varCel("Margem", T.ra / T.fa, T.rp / T.fp, pct, true) : "") + "</div></section>");
    // 18/12/2026 (usuario): creditos tributarios fora dos numeros -- nota com o valor e o resultado do ano como ficaria com eles
    var CR = E.cred || b.credCons || null;
    if (CR && (CR.ra || CR.fa)) {
      var crM = CR.m && CR.m[m] ? CR.m[m].r : 0, fCom = T.fa + CR.fa, rCom = T.ra + CR.ra;
      h.push('<div class="rl-nota-caixa rl-cred"><p class="rl-nota"><b>Créditos tributários fora dos números.</b> Os créditos tributários (F95000, Overhead) somam ' + moeda(CR.ra) + " no ano" + (crM ? " (" + moeda(crM) + " em " + mesN + ")" : " (nada em " + mesN + ")") +
        " e não estão nos valores acima: este relatório é o resultado da Operação (ROTINA, PARADA, LOCACOES e OFICINA). Com os créditos, o ano ficaria assim:</p>" +
        tab(["Ano · realizado + projetado até dez", "Faturamento", "Resultado", "Margem"], [
          "<tr><td>Sem os créditos (números do relatório)</td><td>" + moeda(T.fa) + "</td><td>" + moeda(T.ra) + "</td><td>" + mg(T.ra, T.fa) + "</td></tr>",
          "<tr><td>Créditos tributários</td><td>" + (CR.fa ? moeda(CR.fa) : "–") + "</td><td>" + moeda(CR.ra) + "</td><td>–</td></tr>",
          "<tr><td><b>Com os créditos</b></td><td><b>" + moeda(fCom) + "</b></td><td><b>" + moeda(rCom) + "</b></td><td><b>" + mg(rCom, fCom) + "</b></td></tr>"]) + "</div>");
    }
    // 07/12/2026 (usuario): a meta saiu da comparacao; o valor da meta da empresa aparece so como referencia
    if (MT) h.push('<p class="rl-nota">Meta Operacional (referência, fora da comparação; soma das metas dos negócios): faturamento ' + moeda(MT.f) + " · resultado " + moeda(MT.r) + " · margem " + pct(MT.f ? MT.r / MT.f : null) + ".</p>");
    if (b.blocos && window.NPE_RESUMO) h.push('<section class="rl-cap rl-resumo"><h2><span>★</span>Resumo para a RPCO · contra o FCST anterior</h2><div style="font-size:18px;line-height:1.55">' + window.NPE_RESUMO.blocosHTML(b.blocos) + "</div></section>");
    if (b.D) h.push(secIdxDir(b.D, b));
    var tabN = tab(["Negócio", "Resultado de " + MES[m], "FCST de " + MES[m], "Resultado do ano", "FCST anterior", "OSs ativas", "Meta Operacional (referência)", "Encerradas"], E.N.map(function (z) {
      var o = z.op || z.A;
      return "<tr><td>" + esc(z.neg) + '</td><td class="' + (z.A.rm < z.A.rmp ? "neg" : "pos") + '">' + moeda(z.A.rm) + "</td><td>" + moeda(z.A.rmp) + '</td><td class="' + (z.A.ra < z.A.rp ? "neg" : "pos") + '">' + moeda(z.A.ra) + "</td><td>" + moeda(z.A.rp) +
        '</td><td>' + moeda(o.ra) + "</td><td>" + (z.meta ? moeda(z.meta.r) : "–") + "</td><td>" + (z.enc ? moeda(z.enc.ra) : "–") + "</td></tr>";
    }), "Resultado do ano = total do negócio, contra o FCST anterior. A Meta Operacional (meta do painel Acompanhamento Operacional; OSs novas, ativas e atuais) aparece só como referência, fora da comparação; as encerradas ficam na última coluna.");
    h.push(cap(++nc, "Sumário executivo", '<div class="rl-txt">' + par(t.sumario) + "</div>" + figura("Os negócios", "ano e " + mesN, tabN)));
    E.N.forEach(function (z) {
      var corpo = par(t.negocios && t.negocios[z.neg]), vm = z.vm;
      var vf = z.vf, lf = vf.top.concat(vf.confirmar.filter(function (c) { return !vf.top.some(function (x) { return x.os === c.os; }); }));
      if (lf.length) corpo += figura("Contra o FCST anterior · " + z.neg, "ano " + moeda(z.A.ra) + " contra " + moeda(z.A.rp) + " (" + (z.A.dA > 0 ? "+" : "") + moeda(z.A.dA) + ")",
        tab(["OS", "Resultado do ano", "FCST anterior", "Diferença", MES[m] + " x FCST", "Projeção x FCST"], lf.map(function (i) {
          var nota = vf.confirmar.some(function (c) { return c.os === i.os; }) ? (i.dM < 0 ? " · confirmar a recuperação" : " · confirmar o corte da projeção") : (i.semFc ? " · OS nova" : "");
          return "<tr><td>" + esc(i.nome) + esc(nota) + "</td><td>" + moeda(i.ra) + "</td><td>" + moeda(i.ra - i.dA) + "</td>" + dif(i.dA) + dif(i.dM) + dif(i.dR) + "</tr>";
        })));
      h.push(cap(++nc, z.neg, corpo));
    });
    if (E.novas.length) h.push(cap(++nc, "OSs novas (não estavam no FCST anterior)", figura("Quanto cada OS nova mudou o ano", "somam " + moeda(E.nv.ra) + " de resultado e " + moeda(E.nv.fa) + " de faturamento",
      tab(["OS", "Estágio · início", "Faturamento de " + MES[m], "Resultado de " + MES[m], "Faturamento do ano", "Resultado do ano"], E.novas.map(function (x) {
        return "<tr><td>" + esc(x.nome) + (x.mobiliz ? "<br><small>em mobilização: o custo entra antes do faturamento</small>" : "") + (x.negDepois ? "<br><small>projeção negativa mesmo faturando: cobrar quando vira positiva</small>" : "") + "</td><td>" + esc((x.est || "–") + (x.ini ? " · " + x.ini.split("-").reverse().join("/") : "")) + "</td><td>" + moeda(x.fm) + "</td><td>" + moeda(x.rm) + "</td><td>" + moeda(x.fa) + '</td><td class="' + (x.ra < 0 ? "neg" : "pos") + '">' + moeda(x.ra) + "</td></tr>";
      })))));
    if (E.sup && E.sup.length) {
      var ns = E.sup.filter(function (s) { return s.topMes.length; }).map(function (s) { return "<p>" + esc(s.nome) + ": em " + esc(mesN) + ", quase toda a diferença está em " + esc(s.topMes.map(function (o) { return o.nome + " (" + (o.dM > 0 ? "+" : "") + moeda(o.dM) + ")"; }).join(" e ")) + ".</p>"; }).join("");
      h.push(cap(++nc, "Superintendências", figura("Superintendências contra o FCST anterior", "OSs da CTT de cada superintendente; meta (OSs ativas e atuais) só como referência; LOCACOES = o negócio inteiro",
        tab(["Superintendente", MES[m] + " real", MES[m] + " FCST", "Ano (total)", "FCST anterior", "Ano x FCST", "OSs ativas", "Meta (referência)", "Encerradas"], E.sup.map(function (s) {
          var A = s.A, Op = s.op || A; return "<tr><td>" + esc(s.nome) + "</td><td>" + moeda(A.rm) + "</td><td>" + moeda(A.rmp) + "</td><td>" + moeda(A.ra) + "</td><td>" + moeda(A.rp) + "</td>" + dif(A.dA) + "<td>" + moeda(Op.ra) + "</td><td>" + (s.meta ? moeda(s.meta.r) : "–") + "</td><td>" + (s.enc ? moeda(s.enc.ra) : "–") + "</td></tr>";
        }))) + ns));
    }
    h.push(cap(++nc, "Riscos para o ano", par(t.riscos)));
    h.push(cap(++nc, "Decisões", '<ol class="rl-plano">' + (t.decisoes || []).map(function (p) { return "<li><b>" + esc(p.acao || "") + "</b>" + (p.efeito ? "<span>" + rico(p.efeito) + "</span>" : "") + (p.negocio ? "<em>" + esc(p.negocio) + "</em>" : "") + "</li>"; }).join("") + "</ol>"));
    h.push('<div class="bk-fontes">Resultado da empresa direto do painel RESULTADOS (realizado, FCST anterior e projeção), sem encargos financeiros; meta da lista do painel Acompanhamento Operacional. Textos escritos por IA. Gerado em ' + esc(new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (b.por ? " por " + esc(b.por) : "") + ".</div>");
    return '<article class="rl">' + h.join("") + "</article>";
  }
  // 10/12/2026 (usuario): "Atual" do comparativo do Conselho = ano da empresa (realizado ate o mes + projetado ate
  // dezembro), o mesmo total do relatorio da empresa (NPE_RESUMO.empresaFcst: ROTINA, PARADA, LOCACOES e OFICINA,
  // encerradas incluidas, sem encargos financeiros). Mes = o do filtro do Power BI; sem filtro, o ultimo fechado.
  async function anoAtualEmpresa(ano, mes) {
    ano = ano || anoAtivo(); mes = mes || mesAtivo() || (A.ultimoMesFechado ? A.ultimoMesFechado(ano) : 0);
    if (!(mes >= 1)) throw new Error("sem mês fechado no ano " + ano);
    var tk = await obterToken();
    var dados = await lerDadosFluxo("-", ano, mes, tk, null, { diretoria: "1" });
    return atualDeDados(dados, ano, mes);
  }
  // 14/12/2026 (usuario): a ultima leitura do Atual fica gravada (BOOK_DIR CONSELHO <ano>) e e ela que aparece ao
  // abrir a Diretoria; so o ↻ Atualizar dados (ou gerar o relatorio da Diretoria) le o painel de novo e regrava.
  async function gravarConsAtual(d, login) {
    if (!d || !d.ano) return;
    var s = A.sessaoAcesso ? A.sessaoAcesso() : null;
    var reg = { ano: d.ano, mes: d.mes, fa: d.fa, ra: d.ra, op: d.op || null, neg: d.neg, negCls: d.negCls, ss: d.ss, meta: d.meta || null, versoes: d.versoes || null, cred: d.cred || null, em: new Date().toISOString(), por: login || (s && s.login) || "" };
    await gravar("dir", "CONSELHO " + d.ano, reg);
    return reg;
  }
  // 18/12/2026 (usuario): creditos tributarios (negocio CREDITOS TRIBUTARIOS da CTT, F95000, Overhead) ficam fora dos
  // numeros da Diretoria (resultado da Operacao), mas o valor aparece numa nota com o resultado como ficaria com eles.
  // Vem do painel pelas linhas DC da Consulta_Dir (r = faturamento, e = resultado, por mes); sem as linhas = null.
  function credDeDados(dir) {
    var c = null;
    (dir || []).forEach(function (r0) {
      var x = {}; Object.keys(r0).forEach(function (k) { x[String(k).replace(/^.*\[|\]$/g, "")] = r0[k]; });
      if (x.tipo !== "DC") return;
      var m = parseInt(x.mes, 10) || 0, f = +x.r || 0, r = +x.e || 0;
      c = c || { fa: 0, ra: 0, m: {}, neg: String(x.a || "") };
      c.fa += f; c.ra += r; if (m && (f || r)) c.m[m] = { f: f, r: r };
    });
    return c;
  }
  function atualDeDados(dados, ano, mes) {
    var E = window.NPE_RESUMO && window.NPE_RESUMO.empresaFcst ? window.NPE_RESUMO.empresaFcst(dados.dir, dados.meta, ano, mes, grupoFx) : null;
    if (!E || !E.T) throw new Error("o painel não devolveu o resultado por negócio");
    // 17/12/2026 (usuario): contra a Meta Operacional, o Atual SEM as OSs encerradas -- a mesma regra do relatorio da
    // empresa (empresaFcst: OSs novas, ativas e atuais; LOCACOES inteiro): ofa/ora por negocio, op no total.
    var neg = {}, encOS = {};
    (E.N || []).forEach(function (z) {
      neg[z.neg] = { fa: z.A.fa, ra: z.A.ra, ofa: z.op ? z.op.fa : z.A.fa, ora: z.op ? z.op.ra : z.A.ra };
      ((z.enc && z.enc.its) || []).forEach(function (i) { encOS[String(i.os || "").toUpperCase()] = 1; });
    });
    // negocio x classificacao: linhas EO (valores da OS) + EA (Classificacao da CTT da propria OS), exatas da CTT
    var NEGS = ["ROTINA", "PARADA", "LOCACOES", "OFICINA"], cls = {}, vals = {}, negOS = {}, ss = null;
    (dados.dir || []).forEach(function (r0) {
      var x = {}; Object.keys(r0).forEach(function (k) { x[String(k).replace(/^.*\[|\]$/g, "")] = r0[k]; });
      var c = String(x.b || "").toUpperCase();
      if (x.tipo === "EO") { negOS[c] = String(x.a || "").toUpperCase(); vals[c] = { fa: +x.r || 0, ra: +x.f || 0 }; }
      else if (x.tipo === "EA") cls[c] = String(String(x.c || "").split("|")[5] || "").trim();
      // 11/12/2026: ES = SSMA por OS (Centro_Custo_Relacionado2) e mes: r = SAA, e = quase acidente, f = SAF, g = CAF ('SSMA APP - REATIVOS')
      else if (x.tipo === "ES") { var cs = String(x.a || "").toUpperCase(), ms = parseInt(x.mes, 10) || 0; ss = ss || {}; (ss[cs] = ss[cs] || {})[ms] = { saa: +x.r || 0, qa: +x.e || 0, saf: +x.f || 0, caf: +x.g || 0 }; }
    });
    var negCls = {};
    Object.keys(vals).forEach(function (c) {
      var n = negOS[c]; if (NEGS.indexOf(n) < 0) return;
      var k = cls[c] || "SEM CLASSIFICACAO NA CTT", a = (negCls[n] = negCls[n] || {}), b = (a[k] = a[k] || { fa: 0, ra: 0, n: 0, ofa: 0, ora: 0 });
      b.fa += vals[c].fa; b.ra += vals[c].ra; b.n++;
      if (!encOS[c]) { b.ofa += vals[c].fa; b.ora += vals[c].ra; }
    });
    var meta = consMetaDeE(E);
    if (meta) {
      // 17/12/2026 (usuario): a Meta Operacional tambem e aberta por classificacao (aba Metas do Destaques: Empresa por classificacao)
      meta.cls = {};
      (dados.meta || []).forEach(function (m) {
        if (!m || String(m.Ativo || "") === "Nao" || (m.Ano && +m.Ano !== +ano) || String(m.Nivel || "").toUpperCase() !== "EMPRESA" || String(m.Negocio || "").trim()) return;
        var c = String(m.Classificacao || "").trim().toUpperCase(); if (!c) return;
        var x = (meta.cls[c] = meta.cls[c] || { f: 0, r: 0 }); x.f += +m.FatMeta || 0; x.r += +m.ResMeta || 0;
      });
    }
    return { ano: ano, mes: mes, fa: E.T.fa, ra: E.T.ra, op: E.T.op ? { fa: E.T.op.fa, ra: E.T.op.ra } : null, neg: neg, negCls: negCls, ss: ss, meta: meta, versoes: consVersoesDeMetas(dados.meta, ano), cred: credDeDados(dados.dir) };
  }
  // 17/12/2026 (usuario): Budget e revisoes do Conselho passaram para a aba Metas do Destaques (META_FINANCEIRA,
  // Nivel CONSELHO_<versao>, por negocio x classificacao, Mes 0 = ano ou 1-12). Aqui vira o total do ano por linha,
  // no mesmo formato do cadastro antigo (bcLinhas), e fica gravado com o Atual.
  function consVersoesDeMetas(metas, ano) {
    var out = {}, idx = {}, tem = false;
    (metas || []).forEach(function (m) {
      var nv = String(m && m.Nivel || "").toUpperCase(), mm = /^CONSELHO_(\w+)$/.exec(nv);
      if (!mm || String(m.Ativo || "") === "Nao" || (m.Ano && +m.Ano !== +ano)) return;
      var v = mm[1], negR = String(m.Negocio || ""), neg = String(m.Descricao || "") || negR, cla = String(m.Classificacao || ""), k = v + "|" + negR + "|" + neg + "|" + cla;
      if (!idx[k]) { idx[k] = { negR: negR, neg: neg, cla: cla, fat: 0, res: 0, p: { comentario: String(m.Justificativa || "") } }; (out[v] = out[v] || []).push(idx[k]); }
      idx[k].fat += +m.FatMeta || 0; idx[k].res += +m.ResMeta || 0; tem = true;
    });
    return tem ? out : null;
  }
  // 17/12/2026 (usuario): Meta Operacional = soma das metas dos negocios (a mesma do relatorio da empresa, E.metaT),
  // aberta por negocio; nao tem classificacao.
  function consMetaDeE(E) {
    if (!E || !E.metaT || !(E.metaT.f || E.metaT.r)) return null;
    var m = { f: E.metaT.f, r: E.metaT.r, neg: {} };
    (E.N || []).forEach(function (z) { if (z.meta && (z.meta.f || z.meta.r)) m.neg[z.neg] = { f: z.meta.f, r: z.meta.r }; });
    return m;
  }
  async function gerarDiretoria(opts) {
    opts = opts || {};
    var ano = opts.ano || anoAtivo(), mes = opts.mes || mesAtivo() || (A.ultimoMesFechado ? A.ultimoMesFechado(ano) : 0);
    if (!(mes >= 1)) throw new Error("Selecione o mês no Power BI.");
    var tk;
    if (opts.token) tk = { login: opts.login, token: opts.token };
    else if (opts.login && opts.senha) {
      var aa = await A.autenticarAcesso(opts.login, opts.senha);
      if (!aa.ok || String(aa.token || "").length !== 64) throw new Error(aa.erro || "O login do agente nao gerou token.");
      tk = { login: String(opts.login).toLowerCase().trim(), token: aa.token };
    } else tk = await obterToken();
    progresso("Lendo o resultado da empresa por negócio no painel…");
    var dados = await lerDadosFluxo("-", ano, mes, tk, opts.urlFluxo, { diretoria: "1" });
    if (!dados.dir || !dados.dir.length) throw new Error("O painel não devolveu os dados por negócio (perfil sem acesso ou fluxo sem a Consulta Dir).");
    try { var dCons = atualDeDados(dados, ano, mes); await gravarConsAtual(dCons, tk.login); if (_cons.ano === ano) { _cons.d = dCons; _cons.erro = ""; } } catch (eCons) { console.warn("Atual do Conselho", eCons); }
    var D = montarDiretoria(dados.dir, mes);
    // 04/12/2026 (usuario aprovou): empresa contra o FCST anterior e a meta; fluxo antigo (sem as linhas EO) segue o caminho anterior
    var E = null;
    try { E = window.NPE_RESUMO && window.NPE_RESUMO.empresaFcst ? window.NPE_RESUMO.empresaFcst(dados.dir, dados.meta, ano, mes, grupoFx) : null; } catch (eE) { E = null; console.warn("empresa x FCST", eE); }
    if (E) { E.cred = credDeDados(dados.dir); return gerarEmpresaFcst(opts, ano, mes, D, E); }
    // 23/11/2026: diagnostico por negocio = soma das OSs com book do mesmo mes (a consulta por negocio no modelo
    // estoura o limite de memoria da capacidade; o book de cada OS ja traz o efetivo do executivo e do PR)
    try {
      progresso("Somando o diagnóstico de efetivo dos books das OSs…");
      var bOS = await lerNivel("os", true), porNeg = {}, sElD = await elegMesSet(ano, mes);
      Object.keys(bOS).forEach(function (k) {
        var bk = bOS[k].d; if (!bk || bk.mes !== mes || bk.ano !== ano || !bk.S) return;
        if (!sElD[String(bk.os || k).toUpperCase()]) return;   // 02/12: OS fora da elegibilidade do mes
        if (!bk.S.rh || !bk.S.rh.efetPR) return;   // 07/12/2026: diagnostico contra o FCST anterior e o PR
        var dg = diagResumo(diagEfetivo(bk.S)); if (!dg) return;
        var ng = String(bk.neg || "").toUpperCase(); (porNeg[ng] = porNeg[ng] || []).push({ nome: nomeOS(bk.os, bk.desc), d: dg });
      });
      D.forEach(function (z) { var l = porNeg[String(z.neg).toUpperCase()] || []; z.diagOS = l; z.diag = l.length ? somarDiag(l.map(function (x) { return x.d; })) : null; });
    } catch (eD) { /* sem books de OS: o relatorio segue sem o diagnostico */ }
    var RD = null;
    try {
      var mr = await lerRpco(true), porOS = {};
      Object.keys(mr).forEach(function (k) { var d0 = mr[k].d; if (!d0 || d0.ano !== ano || d0.mes !== mes) return; if (d0.nivel !== "os" && d0.bases) d0.bases.forEach(function (b) { if (b && b.os && !porOS[b.os]) porOS[b.os] = b; }); });
      Object.keys(mr).forEach(function (k) { var d0 = mr[k].d; if (d0 && d0.nivel === "os" && d0.ano === ano && d0.mes === mes && d0.R && d0.R.base) porOS[d0.R.base.os || d0.chave] = d0.R.base; });
      // OSs elegiveis sem resumo gravado no mes: le os dados no painel (sem IA) para a empresa ficar completa
      if (A.garantirHierarquia) await A.garantirHierarquia();
      var sElR = await elegMesSet(ano, mes);
      Object.keys(porOS).forEach(function (k) { if (!sElR[String(k).toUpperCase()]) delete porOS[k]; });   // 02/12: so OS elegivel no mes
      var faltam = (await elegiveisMes(ano, mes)).filter(function (o) { return !porOS[o.codigo]; }), nf = 0;
      try { if (window.METAS_DB && !window.METAS_DB.carregado && typeof window.carregarMetasDoFluxo === 'function') await window.carregarMetasDoFluxo(); } catch (eM) {}
      async function trabD() { while (faltam.length) { var o = faltam.shift(); try { var bk = await resumoOS(o, ano, mes, tk, opts.urlFluxo); if (bk.base) porOS[o.codigo] = bk.base; } catch (eF) {} nf++; progresso("Resumo da RPCO: lendo as OSs sem resumo no painel (" + nf + ")…"); } }
      if (faltam.length) await Promise.all([trabD(), trabD(), trabD()]);
      var bD = Object.keys(porOS).map(function (k) { return porOS[k]; });
      RD = bD.length && window.NPE_RESUMO ? window.NPE_RESUMO.deBases(bD, "dir", "EMPRESA") : null;
    } catch (eD2) { RD = null; }
    var prompt = promptDiretoria(ano, mes, D) + (RD ? promptCobrar(RD, 160, "1 ação", "as superintendências e OSs") : "");
    progresso("A IA está escrevendo o relatório da Diretoria…");
    var gc = await gerarConferido(prompt, function (jj) { var fx = conferirDiretoria(jj); if (RD && jj && (!jj.cobrar || String(jj.cobrar).length < 40)) fx.push("cobrar"); return fx; }), j = gc.j, falta = gc.falta;
    if (falta.length) throw new Error("A IA não completou o relatório (faltou: " + falta.join(", ") + ").");
    var s2 = A.sessaoAcesso ? A.sessaoAcesso() : null;
    var book = { v: 2, nivel: "dir", nome: "EMPRESA", ano: ano, mes: mes, em: new Date().toISOString(), por: s2 ? s2.login : "", D: D,
      resumo: RD, txt: { sumario: j.sumario, negocios: j.negocios, riscos: j.riscos, decisoes: j.decisoes.slice(0, 5), cobrar: j.cobrar || "" } };
    if (opts.gravar === false) return book;
    progresso("Gravando no SharePoint…");
    await gravar("dir", "EMPRESA", book);
    try { await gravarRpco("dir", "EMPRESA", RD, j.cobrar, { nome: "EMPRESA", ano: ano, mes: mes }); } catch (eR) { console.warn("resumo RPCO da empresa", eR); }
    return book;
  }
  function chNegocios(D) {
    var xs = D.map(function (z) { return { os: z.neg, desc: z.neg, gap: z.RR - z.RE }; });
    var max = Math.max.apply(null, xs.map(function (o) { return Math.abs(o.gap); }).concat([1]));
    var lh = 34, f = fr(1100, 20 + xs.length * lh, { l: 160, r: 170, t: 10, b: 10 }), mid = f.m.l + f.iw / 2, sc = function (v) { return Math.abs(v) / max * (f.iw / 2 - 10); };
    var s = '<line x1="' + mid + '" x2="' + mid + '" y1="' + f.m.t + '" y2="' + (f.H - f.m.b) + '" stroke="' + COR.muted + '"/>';
    xs.forEach(function (o, i) {
      var y = f.m.t + i * lh, w = sc(o.gap), neg = o.gap < 0;
      s += '<text x="' + (f.m.l - 10) + '" y="' + (y + 21) + '" text-anchor="end" font-size="18" font-weight="700" fill="' + COR.ink + '">' + esc(o.desc) + "</text>";
      s += '<rect x="' + (neg ? mid - w : mid) + '" y="' + (y + 7) + '" width="' + w + '" height="19" rx="2" fill="' + (neg ? COR.red : COR.teal) + '"/>';
      s += '<text x="' + (f.W - 6) + '" y="' + (y + 21) + '" text-anchor="end" font-size="17.5" font-weight="700" fill="' + (neg ? COR.badfg : COR.okfg) + '">' + moeda(o.gap) + "</text>";
    });
    return svg(f, s, "Resultado contra o executivo por negócio");
  }
  // 13/11/2026 (usuario): a Diretoria soma a empresa toda, inclusive as OSs encerradas, cada uma no seu negocio.
  // So uma nota discreta com o valor delas (jan ate o mes); livros gravados antes nao tem o dado e nao mostram a nota.
  function notaEncerradas(D, mes) {
    var xs = D.filter(function (z) { return z.enc && (z.enc.fr || z.enc.rr); });
    if (!xs.length) return "";
    return '<p class="rl-nota-enc">Os totais incluem as OSs encerradas, cada uma no seu negócio (jan a ' + MES[mes] + "): " +
      xs.map(function (z) { return esc(z.neg) + (z.enc.fr ? " faturamento " + moeda(z.enc.fr) + "," : "") + " resultado " + moeda(z.enc.rr) + (z.enc.n ? " (" + z.enc.n + (z.enc.n === 1 ? " centro de custo)" : " centros de custo)") : ""); }).join("; ") + ".</p>";
  }
  // 02/12/2026 (Celso/usuario): indices da empresa (soma dos negocios) e por negocio
  function secIdxDir(D, b) {
    var idxNeg = D.map(function (z) {
      var e = (z.mm || []).filter(function (x) { return x[0] === b.mes; })[0];
      // 07/12/2026 (usuario): mes e ano contra o FCST anterior, com os totais do negocio do Resumo para a RPCO (b.E.N); sem executivo
      var nE = b.E && b.E.N ? (Array.isArray(b.E.N) ? b.E.N.filter(function (q) { return q.neg === z.neg; })[0] : b.E.N[z.neg]) : null, A0 = nE && nE.A;
      if (A0) return { mes: A0.fmp || A0.rmp ? { fr: A0.fm, rr: A0.rm, fp: A0.fmp, rp: A0.rmp } : {}, ano: A0.fp || A0.rp ? { fr: A0.fa, rr: A0.ra, fp: A0.fp, rp: A0.rp } : {} };
      return { mes: e && e.length > 6 && e[5] != null && e[6] != null ? { fr: e[1], rr: e[2], fp: e[6], rp: e[5] } : {}, ano: {} };
    });
    var semMesD = !D.some(function (z) { return (z.mm || []).some(function (x) { return x.length > 6; }); });
    var tabIdxNeg = '<div class="rl-tab"><table><thead><tr><th>Negócio</th><th>IC ' + MES[b.mes] + '</th><th>IC ano</th><th>IDC ano</th><th>IDMB ano</th><th>Custo real × relativo · ano</th></tr></thead><tbody>' +
      D.map(function (z, i) { var I = idxCalc(idxNeg[i]); function p(q, x) { return x ? idxVal(q, x) : "–"; }
        return "<tr><td>" + esc(z.neg) + "</td><td>" + p("ic", I.M) + "</td><td>" + p("ic", I.Y) + "</td><td>" + p("idc", I.Y) + "</td><td>" + p("idmb", I.Y) + '</td><td class="' + (I.Y && I.Y.dif > 0 ? "neg" : "pos") + '">' + idxDist(I.Y) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    return '<section class="rl-cap"><h2><span>★</span>Índices de desempenho da empresa</h2>' + idxTabelaRL(idxCalc(idxSoma(idxNeg)), MESF[b.mes], semMesD ? "o índice do mês aparece quando o book da empresa for gerado de novo" : "sem FCST anterior para comparar") + tabIdxNeg + "</section>";
  }
  function renderRelatorioDir(b) {
    if (b.E && b.E.v === 5) return renderEmpresaFcst(b);   // 04/12/2026: empresa contra o FCST anterior e a meta
    var D = b.D, t = b.txt || {}, h = [], fig = 0, nc = 0, T = { FR: 0, FE: 0, RR: 0, RE: 0, fatAno: 0, fatMeta: 0, resAno: 0, resMeta: 0 };
    D.forEach(function (z) { Object.keys(T).forEach(function (q) { T[q] += z[q] || 0; }); });
    function figura(titulo, cap, corpo) { fig++; return '<figure class="rl-fig"><figcaption><b>Figura ' + fig + ".</b> " + esc(titulo) + (cap ? '<span>' + esc(cap) + "</span>" : "") + "</figcaption>" + corpo + "</figure>"; }
    function par(txt) { return String(txt || "").split(/\n+/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) { return '<p>' + rico(p) + "</p>"; }).join(""); }
    function cap(n, tit, corpo, cls) { return '<section class="rl-cap' + (cls ? " " + cls : "") + '"><h2><span>' + n + "</span>" + tit + "</h2>" + corpo + "</section>"; }
    function cel(l, v, s2, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s2 + "</span></div>"; }
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Relatório da Diretoria</span><span class="rl-per">janeiro a ' + MESF[b.mes] + " de " + b.ano + '</span></div><h1>Resultado da empresa por negócio</h1><div class="rl-ficha"><span>ROTINA · PARADA · LOCACOES · OFICINA · OVERHEAD</span></div></header>');
    h.push('<section class="rl-nums"><div class="rl-nums-g"><h3>Jan a ' + MES[b.mes] + " · realizado x executivo</h3>" +
      cel("Faturamento", moeda(T.FR), "executivo " + moeda(T.FE), T.FR >= T.FE ? "ok" : "bad") + cel("Resultado", moeda(T.RR), "executivo " + moeda(T.RE), T.RR >= T.RE ? "ok" : "bad") + cel("Margem", pct(T.FR ? T.RR / T.FR : null), "executivo " + pct(T.FE ? T.RE / T.FE : null), (T.FR && T.FE && T.RR / T.FR >= T.RE / T.FE) ? "ok" : "bad") +
      '</div><div class="rl-nums-g"><h3>Ano · real + projetado até dez</h3>' +
      cel("Faturamento", moeda(T.fatAno), "executivo " + moeda(T.fatMeta), T.fatAno >= T.fatMeta ? "ok" : "bad") + cel("Resultado", moeda(T.resAno), "executivo " + moeda(T.resMeta), T.resAno >= T.resMeta ? "ok" : "bad") + cel("Margem", pct(T.fatAno ? T.resAno / T.fatAno : null), "executivo " + pct(T.fatMeta ? T.resMeta / T.fatMeta : null), "") + "</div></section>");
    var tab = '<div class="rl-tab"><table><thead><tr><th>Negócio</th><th>Faturamento</th><th>Executivo</th><th>Resultado</th><th>Executivo</th><th>FCST anterior</th><th>Margem</th><th>Resultado do ano</th><th>Executivo do ano</th></tr></thead><tbody>' +
      D.map(function (z) { return "<tr><td>" + esc(z.neg) + "</td><td>" + moeda(z.FR) + "</td><td>" + (z.FE ? moeda(z.FE) : "sem Executivo") + '</td><td class="' + (z.RR < z.RE ? "neg" : "pos") + '">' + moeda(z.RR) + "</td><td>" + (z.FE || z.RE ? moeda(z.RE) : "sem Executivo") + "</td><td>" + (z.nFc ? moeda(z.fcRes) + " → " + moeda(z.fcReal) : "–") + "</td><td>" + pct(z.FR ? z.RR / z.FR : null) + "</td><td>" + moeda(z.resAno) + "</td><td>" + (z.resMeta ? moeda(z.resMeta) : "sem Executivo") + "</td></tr>"; }).join("") + "</tbody></table><p class=\"rl-nota\">FCST anterior: soma do resultado previsto no FCST do mês anterior → realizado nos mesmos meses.</p></div>";
    h.push(secIdxDir(D, b));
    h.push(cap(++nc, "Sumário executivo", '<div class="rl-duas rl-duas-txt"><div class="rl-txt">' + par(t.sumario) + "</div>" + figura("Resultado contra o executivo, por negócio", "jan a " + MES[b.mes] + " · vermelho = abaixo do executivo", chNegocios(D)) + "</div>" + figura("Os negócios", "", tab) + notaEncerradas(D, b.mes)));
    D.forEach(function (z) {
      var tabO = (z.piores.length || z.melhores.length) ? '<div class="rl-tab"><table><thead><tr><th>OS / centro de custo</th><th>Faturamento</th><th>Resultado</th><th>Executivo</th></tr></thead><tbody>' +
        z.piores.concat(z.melhores).map(function (o) { return "<tr><td>" + esc(o[1]) + "</td><td>" + moeda(o[2]) + '</td><td class="' + (o[4] < o[5] ? "neg" : "pos") + '">' + moeda(o[4]) + "</td><td>" + moeda(o[5]) + "</td></tr>"; }).join("") + "</tbody></table></div>" : "";
      var fDg = z.diag && z.diag.n ? '<div class="rl-duas">' + figura("Efetivo, faturamento e custo · " + z.neg, "soma das " + z.diagOS.length + " OSs com book de " + MES[b.mes] + " (não cobre o negócio inteiro)", chDiag(z.diag.RE, z.diag, z.diag.RR, "Resultado executivo")) +
        figura("Por OS: as três parcelas da diferença", "jan a " + MES[b.mes], tabelaDiagGrupo(z.diagOS.slice().sort(function (a, b2) { return (a.d.RR - a.d.RE) - (b2.d.RR - b2.d.RE); }).slice(0, 10), "OS")) + "</div>" : "";
      h.push(cap(++nc, z.neg, par(t.negocios && t.negocios[z.neg]) + figura("Resultado do mês · " + z.neg, "barra = realizado · traço = executivo do mês", chMesGrupo(z.mm)) + fDg + (tabO ? figura("OSs que mais tiraram e mais somaram resultado", "jan a " + MES[b.mes], tabO) : "")));
    });
    h.push(cap(++nc, "Riscos para o ano", par(t.riscos)));
    h.push(cap(++nc, "Decisões", '<ol class="rl-plano">' + (t.decisoes || []).map(function (p) { return "<li><b>" + esc(p.acao || "") + "</b>" + (p.efeito ? "<span>" + rico(p.efeito) + "</span>" : "") + (p.negocio ? "<em>" + esc(p.negocio) + "</em>" : "") + "</li>"; }).join("") + "</ol>"));
    h.push('<div class="bk-fontes">' + NOTA_ENC + 'Resultado da empresa por negócio direto do painel RESULTADOS (realizado, Executivo e FCST do mês anterior). Textos escritos por IA. Gerado em ' + esc(new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (b.por ? " por " + esc(b.por) : "") + ".</div>");
    if (b.resumo) h.splice(1, 0, resumoHTML(b.resumo, (b.txt || {}).cobrar || "", "", b.ano));
    return '<article class="rl">' + h.join("") + "</article>";
  }
  // 05/12/2026 (usuario): valor negativo SEMPRE em vermelho, em todo o relatorio (tela e impressao): texto da IA,
  // resumo para a RPCO, tabelas e cartoes. Passa nos nos de texto ja montados e envolve cada negativo em
  // <span class="bk-neg">: -R$ 362 mil, R$ -84 mil, R$ (5.875), -6,43%. Graficos (SVG) tem as cores proprias.
  var RE_NEG = /[\u2212-]\s?R\$\s?\d[\d.,]*(?:\s?(?:mi|mil|bi)\b)?|R\$\s?[\u2212-]\s?\d[\d.,]*(?:\s?(?:mi|mil|bi)\b)?|R\$\s?\(\s?\d[\d.,]*\s?\)(?:\s?(?:mi|mil|bi)\b)?|(?<![\w.,])[\u2212-]\d[\d.,]*\s?(?:%|p\.p\.)/g;
  function pintarNeg(raiz) {
    if (!raiz || !document.createTreeWalker) return raiz;
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), nos = [], n;
    while ((n = w.nextNode())) { RE_NEG.lastIndex = 0; if (RE_NEG.test(n.nodeValue)) nos.push(n); }
    nos.forEach(function (t) {
      var p = t.parentNode; if (!p || !p.closest || p.closest("svg,script,style,textarea,input,.bk-neg")) return;
      var s = t.nodeValue, frag = document.createDocumentFragment(), ult = 0, m;
      RE_NEG.lastIndex = 0;
      while ((m = RE_NEG.exec(s))) {
        if (m.index > ult) frag.appendChild(document.createTextNode(s.slice(ult, m.index)));
        var sp = document.createElement("span"); sp.className = "bk-neg"; sp.textContent = m[0]; frag.appendChild(sp);
        ult = m.index + m[0].length;
      }
      if (ult < s.length) frag.appendChild(document.createTextNode(s.slice(ult)));
      p.replaceChild(frag, t);
    });
    return raiz;
  }
  // 18/12/2026: relatorio gravado antes das linhas DC -> creditos da ultima leitura do Atual (CONSELHO <ano>) do mesmo mes
  function credDoConselho(mapa) {
    var re = mapa && mapa.EMPRESA, b = re && re.d; if (!b || !b.E || b.E.cred) return;
    var rc = mapa["CONSELHO " + b.ano], d = rc && rc.d;
    b.credCons = d && d.cred && +d.ano === +b.ano && +d.mes === +b.mes ? d.cred : null;
  }
  // 11/12/2026 (usuario): um relatorio so na Diretoria: o relatorio da empresa, depois o Budget e FCST do Conselho e a
  // Gestao das OSs como capitulos abaixo (na tela e na impressao A3)
  async function renderDir(box) {
    box.innerHTML = '<div class="bk-wrap"><div class="bk-nav"><span class="bk-marca">BOOK</span>' + abas() +
      '<span class="bk-acoes"><button type="button" class="bk-bt sec" data-action="book:dirrecarregar" title="Lê de novo o ano no painel, o cadastro do Conselho, os books das OSs, os comentários, as notas e a elegibilidade">↻ Atualizar dados</button></span>' +
      (master() ? '<span class="bk-acoes"><button type="button" class="bk-bt sec" data-action="book:imprimirdir" title="Imprime ou salva em PDF o relatório da Diretoria em folha A3, com o cabeçalho e o número da página em todas as folhas">🖨 Imprimir / PDF (A3)</button>' + (temChaveIA() ? '<button type="button" class="bk-bt sec" data-action="book:gerardir">🤖 Gerar agora (neste navegador)</button>' : "") +
        '<button type="button" class="bk-bt" data-action="book:nuvemdir" title="O agente da nuvem gera e grava o relatório da Diretoria">☁ Gerar pela nuvem</button></span>' : "") +
      '</div><div id="bkProgresso" class="bk-prog" style="display:none"></div><div id="bkConteudo"><p class="bk-vazio">Carregando…</p></div></div>';
    if (_prog) progresso(_prog);
    try {
      var mapa = await lerNivel("dir"), reg = mapa.EMPRESA, c = el("bkConteudo"); credDoConselho(mapa);
      if (c) c.innerHTML = reg && reg.d ? renderRelatorioDir(reg.d) : '<article class="rl"><p class="bk-vazio">Ainda não há relatório da Diretoria gravado.</p></article>'; pintarNeg(c);
      if (c) await gesAnexar(c.querySelector("article.rl"), elegiveis(), "dir", "Empresa", { tela: true, cons: true });
    } catch (e) { var c2 = el("bkConteudo"); if (c2) c2.innerHTML = '<p class="bk-vazio">Não consegui ler o relatório: ' + esc(e.message || e) + "</p>"; }
  }

  // ------------------------------------------------------------------ Budget e FCST do Conselho (10/12/2026)
  // Pedido do usuario: na Diretoria, o ATUAL (realizado ate o mes + projetado ate dezembro) contra o Budget aprovado
  // pelo Conselho e contra as revisoes trimestrais do FCST do Conselho. Base a parte, sempre valores do ANO, cadastrada
  // em Cadastro > Budget e FCST do Conselho (tipo BUDGET_CONSELHO; bcLinhas/BC_VERSOES no HTML). Resultado da Operacao:
  // creditos tributarios (F95000, Overhead) ficam fora de todas as linhas. Negocio principal aberto; classificacao recolhida.
  var _cons = { ano: 0, p: null, d: null, erro: "" }, consAberto = {}, consVer = "BUDGET";
  function consAtual(ano, recarregar) {
    if (recarregar || _cons.ano !== ano) {
      _cons = { ano: ano, p: null, d: null, erro: "" };
      _cons.p = (async function () {
        var salvo = null;
        try { var mp = await lerNivel("dir", !!recarregar), r0 = mp["CONSELHO " + ano]; if (r0 && r0.d && r0.d.ano === ano) salvo = r0.d;
          var re = mp.EMPRESA; if (salvo && !salvo.meta && re && re.d && +re.d.ano === +ano && re.d.E) salvo.meta = consMetaDeE(re.d.E);
          if (salvo && !salvo.op && re && re.d && +re.d.ano === +ano && re.d.E && re.d.E.T && re.d.E.T.op && (re.d.mes == null || +re.d.mes === +salvo.mes)) {
            salvo.op = { fa: re.d.E.T.op.fa, ra: re.d.E.T.op.ra };
            (re.d.E.N || []).forEach(function (z) { var n = salvo.neg && salvo.neg[z.neg]; if (n && z.op && n.ofa == null) { n.ofa = z.op.fa; n.ora = z.op.ra; } });
          } } catch (eL) {}
        if (salvo && !recarregar) { _cons.d = salvo; return; }
        try {
          var d = await anoAtualEmpresa(ano);
          try { var g = await gravarConsAtual(d); if (g) { d.em = g.em; d.por = g.por; } } catch (eG) { d.erroGravar = String(eG && eG.message || eG); }
          _cons.d = d;
        } catch (e) {
          _cons.erro = String(e && e.message || e);
          if (salvo) { _cons.d = salvo; _cons.aviso = "Não consegui ler o painel agora (" + _cons.erro + "); continua valendo a última leitura gravada."; }
        }
      })();
    }
    return _cons.p;
  }
  function consVersoes(ano) {
    var CRED = /^CREDITOS? TRIBUTARIOS?$/i, VS = window.BC_VERSOES || [];
    return VS.map(function (vs) {
      // a base da aba Metas (gravada com o Atual) vale quando tem a versao; senao, o cadastro antigo do Acompanhamento
      var nova = _cons.ano === ano && _cons.d && _cons.d.versoes && _cons.d.versoes[vs[0]] && _cons.d.versoes[vs[0]].length ? _cons.d.versoes[vs[0]] : null;
      var ls = nova || (typeof window.bcLinhas === "function" ? window.bcLinhas(ano, vs[0]) : []), o = { id: vs[0], rot: vs[1], vazio: !ls.length, f: 0, r: 0, c: 0, neg: {}, origem: ls.length && ls[0].p ? String(ls[0].p.comentario || "") : "" };
      ls.forEach(function (x) {
        if (CRED.test(x.negR)) { o.c += x.res; return; }
        o.f += x.fat; o.r += x.res;
        var n = (o.neg[x.negR] = o.neg[x.negR] || { f: 0, r: 0, cls: {} }), k = x.cla || "(sem classificação)", c = (n.cls[k] = n.cls[k] || { f: 0, r: 0 });
        n.f += x.fat; n.r += x.res; c.f += x.fat; c.r += x.res;
      });
      return o;
    });
  }
  function consDif(v) { return v == null || isNaN(v) ? "–" : (v > 0 ? "+" : "") + moeda(v); }
  function consPP(a, b) { if (a == null || b == null) return "–"; var d = (a - b) * 100; return (d > 0 ? "+" : "") + fmt(d, 2) + " p.p."; }
  function consMg(r, f) { return f ? r / f : null; }
  // 17/12/2026 (usuario): seta ao lado de cada referencia (Budget, revisoes, Meta Operacional): o Atual, que e o
  // ponto de comparacao, esta acima (▲, verde) ou abaixo (▼, vermelho) dela. O numero fica na cor normal.
  // 17/12/2026 (usuario): seta maior e com largura fixa; onde nao ha seta (Atual, "–") fica um espaco do mesmo
  // tamanho (CONS_SETA_VZ), para os valores ficarem alinhados na coluna.
  var CONS_SETA_VZ = '<span class="cons-seta vz" aria-hidden="true">▲</span>';
  function consSeta(a, v, ehMg) {
    if (a == null || v == null || isNaN(a) || isNaN(v)) return CONS_SETA_VZ;
    var d = a - v; if (Math.abs(d) < (ehMg ? 0.00005 : 0.5)) return '<span class="cons-seta eq" title="Atual igual">=</span>';
    return d > 0 ? '<span class="cons-seta up" title="Atual acima">▲</span>' : '<span class="cons-seta dn" title="Atual abaixo">▼</span>';
  }
  var CONS_NOTA_SETA = "▲ / ▼ ao lado de cada referência (Budget, Revisões e Meta Operacional): o Atual, que é o ponto de comparação, está acima (▲) ou abaixo (▼) dela.";
  function htmlConselho(ano, n0) {
    var parte = typeof n0 === "number", k0 = parte ? n0 : 0;
    var fim = function (html, n) { return parte ? { html: html, n: n } : html; };
    var faixa = function (sub) { return '<div class="rl-parte"><span class="t">Budget e FCST do Conselho · ano ' + ano + (sub ? " · " + sub : "") + '</span><h1>Resultado da Operação contra o Conselho</h1><p>ROTINA · PARADA · LOCACOES · OFICINA · sem encargos financeiros e sem créditos tributários</p></div>'; };
    var V = consVersoes(ano), cheias = V.filter(function (o) { return !o.vazio; }), d = _cons.d;
    if (!cheias.length) return fim((parte ? faixa("") : "") + '<p class="bk-vazio">Ainda não há Budget nem revisão do Conselho cadastrados para ' + ano + '. O Máster cadastra em <b>Cadastro › 🏛️ Budget e FCST do Conselho</b> e salva.</p>', 0);
    if (!d) return fim((parte ? faixa("") : "") + '<p class="bk-vazio">Não consegui ler o ano no painel' + (_cons.erro ? ": " + esc(_cons.erro) : "") + ". Clique em ↻ Atualizar.</p>", 0);
    var A = { f: d.fa, r: d.ra, m: consMg(d.ra, d.fa) }, bud = V.filter(function (o) { return o.id === "BUDGET" && !o.vazio; })[0] || null;
    var ult = cheias[cheias.length - 1]; if (ult === bud) ult = null;
    var AO = d.op ? { f: d.op.fa, r: d.op.ra, m: consMg(d.op.ra, d.op.fa) } : A;   // Atual sem encerradas (contra a Meta Operacional)
    var MO = d.meta && (d.meta.f || d.meta.r) ? { id: "META", rot: "Meta Operacional", f: d.meta.f, r: d.meta.r, neg: d.meta.neg || {} } : null;
    if (!cheias.some(function (o) { return o.id === consVer; })) consVer = cheias[0].id;
    var ref = V.filter(function (o) { return o.id === consVer; })[0];
    var per = "realizado até " + MES[d.mes] + " + projetado até dez";
    var h = [];
    // de quando e a leitura do Atual (gravada) e aviso se o filtro do Power BI esta em outro mes
    var mDes = mesAtivo() || (A.ultimoMesFechado ? A.ultimoMesFechado(ano) : 0), lido = d.em ? new Date(d.em) : null;
    var avisos = [];
    if (_cons.aviso) avisos.push(_cons.aviso);
    if (d.erroGravar) avisos.push("A leitura do painel não foi gravada (" + d.erroGravar + "); ao reabrir, ela será lida de novo.");
    if (mDes >= 1 && d.mes && mDes !== d.mes) avisos.push("O Atual gravado é de " + MESF[d.mes] + " e o filtro está em " + MESF[mDes] + ". Clique em ↻ Atualizar dados para ler " + MESF[mDes] + ".");
    var linhaLido = lido && !isNaN(lido) ? '<p class="bk-vazio" style="margin:0 0 10px;text-align:left">Atual lido do painel em ' + esc(lido.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })) + (d.por ? " por " + esc(d.por) : "") + ". Para ler de novo, clique em ↻ Atualizar dados.</p>" : "";
    var htmlAvisos = avisos.map(function (t) { return '<p class="bk-vazio" style="margin:0 0 10px;text-align:left;color:#9A3412">⚠ ' + esc(t) + "</p>"; }).join("");
    if (parte) h.push(faixa(per)); else
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Budget e FCST do Conselho</span><span class="rl-per">ano ' + ano + " · " + per + '</span></div><h1>Resultado da Operação contra o Conselho</h1><div class="rl-ficha"><span>ROTINA · PARADA · LOCACOES · OFICINA</span><span>sem encargos financeiros</span><span>sem créditos tributários</span></div></header>');
    // cartoes: Atual contra o Budget e contra a ultima revisao (cor so no fundo; valor negativo em vermelho)
    function grupo(tit, o, A) {
      if (!o) return "";
      var om = consMg(o.r, o.f), rc = o.id === "BUDGET" ? "Budget" : o.id === "META" ? "Meta" : "Revisão";
      var nw = function (t) { return '<span style="white-space:nowrap">' + t + "</span>"; };
      function cel(l, v, s2, bom) { return '<div class="rl-num ' + (bom == null ? "" : bom ? "ok" : "bad") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s2 + "</span></div>"; }
      return '<div class="rl-nums-g"><h3>' + esc(tit) + "</h3>" +
        cel("Faturamento", consDif(A.f - o.f), nw("Atual " + moeda(A.f)) + "<br>" + nw(rc + " " + moeda(o.f)), A.f >= o.f) +
        cel("Resultado", consDif(A.r - o.r), nw("Atual " + moeda(A.r)) + "<br>" + nw(rc + " " + moeda(o.r)), A.r >= o.r) +
        cel("Margem", consPP(A.m, om), nw("Atual " + pct(A.m)) + "<br>" + nw(rc + " " + pct(om)), A.m != null && om != null ? A.m >= om : null) + "</div>";
    }
    h.push(htmlAvisos + linhaLido);
    h.push('<section class="rl-nums' + (MO && bud && ult ? " cons-nums3" : "") + '">' + grupo("Atual × " + (bud ? bud.rot : ""), bud, A) + (ult ? grupo("Atual × " + ult.rot, ult, A) : "") + (MO ? grupo((d.op ? "Atual sem encerradas" : "Atual") + " × Meta Operacional", MO, AO) : "") + "</section>");
    var notaSeta = '<p class="cons-nota-seta">' + esc(CONS_NOTA_SETA) + (MO ? "" : " A Meta Operacional aparece depois de ↻ Atualizar dados.") + "</p>";
    // 1. comparativo geral entre as versoes
    // 17/12/2026 (usuario): uma tabela so, sem grafico repetindo os mesmos numeros; as diferencas entre as versoes ficam
    // na propria tabela: Atual menos a versao e a versao menos a anterior (1o tri x Budget, 2o x 1o, 3o x 2o).
    var VC = V.filter(function (o) { return !(o.vazio && o.id === "REV4T"); }), antes = null;
    var tg = '<div class="rl-tab cons-geral"><table><thead><tr><th rowspan="2">Versão</th><th rowspan="2">Faturamento</th><th rowspan="2">Resultado</th><th rowspan="2">Margem</th><th colspan="3" class="cons-sep" style="text-align:center">Atual menos a versão</th><th colspan="3" style="text-align:center">Versão menos a anterior</th></tr><tr><th style="text-align:right">Faturamento</th><th>Resultado</th><th class="cons-sep">Margem</th><th style="text-align:right">Faturamento</th><th>Resultado</th><th>Margem</th></tr></thead><tbody>' +
      '<tr><td><b>Atual</b> (' + per + ")</td><td><b>" + moeda(A.f) + "</b>" + CONS_SETA_VZ + "</td><td><b>" + moeda(A.r) + "</b>" + CONS_SETA_VZ + "</td><td><b>" + pct(A.m) + "</b>" + CONS_SETA_VZ + '</td><td>–</td><td>–</td><td class="cons-sep">–</td><td>–</td><td>–</td><td>–</td></tr>' +
      VC.map(function (o) {
        if (o.vazio) return '<tr><td>' + esc(o.rot) + '</td><td colspan="9" style="color:#64748B">aguardando o arquivo</td></tr>';
        var om = consMg(o.r, o.f), a = antes, am = a ? consMg(a.r, a.f) : null; antes = o;
        var cmp = a ? "<td>" + consDif(o.f - a.f) + "</td><td>" + consDif(o.r - a.r) + "</td><td>" + consPP(om, am) + "</td>" : '<td colspan="3" style="color:#64748B;text-align:center">referência</td>';
        return "<tr><td>" + esc(o.rot) + (a ? '<small class="rl-v">anterior: ' + esc(CONS_CURTO[a.id] || a.rot) + "</small>" : "") + "</td><td>" + moeda(o.f) + consSeta(A.f, o.f) + "</td><td>" + moeda(o.r) + consSeta(A.r, o.r) + "</td><td>" + pct(om) + consSeta(A.m, om, true) + "</td><td>" + consDif(A.f - o.f) + "</td><td>" + consDif(A.r - o.r) + '</td><td class="cons-sep">' + consPP(A.m, om) + "</td>" + cmp + "</tr>";
      }).join("") +
      (MO ? (function () { var om = consMg(MO.r, MO.f); return '<tr class="cons-meta"><td>Meta Operacional<small class="rl-v">soma das metas dos negócios</small>' + (d.op ? '<small class="rl-v" style="font-weight:400">contra o Atual sem encerradas: ' + moeda(AO.f) + " · " + moeda(AO.r) + " · " + pct(AO.m) + "</small>" : "") + "</td><td>" + moeda(MO.f) + consSeta(AO.f, MO.f) + "</td><td>" + moeda(MO.r) + consSeta(AO.r, MO.r) + "</td><td>" + pct(om) + consSeta(AO.m, om, true) + "</td><td>" + consDif(AO.f - MO.f) + "</td><td>" + consDif(AO.r - MO.r) + '</td><td class="cons-sep">' + consPP(AO.m, om) + '</td><td colspan="3" style="color:#64748B;text-align:center">fora da sequência das versões</td></tr>'; })() : "") +
      "</tbody></table></div>";
    h.push('<section class="rl-cap"><h2><span>' + (k0 + 1) + '</span>Comparativo geral entre as versões</h2>' + tg + notaSeta + "</section>");
    h.push(consCincoVersoes(A, d, V, k0 + 2, per, notaSeta));
    // 3. por negocio -- 17/12/2026 (usuario): uma tabela so, para impressao (antes, botoes para escolher a versao).
    // Cada negocio em tres linhas (faturamento, resultado, margem); colunas: Atual e cada versao com a diferenca
    // Atual menos a versao ao lado. A classificacao fica no quadro anterior.
    var negs = ["ROTINA", "PARADA", "LOCACOES", "OFICINA"], VN = V.filter(function (o) { return !o.vazio; }).concat(MO ? [MO] : []);
    VN.forEach(function (o) { Object.keys(o.neg).forEach(function (n) { if (negs.indexOf(n) < 0) negs.push(n); }); });
    var blocos = [];
    negs.forEach(function (n) {
      var an = d.neg[n] || { fa: 0, ra: 0 };
      if (!an.fa && !an.ra && !VN.some(function (o) { var x = o.neg[n]; return x && (x.f || x.r); })) return;
      blocos.push({ rot: n, a: { f: an.fa || 0, r: an.ra || 0 }, ao: { f: an.ofa != null ? an.ofa : an.fa || 0, r: an.ora != null ? an.ora : an.ra || 0 }, v: VN.map(function (o) { var x = o.neg[n]; return x ? { f: x.f, r: x.r } : null; }) });
    });
    blocos.push({ rot: "Total", tot: true, a: { f: A.f, r: A.r }, ao: { f: AO.f, r: AO.r }, v: VN.map(function (o) { return { f: o.f, r: o.r }; }) });
    var th1 = '<th rowspan="2">Negócio</th><th rowspan="2"></th><th rowspan="2" class="cons-sep">Atual</th>' + VN.map(function (o) { return '<th colspan="2" class="cons-sep" style="text-align:center">' + esc(CONS_CURTO[o.id] || o.rot) + "</th>"; }).join("");
    var th2 = VN.map(function () { return '<th>Valor</th><th class="cons-sep">Diferença</th>'; }).join("");
    var corpo = blocos.map(function (B) {
      var linhas = [["Faturamento", "f"], ["Resultado", "r"], ["Margem", "m"]];
      return linhas.map(function (L, li) {
        var val = function (x) { return L[1] === "m" ? consMg(x.r, x.f) : x[L[1]]; };
        var fmtV = function (v) { return L[1] === "m" ? pct(v) : moeda(v); };
        var difV = function (a, b) { return L[1] === "m" ? consPP(a, b) : consDif(a - b); };
        var va = val(B.a);
        return '<tr class="' + (B.tot ? "cons-tot" : li === 0 ? "cons-ini" : "") + '">' + (li === 0 ? '<td rowspan="3" class="cons-neg-n">' + esc(B.rot) + "</td>" : "") + '<td style="text-align:left;color:#24324D">' + L[0] + '</td><td class="cons-sep"><b>' + fmtV(va) + "</b>" + CONS_SETA_VZ + "</td>" +
          B.v.map(function (x, j) { if (!x) return '<td>–' + CONS_SETA_VZ + '</td><td class="cons-sep">–</td>'; var vv = val(x), vr = VN[j].id === "META" ? val(B.ao) : va; return "<td>" + fmtV(vv) + consSeta(vr, vv, L[1] === "m") + '</td><td class="cons-sep">' + difV(vr, vv) + "</td>"; }).join("") + "</tr>";
      }).join("");
    }).join("");
    var tn = '<div class="rl-tab cons5 consneg"><table><thead><tr>' + th1 + "</tr><tr>" + th2 + "</tr></thead><tbody>" + corpo + "</tbody></table></div>";
    h.push('<section class="rl-cap"><h2><span>' + (k0 + 3) + '</span>Por negócio · Atual × Budget × Revisões' + (MO ? " × Meta Operacional" : "") + '</h2>' +
      '<figure class="rl-fig"><figcaption><b>Faturamento, resultado e margem</b><span>diferença = Atual menos a referência; margem = resultado ÷ faturamento, diferença em p.p.' + (MO && d.op ? "; Meta Operacional contra o Atual sem as OSs encerradas" : "") + '</span></figcaption>' + tn + "</figure>" + notaSeta + "</section>");
    // notas
    var nc = V.filter(function (o) { return o.c; }), notas = [];
    notas.push("Atual = ano da empresa no painel RESULTADOS: ROTINA, PARADA, LOCACOES e OFICINA, realizado até " + MESF[d.mes] + " + projetado até dezembro, encerradas incluídas, sem encargos financeiros. É o mesmo total do relatório da empresa.");
    notas.push("Este comparativo é o resultado da Operação: os créditos tributários (F95000, Overhead) ficam fora de todas as linhas" + (function () { var l = (d.cred && d.cred.ra ? ["atual " + moeda(d.cred.ra)] : []).concat(nc.map(function (o) { return o.rot.toLowerCase() + " " + moeda(o.c); })); return l.length ? " (" + l.join("; ") + ")" : ""; })() + ".");
    notas.push("Classificação do Atual = a da CTT de cada OS (inclusive ENCERRADO); a do Budget e das revisões = a do arquivo do Conselho.");
    if (MO) notas.push("Meta Operacional = metas da Empresa na aba Metas do Destaques (por negócio e por classificação), a mesma do relatório da empresa. No quadro por classificação ela aparece só na linha da classificação, sem os negócios. " + (d.op ? "É comparada com o Atual sem as OSs encerradas (OSs novas, ativas e atuais; LOCACOES inteiro), a mesma regra do relatório da empresa: faturamento " + moeda(AO.f) + ", resultado " + moeda(AO.r) + ". O Budget e as revisões seguem contra o Atual inteiro." : "Ainda comparada com o Atual inteiro: o Atual sem as encerradas aparece depois de ↻ Atualizar dados."));
    notas.push("Budget e revisões: valores do ano cadastrados na aba Metas do Destaques (Budget e FCST do Conselho)" + (d.versoes ? "" : "; enquanto a base nova não foi lida, vale o cadastro antigo do Acompanhamento") + ". Origem de cada versão: " + V.filter(function (o) { return !o.vazio && o.origem; }).map(function (o) { return (CONS_CURTO[o.id] || o.rot) + " = " + o.origem; }).join("; ") + ".");
    h.push('<div class="bk-fontes">' + notas.map(esc).join("<br>") + "</div>");
    return parte ? fim(h.join(""), 3) : '<article class="rl">' + h.join("") + "</article>";
  }

  // 17/12/2026 (usuario): visao unica ATUAL x BUDGET x 1o TRI x 2o TRI x 3o TRI, na estrutura fixa do arquivo do
  // Conselho: classificacao (CARTEIRA, ENCERRADO, PROSPECCAO, PROSPECCAO NOVA, SPOT's) com os negocios embaixo e,
  // por versao, faturamento, lucro bruto e % do ano. Graficos: faturamento e resultado do ano por versao, um grafico
  // para cada medida (escalas diferentes), barras a partir do zero. Creditos tributarios seguem fora (consVersoes).
  var CONS_CLS = ["CARTEIRA", "ENCERRADO", "PROSPECCAO", "PROSPECCAO NOVA", "SPOT'S"], CONS_NEG = ["LOCACOES", "OFICINA", "PARADA", "ROTINA"];
  var CONS_CURTO = { BUDGET: "Budget", REV1T: "1º tri", REV2T: "2º tri", REV3T: "3º tri", REV4T: "4º tri", META: "Meta Operacional" };
  function consCincoVersoes(A0, d, V, num, per, notaSeta) {
    var cols = [{ id: "ATUAL", rot: "Atual", f: A0.f, r: A0.r, get: function (c, n) { var x = d.negCls && d.negCls[n] && d.negCls[n][c]; return x ? { f: x.fa || 0, r: x.ra || 0 } : null; } }];
    V.forEach(function (o) {
      if (o.id === "REV4T" && o.vazio) return;   // revisao do 4o tri: so aparece se um dia for cadastrada
      cols.push({ id: o.id, rot: CONS_CURTO[o.id] || o.rot, vazio: o.vazio, f: o.f, r: o.r, get: function (c, n) {
        var cc = Object.keys((o.neg[n] || { cls: {} }).cls).filter(function (k) { return k.toUpperCase() === c; })[0], x = cc && o.neg[n].cls[cc]; return x ? { f: x.f, r: x.r } : null; } });
    });
    // Meta Operacional: so por classificacao (sem negocio dentro da classificacao) e o total
    var mc = d.meta && d.meta.cls && Object.keys(d.meta.cls).length ? d.meta.cls : null;
    if (d.meta && (d.meta.f || d.meta.r)) cols.push({ id: "META", rot: "Meta Operacional", f: d.meta.f, r: d.meta.r, semCls: !mc, get: function () { return null; },
      getCls: function (c) { var x = mc && mc[c]; return x ? { f: x.f, r: x.r } : null; } });
    // classificacoes e negocios presentes em alguma coluna (ordem do arquivo do Conselho; o que vier de novo vai no fim)
    var cls = [], negPor = {};
    var add = function (c, n) { c = String(c || "(sem classificação)").toUpperCase(); if (cls.indexOf(c) < 0) cls.push(c); (negPor[c] = negPor[c] || []).indexOf(n) < 0 && negPor[c].push(n); };
    Object.keys(d.negCls || {}).forEach(function (n) { Object.keys(d.negCls[n]).forEach(function (c) { var x = d.negCls[n][c]; if (x && (x.fa || x.ra)) add(c, n); }); });
    V.forEach(function (o) { Object.keys(o.neg).forEach(function (n) { Object.keys(o.neg[n].cls).forEach(function (c) { var x = o.neg[n].cls[c]; if (x.f || x.r) add(c, n); }); }); });
    Object.keys((d.meta && d.meta.cls) || {}).forEach(function (c) { if (cls.indexOf(c) < 0) { cls.push(c); negPor[c] = negPor[c] || []; } });
    var ordem = function (lista, ref) { return function (a, b) { var ia = ref.indexOf(a), ib = ref.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a < b ? -1 : 1); }; };
    cls.sort(ordem(cls, CONS_CLS));
    var nomeCls = function (c) { return c === "SPOT'S" ? "SPOT's" : c; };
    // tabela
    // valores em R$ sem o simbolo (dito no titulo), para caber as cinco versoes; negativo entre parenteses e em vermelho
    var nv = function (v) { if (v == null || isNaN(v)) return "–"; var t = fmt(Math.abs(v), 0); return v < 0 ? '<span class="cons-neg">(' + t + ")</span>" : t; };
    var np = function (r, f) { if (!f) return "–"; var p = r / f; return p < 0 ? '<span class="cons-neg">' + pct(p, 1) + "</span>" : pct(p, 1); };
    var cel = function (x, vazio, ax) {
      var vz = CONS_SETA_VZ;
      if (vazio || !x) return '<td>–' + vz + '</td><td>–' + vz + '</td><td class="cons-sep">–' + vz + '</td>';
      var sF = ax ? consSeta(ax.f, x.f) : vz, sR = ax ? consSeta(ax.r, x.r) : vz, sM = ax && ax.f && x.f ? consSeta(ax.r / ax.f, x.r / x.f, true) : vz;
      return "<td>" + nv(x.f) + sF + "</td><td>" + nv(x.r) + sR + '</td><td class="cons-sep">' + np(x.r, x.f) + sM + "</td>";
    };
    // a coluna da Meta Operacional compara com o Atual sem encerradas (axM); as demais, com o Atual inteiro
    var linha = function (xs, axM) { return xs.map(function (x, i) { return cel(x, cols[i].vazio, i > 0 ? (cols[i].id === "META" && axM ? axM : xs[0]) : null); }).join(""); };
    var temOp = Object.keys(d.negCls || {}).some(function (n) { return Object.keys(d.negCls[n]).some(function (c) { return d.negCls[n][c].ofa != null; }); });
    var h = '<div class="rl-tab cons5"><table><thead><tr><th rowspan="2">Descrição</th>' +
      cols.map(function (c) { return '<th colspan="3" class="cons-sep" style="text-align:center">' + esc(c.rot) + (c.id === "ATUAL" ? '<small class="rl-v" style="color:#fff">' + esc(per.replace("realizado até ", "real. até ").replace("projetado até ", "proj. até ")) + "</small>" : c.vazio ? '<small class="rl-v" style="color:#fff">aguardando</small>' : c.id === "META" ? '<small class="rl-v" style="color:#fff">' + (c.semCls ? "só o total: ↻ Atualizar dados" : "por classificação") + "</small>" : "") + "</th>"; }).join("") + "</tr><tr>" +
      cols.map(function () { return '<th>Fat. ano</th><th>Lucro bruto</th><th class="cons-sep">%</th>'; }).join("") + "</tr></thead><tbody>";
    cls.forEach(function (c) {
      var ns = negPor[c].slice().sort(ordem(negPor[c], CONS_NEG));
      h += '<tr class="cons-cls"><td>' + esc(nomeCls(c)) + "</td>" + linha(cols.map(function (k) {
        if (k.vazio) return null;
        if (k.getCls) return k.getCls(c);
        var s = null; ns.forEach(function (n) { var x = k.get(c, n); if (x) { s = s || { f: 0, r: 0 }; s.f += x.f; s.r += x.r; } }); return s;
      }), (function () {
        if (!temOp) return null;
        var s = { f: 0, r: 0 }; ns.forEach(function (n) { var x = d.negCls[n] && d.negCls[n][c]; if (x) { s.f += x.ofa || 0; s.r += x.ora || 0; } }); return s;
      })()) + "</tr>";
      ns.forEach(function (n) { h += '<tr><td style="padding-left:26px">' + esc(n) + "</td>" + linha(cols.map(function (k) { return k.vazio ? null : k.get(c, n); })) + "</tr>"; });
    });
    h += '<tr class="cons-tot"><td>Total</td>' + linha(cols.map(function (k) { return k.vazio ? null : { f: k.f, r: k.r }; }), d.op ? { f: d.op.fa, r: d.op.ra } : null) + "</tr></tbody></table></div>";
    return '<section class="rl-cap"><h2><span>' + num + "</span>Por classificação e negócio · Atual × Budget × Revisões" + (d.meta && (d.meta.f || d.meta.r) ? " × Meta Operacional" : "") + "</h2>" +
      '<figure class="rl-fig"><figcaption><b>Faturamento, lucro bruto e % de cada versão</b><span>valores do ano em R$, na mesma estrutura do arquivo do Conselho; % = lucro bruto ÷ faturamento; – = a versão não tem a linha' + (d.meta && (d.meta.f || d.meta.r) && d.op ? "; Meta Operacional contra o Atual sem as OSs encerradas" : "") + '</span></figcaption>' + h + "</figure>" + (notaSeta || "") + "</section>";
  }
  var CONS_CSS = "\n.rl-tab.cons5 table{font-size:14px}.rl-tab.cons5 th,.rl-tab.cons5 td{padding:4px 5px}.rl-tab.cons5 th.cons-sep,.rl-tab.cons5 td.cons-sep,.rl-tab td.cons-sep,.rl-tab th.cons-sep{border-right:2px solid #DCE3F0}" +
    ".rl-tab.cons5 thead tr:first-child th{border-right:2px solid rgba(255,255,255,.35)}.rl-tab.cons5 tr.cons-cls td{font-weight:800;color:#14204A;background:#EEF2FA!important}.rl-tab.cons5 tr.cons-tot td{font-weight:900;border-top:2px solid #14204A;background:#E2E8F3!important}" +
    ".ges-com p.ges-lista{font-size:15px!important;color:#475569;font-style:italic}.ges-tres{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:14px;align-items:start}.ges-tres .rl-fig{margin:6px 0}@media (max-width:1100px){.ges-tres{grid-template-columns:1fr}}.rl-tab.cons5 .cons-neg{color:#B42318;font-weight:700}.rl-tab.cons5 td:first-child{white-space:nowrap}.rl-tab.consneg td.cons-neg-n{font-weight:800;color:#14204A;vertical-align:middle;background:#F5F7FC!important}.rl-tab.consneg tr.cons-ini td{border-top:2px solid #C9D3E6}.rl-tab.consneg tr.cons-tot td{font-weight:800;background:#E2E8F3!important}.rl-tab.consneg tbody tr:nth-child(even) td{background:transparent}" +
    ".cons-seta{display:inline-block;width:1.05em;text-align:center;font-size:13px;margin-left:3px;vertical-align:0;font-weight:700;line-height:1}.cons-seta.vz{visibility:hidden}.cons-seta.up{color:#15803D}.cons-seta.dn{color:#B42318}.cons-seta.eq{color:#64748B}" +
    ".rl-nums.cons-nums3{grid-template-columns:repeat(3,1fr)}@media (max-width:1100px){.rl-nums.cons-nums3{grid-template-columns:1fr}}.cons-nota-seta{margin:8px 0 0;font-size:12px;color:#64748B}.rl-tab.cons-geral td:first-child{min-width:250px}@media print{#bkImpressao .rl-nums.cons-nums3{grid-template-columns:repeat(3,1fr)}}.rl-tab tr.cons-meta td{border-top:2px dashed #C9D3E6}";
  (function () { var s = document.getElementById("bkCss"); if (s) s.textContent += CONS_CSS; })();

  // ------------------------------------------------------------------ Gestão das OSs (10/12 e 11/12/2026)
  // Pedido do usuario (11/12): entra no MESMO relatorio da Diretoria, abaixo do relatorio e do Budget/FCST do Conselho
  // (e abaixo do relatorio da gerencia/superintendencia). Acompanhamento: so adesao (por Superintendente: elegiveis,
  // 100%, parcial, sem acompanhamento) e depois melhores/piores notas. Absenteismo, turnover, satisfacao, boas praticas
  // e SSMA: cada OS com o comentario do gestor sobre o indicador (motivo e acao, texto exato da ATA), a tendencia contra
  // o inicio do ano e se as acoes estao surtindo efeito ou precisam mudar. Receita Ideal: so numeros, mes a mes desde
  // que a OS ficou elegivel. Sem IA; nenhum valor montado: textos, codigos e nomes vem como estao na origem.
  var _ges = { chave: "", p: null, D: null, erro: "" };
  function gesMes() { var ano = anoAtivo(), ult = A.ultimoMesFechado ? A.ultimoMesFechado(ano) : 0, m = mesAtivo() || ult; if (ult && m > ult) m = ult; return { ano: ano, mes: m }; }
  function gesCarregar(recarregar) {
    var am = gesMes(), ch = am.ano + "-" + am.mes;
    if (!recarregar && _ges.chave === ch && (_ges.p || _ges.D)) return _ges.p;
    _ges = { chave: ch, p: null, D: null, erro: "" };
    _ges.p = (async function () {
      if (!(am.mes >= 1)) throw new Error("sem mês fechado em " + am.ano);
      var r = await Promise.all([
        lerNivel("os", recarregar),
        (async function () { var ct = A.carregarTab5 || window.carregarTab5; if (typeof ct === "function" && (recarregar || !(window.TAB5 && window.TAB5.carregado && window.TAB5.ano === am.ano))) await ct(true); })(),
        A.carregarElegiveisMes ? A.carregarElegiveisMes() : null,
        (async function () { if (window.METAS_DB && !window.METAS_DB.carregado && typeof window.carregarMetasDoFluxo === "function") await window.carregarMetasDoFluxo(); })()
      ]);
      if (window.TAB5 && window.TAB5.erro) throw new Error("notas e comentários (Aba 5): " + window.TAB5.erro);
      _ges.D = { ano: am.ano, mes: am.mes, books: r[0] || {}, notas: A.tab5NotasPorOS ? A.tab5NotasPorOS() : {},
        resumo: A.tab5ResumoPorOS ? A.tab5ResumoPorOS() : {}, ataAll: (window.TAB5 && window.TAB5.ataPorMes) || {},
        eleg: function (am2) { return A.elegiveisNoMes ? A.elegiveisNoMes(am2) : null; } };
    })().catch(function (e) { _ges.erro = String(e && e.message || e); });
    return _ges.p;
  }
  var GES_VAZIO = /^(SEM JUSTIFICATIVAS|SEM PARECER REGISTRADO|-)$/i;
  function gesPct(t) {
    var m = String(t || "").match(/^\s*(-?\d[\d.]*(?:,\d+)?)\s*%\s*\(meta\s*(-?\d[\d.]*(?:,\d+)?)\s*%\)/); if (!m) return null;
    var p = function (x) { return parseFloat(x.replace(/\./g, "").replace(",", ".")); }; return { v: p(m[1]), meta: p(m[2]) };
  }
  function gesMedia(a) { return a.reduce(function (s, x) { return s + x.v; }, 0) / a.length; }
  // tendencia de uma taxa (menor e melhor) contra o inicio do ano: media dos primeiros meses com dado x media dos ultimos
  function gesTend(pts, meta) {
    pts = pts.filter(function (p) { return p && isFinite(p.v); }); if (pts.length < 2) return null;
    var n = Math.max(1, Math.min(3, Math.floor(pts.length / 2))), a = pts.slice(0, n), b = pts.slice(-n), av = gesMedia(a), bv = gesMedia(b);
    if (meta == null) meta = pts[pts.length - 1].meta;
    var rot = function (x) { return MES[x[0].m] + (x.length > 1 ? "–" + MES[x[x.length - 1].m] : ""); };
    var r = { ini: av, fim: bv, iniRot: rot(a), fimRot: rot(b), meta: meta, dentro: meta == null ? null : bv <= meta };
    var rel = av ? (bv - av) / av : (bv > 0 ? 1 : 0);
    if (meta != null && bv <= meta && av <= meta && rel < 0.05) r.t = "MANTENDO";
    else if (rel <= -0.05 || (meta != null && av > meta && bv <= meta)) r.t = "MELHORANDO";
    else if (rel >= 0.05) r.t = "PIORANDO"; else r.t = "ESTAVEL";
    return r;
  }
  function gesChipTend(t) {
    if (!t) return '<span class="ges-chip">sem meses suficientes para comparar</span>';
    var m = { MANTENDO: ["bom", "No ano: mantendo bom"], MELHORANDO: ["bom", "No ano: melhorando"], PIORANDO: ["ruim", "No ano: piorando"],
      ESTAVEL: t.dentro ? ["bom", "No ano: estável dentro da meta"] : ["ate", "No ano: estável fora da meta"] }[t.t];
    return '<span class="ges-chip ' + m[0] + '">' + m[1] + "</span>";
  }
  // veredito das acoes: a classificacao do plano gravada no book da OS (regra do app: FUNCIONANDO, PARCIAL, SEM EFEITO,
  // PIOROU, AGUARDANDO, SEM PLANO); sem plano no book, pela tendencia do indicador
  function gesPlano(d, id) { var ps = (d && d.txt && d.txt.planos) || []; return ps.filter(function (p) { var m = String(p.indicador || "").match(/^#\s*(\d+)/); return m && +m[1] === id; })[0] || null; }
  function gesVeredito(d, id, t) {
    var pl = gesPlano(d, id), e = pl ? String(pl.efeito || "").toUpperCase() : "", ds = pl && pl.desde ? " (desde " + String(pl.desde) + ")" : "";
    var M = { "FUNCIONANDO": ["bom", "Ações efetivas: voltou a atender"], "PARCIAL": ["ate", "Ação" + ds + ": melhorou, ainda não atende — ajustar"], "SEM EFEITO": ["ruim", "Ação" + ds + ": sem efeito — precisa mudar"],
      "PIOROU": ["ruim", "Ação" + ds + ": piorou — precisa mudar"], "SEM PLANO": ["ruim", "Sem ação informada"], "AGUARDANDO": ["", "Ação recente" + ds + ": aguardar o próximo mês"],
      "NÃO SE APLICA": ["", "Não se aplica"] };
    // plano "funcionando" com o numero ainda fora da meta (marcacao do Master como aderente): vale o numero
    if (e === "FUNCIONANDO" && t && t.dentro === false) { e = ""; pl = null; }
    var v = M[e];
    if (!v && t) v = t.t === "MANTENDO" ? ["bom", "Manter as ações"] : t.t === "MELHORANDO" ? ["bom", "Ações surtindo efeito"] :
      t.t === "PIORANDO" ? (t.dentro ? ["ate", "Atenção: piorando, ainda dentro da meta"] : ["ruim", "Ações precisam mudar"]) : (t.dentro ? ["bom", "Manter as ações"] : ["ruim", "Ações sem efeito: precisam mudar"]);
    return { chip: v ? '<span class="ges-chip ' + v[0] + '">' + v[1] + "</span>" : "", rec: pl && pl.recomendacao ? String(pl.recomendacao) : "" };
  }
  function gesCalc(D, lista, nivel, SS) {
    var ano = D.ano, mes = D.mes, ix = mes - 1, INFO = {}, cods = {};
    lista.forEach(function (o) { INFO[o.codigo] = o; codigosDe(o).forEach(function (c) { cods[c] = o.codigo; }); });
    var dono = function (c) { c = String(c || "").toUpperCase(); return cods[c] || null; };
    var prim = function (s) { s = String(s || "").toUpperCase(); return A.extractPrimaryOSCode ? A.extractPrimaryOSCode(s) : (s.match(/[A-Z]\d{5}/) || [""])[0]; };
    var R = { ano: ano, mes: mes, n: lista.length, semBook: [], info: INFO, nivel: nivel };
    var B = {}; lista.forEach(function (o) { var r = D.books[String(o.codigo).toUpperCase()]; if (r && r.d && r.d.ano === ano && r.d.mes === mes) B[o.codigo] = r.d; else R.semBook.push(o.codigo); });
    R.B = B;
    // comentarios do gestor por OS, indicador e mes (ATA; mesma leitura da Aba 5)
    var COM = {};
    Object.keys(D.ataAll || {}).forEach(function (mk) { var m = parseInt(mk, 10); if (!(m >= 1 && m <= mes)) return;
      (D.ataAll[mk] || []).forEach(function (r) { var tid = parseInt(r.topico, 10); if (!(tid >= 1 && tid <= 21)) return;
        var txt = String(r.gestor || "").trim(); if (!txt || GES_VAZIO.test(txt)) return; var c = dono(prim(r.os)); if (!c) return;
        ((COM[c] = COM[c] || {})[tid] = COM[c][tid] || {})[m] = txt; }); });
    R.com = function (c, id) { var x = COM[c] && COM[c][id]; if (!x) return null; for (var m = mes; m >= 1; m--) if (x[m]) return { m: m, id: id, txt: x[m] }; return null; };
    R.comM = function (c, id, m) { var x = COM[c] && COM[c][id]; return x && x[m] ? { m: m, id: id, txt: x[m] } : null; };
    // 1. adesao ao acompanhamento por Superintendente (regra da Aba 5: 21 indicadores = 100%, 1 a 20 = parcial, 0 = sem)
    var topicos = function (k, m) { var e = D.resumo[k]; return e && e.meses && e.meses[m] ? e.meses[m].topicos || 0 : 0; };
    var elM = D.eleg ? D.eleg(ano * 100 + mes) : null, ad = [], sup = {};
    if (elM) Object.keys(elM).sort().forEach(function (k) {
      var c = dono(k); if (!c) return; var o = INFO[c], t = topicos(k, mes), mE = 0, mP = 0;
      for (var m = 1; m <= mes; m++) { var e2 = D.eleg(ano * 100 + m); if (e2 && e2[k]) { mE++; if (topicos(k, m) > 0) mP++; } }
      var x = { k: k, o: o, desc: elM[k].desc || o.desc, t: t, st: t >= 21 ? "OK" : t > 0 ? "PARCIAL" : "SEM", mE: mE, mP: mP };
      ad.push(x); var s = o.sup || "(sem superintendente na hierarquia)", g = sup[s] = sup[s] || { s: s, ok: 0, par: 0, sem: 0, n: 0, os: [] };
      g.n++; g.os.push(x); if (x.st === "OK") g.ok++; else if (x.st === "PARCIAL") g.par++; else g.sem++;
    });
    R.adesao = { tem: !!elM, lista: ad, sup: Object.keys(sup).sort().map(function (s) { return sup[s]; }) };
    var notas = [];
    lista.forEach(function (o) { var e = D.notas[o.codigo]; if (!e) codigosDe(o).some(function (c) { e = D.notas[c]; return !!e; }); if (!e) return;
      var m0 = e.meses[mes], u = m0 || e.ultima; if (!u || !isFinite(u.notaAcum)) return;
      notas.push({ o: o, acum: u.notaAcum, mes: m0 && isFinite(m0.notaMes) ? m0.notaMes : null }); });
    notas.sort(function (a, b) { return b.acum - a.acum; }); R.notas = notas;
    // 2. absenteismo e turnover: serie mensal do indicador no book (#11 e #12, valor e meta como apurados)
    function serie(d, id) { var x = (d.inds || []).filter(function (i) { return i.id === id; })[0]; if (!x) return [];
      return (x.vals || []).map(function (v, k) { var ch = String(x.strip || "").charAt(k); if (ch === "-" || ch === "") return null; var p = gesPct(v); return p ? { m: k + 1, v: p.v, meta: p.meta } : null; }); }
    var abs = [], turn = [], desm = [], EA = {}, ET = {};
    Object.keys(B).forEach(function (c) { var d = B[c], S = d.S || {}, rh = S.rh || {}, o = INFO[c], ef = (rh.efet || [])[ix];
      (rh.abs || []).forEach(function (v, i) { var e = (rh.efet || [])[i]; if (v != null && e > 0) { var q = EA[i + 1] = EA[i + 1] || [0, 0]; q[0] += v * e; q[1] += e; } });
      var sA = serie(d, 11), sT = serie(d, 12);
      sT.forEach(function (p) { var at = p && (rh.ativos || [])[p.m - 1]; if (p && at > 0) { var q = ET[p.m] = ET[p.m] || [0, 0]; q[0] += p.v * at; q[1] += at; } });
      if (emDesmobilizacao(d.estagio)) desm.push(c);
      else { var a = absPonderado(S); if (a != null) { var tA = gesTend(sA); abs.push({ o: o, d: d, v: a, meta: d.kpi && d.kpi.absMeta != null ? d.kpi.absMeta * 100 : (tA && tA.meta), mesV: sA[ix] ? sA[ix].v : null, t: tA, ef: ef }); } }
      if (d.kpi && d.kpi.turnAcum != null) { var tT = gesTend(sT), dt = 0; (rh.demTurn || []).forEach(function (v) { dt += v || 0; });
        turn.push({ o: o, d: d, v: d.kpi.turnAcum * 100, meta: tT ? tT.meta : null, mesV: sT[ix] ? sT[ix].v : null, t: tT, dem: dt, ef: ef }); }
    });
    var emp = function (E) { var p = []; for (var m = 1; m <= mes; m++) if (E[m] && E[m][1]) p.push({ m: m, v: E[m][0] / E[m][1] }); return p; };
    var mA = abs.map(function (x) { return x.meta; }).filter(function (v) { return v != null; }), mT = turn.map(function (x) { return x.meta; }).filter(function (v) { return v != null; });
    var moda = function (a) { var c = {}, b = null; a.forEach(function (v) { c[v] = (c[v] || 0) + 1; if (b == null || c[v] > c[b]) b = v; }); return b == null ? null : +b; };
    R.abs = { lista: abs.sort(function (a, b) { return b.v - a.v; }), desm: desm, emp: gesTend(emp(EA), moda(mA)), empAno: (function () { var s = 0, e = 0; Object.keys(EA).forEach(function (k) { s += EA[k][0]; e += EA[k][1]; }); return e ? s / e : null; })() };
    R.turn = { lista: turn.sort(function (a, b) { return b.v - a.v; }), emp: gesTend(emp(ET), moda(mT)), dem: turn.reduce(function (s, x) { return s + x.dem; }, 0) };
    // 3. satisfacao (ultima pesquisa do ano x pesquisa anterior) e boas praticas (regra do #20)
    var sat = [], semSat = [];
    Object.keys(B).forEach(function (c) { var d = B[c], red = d.red || {}, o = INFO[c];
      if (!(red.sat && red.sat.v != null)) { semSat.push(c); return; }
      var hs = (d.S && d.S.sat) || [], i = -1; hs.forEach(function (h, k) { if (h[0] === red.sat.ref) i = k; }); var pr = i > 0 ? hs[i - 1] : null;
      var t = null; if (pr) { var df = red.sat.v - pr[1]; t = { t: df >= 0.01 ? "MELHORANDO" : df <= -0.01 ? "PIORANDO" : "ESTAVEL", dentro: red.sat.meta == null ? null : red.sat.v >= red.sat.meta };
        if (t.dentro && pr[1] >= (pr[2] || 0) && t.t !== "PIORANDO") t.t = "MANTENDO"; }
      sat.push({ o: o, d: d, v: red.sat.v, meta: red.sat.meta, ref: red.sat.ref, pr: pr, t: t }); });
    R.sat = { lista: sat.sort(function (a, b) { return a.v - b.v; }), sem: semSat };
    var bp = []; Object.keys(B).forEach(function (c) { var d = B[c], b = (d.red || {}).bp; if (b) bp.push({ o: INFO[c], d: d, b: b }); });
    R.bp = bp;
    // 4. Receita Ideal: elegivel pelo cadastro RI_OS (mesma regra da pagina de elegiveis), mes a mes; preencheu = medicao no mes
    var ult = {}; ((window.METAS_DB && window.METAS_DB.parametros) || []).forEach(function (p) { if (String(p.tipo || "") !== "RI_OS") return;
      var cc = String(p.valor || "").split("|"), os = String(cc[0] || "").toUpperCase().trim(), id = parseInt(p.id, 10) || 0; if (!os) return;
      if (!ult[os] || id > ult[os].id) ult[os] = { id: id, ini: cc[1] || "", fim: cc[2] || "", nao: cc[3] === "NAO" }; });
    var dd = function (m, fimMes) { return ano + "-" + ("0" + m).slice(-2) + "-" + (fimMes ? ("0" + new Date(ano, m, 0).getDate()).slice(-2) : "01"); };
    var ri = { temCad: Object.keys(ult).length > 0, os: [], mes: [] };
    for (var m = 1; m <= mes; m++) ri.mes.push({ m: m, e: 0, p: 0 });
    lista.forEach(function (o) { var u = null; codigosDe(o).some(function (c) { u = ult[c]; return !!u; }); if (!u || u.nao || !u.ini) return;
      var d = B[o.codigo], S = d && d.S || {}, x = { o: o, marc: [], e: 0, p: 0, semBook: !d, ini: u.ini };
      for (var m2 = 1; m2 <= mes; m2++) {
        var el2 = !(u.ini > dd(m2, true)) && !(u.fim && u.fim < dd(m2));
        if (!el2) { x.marc.push(""); continue; }
        var k = (S.meses || []).indexOf(m2), v = S.ri && k >= 0 ? S.ri.ideal[k] : null, ok = v > 0;
        x.marc.push(!d ? "?" : ok ? "S" : "N"); x.e++; ri.mes[m2 - 1].e++; if (d && ok) { x.p++; ri.mes[m2 - 1].p++; }
      }
      if (x.e) ri.os.push(x); });
    ri.os.sort(function (a, b) { return String(a.o.sup || "").localeCompare(String(b.o.sup || "")) || porCodigoOS(a.o.codigo, b.o.codigo); });
    R.ri = ri;
    // 5. SSMA por negocio. Com as linhas ES do fluxo (Master): SAF, CAF, SAA e quase acidente direto do painel
    // ('SSMA APP - REATIVOS', por Centro_Custo_Relacionado2 e mes), todas as OSs da lista; sem elas, SAF/CAF dos books.
    var neg = {}, ssOS = [], TP = ["saf", "caf", "saa", "qa"];
    var sm = function (a) { var t = 0; (a || []).forEach(function (v) { t += v || 0; }); return t; };
    var serieSS = function (o) { var out = { saf: [], caf: [], saa: [], qa: [] };
      for (var m = 1; m <= mes; m++) { var t = { saf: 0, caf: 0, saa: 0, qa: 0 }; codigosDe(o).forEach(function (cc) { var z = SS[cc] && SS[cc][m]; if (z) TP.forEach(function (k) { t[k] += z[k] || 0; }); }); TP.forEach(function (k) { out[k].push(t[k]); }); }
      return out; };
    (SS ? lista.map(function (o) { return o.codigo; }) : Object.keys(B)).forEach(function (c) { var d = B[c] || {}, red = d.red || {}, o = INFO[c], n = o.neg || d.neg || "(sem negócio)";
      var se = SS ? serieSS(o) : { saf: red.saf || [], caf: red.caf || [], saa: [], qa: [] };
      var x = { o: o, d: d }; TP.forEach(function (k) { x[k] = se[k]; x[k + "M"] = se[k][ix] || 0; x[k + "A"] = sm(se[k]); });
      var g = neg[n] = neg[n] || { n: n, os: 0, com: 0 }; g.os++; TP.forEach(function (k) { g[k + "M"] = (g[k + "M"] || 0) + x[k + "M"]; g[k + "A"] = (g[k + "A"] || 0) + x[k + "A"]; });
      if (x.safA || x.cafA || x.saaA) { g.com++; ssOS.push(x); } });
    ssOS.sort(function (a, b) { return b.cafA - a.cafA || b.safA - a.safA || b.saaA - a.saaA; });
    // ocorrencias de OSs fora da lista (nao elegiveis no mes): so informadas na nota, para bater com o painel
    var fora = { saf: 0, caf: 0, saa: 0, qa: 0 };
    if (SS) Object.keys(SS).forEach(function (cc) { if (cods[cc]) return; Object.keys(SS[cc]).forEach(function (m) { if (+m >= 1 && +m <= mes) TP.forEach(function (k) { fora[k] += SS[cc][m][k] || 0; }); }); });
    R.ssma = { neg: Object.keys(neg).sort().map(function (k) { return neg[k]; }), os: ssOS, comSS: !!SS, fora: fora };
    return R;
  }
  var NOME_IND = { 11: "#11 Absenteísmo", 12: "#12 Turnover", 15: "#15 SAF", 16: "#16 CAF", 17: "#17 Satisfação do Cliente", 20: "#20 Boas Práticas" };
  // capitulos da gestao, numerados a partir de n0 (continuam a numeracao do relatorio)
  function gesSecoes(R, n0, titulo) {
    var h = [], nc = n0, per = MESF[R.mes] + " de " + R.ano;
    var rotCD = function (cod, desc) { cod = String(cod || ""); desc = String(desc || "");
      if (desc && desc.toUpperCase().indexOf(cod.toUpperCase()) === 0) return "<b>" + esc(desc.slice(0, cod.length)) + "</b>" + esc(desc.slice(cod.length));
      return "<b>" + esc(cod) + "</b>" + (desc ? " - " + esc(desc) : ""); };
    var rotOS = function (o) { return rotCD(o.codigo, o.desc); }, pc = function (v, d) { return v == null || isNaN(v) ? "–" : fmt(v, d == null ? 2 : d) + "%"; };
    function cap(tit, corpo) { nc++; return '<section class="rl-cap"><h2><span>' + nc + "</span>" + tit + "</h2>" + corpo + "</section>"; }
    function tab(cab, linhas, vazio, cls) { return linhas.length ? '<div class="rl-tab' + (cls ? " " + cls : "") + '"><table><thead><tr>' + cab.map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>" + linhas.join("") + "</tbody></table></div>" : '<p class="rl-nota">' + vazio + "</p>"; }
    function fig(t, s, c) { return '<figure class="rl-fig"><figcaption><b>' + t + "</b>" + (s ? "<span>" + s + "</span>" : "") + "</figcaption>" + c + "</figure>"; }
    function nota(t) { return '<p class="rl-nota">' + t + "</p>"; }
    // 17/12/2026 (usuario): comentario com lista colada (ex.: N14200, os desligados um a um) deixava o cartao fora do
    // padrao dos demais. Mostra o texto do gestor como esta e, no lugar da lista (bloco com 4 linhas ou mais), so
    // quantas linhas ela tem -- a lista inteira continua na Aba 1.
    function comTexto(t) {
      var ps = String(t || "").split(/\n\s*\n/), out = [], lista = 0;
      ps.forEach(function (p) { var ls = p.split(/\n/).filter(function (l) { return l.trim(); }); if (!ls.length) return; if (ls.length >= 4) { lista += ls.length; if (!out.length && ps.length === 1) out.push(ls.slice(0, 2).join("\n")); return; } out.push(p.trim()); });
      return "<p>" + esc(out.join("\n\n")) + "</p>" + (lista ? '<p class="ges-lista">+ lista com ' + lista + " linhas no comentário do gestor (completa na Aba 1)</p>" : "");
    }
    function coms(c, ids, ents) {
      var lst = ents || ids.map(function (id) { var x = R.com(c, id); return x ? Object.assign({ rot: x.m !== R.mes ? "último comentário" : "" }, x) : null; });
      var out = lst.filter(Boolean).map(function (x) { if (x.vazio) return '<div class="ges-com vazio">Sem comentário do gestor sobre ' + esc(NOME_IND[x.id] || "#" + x.id) + " em " + MES[x.m] + " (" + (x.rotV || "mês da ocorrência") + ").</div>"; return '<div class="ges-com"><b>Comentário do gestor · ' + esc(NOME_IND[x.id] || "#" + x.id) + " · " + MES[x.m] + (x.rot ? " (" + x.rot + ")" : "") + "</b>" + comTexto(x.txt) + "</div>"; });
      return out.length ? out.join("") : '<div class="ges-com vazio">Sem comentário do gestor sobre ' + ids.map(function (id) { return esc(NOME_IND[id] || "#" + id); }).join(" e ") + " em " + R.ano + ".</div>";
    }
    function cartao(o, nums, chips, ids, rec, ents) {
      return '<div class="ges-os"><div class="ges-os-h"><span class="ges-os-n">' + rotOS(o) + "<small>" + [o.sup ? "Superintendente " + esc(o.sup) : "", o.ger ? "Gerente " + esc(o.ger) : ""].filter(Boolean).join(" · ") + '</small></span><span class="ges-os-v">' + nums + '</span><span class="ges-os-c">' + chips + "</span></div>" +
        coms(o.codigo, ids, ents) + (rec ? '<div class="ges-rec"><b>Avaliação do plano no book da OS:</b> ' + esc(rec) + "</div>" : "") + "</div>";
    }
    function tendTxt(t, f) { return t ? "início do ano (" + t.iniRot + ") " + f(t.ini) + " → agora (" + t.fimRot + ") " + f(t.fim) : ""; }
    h.push('<div class="rl-parte"><span class="t">' + esc(titulo || "Gestão das OSs") + " · " + per + "</span><h1>Gestão das OSs</h1><p>" + R.n + " OSs elegíveis no mês · comentários dos gestores, tendência no ano e efeito das ações · sem IA</p></div>");
    // acompanhamento: adesao por Superintendente
    // 17/12/2026 (usuario): o resumo da adesao ficava largo demais sozinho; agora divide a linha com as melhores e
    // as piores notas (tres quadros lado a lado) e o detalhe por Superintendente segue abaixo, na largura toda.
    var AD = R.adesao, c1 = "", notaAd = "", tabAd = "";
    if (!AD.tem) c1 = nota("Não consegui ler a elegibilidade do mês (dElegivelMes).");
    else {
      var tot = AD.sup.reduce(function (s, g) { return [s[0] + g.n, s[1] + g.ok, s[2] + g.par, s[3] + g.sem]; }, [0, 0, 0, 0]);
      var ls = AD.sup.map(function (g) { return "<tr><td><b>" + esc(g.s) + "</b></td><td>" + g.n + "</td><td>" + g.ok + "</td><td>" + g.par + "</td><td>" + g.sem + "</td><td>" + pc(g.n ? (g.ok + g.par) / g.n * 100 : null, 0) + "</td></tr>"; });
      ls.push('<tr style="border-top:2px solid #14204A"><td><b>Total</b></td><td><b>' + tot[0] + "</b></td><td><b>" + tot[1] + "</b></td><td><b>" + tot[2] + "</b></td><td><b>" + tot[3] + "</b></td><td><b>" + pc(tot[0] ? (tot[1] + tot[2]) / tot[0] * 100 : null, 0) + "</b></td></tr>");
      notaAd = nota("OSs elegíveis em " + MES[R.mes] + " pela dElegivelMes. Regra da Aba 5: <b>100%</b> = os 21 indicadores justificados pelo gestor; <b>parcial</b> = de 1 a 20; <b>sem acomp.</b> = nenhum. Adesão = 100% + parcial.");
      tabAd = tab(["Superintendente", "Elegíveis", "100%", "Parcial", "Sem acomp.", "Adesão"], ls, "");
      var ORD = { SEM: 0, PARCIAL: 1, OK: 2 }, ROT = { SEM: ["ruim", "Sem acompanhamento"], PARCIAL: ["ate", "Parcial"], OK: ["bom", "100%"] };
      AD.sup.forEach(function (g) {
        var lo = g.os.slice().sort(function (a, b) { return ORD[a.st] - ORD[b.st] || a.t - b.t || porCodigoOS(a.k, b.k); }).map(function (x) {
          return "<tr><td>" + rotCD(x.k, x.desc) + '</td><td class="rl-cx">' + esc(x.o.ger || "") + '</td><td><span class="ges-chip ' + ROT[x.st][0] + '">' + ROT[x.st][1] + "</span></td><td>" + x.t + " de 21</td><td>" + x.mP + " de " + x.mE + "</td></tr>"; });
        c1 += fig(esc(g.s), g.n + " elegíveis · " + g.ok + " com 100% · " + g.par + " parciais · " + g.sem + " sem acompanhamento",
          tab(["OS", "Gerente", "Situação em " + MES[R.mes], "Indicadores justificados", "Meses com acompanhamento no ano"], lo, ""));
      });
    }
    var nt = R.notas, top = nt.slice(0, 5), pio = nt.slice(-5).reverse().filter(function (x) { return top.indexOf(x) < 0; });
    var ln = function (x) { return "<tr><td>" + rotOS(x.o) + "</td><td>" + fmt(x.acum, 1) + "</td><td>" + (x.mes != null ? fmt(x.mes, 1) : "–") + "</td></tr>"; };
    // 21/12/2026 (usuario): a nota da Aba 5 passou a ser a conta do book (todo mes fechado com atividade), com a
    // tolerancia da Aba 1 nos #1 e #2 -- o book compara esses dois sem tolerancia; o aviso diz isso
    var subN = "nota acumulada dos meses fechados com atividade · nota de " + MES[R.mes] + " (– = sem nota no mês)";
    var notaRegra = nota("Notas da Aba 5, pela conta do book (números do sistema e marcação do Máster, com prazo e preenchimento). Nos #1 e #2 a nota usa a tolerância da Aba 1; os quadros deste book comparam esses dois contra o FCST anterior sem tolerância. Mês ainda não validado pode mudar na revisão.");
    h.push(cap("Acompanhamento de performance: adesão e notas", notaAd + notaRegra + '<div class="ges-tres">' +
      (tabAd ? fig("Adesão por Superintendente", "OSs elegíveis do mês", tabAd) : "") +
      fig("Melhores notas", subN, tab(["OS", "Acumulada", MES[R.mes]], top.map(ln), "Sem notas gravadas.")) +
      fig("Piores notas", subN, tab(["OS", "Acumulada", MES[R.mes]], pio.map(ln), "Sem notas gravadas.")) + "</div>" + c1));
    // absenteismo
    var ativo = function (x) { return x.ef >= 10; };
    var cartTaxa = function (x, id) { var v = gesVeredito(x.d, id, x.t);
      return cartao(x.o, "Ano <b>" + pc(x.v) + "</b> · meta " + pc(x.meta) + " · " + MES[R.mes] + " " + pc(x.mesV) + (x.t ? "<br>" + tendTxt(x.t, function (q) { return pc(q); }) : ""), gesChipTend(x.t) + v.chip, [id], v.rec); };
    var AB = R.abs, piorA = AB.lista.slice(0, 5), melA = AB.lista.filter(ativo).slice().reverse().filter(function (x) { return piorA.indexOf(x) < 0; }).slice(0, 5);
    var empA = AB.emp ? "Empresa: " + tendTxt(AB.emp, function (q) { return pc(q); }) + " (meta " + pc(AB.emp.meta) + ") " + gesChipTend(AB.emp) : "";
    h.push(cap("Absenteísmo", nota("Absenteísmo do ano de cada OS ponderado pelo efetivo do mês (empresa: " + pc(AB.empAno) + "). " + empA) +
      fig("5 piores no ano", "comentário do gestor sobre o #11 (motivo e ação), tendência contra o início do ano e efeito das ações", piorA.map(function (x) { return cartTaxa(x, 11); }).join("") || nota("Sem dado.")) +
      fig("5 melhores no ano", "OSs com 10 pessoas ou mais no mês; o que fazem para manter o indicador", melA.map(function (x) { return cartTaxa(x, 11); }).join("") || nota("Sem dado.")) +
      (AB.desm.length ? nota("Fora do ranking (desmobilização ou encerramento, absenteísmo não é cobrado): " + AB.desm.map(esc).join(", ") + ".") : "")));
    // turnover
    var TU = R.turn, maiT = TU.lista.slice(0, 5), menT = TU.lista.filter(ativo).slice().reverse().filter(function (x) { return maiT.indexOf(x) < 0; }).slice(0, 5);
    var cartT = function (x) { var v = gesVeredito(x.d, 12, x.t);
      return cartao(x.o, "Ano <b>" + pc(x.v) + "</b> · " + x.dem + (x.dem === 1 ? " demissão" : " demissões") + " no turnover · " + MES[R.mes] + " " + pc(x.mesV) + " (meta " + pc(x.meta) + ")" + (x.t ? "<br>" + tendTxt(x.t, function (q) { return pc(q); }) : ""), gesChipTend(x.t) + v.chip, [12], v.rec); };
    var empT = TU.emp ? "Empresa (taxa do mês ponderada pelos ativos): " + tendTxt(TU.emp, function (q) { return pc(q); }) + " (meta " + pc(TU.emp.meta) + ") " + gesChipTend(TU.emp) : "";
    h.push(cap("Turnover", nota(fmt(TU.dem, 0) + " demissões que contam no turnover de jan a " + MES[R.mes] + ". " + empT) +
      fig("5 maiores no ano", "comentário do gestor sobre o #12, tendência e efeito das ações", maiT.map(cartT).join("") || nota("Sem dado.")) +
      fig("5 menores no ano", "OSs com 10 pessoas ou mais no mês; o que fazem para manter o indicador", menT.map(cartT).join("") || nota("Sem dado."))));
    // satisfacao
    var SA = R.sat, abaixo = SA.lista.filter(function (x) { return x.meta != null && x.v < x.meta; }), acima = SA.lista.filter(function (x) { return abaixo.indexOf(x) < 0; }).slice().reverse().slice(0, 5);
    var cartS = function (x) { var v = gesVeredito(x.d, 17, x.t ? { t: x.t.t, dentro: x.t.dentro } : (x.meta != null ? { t: "ESTAVEL", dentro: x.v >= x.meta } : null));
      return cartao(x.o, "Pesquisa " + esc(x.ref) + " <b>" + pc(x.v * 100, 1) + "</b> · meta " + (x.meta != null ? pc(x.meta * 100, 1) : "–") + (x.pr ? "<br>pesquisa anterior " + esc(x.pr[0]) + " " + pc(x.pr[1] * 100, 1) : "<br>sem pesquisa anterior para comparar"),
        (x.t ? gesChipTend(x.t).replace("No ano:", "Contra a pesquisa anterior:") : "") + v.chip, [17], v.rec); };
    h.push(cap("Satisfação do cliente", nota(SA.lista.length + " OSs com pesquisa em " + R.ano + " (última pesquisa do ano de cada OS), " + abaixo.length + " abaixo da meta, " + SA.sem.length + " sem pesquisa no ano.") +
      fig("Abaixo da meta", "comentário do gestor sobre o #17 e comparação com a pesquisa anterior", abaixo.map(cartS).join("") || nota("Nenhuma OS abaixo da meta.")) +
      fig("Melhores pesquisas", "o que fazem para manter", acima.map(cartS).join("") || nota("Sem dado."))));
    // boas praticas
    var at = function (b, x) { return !!(x && b.meta && x.aprov >= b.meta.aprov && x.recon >= b.meta.recon); }, tx = function (x) { return x ? x.aprov + " aprov. · " + x.recon + " reconh." : "–"; };
    var bS = R.bp.filter(function (x) { return x.b.per === "S"; }), bE = R.bp.filter(function (x) { return x.b.per === "E"; }), f1 = R.mes >= 7;
    var naoS1 = f1 ? bS.filter(function (x) { return !at(x.b, x.b.s1); }) : [], s1ok = bS.filter(function (x) { return at(x.b, x.b.s1); }).length, s2ok = bS.filter(function (x) { return at(x.b, x.b.s2); }).length;
    var totB = function (x) { var b = x.b, q = b.per === "S" ? [b.s1, b.s2] : [b.ev]; return q.reduce(function (s, y) { return s + (y ? (y.aprov || 0) + (y.recon || 0) : 0); }, 0); };
    var cartB = function (x) { var b = x.b, ch = "", vt = null;
      if (b.per === "S") {
        var a1 = at(b, b.s1), a2 = at(b, b.s2);
        ch = '<span class="ges-chip ' + (f1 ? (a1 ? "bom" : "ruim") : "") + '">1º sem. ' + (f1 ? (a1 ? "atingiu" : "não atingiu") : "em curso") + "</span>" + (b.s2 ? '<span class="ges-chip ' + (a2 ? "bom" : "") + '">2º sem. ' + (a2 ? "já atingiu" : "em curso") + "</span>" : "");
        vt = !f1 ? (a1 ? { t: "MANTENDO", dentro: true } : null) : a1 ? { t: "MANTENDO", dentro: true } : (a2 ? { t: "MELHORANDO", dentro: true } : { t: "ESTAVEL", dentro: false });
      } else { var ae = at(b, b.ev); ch = '<span class="ges-chip ' + (ae ? "bom" : "") + '">evento ' + (ae ? "atingiu" : "em andamento") + "</span>"; vt = ae ? { t: "MANTENDO", dentro: true } : null; }
      var v = gesVeredito(x.d, 20, vt);
      return cartao(x.o, b.per === "S" ? "1º sem. " + tx(b.s1) + (b.s2 ? " · 2º sem. " + tx(b.s2) : "") + " · meta " + b.meta.aprov + " aprov. + " + b.meta.recon + " reconh. por semestre" : "evento " + tx(b.ev) + " · meta " + b.meta.aprov + " aprov. + " + b.meta.recon + " reconh.", ch + v.chip, [20], v.rec); };
    var dest = R.bp.slice().sort(function (a, b) { return totB(b) - totB(a); }).filter(function (x) { return naoS1.indexOf(x) < 0; }).slice(0, 5);
    h.push(cap("Boas práticas", nota("Regra do #20: LD por semestre, CD por evento (período pelo Tp Contrato). " + (f1 ? "1º semestre: " + s1ok + " de " + bS.length + " OSs atingiram a meta. 2º semestre (em curso): " + s2ok + " já atingiram." : "1º semestre (em curso): " + s1ok + " de " + bS.length + " já atingiram.") + (bE.length ? " Por evento: " + bE.filter(function (x) { return at(x.b, x.b.ev); }).length + " de " + bE.length + " atingiram." : "")) +
      (f1 ? fig("Não atingiram o 1º semestre", "comentário do gestor sobre o #20 e situação do 2º semestre", naoS1.map(cartB).join("") || nota("Todas atingiram.")) : "") +
      fig("Destaques", "mais boas práticas aprovadas e reconhecidas no ano", dest.map(cartB).join("") || nota("Sem dado."))));
    // ssma
    var CS = R.ssma.comSS;
    var lg = function (g) { var q = CS ? ["saf", "caf", "saa", "qa"] : ["saf", "caf"];
      return "<tr><td><b>" + esc(g.n) + "</b></td><td>" + g.os + "</td><td>" + g.com + "</td>" + q.map(function (k) { return "<td>" + fmt(g[k + "M"] || 0, 0) + "</td>"; }).join("") + q.map(function (k) { return "<td>" + fmt(g[k + "A"] || 0, 0) + "</td>"; }).join("") + "</tr>"; };
    var cartSS = function (x) {
      var meses = [], ultM = 0, nM = 0; for (var m = 1; m <= R.mes; m++) { var s = x.saf[m - 1] || 0, c = x.caf[m - 1] || 0, a = (x.saa || [])[m - 1] || 0; if (s || c || a) { nM++; ultM = m; meses.push(MES[m] + " (" + [s ? s + " SAF" : "", c ? c + " CAF" : "", a ? a + " SAA" : ""].filter(Boolean).join(" + ") + ")"); } }
      var rec = ultM > R.mes - 2, chT = rec ? '<span class="ges-chip ruim">Ocorrência recente (' + MES[ultM] + ")</span>" : '<span class="ges-chip bom">Sem ocorrência desde ' + MES[ultM + 1] + "</span>";
      var chV = rec ? (nM > 1 ? '<span class="ges-chip ruim">Reincidente: ações precisam mudar</span>' : '<span class="ges-chip">Acompanhar o efeito da ação</span>') : '<span class="ges-chip bom">Ações mantendo sem ocorrência</span>';
      // comentario do mes da ultima ocorrencia de cada tipo (o motivo) e, se houver, o mais recente depois dele (a acao)
      var ents = [];
      // SAA nao tem topico proprio na ATA: o comentario do #15 (SSMA/SAF) do mes do SAA, se ainda nao entrou
      [[15, x.saf, ""], [16, x.caf, ""], [15, x.saa || [], "SAA"]].forEach(function (q) { var um = 0; for (var m2 = 1; m2 <= R.mes; m2++) if (q[1][m2 - 1] > 0) um = m2; if (!um) return;
        if (q[2] && ents.some(function (e) { return e.id === q[0] && e.m === um; })) return;
        var rot = q[2] ? "mês do SAA" : "mês da ocorrência", a = R.comM(x.o.codigo, q[0], um), u = R.com(x.o.codigo, q[0]);
        if (a) ents.push(Object.assign({ rot: rot }, a)); else ents.push({ id: q[0], m: um, vazio: true, rotV: rot });
        if (u && u.m !== um && !ents.some(function (e) { return e.id === q[0] && e.m === u.m; })) ents.push(Object.assign({ rot: "último comentário" }, u)); });
      ents.sort(function (p, q) { return p.m - q.m || p.id - q.id; });
      return cartao(x.o, "SAF no ano <b>" + x.safA + "</b> · CAF no ano <b>" + x.cafA + "</b>" + (CS ? " · SAA no ano <b>" + x.saaA + "</b> · quase acidente no ano <b>" + x.qaA + "</b>" : "") + "<br>" + meses.join(", "), chT + chV, [15, 16], "", ents); };
    var ss = R.ssma.neg.reduce(function (s, g) { return [s[0] + (g.safA || 0), s[1] + (g.cafA || 0), s[2] + (g.saaA || 0), s[3] + (g.qaA || 0)]; }, [0, 0, 0, 0]);
    var cabS = CS ? ["Negócio", "OSs", "OSs com ocorrência", "SAF " + MES[R.mes], "CAF " + MES[R.mes], "SAA " + MES[R.mes], "Quase acidente " + MES[R.mes], "SAF ano", "CAF ano", "SAA ano", "Quase acidente ano"]
      : ["Negócio", "OSs", "OSs com ocorrência", "SAF " + MES[R.mes], "CAF " + MES[R.mes], "SAF ano", "CAF ano"];
    h.push(cap("SSMA", nota("SAF = acidente sem afastamento; CAF = com afastamento. " + (CS
        ? "De jan a " + MES[R.mes] + ": " + fmt(ss[0], 0) + " SAF, " + fmt(ss[1], 0) + " CAF, " + fmt(ss[2], 0) + " SAA e " + fmt(ss[3], 0) + " quase acidentes registrados nas " + R.n + " OSs deste relatório (tabela SSMA APP - REATIVOS do painel, por OS e mês)." + (function (f) { var t = [["saf", "SAF"], ["caf", "CAF"], ["saa", "SAA"], ["qa", "quase acidentes"]].filter(function (q) { return f[q[0]]; }).map(function (q) { return fmt(f[q[0]], 0) + " " + q[1]; }); return t.length ? " Fora delas (OSs não elegíveis no mês), o painel tem mais " + t.join(", ") + "." : ""; })(R.ssma.fora) + " Quase acidente aparece só como número: o registro é a própria prevenção."
        : fmt(ss[0], 0) + " SAF e " + fmt(ss[1], 0) + " CAF de jan a " + MES[R.mes] + " (books das OSs). SAA e quase acidente são lidos direto do painel e aparecem para o Máster: abra a Diretoria ou clique em ↻ Atualizar dados.")) +
      fig("Por negócio", "", tab(cabS, R.ssma.neg.map(lg), "Sem dado.")) +
      fig("OSs com ocorrência no ano", "comentários do gestor sobre o #15 e o #16 (motivo e ação), da que mais teve para a que menos teve" + (CS ? "; SAA sem tópico próprio na ATA: vai o comentário do #15 do mês do SAA" : ""), R.ssma.os.map(cartSS).join("") || nota("Nenhuma ocorrência de SAF, CAF" + (CS ? " ou SAA" : "") + " no ano."))));
    // receita ideal: so numeros
    var RI = R.ri, c7 = "";
    if (!RI.temCad) c7 = nota("O cadastro de elegíveis do Receita Ideal (RI_OS) não foi lido.");
    else {
      c7 += nota("Elegível pelo cadastro do Receita Ideal (RI_OS, mesma regra da página de elegíveis), a partir do mês de início de cada OS; preencheu = há medição no mês no Receita Ideal (book da OS). Entram as OSs elegíveis no acompanhamento em " + MESF[R.mes] + ".");
      c7 += fig("Adesão mês a mês", "", tab(["Mês", "Elegíveis", "Com medição", "Sem medição", "Adesão"], RI.mes.map(function (x) { return "<tr><td><b>" + MESF[x.m] + "</b></td><td>" + x.e + "</td><td>" + x.p + "</td><td>" + (x.e - x.p) + "</td><td>" + pc(x.e ? x.p / x.e * 100 : null, 0) + "</td></tr>"; }), ""));
      var cabR = ["OS", "Superintendente"]; for (var m3 = 1; m3 <= R.mes; m3++) cabR.push(MES[m3]); cabR.push("Adesão");
      var MK = { S: ["ok", "✓"], N: ["no", "✗"], "?": ["ne", "?"], "": ["ne", ""] };
      c7 += fig("Por OS", "✓ com medição · ✗ sem medição · em branco = ainda não elegível no mês · ? = sem book do mês", tab(cabR, RI.os.map(function (x) {
        return "<tr><td>" + rotOS(x.o) + '</td><td class="rl-cx">' + esc(x.o.sup || "") + "</td>" + x.marc.map(function (c) { return '<td class="s ' + MK[c][0] + '">' + MK[c][1] + "</td>"; }).join("") + "<td>" + x.p + " de " + x.e + "</td></tr>"; }), "Nenhuma OS elegível no Receita Ideal.", "ges-gr"));
    }
    h.push(cap("Adesão ao Receita Ideal", c7));
    var notas = ["Gestão das OSs: books gravados das OSs de " + MESF[R.mes] + " (séries mensais dos indicadores, SAF/CAF, satisfação, boas práticas, Receita Ideal e a avaliação dos planos), comentários e notas da ATA (mesma leitura da Aba 5), elegibilidade do mês (dElegivelMes) e cadastro RI_OS. Comentários exatamente como o gestor escreveu."];
    notas.push("\"No ano\" = média dos primeiros meses do ano com dado contra a média dos últimos meses (até 3 de cada lado); variação de 5% ou mais muda a tendência. \"Ação (desde mês)\" = classificação do plano no book da OS, medida do mês em que a ação começou até o último mês (FUNCIONANDO, PARCIAL, SEM EFEITO, PIOROU, AGUARDANDO, SEM PLANO); sem plano no book, pela tendência do ano. Os dois períodos são diferentes: um indicador pode melhorar no ano e piorar depois da ação.");
    if (R.semBook.length) notas.push("Sem book de " + MES[R.mes] + ": " + R.semBook.join(", ") + ".");
    h.push('<div class="bk-fontes">' + notas.map(esc).join("<br>") + "</div>");
    return { html: '<div class="rl-grupo">' + h.join("") + "</div>", n: nc - n0 };
  }
  function gesNumCaps(art) { var mx = 0; Array.prototype.forEach.call(art.querySelectorAll(".rl-cap > h2 > span"), function (s) { var v = parseInt(s.textContent, 10); if (v > mx) mx = v; }); return mx; }
  // Budget e FCST do Conselho como capitulos do relatorio da Diretoria (wrapper com id para trocar a versao sem refazer a tela)
  function consParte(ano, n0) {
    var x = htmlConselho(ano, n0);
    return { html: '<div class="rl-grupo" id="bkConsParte" data-n0="' + n0 + '">' + x.html + "</div>", n: x.n };
  }
  function trocarCons() {
    var p = el("bkConsParte"); if (!p) { render(); return; }
    var x = consParte(anoAtivo(), parseInt(p.getAttribute("data-n0"), 10) || 0), t = document.createElement("div"); t.innerHTML = x.html;
    var novo = t.firstElementChild; p.parentNode.replaceChild(novo, p); pintarNeg(novo);
  }
  async function gesAnexar(art, lista, nivel, titulo, opc) {
    opc = opc || {};
    if (!art) return;
    var ano = anoAtivo(), n0 = gesNumCaps(art), ph = null;
    if (opc.tela) { ph = document.createElement("div"); ph.className = "bk-prog"; ph.textContent = "Carregando " + (opc.cons ? "o Budget e FCST do Conselho e " : "") + "a gestão das OSs (books, comentários, notas e elegibilidade)…"; art.appendChild(ph); }
    var partes = [];
    if (opc.cons) {
      try { if (window.METAS_DB && !window.METAS_DB.carregado && typeof window.carregarMetasDoFluxo === "function") await window.carregarMetasDoFluxo(); } catch (eM) { console.warn("cadastro do Conselho", eM); }
      await consAtual(ano);
      var cp = consParte(ano, n0); partes.push(cp.html); n0 += cp.n;
    }
    await gesCarregar();
    if (!_ges.D) partes.push('<p class="bk-vazio">Não consegui montar a gestão das OSs: ' + esc(_ges.erro || "sem dados") + "</p>");
    else {
      var l2 = lista; try { var s = await elegMesSet(_ges.D.ano, _ges.D.mes); l2 = lista.filter(function (o) { return ehElegMes(o, s); }); } catch (eS) {}
      // SSMA do painel (linhas ES): na Diretoria vem junto do Conselho; nos grupos, so se o Master ja tem a leitura ou o token
      if (!opc.cons && master() && _cons.ano !== ano && window._NPE_TOKEN_BOOK) { try { await consAtual(ano); } catch (eC) {} }
      var SS = _cons.ano === ano && _cons.d ? _cons.d.ss : null;
      partes.push(gesSecoes(gesCalc(_ges.D, l2, nivel, SS), n0, titulo).html);
    }
    if (ph) ph.remove();
    if (opc.tela && !document.body.contains(art)) return;
    art.insertAdjacentHTML("beforeend", partes.join(""));
    pintarNeg(art);
  }

  // ------------------------------------------------------------------ tela
  var _prog = "";
  function progresso(t) { _prog = t; var p = el("bkProgresso"); if (p) { p.style.display = t ? "block" : "none"; p.textContent = t; } }
  // 18/11/2026 -- acesso por nivel pelo filtro de seguranca do BiExplorer (parametro PortalOS da medida:
  // OSs liberadas pelo portal, ignorando os filtros da pagina; "*" = sem filtro do portal).
  //   gestor do contrato: so a aba OS (as suas)  |  gerente: OS + Gerencia (a sua)
  //   superintendente: OS + Gerencia + Superintendencia (as suas)  |  Negocio/Diretoria: so Master
  // Um grupo so e liberado quando TODAS as OSs dele estao no portal do usuario.
  function acessoPortal() {
    var p = new URLSearchParams(window.location.search), raw = p.get("PortalOS");
    if (raw === null) raw = p.get("AllowedOSList") || "";   // medida antiga: o que esta visivel
    raw = String(raw || "").trim();
    var set = {}; (raw.toUpperCase().match(/[A-Z]\d{5}/g) || []).forEach(function (c) { set[c] = 1; });
    return { todos: raw === "*", oss: set };
  }
  function cobre(grupo, ac) { var cods = (grupo.oss || []).join(" ").toUpperCase().match(/[A-Z]\d{5}/g) || []; return cods.length > 0 && cods.every(function (c) { return ac.oss[c]; }); }
  function gruposLiberados(nivel) {
    var gs = listarGrupos(nivel); if (master()) return gs;
    var ac = acessoPortal(); if (ac.todos) return gs;
    return gs.filter(function (g) { return cobre(g, ac); });
  }
  function nivelLiberado(nivel) {
    if (nivel === "os") return true;
    if (nivel === "dir") return master();
    return master() || acessoPortal().todos || gruposLiberados(nivel).length > 0;
  }
  function osPermitidas() {
    var lista = [];
    try { lista = A.tab5OSElegiveis() || []; } catch (e) { lista = []; }
    if (master()) return lista;
    var ac = acessoPortal(); if (ac.todos) return lista;
    return lista.filter(function (o) { var cods = (String(o.codigo || "") + " " + String(o.rotulo || "")).toUpperCase().match(/[A-Z]\d{5}/g) || []; return cods.some(function (c) { return ac.oss[c]; }); });
  }
  function abas() {
    return '<div class="bk-tabs"><button type="button" class="' + (st.nivel === "os" ? "on" : "") + '" data-action="book:nivel:os">OS</button>' + (nivelLiberado("ger") ? '<button type="button" class="' + (st.nivel === "ger" ? "on" : "") + '" data-action="book:nivel:ger">Gerência</button>' : "") + (nivelLiberado("sup") ? '<button type="button" class="' + (st.nivel === "sup" ? "on" : "") + '" data-action="book:nivel:sup">Superintendência</button>' : "") + (master() ? '<button type="button" class="' + (st.nivel === "dir" ? "on" : "") + '" data-action="book:nivel:dir">Diretoria</button>' : "") + '</div>';
  }
  async function renderGrupo(box) {
    var nivel = st.nivel, ano = anoAtivo(), mes = A.ultimoMesFechado ? A.ultimoMesFechado(ano) : 0, rot = nivel === "ger" ? "Gerência" : "Superintendência";
    box.innerHTML = '<div class="bk-wrap"><div class="bk-nav"><span class="bk-marca">BOOK</span>' + abas() + '</div><div id="bkConteudo"><p class="bk-vazio">Carregando…</p></div></div>';
    var gs = [], mapa = {};
    try { gs = gruposLiberados(nivel); mapa = await lerNivel(nivel); } catch (e) { var c0 = el("bkConteudo"); if (c0) c0.innerHTML = '<p class="bk-vazio">Não consegui ler os books: ' + esc(e.message || e) + "</p>"; return; }
    // 03/12/2026 (usuario): a lista do grupo e a pauta so com as OSs elegiveis NO MES (dElegivelMes), igual ao relatorio.
    // Antes vinham todas as OSs da hierarquia e apareciam OSs que sairam da elegibilidade (ex.: F09900 e M00200 em out).
    var avisoEleg = "";
    try {
      var sEl = await elegMesSet(ano, mesAtivo() || mes), porCod = {};
      elegiveis().forEach(function (o) { porCod[String(o.codigo).toUpperCase()] = o; });
      gs = gs.map(function (g) { return { nome: g.nome, oss: g.oss.filter(function (c) { return ehElegMes(porCod[String(c).toUpperCase()] || { codigo: c }, sEl); }) }; })
        .filter(function (g) { return g.oss.length || mapa[g.nome]; });
    } catch (eE) { avisoEleg = '<div class="bk-prog">Não consegui ler a elegibilidade do mês; a lista mostra todas as OSs da hierarquia. ' + esc(eE.message || eE) + "</div>"; }
    // acesso pela hierarquia: Master ve todos; os demais, os grupos das suas OSs
    Object.keys(mapa).forEach(function (k) { if (!gs.some(function (g) { return g.nome === k; }) && (master() || false)) gs.push({ nome: k, oss: [] }); });
    var sel = st.sel[nivel] && gs.some(function (g) { return g.nome === st.sel[nivel]; }) ? st.sel[nivel] : (gs[0] ? gs[0].nome : "");
    st.sel[nivel] = sel;
    var reg0 = sel ? mapa[sel] : null;
    // 18/11/2026: rede de seguranca da hierarquia (copia diaria do fluxo NPE-Atualizar-Hierarquia): OS elegivel do painel que nao esta em nenhum grupo
    var avisoHier = "";
    if (master()) {
      var naHier = {}; elegiveis().forEach(function (o) { (String(o.codigo || "") + " " + String(o.rotulo || "")).replace(/[A-Z]\d{5}/g, function (c) { naHier[c] = 1; return c; }); });
      var faltam = [];
      (window.ACTIVE_CONTRACTS_CATALOG || []).forEach(function (c) { var cods = String(c.code || "").match(/[A-Z]\d{5}/g) || []; if (cods.length && !cods.some(function (x) { return naHier[x]; }) && faltam.indexOf(cods[0]) < 0) faltam.push(cods[0]); });
      if (faltam.length) avisoHier = '<div class="bk-prog">OS elegível sem gerência/superintendência na hierarquia: <b>' + esc(faltam.sort(porCodigoOS).join(", ")) + "</b>. A hierarquia é atualizada todo dia às 6h pelo fluxo NPE-Atualizar-Hierarquia; se a OS for nova, ela entra na próxima atualização.</div>";
    }
    var itens = gs.map(function (g) { return '<button type="button" class="bk-dd-it' + (g.nome === sel ? " on" : "") + '" data-action="book:grp:' + esc(g.nome) + '" data-busca="' + esc(g.nome) + '">' + esc(g.nome) + (g.oss.length ? " · " + g.oss.length + " OSs" : "") + "</button>"; }).join("");
    box.innerHTML = '<div class="bk-wrap"><div class="bk-nav"><span class="bk-marca">BOOK</span>' + abas() +
      '<div class="bk-dd"><span class="bk-dd-rot">' + rot + '</span><button type="button" class="bk-dd-btn" data-action="book:dd" aria-haspopup="listbox">' + esc(sel || "Nenhum grupo") + '</button>' +
      '<div class="bk-dd-pan" id="bkDdPan" style="display:none"><input type="text" id="bkDdBusca" placeholder="Buscar…" autocomplete="off"><div class="bk-dd-lista" id="bkDdLista" role="listbox">' + (itens || '<p class="bk-dd-vazio">Nenhum grupo.</p>') + "</div></div></div>" +
      '<span class="bk-vista"><button type="button" class="' + (st.vista === "pauta" ? "on" : "") + '" data-action="book:vista:pauta">Pauta da reunião</button><button type="button" class="' + (st.vista !== "pauta" ? "on" : "") + '" data-action="book:vista:rel">Relatório</button></span>' +
      '<span class="bk-acoes"><button type="button" class="bk-bt sec" data-action="book:imprimir"' + (reg0 && reg0.d ? "" : " disabled") + ' title="Imprime ou salva em PDF o relatório desta ' + rot.toLowerCase() + ' em folha A3, com o cabeçalho e o número da página em todas as folhas">🖨 Imprimir / PDF (A3)</button></span>' +
      (master() ? '<span class="bk-acoes">' + (temChaveIA() ? '<button type="button" class="bk-bt sec" data-action="book:gerargrp"' + (sel ? "" : " disabled") + ">🤖 Gerar agora (neste navegador)</button>" : "") +
        '<button type="button" class="bk-bt" data-action="book:nuvemgrp" title="O agente da nuvem gera e grava os relatórios de todas as ' + (nivel === "ger" ? "gerências" : "superintendências") + '">☁ Gerar pela nuvem</button></span>' : "") +
      '</div><div id="bkProgresso" class="bk-prog" style="display:none"></div><div class="bk-dica">O relatório da ' + rot.toLowerCase() + " usa os dados de todas as OSs elegíveis do acompanhamento, direto do painel.</div>" + '<div id="bkConteudo"></div></div>';
    var busca = el("bkDdBusca");
    if (busca) busca.oninput = function () { var q = String(busca.value || "").toUpperCase().trim(); Array.prototype.forEach.call(document.querySelectorAll("#bkDdLista .bk-dd-it"), function (b) { b.style.display = (!q || b.getAttribute("data-busca").indexOf(q) >= 0) ? "" : "none"; }); };
    if (_prog) progresso(_prog);
    var c = el("bkConteudo"); if (!c) return;
    if (avisoHier || avisoEleg) { var cxH = el("bkConteudo"); if (cxH) cxH.insertAdjacentHTML("beforebegin", avisoHier + avisoEleg); }
    var reg = sel ? mapa[sel] : null;
    if (sel && st.vista === "pauta") {
      // pauta: books das OSs do grupo, no mes do filtro
      c.innerHTML = '<p class="bk-vazio">Montando a pauta…</p>';
      try { var mapaOS = await lerNivel("os"), gr0 = gs.filter(function (g) { return g.nome === sel; })[0] || { oss: [] };
        // 03/12/2026: confere cada book com a marcacao de hoje da Aba 1 antes de montar a pauta
        var mapaP = Object.assign({}, mapaOS), semConf = [];
        await Promise.all(gr0.oss.map(async function (c) { var k = String(c).toUpperCase(), r = mapaOS[k]; if (!r || !r.d || !(r.d.v >= 2)) return;
          var dv = await conferirAba1(r.d); if (dv === null) { semConf.push(k); return; } if (dv.length) mapaP[k] = Object.assign({}, r, { d: aplicarAba1(r.d, dv) }); }));
        // 03/12/2026 (usuario): o resumo para a RPCO do grupo (o mesmo texto que vai para a pagina RPCO) no topo da pauta
        var rsG = reg && reg.d ? resumoGrupoHTML(reg.d) : "";
        var c3 = el("bkConteudo"); if (c3) c3.innerHTML = (semConf.length ? '<div class="bk-prog">Não consegui conferir com a Aba 1: ' + esc(semConf.join(", ")) + ".</div>" : "") + (rsG ? '<article class="rl" style="margin-bottom:18px">' + rsG + "</article>" : "") + renderPauta(nivel, sel, gr0.oss, mapaP, mesAtivo() || mes, reg && reg.d); pintarNeg(c3); }
      catch (e) { var c4 = el("bkConteudo"); if (c4) c4.innerHTML = '<p class="bk-vazio">Não consegui montar a pauta: ' + esc(e.message || e) + "</p>"; }
      return;
    }
    c.innerHTML = !sel ? '<p class="bk-vazio">Nenhuma OS elegível encontrada.</p>' : (reg && reg.d ? renderRelatorioGrupo(reg.d) : '<article class="rl"><p class="bk-vazio">Ainda não há relatório gravado para ' + esc(sel) + ".</p></article>"); pintarNeg(c);
    // 11/12/2026: Gestao das OSs do grupo como capitulos abaixo do relatorio
    if (sel) {
      var grG = gs.filter(function (g) { return g.nome === sel; })[0] || { oss: [] }, porG = {};
      elegiveis().forEach(function (o) { porG[String(o.codigo).toUpperCase()] = o; });
      await gesAnexar(c.querySelector("article.rl"), grG.oss.map(function (cc) { return porG[String(cc).toUpperCase()] || { codigo: cc }; }), nivel, sel, { tela: true });
    }
  }
  async function render() {
    var box = el("tabBookContainer"); if (!box) return;
    if (A.garantirHierarquia) { try { await A.garantirHierarquia(); } catch (e) {} }
    if (!nivelLiberado(st.nivel)) st.nivel = "os";
    if (st.nivel === "dir") return renderDir(box);
    if (st.nivel !== "os") return renderGrupo(box);
    var lista = osPermitidas();
    var os = st.sel.os || osAtiva();
    st.sel.os = os;
    var atual = lista.filter(function (o) { return o.codigo === os; })[0];
    var rotSel = os ? esc(os + (atual && atual.desc ? " - " + atual.desc : "")) : "Selecione uma OS";
    var itens = lista.map(function (o) {
      return '<button type="button" class="bk-dd-it' + (o.codigo === os ? " on" : "") + '" data-action="book:os:' + esc(o.codigo) + '" data-busca="' + esc((o.codigo + " " + (o.desc || "")).toUpperCase()) + '">' + esc(o.codigo + (o.desc ? " - " + o.desc : "")) + "</button>";
    }).join("");
    var osSlicer = osAtiva();
    var podeGerar = master() && osSlicer && os === osSlicer;
    var dica = !temChaveIA() ? "" : (!osSlicer ? "Para gerar neste navegador, filtre uma única OS no Power BI (ou use Gerar pela nuvem)" : (os !== osSlicer ? "Para gerar neste navegador, selecione esta OS no filtro do Power BI (ou use Gerar pela nuvem)" : ""));
    box.innerHTML = '<div class="bk-wrap"><div class="bk-nav"><span class="bk-marca">BOOK</span>' + abas() +
      '<div class="bk-dd"><span class="bk-dd-rot">OS</span><button type="button" class="bk-dd-btn" data-action="book:dd" aria-haspopup="listbox">' + rotSel + '</button>' +
      '<div class="bk-dd-pan" id="bkDdPan" style="display:none"><input type="text" id="bkDdBusca" placeholder="Buscar por código ou nome…" autocomplete="off"><div class="bk-dd-lista" id="bkDdLista" role="listbox">' + (itens || '<p class="bk-dd-vazio">Nenhuma OS disponível.</p>') + "</div></div></div>" +
      '<span class="bk-acoes"><button type="button" class="bk-bt sec" data-action="book:imprimir"' + (os ? "" : " disabled") + ' title="Imprime ou salva em PDF o book desta OS em folha A3, com o cabeçalho e o número da página em todas as folhas">🖨 Imprimir / PDF (A3)</button></span>' +
      (master() ? '<span class="bk-acoes">' + (temChaveIA() ? '<button type="button" class="bk-bt sec" data-action="book:gerar"' + (podeGerar ? "" : ' disabled title="' + esc(dica) + '"') + ">🤖 Gerar agora (neste navegador)</button>" : "") +
        '<button type="button" class="bk-bt" data-action="book:nuvem"' + (os ? "" : ' disabled title="Escolha uma OS na lista"') + ' title="O agente da nuvem gera e grava o book desta OS em alguns minutos">☁ Gerar pela nuvem</button></span>' : "") +
      '</div><div id="bkProgresso" class="bk-prog" style="display:none"></div>' + (master() && dica ? '<div class="bk-dica">' + esc(dica) + ".</div>" : "") + '<div id="bkConteudo"><p class="bk-vazio">Carregando os books gravados…</p></div></div>';
    var busca = el("bkDdBusca");
    if (busca) busca.oninput = function () {
      var q = String(busca.value || "").toUpperCase().trim();
      Array.prototype.forEach.call(document.querySelectorAll("#bkDdLista .bk-dd-it"), function (b) { b.style.display = (!q || b.getAttribute("data-busca").indexOf(q) >= 0) ? "" : "none"; });
    };
    if (_prog) progresso(_prog);
    var c = el("bkConteudo"); if (!c) return;
    if (!os) { c.innerHTML = '<p class="bk-vazio">Escolha uma OS na lista para ver o book dela.</p>'; return; }
    try {
      var mapa = await lerNivel("os");
      var reg = mapa[os];
      c = el("bkConteudo"); if (!c) return;
      if (!reg) { c.innerHTML = '<p class="bk-vazio">Ainda não há book gravado para ' + esc(os) + "." + (master() ? " Para gerar, filtre esta OS no Power BI e use “Gerar / atualizar book desta OS”." : "") + "</p>"; return; }
      c.innerHTML = (reg.d && reg.d.v >= 2) ? renderRelatorioOS(reg.d) : renderBookOS(reg.d); pintarNeg(c);
      // 03/12/2026: aviso quando a Aba 1 foi remarcada depois do book (nao trava a tela)
      if (reg.d && reg.d.v >= 2) conferirAba1(reg.d).then(function (dv) { var c5 = el("bkConteudo"); if (c5 && dv && dv.length && st.sel.os === os) c5.insertAdjacentHTML("afterbegin", avisoAba1(reg.d, dv, false)); }).catch(function () {});
    } catch (e) {
      var c2 = el("bkConteudo"); if (c2) c2.innerHTML = '<p class="bk-vazio">Não consegui ler os books: ' + esc(e.message || e) + "</p>";
    }
  }
  function abrirLista(abrir) {
    var pan = el("bkDdPan"); if (!pan) return;
    var vai = abrir == null ? pan.style.display === "none" : abrir;
    pan.style.display = vai ? "flex" : "none";
    if (vai) { var b = el("bkDdBusca"); if (b) { b.value = ""; b.oninput && b.oninput(); setTimeout(function () { try { b.focus(); } catch (e) {} }, 30); } }
  }
  document.addEventListener("click", function (ev) {
    var pan = el("bkDdPan"); if (!pan || pan.style.display === "none") return;
    if (ev.target.closest && ev.target.closest(".bk-dd")) return;
    pan.style.display = "none";
  });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") abrirLista(false); });
  // 05/12/2026 (usuario): imprimir / salvar em PDF o relatorio da Diretoria em A3, todo mes.
  // Quebra automatica de pagina; a faixa azul da capa se repete no topo de TODAS as folhas (position:fixed, que o
  // navegador repete em cada folha, + um espacador no thead de uma tabela-moldura, que reserva a altura da faixa em
  // cada folha) e todas mostram "Pagina X de Y" (caixas de margem do @page: Edge/Chrome 131+).
  // O visual do Power BI e um iframe sem allow-modals: la o print() e ignorado sem erro. Nesse caso o app copia o
  // endereco do painel e explica como imprimir pelo navegador.
  // 17/12/2026 (usuario): na tela a fonte esta boa, no papel ficou grande. A impressao sai a 80% (fonte, espacos e a
  // faixa do topo), para caber mais em cada folha; a tela nao muda.
  var IMP_ESC = 0.8;
  var IMP_LARG = 1032;   // largura util da A3 em pe com 12 mm de margem de cada lado (273 mm a 96 dpi)
  function cssTxt(t) { return '"' + String(t == null ? "" : t).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\r\n]+/g, " ") + '"'; }
  function cssImpressao(rodape) {
    var pe = "font-family:'Segoe UI',Arial,sans-serif;font-size:9pt;color:#24324D;vertical-align:top;padding-top:2.5mm;";
    // 17/12/2026 (usuario): no papel, textos menores e nomes das tabelas numa linha so (a tabela e reduzida ate caber)
    // 18/12/2026 (usuario: "linhas altas demais, fontes ainda podem reduzir"; padrao = o tamanho da tabela 12 e das
    // notas do rodape): no papel tudo perto de 8 pt (13 px x 80%), linhas de tabela baixas e menos espaco entre blocos.
    // As regras de tabela valem tambem na medicao (#bkImpMedindo), porque mudam a largura que a tabela precisa.
    var M = function (sel) { return sel.split(",").map(function (x) { return "#bkImpMedindo " + x + ",#bkImpressao " + x; }).join(","); };
    var nw = M("table.imp-nw td:first-child") + "{white-space:nowrap}" +
      M(".rl-tab table") + "{font-size:13px!important;line-height:1.2}" + M(".rl-tab th") + "{font-size:11px!important;padding:3px 5px!important;letter-spacing:.2px}" +
      M(".rl-tab td") + "{padding:2px 5px!important}" + M(".rl-tab small.rl-v,.rl-tab small") + "{font-size:10.5px!important;line-height:1.15}" +
      M(".rl-tab.cons5 table") + "{font-size:13px!important}" + M(".rl-cx") + "{font-size:12px!important;max-width:360px}\n";
    var tx = "#bkImpressao .rl p,#bkImpressao .rl li,#bkImpressao .rl-resumo div,#bkImpressao .rl-txt{font-size:13px!important;line-height:1.35!important}#bkImpressao .rl p{margin:0 0 5px!important}" +
      "#bkImpressao .rl li{margin:1px 0}#bkImpressao .rl ul,#bkImpressao .rl ol{margin:3px 0 5px;padding-left:20px}" +
      "#bkImpressao .rl .ges-com p,#bkImpressao .ges-com p{font-size:12.5px!important;line-height:1.3!important}#bkImpressao .ges-com p.ges-lista{font-size:12px!important}#bkImpressao .ges-com b{font-size:11px}#bkImpressao .ges-com{margin-top:5px}" +
      "#bkImpressao .ges-os{padding:7px 10px;margin:6px 0}#bkImpressao .ges-chip{font-size:11.5px;padding:1px 8px}#bkImpressao .ges-os-n{font-size:14px}#bkImpressao .ges-os-n small{font-size:11.5px}#bkImpressao .ges-os-v{font-size:12.5px;line-height:1.3}#bkImpressao .ges-rec{font-size:12px;margin-top:4px}" +
      "#bkImpressao .rl-plano li{font-size:13px;line-height:1.35}#bkImpressao .rl-diag-c li{font-size:12.5px;line-height:1.35}#bkImpressao .rl-diag-c h4{font-size:12px}#bkImpressao .rl .rl-nota,#bkImpressao .rl-nota-enc{font-size:12px;line-height:1.3}" +
      "#bkImpressao .rl-alerta{font-size:12.5px;line-height:1.35;padding:6px 10px}#bkImpressao .rl-manchete{font-size:16px!important;line-height:1.3!important}#bkImpressao .rl .rl-veredito{font-size:14px}" +
      "#bkImpressao .rl-fig{margin:6px 0 8px;padding:7px 9px}#bkImpressao .rl-fig figcaption{font-size:13px;margin-bottom:4px}#bkImpressao .rl-fig figcaption span{font-size:11.5px}#bkImpressao .bk-fontes{font-size:11.5px;line-height:1.3}" +
      "#bkImpressao .rl-cap{padding:0 16px 10px}#bkImpressao .rl-cap h2{font-size:18px;margin:0 -16px 8px;padding:6px 16px}#bkImpressao .rl-cap h2 span{width:22px;height:22px;font-size:13px}#bkImpressao .rl-sub{font-size:15px;margin:10px 0 5px;padding-top:6px}" +
      "#bkImpressao .rl-num{padding:5px 8px}#bkImpressao .rl-num .l{font-size:11.5px}#bkImpressao .rl-num .v{font-size:18px}#bkImpressao .rl-nums-fcst .rl-num .v,#bkImpressao .rl-qfer .rl-num .v{font-size:20px}#bkImpressao .rl-num .s,#bkImpressao .rl-num .d{font-size:11.5px}" +
      "#bkImpressao .rl-nums-g{padding:7px 9px;gap:6px}#bkImpressao .rl-nums-g h3{font-size:11.5px}#bkImpressao .cons-nota-seta{font-size:11px;margin-top:4px}" +
      "#bkImpressao .rl-parte{padding:10px 16px}#bkImpressao .rl-parte h1{font-size:24px}#bkImpressao .rl .rl-parte p{font-size:13px!important}";
    return "@media screen{#bkImpressao{display:none!important}}\n" + nw +
      "#bkImpTopo .rl-capa{box-shadow:none!important;padding:16px 28px;border-radius:12px}\n" +
      "@page{size:A3 portrait;margin:10mm 12mm 16mm 12mm;" +
      "@bottom-left{content:" + cssTxt(rodape) + ";" + pe + "text-align:left}" +
      "@bottom-right{content:'Página ' counter(page) ' de ' counter(pages);" + pe + "font-weight:700;color:#14204A;text-align:right}}\n" +
      "@media print{html,body{background:#fff!important;margin:0!important;padding:0!important;height:auto!important;overflow:visible!important}" +
      "html{-webkit-print-color-adjust:exact;print-color-adjust:exact}" +
      "body>*:not(#bkImpressao){display:none!important}" +
      "#bkImpressao{display:block!important;max-width:none!important;margin:0!important;padding:0!important;gap:0}" +
      "#bkImpTopo{position:fixed;top:0;left:0;right:0;z-index:5}" +
      ".bk-imp-mold{width:100%;table-layout:fixed;border-collapse:collapse;border-spacing:0}.bk-imp-mold>thead>tr>td,.bk-imp-mold>tbody>tr>td{padding:0;border:0;vertical-align:top}" +
      ".bk-imp-mold>thead{display:table-header-group}" +
      "#bkImpressao .rl{gap:3mm}" +
      "#bkImpressao .rl-duas,#bkImpressao .rl-diag{grid-template-columns:1fr 1fr}#bkImpressao .rl-nums{grid-template-columns:1fr 1fr}#bkImpressao .rl-nums-g{grid-template-columns:repeat(3,1fr)}" +
      "#bkImpressao .rl-nums-fcst,#bkImpressao .rl-nums-meta{grid-template-columns:1fr}#bkImpressao .rl-nums-meta .rl-nums-g{grid-template-columns:repeat(2,1fr)}" +
      "#bkImpressao .rl-flex{flex-direction:row}#bkImpressao .rl-lado{flex:0 0 46%;width:auto}#bkImpressao .rl-plano{display:grid;grid-template-columns:1fr 1fr;gap:10px}" +
      "#bkImpressao .rl-cap,#bkImpressao .rl-nums-g{box-shadow:none!important}" +
      "#bkImpressao .rl-cap,#bkImpressao .rl-tab{overflow:visible!important}" +
      "#bkImpressao .rl-fig,#bkImpressao .rl-num,#bkImpressao .rl-nums,#bkImpressao .rl-plano li,#bkImpressao .rl-diag-c,#bkImpressao .rl-alerta,#bkImpressao .bk-orci,#bkImpressao .idx-leg,#bkImpressao .rl tr{break-inside:avoid}" +
      "#bkImpressao .rl-cap h2,#bkImpressao figcaption{break-after:avoid}" +
      "#bkImpressao .rl thead{display:table-header-group}" +
      "#bkImpressao .rl-tab tbody tr:hover td{background:inherit}" +
      "#bkImpressao .rl-fig svg,#bkImpressao .bk-chart svg{max-height:120mm}" + tx + AN_CSS_IMP + "}";
  }
  function copiarTexto(t) {
    var ok = false;
    try { var ta = document.createElement("textarea"); ta.value = t; ta.style.cssText = "position:fixed;left:-9999px;top:0"; document.body.appendChild(ta); ta.select(); ok = document.execCommand("copy"); document.body.removeChild(ta); } catch (e) {}
    if (!ok) { try { if (navigator.clipboard) { navigator.clipboard.writeText(t); ok = true; } } catch (e2) {} }
    return ok;
  }
  function avisoImpressaoBloqueada(nvA) {
    var url = String(window.location.href), copiou = copiarTexto(url);
    var f = document.createElement("div");
    f.className = "bk-modal";
    f.innerHTML = '<div class="bk-modal-box" style="width:560px"><h3>Imprimir pelo navegador</h3><p>O Power BI não deixa imprimir de dentro do visual. ' + (copiou ? "Copiei o endereço deste painel." : "Copie o endereço abaixo.") +
      '</p><p>Cole no <b>Edge</b> ou no <b>Chrome</b>, entre, abra <b>' + (nvA === "anual" ? "Aba 3</b> com a mesma OS no filtro" : "Aba 6 › " + ({ os: "OS", ger: "Gerência", sup: "Superintendência" }[st.nivel] || "Diretoria") + "</b>" + (st.nivel === "dir" ? "" : ", escolha o mesmo item na lista")) + ' e clique em <b>🖨 Imprimir / PDF (A3)</b>. Na janela de impressão, escolha a impressora ou <b>Salvar como PDF</b>.</p>' +
      '<input type="text" id="bkImpUrl" readonly aria-label="Endereço do painel"><div class="bk-modal-bt"><button type="button" id="bkImpCopiar" class="bk-bt sec">Copiar de novo</button><button type="button" id="bkImpFechar" class="bk-bt">Fechar</button></div></div>';
    document.body.appendChild(f);
    try { window.scrollTo(0, 0); } catch (e) {}
    var inp = f.querySelector("#bkImpUrl"); inp.value = url;
    inp.onfocus = function () { inp.select(); };
    f.querySelector("#bkImpCopiar").onclick = function () { inp.select(); toast(copiarTexto(url) ? "Endereço copiado." : "Não consegui copiar: selecione o texto e use Ctrl+C."); };
    f.querySelector("#bkImpFechar").onclick = function () { f.remove(); };
  }
  // 17/12/2026 (usuario: "a impressao vai sair cortada"): nada pode passar da largura da folha. A moldura e uma tabela
  // (para repetir a faixa no topo) e celula de tabela cresce com o conteudo: uma tabela larga (Conselho, ~1.900 px)
  // alargava a pagina inteira e o navegador cortava a direita. Agora a moldura tem largura fixa e cada tabela ou bloco
  // mais largo que a folha e reduzido (zoom) ate caber, medido na largura da A3 (IMP_LARG).
  function caberNaFolha(box) {
    var med = document.createElement("div");
    med.className = "bk-wrap"; med.style.cssText = "position:absolute;left:-99999px;top:0;width:" + IMP_LARG + "px";
    var idOrig = box.id; box.id = "bkImpMedindo";
    var mold = box.querySelector(".bk-imp-mold"); if (mold) { mold.style.tableLayout = "fixed"; mold.style.width = "100%"; }
    med.appendChild(box); document.body.appendChild(med);
    try {
      Array.prototype.forEach.call(box.querySelectorAll(".rl-tab"), function (t) {
        var tb = t.querySelector("table"); if (!tb) return;
        tb.style.zoom = ""; tb.classList.add("imp-nw");
        var disp = t.clientWidth, larg = tb.scrollWidth;
        if (disp > 0 && larg > disp + 1 && disp / larg < 0.6) { tb.classList.remove("imp-nw"); larg = tb.scrollWidth; }
        if (disp > 0 && larg > disp + 1) tb.style.zoom = String(Math.floor(disp / larg * 1000) / 1000);
      });
      // o que ainda passar da folha (grade de cartoes, figura, svg): reduz o bloco inteiro
      var lim = (box.querySelector(".bk-imp-mold>tbody>tr>td") || box).clientWidth;
      Array.prototype.forEach.call(box.querySelectorAll(".rl-cap, .rl-nums, .rl-fig, .bk-fontes"), function (b) {
        var w = b.scrollWidth, cw = b.clientWidth;
        if (cw > 0 && w > cw + 1 && !b.querySelector(".rl-tab table[style*='zoom']")) b.style.zoom = String(Math.floor(cw / w * 1000) / 1000);
      });
      box._largura = { folha: lim, maior: Math.max.apply(null, Array.prototype.map.call(box.querySelectorAll(".rl-cap"), function (b) { return b.scrollWidth; }).concat([0])) };
    } finally { med.removeChild(box); med.remove(); box.id = idOrig; }
  }
  // 21/12/2026 (usuario): o mesmo botao e a mesma formatacao A3 nas abas OS, Gerencia e Superintendencia.
  // Cada aba imprime o relatorio gravado do que esta escolhido na lista (OS, gerencia ou superintendencia); a
  // Gerencia e a Superintendencia levam junto a Gestao das OSs, como na tela. A Diretoria segue igual.
  async function imprimirDir(opc) { return imprimirRel("dir", opc); }
  async function imprimirRel(nivel, opc) {
    nivel = nivel || "dir";
    var mapa, reg, html, rotVazio;
    if (nivel === "dir") { mapa = await lerNivel("dir"); reg = mapa.EMPRESA; credDoConselho(mapa); rotVazio = "Ainda não há relatório da Diretoria gravado."; }
    else if (nivel === "anual") { var osN = osAtiva(); mapa = await lerNivel("os"); reg = osN ? mapa[osN] : null; if (reg && reg.d && !(reg.d.v >= 2)) reg = null; if (A.carregarResumosAnuais && !window.RESUMOS_ANUAIS) await A.carregarResumosAnuais(); rotVazio = osN ? "Ainda não há book gravado para " + osN + "." : "Selecione uma OS no filtro do Power BI."; }
    else if (nivel === "os") { var osI = st.sel.os || osAtiva(); mapa = await lerNivel("os"); reg = osI ? mapa[osI] : null; rotVazio = osI ? "Ainda não há book gravado para " + osI + "." : "Escolha uma OS na lista."; }
    else { var gI = st.sel[nivel]; mapa = await lerNivel(nivel); reg = gI ? mapa[gI] : null; rotVazio = gI ? "Ainda não há relatório gravado para " + gI + "." : "Escolha a " + (nivel === "ger" ? "gerência" : "superintendência") + " na lista."; }
    if (!reg || !reg.d) { toast(rotVazio); return; }
    var velho = el("bkImpressao"); if (velho) velho.remove();
    var velhoCss = el("bkImpCss"); if (velhoCss) velhoCss.remove();
    var b = reg.d, quando = b.em ? new Date(b.em).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
    var css = document.createElement("style"); css.id = "bkImpCss";
    css.textContent = cssImpressao("NPE Group" + (quando ? " · relatório gerado em " + quando : ""));
    document.head.appendChild(css);
    html = nivel === "dir" ? renderRelatorioDir(b) : nivel === "anual" ? renderAnual(b, (opc && opc.textos) || anRegistro(b.os)) : nivel === "os" ? ((b.v >= 2) ? renderRelatorioOS(b) : renderBookOS(b)) : renderRelatorioGrupo(b);
    var tmp = document.createElement("div"); tmp.innerHTML = html;
    var art = tmp.querySelector("article.rl") || tmp.firstElementChild;
    if (nivel === "dir") await gesAnexar(art, elegiveis(), "dir", "Empresa", { cons: true });   // 11/12/2026: Budget/FCST do Conselho e Gestao das OSs saem na impressao
    else if (nivel !== "os" && nivel !== "anual") {
      var grI = gruposLiberados(nivel).filter(function (g) { return g.nome === st.sel[nivel]; })[0] || { oss: [] }, porI = {};
      elegiveis().forEach(function (o) { porI[String(o.codigo).toUpperCase()] = o; });
      await gesAnexar(art, grI.oss.map(function (cc) { return porI[String(cc).toUpperCase()] || { codigo: cc }; }), nivel, st.sel[nivel], {});
    }
    // 17/12/2026 (usuario: "nao saiu as paginas do conselho"): se o Conselho vier sem os quadros, avisa antes de imprimir
    if (nivel === "dir" && art && !art.querySelector("#bkConsParte .rl-tab")) toast("Atenção: o Budget e FCST do Conselho não entrou com os quadros nesta impressão (" + (_cons.erro || (_cons.d ? "sem Budget/revisões cadastrados" : "Atual não lido")) + "). Abra a guia Conselho da Diretoria, clique em ↻ Atualizar dados e imprima de novo.");
    var capa = art ? art.querySelector(".rl-capa") : null;
    Array.prototype.forEach.call(tmp.querySelectorAll("details"), function (d) { d.open = true; });
    // a faixa sai do corpo e vira o topo fixo; mede a altura dela na largura da folha para reservar o espaco
    var alt = 0;
    if (capa) {
      capa.parentNode.removeChild(capa);
      var med = document.createElement("div");
      med.className = "bk-wrap"; med.style.cssText = "position:absolute;left:-99999px;top:0;width:" + IMP_LARG + "px";
      capa.style.zoom = String(IMP_ESC);
      med.innerHTML = '<div id="bkImpTopoMed"></div>'; med.firstChild.appendChild(capa.cloneNode(true));
      med.firstChild.id = "bkImpTopo";   // mesmo seletor do CSS de impressao (padding da faixa)
      document.body.appendChild(med);
      alt = Math.ceil(med.firstChild.getBoundingClientRect().height);
      med.remove();
    }
    var box = document.createElement("div");
    box.id = "bkImpressao"; box.className = "bk-wrap";
    box.innerHTML = (capa ? '<div id="bkImpTopo"></div>' : "") +
      '<table class="bk-imp-mold"><thead><tr><td><div style="height:' + (capa ? alt + 18 : 0) + 'px"></div></td></tr></thead><tbody><tr><td></td></tr></tbody></table>';
    if (capa) box.querySelector("#bkImpTopo").appendChild(capa);
    if (art) art.style.zoom = String(IMP_ESC);
    box.querySelector(".bk-imp-mold>tbody>tr>td").appendChild(art);
    pintarNeg(box);
    caberNaFolha(box);
    document.body.appendChild(box);
    var abriu = false, limpo = false;
    function antes() { abriu = true; }
    function limpar() { if (limpo) return; limpo = true; window.removeEventListener("beforeprint", antes); window.removeEventListener("afterprint", limpar); box.remove(); css.remove(); }
    if (opc && opc.semImprimir) return box;   // teste: monta a impressao sem abrir a janela
    window.addEventListener("beforeprint", antes); window.addEventListener("afterprint", limpar);
    try { window.print(); } catch (e) {}
    setTimeout(function () { if (!abriu) { limpar(); avisoImpressaoBloqueada(nivel); } }, 1500);
  }
  // ------------------------------------------------------------------ ABA 3: consolidacao anual (23/12/2026)
  // Pedido do usuario: a Aba 3 com cara de relatorio, no modelo do Book, resumindo o ANO (nao mes a mes) e com
  // impressao A3. Uma linha por indicador com os valores do ano (FCST atual x FCST anterior x diferenca) e, embaixo,
  // as causas, a justificativa e as acoes do gestor e o que a Performance esta cobrando.
  // Os numeros vem do book gravado da OS (o mesmo da Aba 6); os textos, do RESUMO_ANUAL (campo "a" de cada indicador).
  var AN_CSS = "#tabConsolidacao .bk-wrap{color:#0F172A}" +
    ".an-lista{display:flex;flex-direction:column;gap:12px}" +
    ".an-ind{border:1px solid #DCE3F0;border-radius:12px;background:#fff;overflow:hidden}" +
    ".an-h{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1.3fr) minmax(0,1.3fr) minmax(0,1.15fr) minmax(0,1.2fr);gap:0 16px;padding:12px 16px;background:#F5F7FD;border-bottom:1px solid #E3E8F2;align-items:start}" +
    ".an-n{font-size:20px;font-weight:700;color:#14204A;line-height:1.25}.an-n small{display:block;font-size:15.5px;font-weight:600;color:#24324D}" +
    ".an-c{min-width:0}.an-c .l{display:block;font-size:15px;font-weight:700;color:#24324D;line-height:1.3}.an-c .v{display:block;font-size:22px;font-weight:700;color:#14204A;font-variant-numeric:tabular-nums;line-height:1.3}" +
    ".an-c .s{display:block;font-size:15.5px;color:#24324D;line-height:1.35}.an-c .bk-pill{margin-left:0;display:inline-block;margin-top:2px}.an-c .bk-strip{margin:5px 0 3px}.an-c .bk-strip span{flex:1 1 0;min-width:0;max-width:20px;width:auto}.rl-anual .rl-nums-g{align-content:start}.rl-anual .rl-num .s i{font-style:normal;white-space:nowrap}.an-c .bk-strip em{display:none}" +
    ".an-t{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 20px;padding:12px 16px 14px}" +
    ".an-t h4{margin:0 0 4px;font-size:15px;letter-spacing:.4px;text-transform:uppercase;color:#14204A}.an-t div+div{border-left:1px solid #E3E8F2;padding-left:20px}" +
    ".rl .an-t p{font-size:17.5px!important;line-height:1.5!important;margin:0 0 6px!important}.rl .an-t p.an-vz{color:#475569;font-style:italic}" +
    ".an-ger{display:grid;grid-template-columns:1fr 1fr;gap:14px 24px;margin-top:14px}.an-ger h4{margin:0 0 4px;font-size:18px;color:#14204A}.rl .an-ger p{font-size:18.5px;line-height:1.6;margin:0 0 6px}" +
    ".an-lb{display:block;font-size:15px;font-weight:700;color:#14204A;margin:0 0 10px}.an-ta{display:block;width:100%;box-sizing:border-box;margin-top:4px;padding:8px 10px;border:1px solid #C5CEDC;border-radius:8px;font:400 16px/1.45 'Segoe UI',Arial,sans-serif;color:#0F172A;resize:vertical}.an-ta:focus-visible{outline:2px solid #1F6FD1;outline-offset:1px}" +
    ".an-barra{display:flex;justify-content:flex-end;gap:10px;flex-wrap:wrap}" +
    "@media(max-width:1000px){.an-h{grid-template-columns:1fr 1fr;gap:12px 16px}.an-n{grid-column:1/-1}.an-t,.an-ger{grid-template-columns:1fr;gap:12px}.an-t div+div{border-left:0;padding-left:0;border-top:1px solid #E3E8F2;padding-top:10px}}" +
    "@media(max-width:560px){.an-h{grid-template-columns:1fr}}";
  var AN_CSS_IMP = "#bkImpressao .rl-anual .rl-num .s{display:block;line-height:1.3!important}#bkImpressao .rl-anual .rl-num{padding-top:5px!important;padding-bottom:5px!important}#bkImpressao .rl-anual .rl-num .s i{line-height:inherit}#bkImpressao .an-perdas{break-inside:avoid}#bkImpressao .rl-anual .rl .rl-veredito,#bkImpressao .rl-anual .rl-veredito{margin-top:8px!important}#bkImpressao .an-lista{gap:7px;display:block}#bkImpressao .an-ind{break-inside:avoid;margin-bottom:5px}#bkImpressao .an-h{padding:4px 10px;gap:0 12px;grid-template-columns:minmax(0,1.25fr) minmax(0,1.3fr) minmax(0,1.3fr) minmax(0,1.15fr) minmax(0,1.2fr)}" +
    "#bkImpressao .an-n{font-size:14.5px;grid-column:auto}#bkImpressao .an-n small{font-size:11.5px}#bkImpressao .an-c .l,#bkImpressao .an-c .s{font-size:11.5px}#bkImpressao .an-c .v{font-size:15.5px}#bkImpressao .an-c .bk-pill{font-size:11px;padding:1px 8px}" +
    "#bkImpressao .an-c .bk-strip{margin:3px 0 2px}#bkImpressao .an-c .bk-strip span{width:auto;max-width:15px;height:7px}#bkImpressao .an-t{grid-template-columns:repeat(3,minmax(0,1fr));padding:4px 10px 4px;gap:0 14px}#bkImpressao .an-t div+div{border-left:1px solid #E3E8F2;border-top:0;padding:0 0 0 14px}" +
    "#bkImpressao .an-t h4{font-size:11px;margin-bottom:2px}#bkImpressao .rl .an-t p{font-size:12.5px!important;line-height:1.32!important;margin:0 0 3px!important}" +
    "#bkImpressao .an-ger{grid-template-columns:1fr 1fr;gap:6px 18px;margin-top:8px}#bkImpressao .an-ger h4{font-size:14px;margin-bottom:2px}";
  (function () { var s = document.createElement("style"); s.id = "anCss"; s.textContent = AN_CSS; document.head.appendChild(s); })();

  function anSoma(l) { return (l || []).reduce(function (s, v) { return s + (+v || 0); }, 0); }
  function anMedia(l) { var x = (l || []).filter(function (v) { return v != null && !isNaN(v); }); return x.length ? anSoma(x) / x.length : null; }
  function anSinal(v, d, un) { if (v == null || isNaN(v)) return "–"; var z = Math.abs(v) < 0.5 * Math.pow(10, -d); return (z ? "" : v > 0 ? "+" : "-") + fmt(Math.abs(v), d) + (un || ""); }
  // valores do ano de cada indicador: a = apurado, r = referencia (FCST anterior, projetado, meta ou limite), d = diferenca
  // cada um [rotulo, valor, complemento]; o que nao existe no book fica sem valor, nada e estimado
  function anValores(b, id) {
    var S = b.S || {}, k = b.kpi || {}, T = b.OF && b.OF.T, sf = b.OF && b.OF.semFc, rh = S.rh || {}, fin = S.fin || {}, per = "jan a " + MES[b.mes], red = b.red || {}, rc = fin.receita || {};
    var x = (b.inds || []).filter(function (i) { return i.id === id; })[0] || {}, val = String(x.val || ""), st = String(x.strip || ""), nA = (st.match(/A/g) || []).length, nT = (st.match(/[AN]/g) || []).length;
    var atend = { a: ["Meses atendidos no ano", nT ? nA + " de " + nT : "não avaliado", ""], r: ["Referência", "todos os meses avaliados", ""], d: null };
    var ppD = function (v) { return anSinal(v * 100, 2, " p.p."); };
    if (id === 1 && T) return { a: ["FCST atual do ano", moeda(T.fa), "realizado " + per + " + projetado até dez"], r: sf ? ["FCST anterior do ano", "sem FCST anterior", "OS nova"] : ["FCST anterior do ano", moeda(T.fp), ""], d: sf ? null : [moeda(T.fa - T.fp), T.fp ? anSinal((T.fa / T.fp - 1) * 100, 2, "%") : "", T.fa >= T.fp] };
    if (id === 2 && T) return { a: ["FCST atual do ano", moeda(T.ra), "margem " + pct(T.fa ? T.ra / T.fa : null)], r: sf ? ["FCST anterior do ano", "sem FCST anterior", "OS nova"] : ["FCST anterior do ano", moeda(T.rp), "margem " + pct(T.fp ? T.rp / T.fp : null)], d: sf ? null : [moeda(T.ra - T.rp), T.fa && T.fp ? ppD(T.ra / T.fa - T.rp / T.fp) + " de margem" : "", T.ra >= T.rp] };
    var fc = (fin.fc || []).filter(function (o) { return o.fat != null && o.fatFc != null; });
    if (id === 3 && fc.length) { var f1 = anSoma(fc.map(function (o) { return o.fat; })), f2 = anSoma(fc.map(function (o) { return o.fatFc; })); return { a: ["Realizado de " + per, moeda(f1), "soma dos meses fechados"], r: ["FCST de cada mês, somado", moeda(f2), per], d: [moeda(f1 - f2), f2 ? anSinal((f1 / f2 - 1) * 100, 2, "%") : "", f1 >= f2] }; }
    if (id === 4 && fc.length) {
      var F = anSoma(fc.map(function (o) { return o.fat; })), Fc = anSoma(fc.map(function (o) { return o.fatFc; })), R = anSoma(fc.map(function (o) { return o.res; })), Rc = anSoma(fc.map(function (o) { return o.resFc; }));
      var dm = (S.assert && S.assert.dmarg) || [], iM = -1; dm.forEach(function (v, i) { if (v != null && (iM < 0 || Math.abs(v) > Math.abs(dm[iM]))) iM = i; });
      if (F && Fc) return { a: ["Margem realizada de " + per, pct(R / F), nT ? nA + " de " + nT + " meses dentro da meta" : ""], r: ["Margem prevista nos FCSTs", pct(Rc / Fc), "meta do mês ±5,00 p.p."], d: [ppD(R / F - Rc / Fc), iM >= 0 ? "maior desvio: " + MES[(S.meses || [])[iM] || iM + 1] + " " + anSinal(dm[iM], 2, " p.p.") : "", null] };
    }
    if (id === 5) { if (rc.sla) atend.a[2] = "descontos de SLA de " + per + ": " + moeda(rc.sla); return atend; }
    if (id === 6 && k.perdaAcum != null) { var ri = rc.perdaRI; return { a: ["Perda lançada na PR, " + per, moeda(k.perdaAcum), k.perdaPct != null ? pct(k.perdaPct) + " do faturamento" : ""], r: ["Perda no painel Receita Ideal", ri == null ? "sem lançamento" : moeda(ri), ri == null ? "" : per], d: ri == null ? null : [moeda(k.perdaAcum - ri), "PR menos Receita Ideal", Math.abs(k.perdaAcum - ri) < 1] }; }
    if (id === 7 && S.ri) { var id7 = anSoma(S.ri.ideal), pe = anSoma(S.ri.perda); if (id7) return { a: ["Perda sobre a Receita Ideal, " + per, pct(pe / id7), moeda(pe) + " de " + moeda(id7)], r: ["Limite", "4,00%", ""], d: [ppD(pe / id7 - 0.04), "", pe / id7 <= 0.04] }; }
    if (id === 8) { var m8 = val.match(/(R\$ [\d.,]+) acum/); return { a: ["Indenizações no ano, " + per, m8 ? m8[1] : (/sem indeniza/i.test(val) ? "sem indenização" : "–"), ""], r: ["Meta", "zero no mês", ""], d: m8 ? [m8[1], "acima da meta zero", /R\$ 0$/.test(m8[1])] : null }; }
    if (id === 9 && rh.efet && anMedia(rh.efet) != null) { var e1 = anMedia(rh.efet), e2 = anMedia(rh.efetPR); return { a: ["Efetivo médio de " + per, fmt(e1, 0) + " pessoas", "em " + MES[b.mes] + ": " + fmt(rh.efet[rh.efet.length - 1], 0)], r: ["Projetado (PR), média", e2 == null ? "sem projetado" : fmt(e2, 0) + " pessoas", e2 == null ? "" : "em " + MES[b.mes] + ": " + fmt((rh.efetPR || [])[rh.efet.length - 1], 0)], d: e2 ? [anSinal(e1 - e2, 0, " pessoas"), anSinal((e1 / e2 - 1) * 100, 1, "%"), null] : null }; }
    if (id === 10 && rh.hht && anSoma(rh.hht) > 0) { var h1 = anSoma(rh.hht), h2 = anSoma(rh.hhtPR); return { a: ["HHT de " + per, fmt(h1, 0) + " h", ""], r: ["Projetado (PR)", h2 ? fmt(h2, 0) + " h" : "sem projetado", ""], d: h2 ? [anSinal(h1 - h2, 0, " h"), anSinal((h1 / h2 - 1) * 100, 1, "%"), null] : null }; }
    var mt = val.match(/\(meta ([\d,]+)%\)/), mtv = mt ? parseFloat(mt[1].replace(",", ".")) / 100 : null;
    if (id === 11 && k.absAcum != null) { var ma = k.absMeta != null ? k.absMeta : mtv; return { a: ["Absenteísmo acumulado, " + per, pct(k.absAcum), ""], r: ["Meta", ma == null ? "–" : pct(ma), ""], d: ma == null ? null : [ppD(k.absAcum - ma), "", k.absAcum <= ma] }; }
    if (id === 12 && k.turnAcum != null) return { a: ["Turnover médio, " + per, pct(k.turnAcum), rh.dem ? fmt(anSoma(rh.adm), 0) + " admissões e " + fmt(anSoma(rh.dem), 0) + " demissões" : ""], r: ["Meta", mtv == null ? "–" : pct(mtv), ""], d: mtv == null ? null : [ppD(k.turnAcum - mtv), "", k.turnAcum <= mtv] };
    if (id === 13 && S.qual && S.qual.hex) { var hx = S.qual.hex, ac = 0, pior = null; Object.keys(hx).forEach(function (m) { ac += +hx[m].acima || 0; if (hx[m].acima > 0 && (!pior || hx[m].acima > hx[pior].acima)) pior = m; }); return { a: ["Pessoas acima do limite, " + per, fmt(ac, 0), pior ? "maior mês: " + MES[+pior] + ", " + fmt(hx[pior].acima, 0) + " pessoas" : ""], r: ["Limite por pessoa", "55 h rotina", "60 h parada"], d: k.heMedia != null ? [fmt(k.heMedia, 2) + "%", "hora extra média no ano", null, "Hora extra"] : null }; }
    if (id === 14 && rh.ferTot != null) return { a: ["Pessoas com mais de 45 dias", fmt(rh.fer45 || 0, 0), "de " + fmt(rh.ferTot, 0) + " pessoas"], r: ["Meta", "zero", ""], d: [fmt(rh.fer30 || 0, 0), "com mais de 30 dias", null, "Em atenção"] };
    if (id === 15 && red.saf) return { a: ["SAF no ano, " + per, fmt(anSoma(red.saf), 0), ""], r: ["Meta", "zero", ""], d: null };
    if (id === 16 && red.caf) return { a: ["CAF no ano, " + per, fmt(anSoma(red.caf), 0), ""], r: ["Meta", "zero", ""], d: null };
    if (id === 17 && S.sat && S.sat.length) { var u = S.sat[S.sat.length - 1], pa = String(u[0]).split("-"), noAno = pa[0] === String(b.ano); return { a: ["Última pesquisa: " + MES[+pa[1]] + "/" + pa[0], pct(u[1]), noAno ? "" : "sem pesquisa em " + b.ano], r: ["Meta da pesquisa", pct(u[2]), S.satMeta != null && !noAno ? "meta de " + b.ano + ": " + pct(S.satMeta) : ""], d: [ppD(u[1] - u[2]), "", u[1] >= u[2]] }; }
    if (id === 20 && red.bp && red.bp.s1) { var s1 = red.bp.s1, s2 = red.bp.s2 || {}, mb = red.bp.meta || {}; var pl = function (n, w) { return fmt(n || 0, 0) + " " + w + (+n === 1 ? "" : "s"); }; return { a: ["1º semestre", pl(s1.aprov, "aprovada") + " · " + pl(s1.recon, "reconhecida"), b.mes > 6 ? "2º semestre em curso: " + pl(s2.aprov, "aprovada") + " · " + pl(s2.recon, "reconhecida") : ""], r: ["Meta por semestre", pl(mb.aprov, "aprovada") + " · " + pl(mb.recon, "reconhecida"), ""], d: null }; }
    return atend;
  }
  // #1 e #2 da Aba 3: situacao de cada mes pelo numero contra o FCST anterior, sem a marcacao do Master na Aba 1 (parte dela
  // ainda e da epoca da comparacao com o executivo). Janeiro sem FCST anterior vem com os dois valores iguais: nao avaliado.
  function anInds(b) {
    var n = function (t) { var v = parseFloat(String(t).replace(/[^\d,]/g, "").replace(",", ".")); return /[-−(]/.test(t) ? -v : v; };
    return indsOrd(b.inds).filter(function (x) { return x.id >= 1 && x.id <= 21; }).map(function (x) {
      if (x.id > 2 || !(x.vals || []).length) return x;
      var st = String(x.strip || "").split("").map(function (c, i) {
        var t = String(x.vals[i] || ""), q = t.match(/^(.*?) · FCST ant\. ([^·|]*?R\$ ?[-(]?[\d.,]+\)?)/), a, f; if (!q || c === "-") return c;
        a = n(q[1]); f = n(q[2]); if (i === 0 && a === f) return "-";
        if (x.id === 2) { q = t.match(/margem do ano ([-−]?[\d.,]+)% x ([-−]?[\d.,]+)%/); if (!q) return c; a = n(q[1]); f = n(q[2]); }
        return isNaN(a) || isNaN(f) ? c : a >= f ? "A" : "N";
      }).join(""), u = st.charAt(b.mes - 1);
      return Object.assign({}, x, { strip: st }, u === "A" ? { st: "ok", pill: "ATENDEU" } : u === "N" ? { st: "bad", pill: "NÃO ATENDEU" } : {});
    });
  }
  // tira da cobranca da Performance as frases que comparam com o executivo (no #1 e #2, "a meta de R$" tambem e o executivo)
  function anSemExec(t, id) { return String(t || "").split(/(?<=[.;!?])\s+/).filter(function (f) { return !/executiv/i.test(f) && !(id <= 2 && /\bmeta\b/i.test(f)); }).join(" ").trim(); }
  // sem o texto do ano: ultimo comentario do gestor e a cobranca da Performance, com o mes de cada um
  function anTextos(b, id, reg) {
    var r = reg && reg.resumos ? reg.resumos[String(id)] : null, a = (r && r.a) || {}, o = { c: a.c || "", g: a.g || "", p: a.p || "" }, m, t;
    // sem o texto novo, vale o resumo anual que ja estava gravado, com a data dele. O antigo do #1 e #2 (e qualquer um que
    // cite o executivo) nao entra: o relatorio do ano compara so com o FCST (usuario, 23/12/2026)
    if (!o.c && r && id > 2) { var ant = String(typeof r === "string" ? r : r.t || ""); if (!/executiv/i.test(ant)) { o.c = ant; var dt = o.c && reg.em ? new Date(reg.em) : null; if (dt && !isNaN(dt)) o.cm = "resumo de " + dt.toLocaleDateString("pt-BR"); } }
    for (m = b.mes; m >= 1 && !o.g; m--) { t = limparAta(ata(b.os, id, m, "GESTOR")); if (t) { o.g = t; o.gm = MES[m]; } }
    if (!o.p && b.parecerAcao && b.parecerAcao[id]) { o.p = anSemExec(b.parecerAcao[id], id); o.pm = MES[b.mes]; }
    for (m = b.mes; m >= 1 && !o.p; m--) { t = anSemExec(anCobranca(limparAta(ata(b.os, id, m), true)), id); if (t) { o.p = t; o.pm = MES[m]; } }
    return o;
  }
  function anIndicador(b, x, reg) {
    var v = anValores(b, x.id), t = anTextos(b, x.id, reg), st = String(x.strip || ""), nA = (st.match(/A/g) || []).length, nT = (st.match(/[AN]/g) || []).length;
    var c = function (l, vv, s, cor) { return '<div class="an-c"><span class="l">' + esc(l) + '</span><span class="v"' + (cor ? ' style="color:' + cor + '"' : "") + ">" + esc(vv) + "</span>" + (s ? '<span class="s">' + esc(s) + "</span>" : "") + "</div>"; };
    var bl = function (tit, txt, m, vz) { return "<div><h4>" + tit + (m ? " · " + esc(m) : "") + "</h4>" + (txt ? String(txt).split(/\n+/).filter(function (p) { return p.trim(); }).map(function (p) { return "<p>" + rico(p.trim()) + "</p>"; }).join("") : '<p class="an-vz">' + vz + "</p>") + "</div>"; };
    return '<div class="an-ind" data-ind="' + x.id + '"><div class="an-h"><div class="an-n">#' + x.id + " " + esc(x.nome) + "</div>" + c(v.a[0], v.a[1], v.a[2]) + c(v.r[0], v.r[1], v.r[2]) +
      (v.d ? c(v.d[3] || "Diferença", v.d[0], v.d[1]) : c("Diferença", "não se aplica", "")) +
      '<div class="an-c"><span class="l">' + (nT ? "Atendeu " + nA + " de " + nT + " meses" : "Sem mês avaliado") + "</span>" + stripHtml(x.strip) + '<span class="bk-pill ' + (x.st || "na") + '">' + MES[b.mes] + ": " + esc(x.pill || "–") + "</span></div></div>" +
      '<div class="an-t">' + bl("O que aconteceu e as causas", t.c, t.cm, "Texto do ano ainda não gerado para este indicador.") + bl("Justificativa e ações do gestor", t.g, t.gm, "Sem comentário do gestor no ano.") + bl("O que a Performance está cobrando", t.p, t.pm, "Sem cobrança registrada no ano.") + "</div></div>";
  }
  // custo realizado do ano por grupo; so quando o previsto x entregue cobre todos os meses e fecha com o contabil
  function anRealGrupos(b) {
    var f = (b.S || {}).fin || {}, pr = f.promessa, g = {};
    if (!pr || !(f.linhas || []).length || (pr.fora || []).length || pr.meses.length !== b.mes || Math.abs(pr.res - f.resReal) > 5) return null;
    f.linhas.forEach(function (l) { var k = grupoDaConta(l[0], l[1]); if (k) g[k] = (g[k] || 0) + (l[2] || 0); });
    return g;
  }
  // principais pontos do resultado do ano (ate 3 de cada lado), sempre contra o FCST: de preferencia o realizado x FCST de
  // cada mes (cobre o ano inteiro); sem ele, FCST atual x FCST anterior por conta
  function anPontos(b) {
    var fin = (b.S || {}).fin || {}, pr = fin.promessa, l = null, nota = "", per = "jan a " + MES[b.mes], T = b.OF && b.OF.T;
    if (pr && pr.grupos && pr.grupos.length && pr.meses.length) {
      var rg = anRealGrupos(b), fc = (fin.fc || []).filter(function (o) { return o.fat != null && o.fatFc != null; }), f1 = anSoma(fc.map(function (o) { return o.fat; })), f2 = anSoma(fc.map(function (o) { return o.fatFc; })), rot = ["realizado", "FCST dos meses"];
      l = pr.grupos.map(function (q) { if (q.nome === "Receita") return Math.abs(f1 - f2 - q.v) < 5 ? { n: "Faturamento", v: q.v, r: f1, f: f2, rot: rot } : { n: "Faturamento", v: q.v }; var r = rg ? rg[q.nome] : null; return r == null ? { n: q.nome, v: q.v } : { n: q.nome, v: q.v, r: Math.abs(r), f: Math.abs(r - q.v), rot: rot }; });
      nota = "Valores = efeito no resultado, realizado x FCST de cada mês, somados de " + per + ". Só os principais pontos.";
    } else if (T && !(b.OF && b.OF.semFc) && b.pauta && b.pauta.ponteAnoFc && (b.pauta.ponteAnoFc.contas || []).length) {
      var P = comValores(b.pauta.ponteAnoFc, b.pauta.kAno, b.pauta.kMes), r2 = ["FCST atual", "FCST anterior"];
      l = [{ n: "Faturamento", v: T.fa - T.fp, r: T.fa, f: T.fp, rot: r2 }].concat(P.contas.map(function (q) { return { n: String(q[0]).replace(/^\d+\s*-\s*/, ""), v: q[3], r: Math.abs(q[1]), f: Math.abs(q[2]), rot: r2 }; }));
      nota = "Valores = efeito no resultado do ano, FCST atual x FCST anterior. Só os principais pontos.";
    }
    if (!l) return null;
    // "so os principais": fica fora o que vale menos de 10% do maior ponto do mesmo lado
    var mx = function (sg) { return Math.max.apply(null, [0].concat(l.map(function (q) { return q.v * sg; }))); }, mb = mx(1), mm = mx(-1);
    l = l.filter(function (q) { return Math.abs(q.v) >= Math.max(1000, 0.1 * (q.v > 0 ? mb : mm)); });
    return { nota: nota, bom: l.filter(function (q) { return q.v > 0; }).sort(function (x, y) { return y.v - x.v; }).slice(0, 3), mau: l.filter(function (q) { return q.v < 0; }).sort(function (x, y) { return x.v - y.v; }).slice(0, 3) };
  }
  function renderAnual(b, reg) {
    var S = b.S || {}, fin = S.fin || {}, OF = b.OF || {}, T = OF.T, g = (reg && reg.geral) || {}, per = "jan a " + MES[b.mes], h = [];
    function cel(l, v, s, cls) { return '<div class="rl-num ' + (cls || "") + '"><span class="l">' + l + '</span><span class="v">' + v + '</span><span class="s">' + s + "</span></div>"; }
    h.push('<header class="rl-capa"><div class="rl-capa-top"><span class="rl-tag">Consolidação anual do contrato</span><span class="rl-per">' + b.ano + " · janeiro a " + MESF[b.mes] + " realizado + projetado até dezembro</span></div><h1>" + (b.descCtt ? esc(b.desc) : esc(String(b.rotulo || b.os).replace("|", " + ")) + " · " + esc(b.desc)) + "</h1>" +
      '<div class="rl-ficha"><span>' + esc(b.neg || "") + "</span><span>Gestor do contrato: <b>" + esc(txtLinha(b.hist && b.hist.gestor, b.gestor)) + "</b></span><span>Gerente: <b>" + esc(txtLinha(b.hist && b.hist.ger, b.ger)) + "</b></span><span>Superintendente: <b>" + esc(txtLinha(b.hist && b.hist.sup, b.sup)) + "</b></span></div></header>");
    // 1. so os dois quadros: o ano e o ultimo mes, sempre contra o FCST anterior
    var pr = fin.promessa, fc = (fin.fc || []).filter(function (o) { return o.fat != null && o.fatFc != null; }), s1 = "";
    var quadro = function (tit, fa, fp, ra, rp, rot, sf) {
      var mA = fa ? ra / fa : null, mP = fp ? rp / fp : null, comp = function (x, p) { return sf ? "OS nova, sem FCST anterior" : rot + " <i>" + moeda(p) + "</i><br>diferença <i>" + moeda(x - p) + "</i>"; };
      return '<div class="rl-nums-g"><h3>' + tit + "</h3>" + cel("Faturamento", moeda(fa), comp(fa, fp), sf ? "" : fa >= fp ? "ok" : "bad") + cel("Resultado", moeda(ra), comp(ra, rp), sf ? "" : ra >= rp ? "ok" : "bad") +
        cel("Margem", pct(mA), sf ? "OS nova, sem FCST anterior" : rot + " <i>" + pct(mP) + "</i><br>diferença <i>" + (mA == null || mP == null ? "–" : anSinal((mA - mP) * 100, 2, " p.p.")) + "</i>", sf || mA == null || mP == null ? "" : mA >= mP ? "ok" : "bad") + "</div>";
    };
    if (T) {
      var um = fc.filter(function (o) { return +o.m === +b.mes; })[0];
      s1 += '<div class="rl-nums">' + quadro("Ano " + b.ano + " · realizado + projetado x FCST anterior", T.fa, T.fp, T.ra, T.rp, "FCST anterior", OF.semFc) + (um ? quadro(MESF[b.mes].charAt(0).toUpperCase() + MESF[b.mes].slice(1) + " de " + b.ano + " · realizado x FCST anterior do mês", um.fat, um.fatFc, um.res, um.resFc, "FCST anterior", false) : "") + "</div>";
    } else s1 += '<div class="rl-alerta"><b>Sem o comparativo com o FCST anterior</b>O book gravado desta OS é de um modelo antigo. Gere o book de novo na Aba 6 para o relatório do ano trazer os valores.</div>';
    h.push('<section class="rl-cap"><h2><span>1</span>Quadro geral: ano e ' + MESF[b.mes] + "</h2>" + s1 + "</section>");
    // 2. os 21 indicadores
    h.push('<section class="rl-cap"><h2><span>2</span>Os 21 indicadores no ano</h2><div class="an-lista">' + anInds(b).map(function (x) { return anIndicador(b, x, reg); }).join("") + "</div>" +
      '<p class="rl-nota">Quadrinhos de janeiro a ' + MESF[b.mes] + ": verde = atendeu, vermelho = não atendeu, cinza = não avaliado. Todos os meses avaliados pelos números do sistema, como no Book. Faturamento e resultado comparados com o FCST anterior.</p></section>");
    // 3. diagnostico: o que melhorou e o que pesou (so os principais) e as acoes por tras dos indicadores
    var pts = anPontos(b), s3 = "", par = function (t) { return String(t).split(/\n+/).filter(function (p) { return p.trim(); }).map(function (p) { return "<p>" + rico(p.trim()) + "</p>"; }).join(""); };
    var itens = function (t) { return "<ul>" + String(t).split(/\n+/).filter(function (p) { return p.trim(); }).map(function (p) { p = p.trim().replace(/^[-•]\s*/, ""); var i = p.indexOf(": "); return "<li>" + (i > 0 && i < 60 ? "<b>" + esc(p.slice(0, i)) + ":</b> " + rico(p.slice(i + 2)) : rico(p)) + "</li>"; }).join("").replace(/R\$ (?=[\d(-])/g, "R$\u00a0") + "</ul>"; };
    var auto = function (l, vz) { return l.length ? "<ul>" + l.map(function (q) { return '<li><div class="rl-li-t"><b>' + esc(q.n) + "</b><span" + (q.v < 0 ? "" : ' style="color:#0B7A6C"') + ">" + moeda(q.v) + "</span></div>" + (q.r == null ? "" : q.rot[0] + " " + moeda(q.r) + " · " + q.rot[1] + " " + moeda(q.f)) + "</li>"; }).join("") + "</ul>" : '<p class="rl-nota">' + vz + "</p>"; };
    if (g.sintese) s3 += '<p class="rl-veredito">' + rico(g.sintese) + "</p>";
    if (pts || g.melhorou || g.pesou) s3 += '<div class="rl-diag an-diag"><div class="rl-diag-c orc"><h4>O que melhorou o resultado</h4>' + (g.melhorou ? itens(g.melhorou) : auto(pts ? pts.bom : [], "Nenhum ponto relevante a favor do resultado.")) + '</div><div class="rl-diag-c ges"><h4>O que pesou no resultado</h4>' + (g.pesou ? itens(g.pesou) : auto(pts ? pts.mau : [], "Nenhum ponto relevante contra o resultado.")) + "</div></div>";
    if (pts) s3 += '<p class="rl-nota">' + pts.nota + "</p>";
    if (g.indicadores || g.foco) s3 += '<div class="an-ger">' + [["indicadores", "Ações que levaram aos indicadores"], ["foco", "Onde agir agora"]].filter(function (q) { return g[q[0]]; }).map(function (q) { return "<div><h4>" + q[1] + "</h4>" + par(g[q[0]]) + "</div>"; }).join("") + "</div>";
    if (!g.sintese) s3 += '<p class="rl-nota">O texto do diagnóstico ainda não foi gerado para esta OS; por enquanto aparecem só os valores.</p>';
    h.push('<section class="rl-cap"><h2><span>3</span>Diagnóstico do ano</h2>' + s3 + "</section>");
    // 4. resumo das perdas
    if (S.ri && S.ri.todos) {
      var mv = S.ri.todos.filter(function (q) { return q[1] > 0; }), tot = anSoma(mv.map(function (q) { return q[1]; })), tp = anSoma(S.ri.perda), tl = Math.abs(tp - tot) < 5 ? tp : tot;
      // resumo: os 4 maiores motivos e os demais juntos
      if (mv.length > 5) mv = mv.slice(0, 4).concat([["Demais motivos (" + (mv.length - 4) + ")", anSoma(mv.slice(4).map(function (q) { return q[1]; }))]]);
      if (tot) h.push('<section class="rl-cap an-perdas"><h2><span>4</span>Resumo das perdas de receita</h2>' + (g.perdas ? par(g.perdas) : "") + '<div class="rl-tab"><table><thead><tr><th>Motivo</th><th>Perda de ' + per + "</th><th>% da perda</th></tr></thead><tbody>" + mv.map(function (q) { return "<tr><td>" + esc(q[0]) + "</td><td>" + moeda(q[1]) + "</td><td>" + pct(q[1] / tot, 1) + "</td></tr>"; }).join("") + "<tr><td><b>Total</b></td><td><b>" + moeda(tl) + '</b></td><td></td></tr></tbody></table></div><p class="rl-nota">Fonte: painel Receita Ideal.</p></section>');
    }
    return '<article class="rl rl-anual">' + h.join("") + "</article>";
  }
  // ---- textos do ano por IA: causas, justificativa/acoes do gestor e cobranca da Performance, por indicador
  function anCorta(t, n) { t = String(t || ""); if (t.length <= n) return t; var c = t.slice(0, n), p = Math.max(c.lastIndexOf(". "), c.lastIndexOf("; ")); return p > n * 0.5 ? c.slice(0, p + 1) : c.slice(0, c.lastIndexOf(" ")) + " (…)"; }
  function anCobranca(t) { var i = t.search(/Recomenda(ção|cao|-se|mos)/i); return i >= 0 ? t.slice(i) : anCorta(t.slice(Math.max(0, t.length - 450)).replace(/^[^.]*\.\s*/, ""), 450); }
  function promptAnual(b) {
    var L = [], S = b.S || {}, fin = S.fin || {}, pr = fin.promessa, per = "jan a " + MES[b.mes], P = b.pauta && b.pauta.ponteAnoFc, rg = anRealGrupos(b), m;
    L.push("RELATÓRIO DO ANO " + b.ano + " DA OS " + b.os + " (" + (b.desc || "") + "). Mês de referência: " + MESF[b.mes] + ". Escreva para o gestor, a gerência e a diretoria entenderem o ANO, não o mês.");
    L.push("", "DADOS CALCULADOS DO ANO");
    anInds(b).forEach(function (x) {
      if (x.id > 21) return;
      var v = anValores(b, x.id), p = function (c) { return c ? c[0] + ": " + c[1] + (c[2] ? " (" + c[2] + ")" : "") : ""; };
      L.push("#" + x.id + " " + x.nome + " | " + p(v.a) + " | " + p(v.r) + (v.d ? " | " + (v.d[3] || "Diferença") + ": " + v.d[0] + (v.d[1] ? " (" + v.d[1] + ")" : "") : "") + " | meses (A = atendeu, N = não atendeu, V ou - = não avaliado): " + String(x.strip || "").split("").map(function (c, i) { return MES[i + 1] + " " + c; }).join(", "));
    });
    if (pr && pr.grupos) L.push("", "RESULTADO DE " + per.toUpperCase() + ": realizado " + moeda(pr.res) + "; soma do FCST de cada mês " + moeda(pr.fc) + "; diferença " + moeda(pr.res - pr.fc) + ". Efeito de cada grupo no resultado (positivo ajudou, negativo pesou): " + pr.grupos.map(function (q) { var r = rg && q.nome !== "Receita" ? rg[q.nome] : null; return q.nome + " " + moeda(q.v) + (r == null ? "" : " (realizado " + moeda(Math.abs(r)) + ", FCST dos meses " + moeda(Math.abs(r - q.v)) + ")"); }).join("; ") + ".");
    if (P && P.contas) L.push("", "CONTAS DE CUSTO DO ANO (FCST atual | FCST anterior | diferença no resultado): " + P.contas.map(function (q) { return String(q[0]).replace(/^\d+\s*-\s*/, "") + ": " + moeda(Math.abs(q[1])) + " | " + moeda(Math.abs(q[2])) + " | " + moeda(q[3]); }).join("; ") + ".");
    if (S.ri && S.ri.todos) L.push("", "PERDA DE RECEITA POR MOTIVO (Receita Ideal, " + per + "): " + S.ri.todos.filter(function (q) { return q[1] > 0; }).map(function (q) { return q[0] + " " + moeda(q[1]); }).join("; ") + ".");
    L.push("", "COMENTÁRIOS DO ANO, POR INDICADOR (GESTOR = justificativa e ações do gestor; PERFORMANCE = o que o Setor de Performance cobrou)");
    anInds(b).forEach(function (x) {
      if (x.id > 21) return;
      L.push("", "## " + x.id + " " + x.nome);
      var ug = "", up = "", n = 0;
      for (m = 1; m <= b.mes; m++) {
        var g = anCorta(limparAta(ata(b.os, x.id, m, "GESTOR")), 600), pf = anCorta(anSemExec(anCobranca(limparAta(ata(b.os, x.id, m), true)), x.id), 450);
        if (g && g !== ug) { L.push("[" + MES[m] + "] GESTOR: " + g); ug = g; n++; }
        if (pf && pf !== up) { L.push("[" + MES[m] + "] PERFORMANCE: " + pf); up = pf; n++; }
      }
      if (!n) L.push("(nenhum comentário no ano)");
    });
    L.push("", "INSTRUÇÃO");
    L.push("Responda só com um JSON neste formato: {\"geral\":{\"sintese\":\"\",\"melhorou\":\"\",\"pesou\":\"\",\"indicadores\":\"\",\"foco\":\"\",\"perdas\":\"\"},\"ind\":{\"1\":{\"c\":\"\",\"g\":\"\",\"p\":\"\"}, ... até \"21\"}}.");
    L.push("- COMPARAÇÃO: sempre com o FCST anterior (ou com o FCST de cada mês, no realizado). NUNCA cite o executivo, a meta do executivo nem diferença contra ele, mesmo que o comentário do gestor ou da Performance cite: aproveite a causa e a ação e troque a comparação pela do FCST que está nos DADOS. Nos indicadores 1 e 2 não use a palavra meta. Nos demais, meta é a que está nos DADOS.");
    L.push("- O bloco geral é o DIAGNÓSTICO DO ANO, que vem depois dos indicadores: estratégico, bem resumido, sem deixar de fora nada que foi significante, para melhorar ou para piorar.");
    L.push("- geral.sintese: 2 ou 3 frases que respondem se o ano passou do FCST, por quais ações e apesar de quê (por exemplo, a perda de receita).");
    L.push("- geral.melhorou: de 3 a 5 pontos, UM POR LINHA (separados por \\n), no formato \"Título curto: ação ou causa e o valor\". Só os principais custos controlados ou aumentos de faturamento que fizeram o resultado melhorar. geral.pesou: de 2 a 5 pontos no mesmo formato, só o que puxou o resultado para baixo de forma relevante. Não liste conta pequena.");
    L.push("- geral.indicadores: de 3 a 5 frases ligando as principais ações do ano aos indicadores que elas fizeram atingir, e as causas dos que não foram atingidos. geral.foco: 2 a 4 frases com o que precisa ser atacado daqui para frente. geral.perdas: 2 ou 3 frases com a origem da perda de receita e o que foi feito.");
    L.push("- ind[n].c = o que aconteceu no ano e as causas (até 45 palavras). ind[n].g = a justificativa e as ações que o gestor registrou (até 45 palavras). ind[n].p = o que a Performance está cobrando e continua em aberto (até 40 palavras, começando por um verbo: informar, corrigir, manter...).");
    L.push("- Resuma o ano: junte o que se repete, não faça lista mês a mês e cite um mês só quando ele muda a história. Em ind, não repita os valores que já estão em DADOS CALCULADOS (eles aparecem ao lado do texto); cite valor só quando explica a causa. Em geral, cite os valores.");
    L.push("- Se um valor do comentário do gestor divergir dos DADOS, use o dos DADOS. Não atribua causa que ninguém registrou: sem comentário, escreva \"Sem justificativa registrada no ano.\" em g; sem cobrança, \"Sem cobrança em aberto.\" em p. Indicador não avaliado no ano: diga isso em c.");
    L.push("- Português do Brasil, frases curtas e diretas, sem nomes de pessoas. Sem as palavras proporção, restante e tratativa. Sem negrito, listas, tabelas ou colchetes.");
    L.push("- " + REGRA_VALORES);
    return L.join("\n");
  }
  function conferirAnual(j) {
    var f = [];
    ["sintese", "melhorou", "pesou", "indicadores", "foco", "perdas"].forEach(function (q) { if (!j.geral || String(j.geral[q] || "").trim().length < 30) f.push("geral." + q); });
    for (var i = 1; i <= 21; i++) { var o = j.ind && j.ind[i]; if (!o) { f.push("ind." + i); continue; } ["c", "g", "p"].forEach(function (q) { var t = String(o[q] || "").trim(); if (t.length < 8) f.push("ind." + i + "." + q); else if (t.split(/\s+/).length > 75) f.push("ind." + i + "." + q + " (mais curto)"); }); }
    if (/executiv/i.test(JSON.stringify(j))) f.push("retirar a comparação com o executivo (usar o FCST anterior)");
    return f;
  }
  async function gerarAnual(b) { var gc = await gerarConferido(promptAnual(b), conferirAnual); if (gc.falta.length) throw new Error("A IA não completou o resumo do ano (faltou: " + gc.falta.join(", ") + ")."); return { json: gc.j, semOrigem: gc.semOrigem }; }
  function anRegistro(os) { var m = window.RESUMOS_ANUAIS || {}; return m[String(os || "").toUpperCase()] || null; }
  // Grava os textos do ano no RESUMO_ANUAL da OS sem apagar nada: so troca o que veio em nv ({ geral, ind, mes, meses,
  // contagem }). O "t" (texto unico que a Aba 4 le) so e refeito quando o indicador tem os tres blocos.
  async function anGravar(os, nv) {
    os = String(os).toUpperCase();
    window.RESUMOS_ANUAIS = null;
    var mapa = await A.carregarResumosAnuais();
    // leitura que falha volta vazia; gravar assim criaria uma linha repetida e perderia os textos antigos
    if (!mapa || !Object.keys(mapa).length) throw new Error("não consegui reler os resumos gravados; nada foi alterado. Tente de novo.");
    var reg = mapa[os] || { id: 0, resumos: {} }, res = {};
    Object.keys(reg.resumos || {}).forEach(function (k) { var v = reg.resumos[k]; res[k] = typeof v === "string" ? { t: v } : Object.assign({}, v); });
    Object.keys(nv.ind || {}).forEach(function (k) {
      var o = res[k] = res[k] || { t: "" }, a = Object.assign({}, o.a || {});
      ["c", "g", "p"].forEach(function (q) { if (nv.ind[k][q] != null) a[q] = String(nv.ind[k][q]).trim(); });
      o.a = a;
      if (a.c && a.g && a.p) o.t = a.c + "\n\nGestor: " + a.g + "\n\nPerformance: " + a.p;
      if (nv.contagem && nv.contagem[k]) { o.ok = nv.contagem[k][0]; o.n = nv.contagem[k][1]; }
    });
    var ger = Object.assign({}, reg.geral || {}, nv.geral || {}), s = A.sessaoAcesso ? A.sessaoAcesso() : null;
    var dados = { os: os, resumos: res, meses: nv.meses !== undefined ? nv.meses : (reg.meses || null), geral: ger, mesAnual: nv.mes || reg.mesAnual || 0 };
    var r = await fetch(window.FLOW_GRAVAR_SNAPSHOT_URL, { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: reg.id || 0, titulo: "RESUMO_ANUAL " + os, ano: 9996, mes: 1, dados: JSON.stringify(dados), geradoPor: s ? (s.login || "") : "" }) });
    if (!(r.ok || r.status === 202)) throw new Error("o SharePoint recusou a gravação (" + r.status + ").");
    if (!reg.id) { window.RESUMOS_ANUAIS = null; await A.carregarResumosAnuais(); }
    else { reg.resumos = res; reg.geral = ger; reg.meses = dados.meses; reg.mesAnual = dados.mesAnual; mapa[os] = reg; window.RESUMOS_ANUAIS = mapa; }
    return true;
  }
  // etapa aba3 do agente e do fechamento. Devolve null quando a OS nao tem book (segue o resumo antigo).
  async function gerarResumoAnual(os, opts) {
    opts = opts || {};
    var b = ((await lerNivel("os", true))[os] || {}).d;
    if (!b || !(b.v >= 2) || +b.ano !== +opts.ano) return null;
    // sem gastar IA com numero velho: o relatorio do ano acompanha o book
    if (b.mes < opts.mesRef) throw new Error("o book de " + os + " ainda é de " + MESF[b.mes] + ": gere o book de " + MESF[opts.mesRef] + " (Aba 6) antes do resumo do ano.");
    var g = await gerarAnual(b), ct = {}, tx = {}, ind = {};
    indsOrd(b.inds).forEach(function (x) { if (x.id > 21 || !g.json.ind[x.id]) return; var s = String(x.strip || ""); ct[x.id] = [(s.match(/A/g) || []).length, (s.match(/[AN]/g) || []).length]; ind[x.id] = g.json.ind[x.id]; tx[x.id] = [ind[x.id].c, ind[x.id].g, ind[x.id].p].join("\n\n"); });
    var gravado = null;
    if (opts.gravar !== false) gravado = await anGravar(os, { geral: g.json.geral, ind: ind, mes: b.mes, contagem: ct, meses: opts.meses || null });
    return { os: os, mesRef: b.mes, textos: Object.keys(tx).length, refeitos: 0, revisar: [], valoresSemOrigem: g.semOrigem, gravado: gravado, resumos: opts.devolverTextos ? tx : undefined };
  }
  // tela da Aba 3: le o book gravado da OS filtrada
  var _anVez = 0;
  async function telaAnual(box, os) {
    if (!box || !os) return false;
    if (box.querySelector(".an-ed") && box.getAttribute("data-os") === os) return true;   // editando: nao redesenha por cima do que foi digitado
    var vez = ++_anVez; box.setAttribute("data-os", os);
    if (!box.querySelector(".rl-anual")) box.innerHTML = '<div class="bk-wrap"><p class="bk-vazio">Carregando a consolidação do ano…</p></div>';
    var mapa;
    try { mapa = await lerNivel("os"); if (A.carregarResumosAnuais && !window.RESUMOS_ANUAIS) await A.carregarResumosAnuais(); }
    catch (e) { if (vez === _anVez) box.innerHTML = '<div class="bk-wrap"><p class="bk-vazio">Não consegui ler o book desta OS: ' + esc(e.message || e) + "</p></div>"; return true; }
    if (vez !== _anVez) return true;
    var reg = mapa[os], b = reg && reg.d;
    if (!b || !(b.v >= 2)) { box.innerHTML = '<div class="bk-wrap"><p class="bk-vazio">Ainda não há book gravado para ' + esc(os) + ". A consolidação do ano usa os números do Book (Aba 6).</p></div>"; return true; }
    var mf = mesAtivo(), an = anoAtivo(), av = +b.ano !== +an || (mf && b.mes < mf) ? '<div class="rl-alerta"><b>Números até ' + MESF[b.mes] + " de " + b.ano + "</b>O filtro está em " + (mf ? MESF[mf] + " de " : "") + an + ", mas o book gravado desta OS é de " + MESF[b.mes] + " de " + b.ano + ". O relatório do ano acompanha o Book.</div>" : "";
    box.innerHTML = '<div class="bk-wrap"><div class="an-barra"><button type="button" class="bk-bt sec an-master" data-action="book:editaranual"' + (master() ? "" : ' style="display:none"') + '>✏️ Editar textos</button><button type="button" class="bk-bt" data-action="book:imprimiranual" title="Imprime ou salva em PDF a consolidação do ano em folha A3">🖨 Imprimir / PDF (A3)</button></div>' + av + renderAnual(b, anRegistro(os)) + "</div>";
    pintarNeg(box);
    return true;
  }
  var AN_GER = [["sintese", "Diagnóstico: síntese do ano"], ["melhorou", "O que melhorou o resultado (um ponto por linha, Título: texto)"], ["pesou", "O que pesou no resultado (um ponto por linha, Título: texto)"], ["indicadores", "Ações que levaram aos indicadores"], ["foco", "Onde agir agora"], ["perdas", "Resumo das perdas de receita"]], AN_BL = [["c", "O que aconteceu e as causas"], ["g", "Justificativa e ações do gestor"], ["p", "O que a Performance está cobrando"]];
  async function editarAnual() {
    var box = el("tab2ExecutiveSummariesContainer"), os = osAtiva(); if (!master() || !box || !os) return;
    var b = ((await lerNivel("os"))[os] || {}).d; if (!b) return;
    var reg = anRegistro(os) || {}, ge = reg.geral || {}, rs = reg.resumos || {};
    var ta = function (k, rot, v) { return '<label class="an-lb">' + esc(rot) + '<textarea class="an-ta" data-k="' + k + '" rows="5">' + esc(v || "") + "</textarea></label>"; };
    var bt = '<div class="an-barra"><button type="button" class="bk-bt sec" data-action="book:cancelaranual">Cancelar</button><button type="button" class="bk-bt" data-action="book:salvaranual">💾 Salvar textos do ano</button></div>';
    box.innerHTML = '<div class="bk-wrap an-ed">' + bt + '<article class="rl"><section class="rl-cap"><h2>Textos do ano · ' + esc(nomeOS(os, b.desc)) + '</h2><p class="rl-nota">Campo em branco mostra no relatório o último comentário do gestor e a última cobrança da Performance. Só o que você mudar é gravado.</p><div class="an-t">' + AN_GER.map(function (q) { return ta("geral." + q[0], q[1], ge[q[0]]); }).join("") + "</div>" +
      indsOrd(b.inds).filter(function (x) { return x.id >= 1 && x.id <= 21; }).map(function (x) { var a = (rs[x.id] && rs[x.id].a) || {}; return '<h3 class="rl-sub">#' + x.id + " " + esc(x.nome) + '</h3><div class="an-t">' + AN_BL.map(function (q) { return ta(x.id + "." + q[0], q[1], a[q[0]]); }).join("") + "</div>"; }).join("") + "</section></article>" + bt + "</div>";
    Array.prototype.forEach.call(box.querySelectorAll(".an-ta"), function (t) { t._ini = t.value; });
  }
  function fecharEdicaoAnual() { var box = el("tab2ExecutiveSummariesContainer"); if (!box) return; box.innerHTML = ""; return telaAnual(box, osAtiva()); }
  var _anSalvando = false;
  async function salvarEdicaoAnual() {
    var box = el("tab2ExecutiveSummariesContainer"), os = osAtiva(); if (!master() || !box || !os || _anSalvando) return;
    var nv = { ind: {} }, n = 0;
    Array.prototype.forEach.call(box.querySelectorAll(".an-ta"), function (t) { if (t.value.trim() === String(t._ini).trim()) return; n++; var k = t.getAttribute("data-k").split("."); if (k[0] === "geral") (nv.geral = nv.geral || {})[k[1]] = t.value.trim(); else (nv.ind[k[0]] = nv.ind[k[0]] || {})[k[1]] = t.value.trim(); });
    if (!n) { toast("Nenhum texto foi alterado."); return; }
    _anSalvando = true; toast("⏳ Gravando os textos do ano…");
    try { await anGravar(os, nv); await fecharEdicaoAnual(); toast("✅ Textos do ano gravados."); }
    catch (e) { toast("⚠️ Não gravei: " + (e.message || e)); }
    finally { _anSalvando = false; }
  }
  // ---- fim da Aba 3
  async function acao(nome, alvo) {
    if (nome === "editaranual") { await editarAnual(); return; }
    if (nome === "cancelaranual") { fecharEdicaoAnual(); return; }
    if (nome === "salvaranual") { await salvarEdicaoAnual(); return; }
    if (nome === "imprimiranual") { try { await imprimirRel("anual"); } catch (e) { toast("Não consegui montar a impressão: " + (e.message || e)); } return; }
    if (nome === "imprimirdir" || nome === "imprimir") {
      var nvI = nome === "imprimirdir" ? "dir" : st.nivel;
      if (!nivelLiberado(nvI)) return;
      try { await imprimirRel(nvI); } catch (e) { toast("Não consegui montar a impressão: " + (e.message || e)); }
      return;
    }
    if (nome === "nivel:os" || nome === "nivel:ger" || nome === "nivel:sup" || nome === "nivel:dir") { st.nivel = nivelLiberado(nome.slice(6)) ? nome.slice(6) : "os"; render(); return; }
    if (nome === "vista:pauta" || nome === "vista:rel") { st.vista = nome.slice(6); render(); return; }
    if (nome === "gerardir") {
      if (st.carregando) return;
      st.carregando = true;
      try { await gerarDiretoria({}); progresso(""); toast("✅ Relatório gravado."); }
      catch (e) { progresso("⚠ " + (e.message || e)); }
      finally { st.carregando = false; render(); }
      return;
    }
    if (nome.indexOf("consneg:") === 0) { var cn = nome.slice(8); consAberto[cn] = !consAberto[cn]; trocarCons(); return; }
    if (nome.indexOf("consver:") === 0) { consVer = nome.slice(8); trocarCons(); return; }
    if (nome === "dirrecarregar") {
      consAtual(anoAtivo(), true); gesCarregar(true);
      // so rele o cadastro se nao houver alteracao por salvar no Cadastro (reler apagaria o que nao foi salvo)
      var sujo = window.METAS_DB && (window.METAS_DB.parametros || []).some(function (q) { return q._dirty; });
      try { if (!sujo && window.METAS_DB && typeof window.carregarMetasDoFluxo === "function") await window.carregarMetasDoFluxo(); } catch (eM) {}
      render(); return;
    }
    if (nome === "nuvemdir") {
      if (st.carregando) return;
      st.carregando = true;
      try { progresso("Pedindo ao agente da nuvem o relatório da Diretoria…"); await pedirAoAgente("", "aba6d", mesAtivo()); progresso("☁ Pedido enviado. O agente monta e grava o relatório em alguns minutos; depois é só abrir esta aba de novo."); }
      catch (e) { progresso("⚠ " + (e.message || e)); }
      finally { st.carregando = false; }
      return;
    }
    if (nome.indexOf("grp:") === 0) { st.sel[st.nivel] = nome.slice(4); abrirLista(false); render(); return; }
    if (nome === "gerargrp") {
      if (st.carregando || !st.sel[st.nivel]) return;
      st.carregando = true;
      try { await gerarGrupo(st.nivel, st.sel[st.nivel], {}); progresso(""); toast("✅ Relatório gravado."); }
      catch (e) { progresso("⚠ " + (e.message || e)); }
      finally { st.carregando = false; render(); }
      return;
    }
    if (nome === "nuvemgrp") {
      if (st.carregando) return;
      st.carregando = true;
      var gSel = st.sel[st.nivel], gr = gSel ? listarGrupos(st.nivel).filter(function (x) { return x.nome === String(gSel).toUpperCase(); })[0] : null;
      if (!gr || !gr.oss.length) { progresso("⚠ Escolha a " + (st.nivel === "ger" ? "gerência" : "superintendência") + " na lista antes de pedir ao agente."); st.carregando = false; return; }
      // o agente recebe os CODIGOS das OSs do grupo (o nome tem espaco e o campo os e separado por espaco/virgula):
      // aba6f = book de cada OS que ainda nao tem o book deste mes; depois o relatorio do grupo
      try { progresso("Pedindo ao agente da nuvem o relatório de " + gSel + " (" + MESF[mesAtivo()] + "), gerando antes os books de OS que faltam…"); await pedirAoAgente(gr.oss.join(","), (st.nivel === "ger" ? "aba6f,aba6g" : "aba6f,aba6s"), mesAtivo()); progresso("☁ Pedido enviado. O agente gera os books de OS que faltam e depois o relatório (de 10 a 30 minutos, conforme o número de OSs); depois é só abrir esta aba de novo."); }
      catch (e) { progresso("⚠ " + (e.message || e)); }
      finally { st.carregando = false; }
      return;
    }
    if (nome === "dd") { abrirLista(); return; }
    if (nome.indexOf("os:") === 0) { st.sel.os = nome.slice(3); abrirLista(false); render(); return; }
    if (nome === "fluxo") { configurarFluxo(); return; }
    if (nome === "nuvem") {
      if (st.carregando || !st.sel.os) return;
      st.carregando = true;
      try { progresso("Pedindo ao agente da nuvem o book de " + st.sel.os + "…"); await pedirAoAgente(st.sel.os, "aba6", mesAtivo()); progresso("☁ Pedido enviado. O agente gera e grava o book de " + st.sel.os + " em alguns minutos; depois é só abrir esta aba de novo."); }
      catch (e) { progresso("⚠ " + (e.message || e)); }
      finally { st.carregando = false; }
      return;
    }
    if (nome === "gerar") {
      if (st.carregando) return;
      st.carregando = true;
      try { await gerarOS({}); progresso(""); toast("✅ Book gravado."); }
      catch (e) { progresso("⚠ " + (e.message || e)); }
      finally { st.carregando = false; render(); }
    }
  }

  window.BOOK = { telaAnual: telaAnual, gerarResumoAnual: gerarResumoAnual, _anGravar: anGravar, _renderAnual: renderAnual, _promptAnual: promptAnual, _conferirAnual: conferirAnual, _gerarAnual: gerarAnual, anoAtualEmpresa: anoAtualEmpresa, _gesCalc: gesCalc, _gesSecoes: gesSecoes, _gesAnexar: gesAnexar, _htmlConselho: function (ano, d) { _cons = { ano: ano, p: Promise.resolve(), d: d, erro: "" }; return htmlConselho(ano); }, _lerDir: lerDirAgente, lerGestoresCTT: lerGestoresCTT, render: render, acao: acao, gerarOS: gerarOS, lerNivel: lerNivel, _promptOS: promptOS, _coletarOS: coletarOS, _montarSeries: montarSeries, _renderBookOS: renderBookOS, _renderRelatorioOS: renderRelatorioOS, _analisarCustos: analisarCustos, _montarFin: montarFin, _conferirProjecao: conferirProjecao, gerarGrupo: gerarGrupo, listarGrupos: listarGrupos, listarGruposMes: listarGruposMes, elegMesSet: elegMesSet, elegiveisMes: elegiveisMes, gerarDiretoria: gerarDiretoria, _montarDiretoria: montarDiretoria, _promptEmpresa: promptEmpresa, _renderRelatorioDir: renderRelatorioDir, _imprimirDir: imprimirDir, _imprimirRel: imprimirRel, _agregarGrupo: agregarGrupo, _promptGrupo: promptGrupo, _renderRelatorioGrupo: renderRelatorioGrupo, _renderPauta: renderPauta, _gruposLiberados: gruposLiberados, _nivelLiberado: nivelLiberado, _osPermitidas: osPermitidas, _montarPauta: montarPauta, _resumoRpcoOS: resumoRpcoOS, _resumoLinhas: resumoLinhas, _resumoHTML: resumoHTML, _resumoBase: resumoBase, _lerRpco: lerRpco, _gravarRpco: gravarRpco, _resumoOS: resumoOS, conferirAba1: conferirAba1, _divergenciasAba1: divergenciasAba1, _aplicarAba1: aplicarAba1, _avisoAba1: avisoAba1 };
})();
