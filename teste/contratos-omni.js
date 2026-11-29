/* 📑 Contratos e apólices (2.31.0, ficha docs/specs/contratos.md), em 390 px, Senhas da casa abertas. Só valores de mentira.
   K1 (a lista, o cadastro e a edição):
     K1a CA-1  junta o que já existe sem copiar: o seguro do carro, o plano de saúde de uma pessoa e a garantia estendida aparecem,
               com a vigência; nada é gravado na coleção contratos; tocar leva à tela de origem
     K1b CA-2  "＋ Novo": um seguro de vida; o número e o valor ficam trancados nas Senhas da casa (nunca no registro do contrato)
     K1c RN-11 coberturas e corretor só para chefe e responsável (no item trancado); o membro vê nome, empresa, vigência e telefones
     K1d CA-13 editar qualquer campo depois
     K1e RN-13 fica dentro de Documentos ("📑 Contratos"), sem item novo no ☰
     K1f CA-7  interruptor "documentos.contratos" desligado: a parte some
     K1g CA-9  EN
   K2 (estado, encerrar, arquivados, venceu, avisos, busca, item de outra tela):
     K2a CA-10 encerrar com data e motivo · K2b RN-15 Arquivados com busca · K2c desarquivar · K2d CA-11 "Venceu: renovou ou encerrou?"
     K2e CA-3 avisos 30/7 dias (🔔 e Agenda) · K2f CA-12 🔍 acha o arquivado · K2g RN-17 encerrar item de outra tela · K2h EN
   K3 (o leitor): K3a CA-4 modelo SUSEP no aparelho · K3b mascarar · K3c IA só se faltar, mascarada · K3d conferir e salvar ("Guardar" desmarcado)
     K3e CA-5 apólice de carro atualiza a ficha e arquiva a anterior · K3f RN-9/CA-7 botão e destino na 📬 caixa
   K4: a ajuda (manual) e o ❓
   Uso: node teste/rodar.js */
const { criarConferir, abrirApp, iniciar, terminar } = require('./_base');
const { falhas, conferir } = criarConferir();
const NUM = 'AP-000-MENTIRA-77', VALOR = '1234,56';

(async () => {
  const browser = await iniciar();
  console.log('\n[celular, Senhas da casa abertas]');
  const { p, lixo } = await abrirApp(browser, 'celular', { semEntrar: true });
  await p.evaluate(() => ACT['gate.local']());
  await p.waitForSelector('#fn', { timeout: 10000 });
  await p.fill('#fn', 'Família Teste'); await p.fill('#mn', 'Pessoa Teste'); await p.click('#go');
  await p.waitForFunction(() => S.booted, null, { timeout: 15000 });
  await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (e) {} }));
  const ids = await p.evaluate(async () => {
    await Vault.setup('senha-de-mentira-123'); AOne.save({ hello: 1, tips: { docs: 1, contratos: 1, house: 1, cars: 1, garantias: 1 } });
    const c = await DB.put('places', { kind: 'veiculo', parent: '', name: 'Carro Exemplo', carro: { marca: 'Marca', modelo: 'Modelo' }, seguro: { seguradora: 'Seguradora Exemplo', inicio: '2026-01-10', fim: addDays(today(), 40), assist: 'Guincho: 0800 000 0000' } });
    const pid = S.meId;
    await DB.put('health', { id: pid, allergies: [], meds: [], plan: { operator: 'Plano Exemplo', valid: addDays(today(), 200) }, vis: 'familia' });
    const t = await DB.put('things', { name: 'Geladeira Exemplo', garantia: { v: 1, estendida: { tem: 'sim', seguradora: 'Garantia Exemplo', inicio: '2026-02-01', fim: addDays(today(), 300) } } });
    return { car: c.id, pid, thing: t.id };
  });
  const abrir = () => p.evaluate(() => { location.hash = '#/docs/contratos'; }).then(() => p.waitForTimeout(600));
  const texto = () => p.evaluate(() => document.querySelector('#screen').innerText);

  /* ---------- K1e: dentro de Documentos ---------- */
  console.log('\n— K1e: onde fica');
  await abrir();
  const k1e = await p.evaluate(() => ({ rota: S.route.tab + '/' + S.route.sub, seg: [...document.querySelectorAll('#screen .seg button, #screen [data-act="docs.parte"]')].map((b) => b.textContent.trim()).join(' | '), menu: DRAWER_GROUPS().some((g) => g.tabs.includes('contratos')) }));
  conferir(k1e.rota === 'docs/contratos' && /Contratos/.test(k1e.seg) && /Documentos/.test(k1e.seg) && !k1e.menu, 'K1e. Documentos tem a parte "📑 Contratos" (e "🗂️ Documentos"), sem item novo no ☰ (' + JSON.stringify(k1e) + ')');

  /* ---------- K1a: junta o que já existe ---------- */
  console.log('\n— K1a: junta o que já existe');
  let t = await texto();
  conferir(/Seguradora Exemplo/.test(t) && /Carro Exemplo/.test(t), 'K1a. o seguro do carro aparece (seguradora e carro)');
  conferir(/Plano Exemplo/.test(t), 'K1a. o plano de saúde aparece');
  conferir(/Garantia Exemplo/.test(t) && /Geladeira Exemplo/.test(t), 'K1a. a garantia estendida aparece');
  conferir(await p.evaluate(() => DB.raw('contratos').length) === 0, 'K1a. nada foi copiado para a coleção contratos');
  conferir(/Vencem logo/i.test(t) && /40 dias|em 40/.test(t), 'K1a. o seguro do carro que vence em 40 dias aparece em "Vencem logo"');
  await p.evaluate((id) => { const b = document.querySelector('#screen [data-act="ctr.ir"][data-fonte="carro"][data-id="' + id + '"]'); if (b) b.click(); }, ids.car); await p.waitForTimeout(500);
  conferir(await p.evaluate((id) => S.route.tab === 'cars' && S.route.arg === id, ids.car), 'K1a. tocar no seguro do carro leva à ficha do carro');

  /* ---------- K1b: novo seguro de vida ---------- */
  console.log('\n— K1b: novo');
  await abrir();
  await p.evaluate(() => { ACT['ctr.novo']({}); });
  await p.waitForSelector('dialog[open] [name="nome"]', { timeout: 6000 });
  await p.selectOption('dialog[open] [name="tipo"]', 'seguro_vida');
  await p.fill('dialog[open] [name="nome"]', 'Seguro de vida Exemplo');
  await p.fill('dialog[open] [name="empresa"]', 'Vida Exemplo S.A.');
  await p.fill('dialog[open] [name="inicio"]', '2026-03-01');
  await p.fill('dialog[open] [name="fim"]', '2027-03-01');
  await p.fill('dialog[open] [name="telefones"]', 'Central: 0800 111 2222');
  await p.fill('dialog[open] [name="_sec.number"]', NUM);
  await p.fill('dialog[open] [name="_sec.valor"]', VALOR);
  await p.fill('dialog[open] [name="_sec.coberturas"]', 'Morte: 100.000\nInvalidez: 50.000');
  await p.fill('dialog[open] [name="_sec.corretorNome"]', 'Corretora Exemplo');
  await p.click('dialog[open] [data-ok]'); await p.waitForTimeout(700);
  const k1b = await p.evaluate(async () => {
    const c = DB.raw('contratos').find((x) => x.nome === 'Seguro de vida Exemplo');
    const v = c && c.vaultId ? DB.col('vault').get(c.vaultId) : null;
    const o = v ? await Vault.decObj(v.enc) : null;
    return { c, v: !!v, vis: v && v.vis, o };
  });
  conferir(!!k1b.c && k1b.c.tipo === 'seguro_vida' && k1b.c.empresa === 'Vida Exemplo S.A.' && k1b.c.fim === '2027-03-01' && k1b.c.estado === 'ativo', 'K1b. o contrato novo é gravado, ativo, com tipo, empresa e vigência');
  conferir(!!k1b.c && !JSON.stringify(k1b.c).includes(NUM) && !JSON.stringify(k1b.c).includes('1234') && !JSON.stringify(k1b.c).includes('Morte') && !JSON.stringify(k1b.c).includes('Corretora'), 'K1b. número, valor, coberturas e corretor NÃO ficam no registro do contrato');
  conferir(k1b.v && k1b.vis === 'restrito' && k1b.o && k1b.o.number === NUM && /1234/.test(k1b.o.valor) && /Morte/.test(k1b.o.coberturas) && k1b.o.corretorNome === 'Corretora Exemplo', 'K1b. ficam trancados num item das Senhas da casa (restrito)');
  t = await texto();
  conferir(/Seguro de vida Exemplo/.test(t) && /Vida Exemplo/.test(t), 'K1b. aparece na lista');

  /* ---------- K1c: o que o responsável e o membro veem ---------- */
  console.log('\n— K1c: quem vê');
  const cid = k1b.c && k1b.c.id;
  await p.evaluate((id) => ACT['ctr.ver']({ id }), cid); await p.waitForTimeout(600);
  const fichaR = await p.evaluate(() => (document.querySelector('dialog[open]') || {}).innerText || '');
  conferir(/Morte/.test(fichaR) && /Corretora Exemplo/.test(fichaR) && fichaR.includes(NUM) && /0800 111 2222/.test(fichaR), 'K1c. o responsável vê coberturas, corretor, número e telefones');
  await p.evaluate(() => document.querySelectorAll('dialog[open] [data-x]').forEach((b) => b.click())); await p.waitForTimeout(300);
  const fichaM = await p.evaluate(async (id) => {
    const r0 = S.role; S.role = 'membro';
    try { ACT['ctr.ver']({ id }); await new Promise((r) => setTimeout(r, 600)); return { t: (document.querySelector('dialog[open]') || {}).innerText || '', editar: !!document.querySelector('dialog[open] [data-act="ctr.editar"]'), novo: (() => { const d = document.createElement('div'); d.innerHTML = Contratos.view(); return !!d.querySelector('[data-act="ctr.novo"]'); })() }; }
    finally { document.querySelectorAll('dialog[open] [data-x]').forEach((b) => b.click()); S.role = r0; }
  }, cid);
  conferir(/Seguro de vida Exemplo/.test(fichaM.t) && /Vida Exemplo/.test(fichaM.t) && /0800 111 2222/.test(fichaM.t), 'K1c. o membro vê nome, empresa, vigência e telefones');
  conferir(!/Morte/.test(fichaM.t) && !/Corretora Exemplo/.test(fichaM.t) && !fichaM.t.includes(NUM), 'K1c. o membro não vê coberturas, corretor nem número');
  conferir(!fichaM.editar && !fichaM.novo, 'K1c. o membro não cadastra nem edita');

  /* ---------- K1d: editar ---------- */
  console.log('\n— K1d: editar');
  await p.evaluate((id) => ACT['ctr.editar']({ id }), cid);
  await p.waitForSelector('dialog[open] [name="nome"]', { timeout: 6000 });
  const pre = await p.evaluate(() => ({ num: document.querySelector('dialog[open] [name="_sec.number"]').value, cob: document.querySelector('dialog[open] [name="_sec.coberturas"]').value }));
  conferir(pre.num === NUM && /Morte/.test(pre.cob), 'K1d. a edição abre com tudo preenchido (também o que está trancado)');
  await p.fill('dialog[open] [name="fim"]', '2028-03-01'); await p.fill('dialog[open] [name="_sec.corretorTel"]', '11 90000-0000');
  await p.click('dialog[open] [data-ok]'); await p.waitForTimeout(700);
  const k1d = await p.evaluate(async (id) => { const c = DB.get('contratos', id); const o = await Vault.decObj(DB.col('vault').get(c.vaultId).enc); return { fim: c.fim, tel: o.corretorTel, num: o.number, n: DB.raw('contratos').length }; }, cid);
  conferir(k1d.fim === '2028-03-01' && k1d.tel === '11 90000-0000' && k1d.num === NUM && k1d.n === 1, 'K1d. editou a vigência e o corretor; o resto ficou; nenhum item a mais');

  /* ---------- K1f: interruptor ---------- */
  console.log('\n— K1f: interruptor');
  const k1f = await p.evaluate(() => {
    const r0 = window.SolverRecursos; window.SolverRecursos = { ligado: (id) => id !== 'documentos.contratos' };
    try {
      S.route = { tab: 'docs', sub: null, arg: null }; render();
      const seg = !!document.querySelector('#screen [data-sub="contratos"], #screen [data-act="docs.parte"][data-p="contratos"]'), lista = /Documentos da família/.test(document.querySelector('#screen').innerText);
      S.route = { tab: 'docs', sub: 'contratos', arg: null }; render();
      const t = document.querySelector('#screen').innerText;
      return { seg, lista, ok: Rec.ok('docs', 'contratos'), docs: Rec.ok('docs'), off: /desligada/i.test(t) && !/Seguradora Exemplo/.test(t) };
    }
    finally { window.SolverRecursos = r0; }
  });
  conferir(!k1f.seg && k1f.lista && !k1f.ok && k1f.docs && k1f.off, 'K1f. "documentos.contratos" desligado: a parte some, Documentos continua e o endereço #/docs/contratos diz "desligada" (' + JSON.stringify(k1f) + ')');

  /* ======================= K2: estado, encerrar, arquivados, venceu, avisos, busca ======================= */
  const dlg = (sel) => p.waitForSelector('dialog[open] ' + sel, { timeout: 6000 });
  const okDlg = () => p.click('dialog[open] [data-ok]').then(() => p.waitForTimeout(600));
  const sim = () => p.waitForSelector('dialog[open] [data-yes]', { timeout: 6000 }).then(() => p.click('dialog[open] [data-yes]')).then(() => p.waitForTimeout(600));
  const nao = () => p.waitForSelector('dialog[open] [data-no]', { timeout: 6000 }).then(() => p.click('dialog[open] [data-no]')).then(() => p.waitForTimeout(600));
  const hoje = await p.evaluate(() => today());

  /* ---------- K2a CA-10: encerrar hoje, "cancelei" ---------- */
  console.log('\n— K2a: encerrar');
  await abrir();
  await p.evaluate((id) => { ACT['ctr.ver']({ id }); }, cid); await p.waitForTimeout(500);
  conferir(await p.evaluate(() => !!document.querySelector('dialog[open] [data-act="ctr.encerrar"]')), 'K2a. a ficha de um contrato ativo tem "🗄 Encerrar"');
  await p.click('dialog[open] [data-act="ctr.encerrar"]');
  await dlg('[name="em"]');
  const pre2 = await p.evaluate(() => ({ em: document.querySelector('dialog[open] [name="em"]').value, opts: [...document.querySelectorAll('dialog[open] [name="como"] option')].map((o) => o.value).join(',') }));
  conferir(pre2.em === hoje && pre2.opts === 'venceu,cancelei,empresa,distrato,quitado,trocado,outro', 'K2a. pede a data (hoje, dá para mudar) e como terminou (venceu, cancelei, a empresa cancelou, distrato, quitado, trocado, outro) (' + JSON.stringify(pre2) + ')');
  await p.selectOption('dialog[open] [name="como"]', 'cancelei');
  await p.fill('dialog[open] [name="obs"]', 'Motivo de mentira');
  await okDlg();
  const k2a = await p.evaluate((id) => { const c = DB.get('contratos', id); const d = document.createElement('div'); d.innerHTML = Contratos.view(); return { c, lista: d.innerText, marcos: Contratos.marcos(today()).length }; }, cid);
  conferir(k2a.c.estado === 'encerrado' && k2a.c.encerrado.em === hoje && k2a.c.encerrado.como === 'cancelei' && k2a.c.encerrado.obs === 'Motivo de mentira', 'K2a. fica encerrado, com a data, o motivo e a observação');
  conferir(k2a.c.hist.slice(-1)[0].acao === 'encerrou' && k2a.c.hist[0].acao === 'criou', 'K2a. o histórico guarda o "criou" e o "encerrou"');
  conferir(!/Seguro de vida Exemplo/.test(k2a.lista) && /Arquivados \(1\)/.test(k2a.lista), 'K2a. sai da lista principal; aparece "🗄 Arquivados (1)"');
  conferir(await p.evaluate(() => DB.col('vault').has(DB.raw('contratos')[0].vaultId)), 'K2a. nada foi apagado (o item trancado continua)');

  /* ---------- K2b RN-15: Arquivados com busca ---------- */
  console.log('\n— K2b: arquivados');
  await p.evaluate(() => { location.hash = '#/docs/contratos/arquivados'; }); await p.waitForTimeout(600);
  t = await texto();
  conferir(/Seguro de vida Exemplo/.test(t) && /Cancelei/.test(t) && t.includes(await p.evaluate(() => fmtDate(today()))), 'K2b. nos Arquivados, com a data e "Cancelei"');
  await p.fill('#ctrq', 'nadaassim'); await p.waitForTimeout(700);
  conferir(/Nada encontrado/.test(await texto()), 'K2b. a busca sem resultado diz "Nada encontrado"');
  await p.fill('#ctrq', 'vida exemplo'); await p.waitForTimeout(700);
  conferir(/Seguro de vida Exemplo/.test(await texto()), 'K2b. a busca acha pelo nome ou pela empresa');
  await p.fill('#ctrq', 'cancelei'); await p.waitForTimeout(700);
  conferir(/Seguro de vida Exemplo/.test(await texto()), 'K2b. a busca acha pelo motivo');
  await p.fill('#ctrq', ''); await p.waitForTimeout(500);

  /* ---------- K2f CA-12: 🔍 busca do app acha o arquivado ---------- */
  const k2f = await p.evaluate(() => Search.sources().filter((x) => /Seguro de vida Exemplo/.test(x.t)).map((x) => x.t));
  conferir(k2f.length === 1 && /arquivado/.test(k2f[0]), 'K2f. a 🔍 busca do app acha o contrato, marcado "arquivado" (' + JSON.stringify(k2f) + ')');

  /* ---------- K2c: desarquivar ---------- */
  console.log('\n— K2c: desarquivar');
  await p.evaluate((id) => { ACT['ctr.ver']({ id }); }, cid); await p.waitForTimeout(500);
  const fichaA = await p.evaluate(() => ({ t: (document.querySelector('dialog[open]') || {}).innerText || '', des: !!document.querySelector('dialog[open] [data-act="ctr.desarquivar"]'), enc: !!document.querySelector('dialog[open] [data-act="ctr.encerrar"]') }));
  conferir(/Encerrado/.test(fichaA.t) && /Cancelei/.test(fichaA.t) && fichaA.des && !fichaA.enc, 'K2c. a ficha do arquivado mostra o encerramento e "↩️ Desarquivar"');
  conferir(/Histórico/.test(fichaA.t), 'K2c. a ficha tem o histórico');
  await p.click('dialog[open] [data-act="ctr.desarquivar"]'); await p.waitForTimeout(700);
  const k2c = await p.evaluate((id) => DB.get('contratos', id), cid);
  conferir(k2c.estado === 'ativo' && !k2c.encerrado && k2c.hist.slice(-1)[0].acao === 'desarquivou' && k2c.hist.length === 3, 'K2c. voltou ao ativo; o histórico ganhou "desarquivou"');
  await abrir();
  conferir(/Seguro de vida Exemplo/.test(await texto()), 'K2c. está de novo na lista');

  /* ---------- K2d CA-11: venceu: renovou ou encerrou? ---------- */
  console.log('\n— K2d: venceu');
  const vid = await p.evaluate(async () => (await DB.put('contratos', { tipo: 'aluguel', nome: 'Aluguel Exemplo', empresa: 'Imobiliária Exemplo', inicio: addDays(today(), -368), fim: addDays(today(), -3), renova: 'nao', estado: 'ativo', vis: 'familia', hist: [] })).id);
  await abrir();
  t = await texto();
  conferir(/Venceu: renovou ou encerrou\?/.test(t) && /Aluguel Exemplo/.test(t), 'K2d. o contrato vencido aparece em "Venceu: renovou ou encerrou?"');
  conferir(await p.evaluate((id) => DB.get('contratos', id).estado === 'ativo', vid), 'K2d. não se arquiva sozinho');
  await p.click('#screen [data-act="ctr.renovou"][data-id="' + vid + '"]');
  await dlg('[name="fim"]');
  const preR = await p.evaluate(() => ({ ini: document.querySelector('dialog[open] [name="inicio"]').value, fim: document.querySelector('dialog[open] [name="fim"]').value }));
  const esp = await p.evaluate(() => ({ ini: addDays(today(), -2), fim: addDays(addDays(today(), -2), 364) }));
  conferir(preR.ini === esp.ini && preR.fim === esp.fim, 'K2d. "Renovou" sugere a nova vigência (do dia seguinte ao fim, por um ano) (' + JSON.stringify(preR) + ')');
  await okDlg();
  const k2d = await p.evaluate((id) => DB.get('contratos', id), vid);
  conferir(k2d.fim === esp.fim && k2d.estado === 'ativo' && k2d.hist.slice(-1)[0].acao === 'renovou' && k2d.hist.slice(-1)[0].ate === await p.evaluate(() => addDays(today(), -3)), 'K2d. a vigência foi renovada e o histórico guarda o "renovou"');
  conferir(!/Venceu: renovou/.test(await texto()), 'K2d. saiu de "Venceu: renovou ou encerrou?"');
  await p.evaluate((id) => DB.put('contratos', Object.assign({}, DB.get('contratos', id), { fim: addDays(today(), -1) })), vid); await abrir();
  await p.click('#screen [data-act="ctr.encerrar"][data-id="' + vid + '"]');
  await dlg('[name="em"]');
  const preE = await p.evaluate(() => ({ em: document.querySelector('dialog[open] [name="em"]').value, como: document.querySelector('dialog[open] [name="como"]').value }));
  conferir(preE.em === await p.evaluate(() => addDays(today(), -1)) && preE.como === 'venceu', 'K2d. "Encerrou" de um vencido sugere a data do fim e "Venceu"');
  await okDlg();
  conferir(await p.evaluate((id) => DB.get('contratos', id).estado === 'encerrado', vid), 'K2d. encerrou');

  /* ---------- K2e CA-3: avisos 30 e 7 dias, 🔔 e Agenda ---------- */
  console.log('\n— K2e: avisos');
  const ae = await p.evaluate(async () => {
    const a = await DB.put('contratos', { tipo: 'servico', nome: 'Serviço Exemplo', fim: addDays(today(), 20), renova: 'sim', estado: 'ativo', vis: 'familia' });
    const b = await DB.put('contratos', { tipo: 'outro', nome: 'Outro Exemplo', fim: addDays(today(), 5), renova: 'nao', estado: 'ativo', vis: 'familia' });
    const c = await DB.put('contratos', { tipo: 'outro', nome: 'Longe Exemplo', fim: addDays(today(), 45), estado: 'ativo', vis: 'familia' });
    const d = await DB.put('contratos', { tipo: 'outro', nome: 'Encerrado Exemplo', fim: addDays(today(), 6), estado: 'encerrado', encerrado: { em: today(), como: 'outro' }, vis: 'familia' });
    const m = Contratos.marcos(today()), al = Alerts.list().filter((x) => x.ic === '📑').map((x) => x.t), ag = Agenda.occurrences(today(), addDays(today(), 60), { extras: true }).filter((o) => /^ctr-/.test(o.id)).map((o) => o.title);
    const r0 = S.role; S.role = 'membro'; const mm = Contratos.marcos(today()).length; S.role = r0;
    return { m: m.map((x) => x.nome + ':' + x.marco + ':' + x.txt), al, ag, mm };
  });
  conferir(ae.m.length === 2 && ae.m.some((x) => /^Serviço Exemplo:30:.*confira a renovação/.test(x)) && ae.m.some((x) => /^Outro Exemplo:7:/.test(x)), 'K2e. aviso de 30 dias (renova sozinho: "confira a renovação") e de 7 dias; nada para o que está longe ou encerrado (' + JSON.stringify(ae.m) + ')');
  conferir(ae.al.length === 2, 'K2e. os dois avisos aparecem no 🔔 (' + JSON.stringify(ae.al) + ')');
  conferir(ae.ag.some((x) => /Serviço Exemplo/.test(x)) && ae.ag.some((x) => /Longe Exemplo/.test(x)) && !ae.ag.some((x) => /Encerrado Exemplo/.test(x)), 'K2e. o fim aparece na Agenda (menos o encerrado) (' + JSON.stringify(ae.ag) + ')');
  conferir(ae.mm === 0, 'K2e. membro da família não recebe os avisos (só chefe e responsável)');

  /* ---------- K2g RN-17: encerrar um item de outra tela ---------- */
  console.log('\n— K2g: item de outra tela');
  await abrir();
  await p.click('#screen [data-act="ctr.encerrar"][data-fonte="saude"]');
  await dlg('[name="em"]'); await p.selectOption('dialog[open] [name="como"]', 'trocado'); await okDlg();
  await nao();
  const k2g1 = await p.evaluate((pid) => { const c = DB.raw('contratos').find((x) => x.origem === 'saude:' + pid); const d = document.createElement('div'); d.innerHTML = Contratos.view(); return { c, plano: (DB.get('health', pid).plan || {}).operator, lista: d.innerText }; }, ids.pid);
  conferir(!!k2g1.c && k2g1.c.estado === 'encerrado' && k2g1.c.tipo === 'plano_saude' && k2g1.c.empresa === 'Plano Exemplo' && k2g1.c.encerrado.como === 'trocado', 'K2g. o plano de saúde ganhou uma cópia encerrada nos Arquivados');
  conferir(k2g1.plano === 'Plano Exemplo' && !/Plano Exemplo/.test(k2g1.lista), 'K2g. "não tirar": o plano fica na Saúde, mas sai da lista de ativos');
  await p.click('#screen [data-act="ctr.encerrar"][data-fonte="carro"][data-id="' + ids.car + '"]');
  await dlg('[name="em"]'); await p.selectOption('dialog[open] [name="como"]', 'cancelei'); await okDlg();
  await sim();
  const k2g2 = await p.evaluate(async (id) => { const c = DB.raw('contratos').find((x) => x.origem === 'carro:' + id); const o = c && c.vaultId ? await Vault.decObj(DB.col('vault').get(c.vaultId).enc) : null; return { c, o, seguro: DB.get('places', id).seguro || null, fora: Contratos.deFora().some((x) => x.fonte === 'carro') }; }, ids.car);
  conferir(!!k2g2.c && k2g2.c.tipo === 'seguro_carro' && k2g2.c.empresa === 'Seguradora Exemplo' && /Guincho/.test(k2g2.c.telefones) && k2g2.c.estado === 'encerrado', 'K2g. o seguro do carro ganhou uma cópia encerrada (seguradora, vigência e assistência)');
  conferir(!k2g2.seguro && !k2g2.fora, 'K2g. "tirar de lá": o seguro saiu da ficha do carro');
  await p.evaluate(() => { location.hash = '#/docs/contratos/arquivados'; }); await p.waitForTimeout(600);
  t = await texto();
  conferir(/Seguro do carro/.test(t) && /Plano de saúde/.test(t), 'K2g. os dois aparecem nos Arquivados');
  conferir(await p.evaluate(() => { const r0 = S.role; S.role = 'membro'; const d = document.createElement('div'); d.innerHTML = Contratos.view(); S.role = r0; return !d.querySelector('[data-act="ctr.encerrar"], [data-act="ctr.renovou"]'); }), 'K2g. membro da família não vê "Encerrar" nem "Renovou"');

  /* ---------- K2h: EN ---------- */
  await p.evaluate(() => setLang('en')); await p.waitForTimeout(400);
  conferir(/Archived contracts/.test(await texto()), 'K2h. EN: "Archived contracts"');
  await p.evaluate(() => setLang('pt'));

  /* ======================= K3: o leitor de apólice (modelo SUSEP, textos de mentira) ======================= */
  const AUTO = ['SEGURADORA EXEMPLO SEGUROS S.A. - CNPJ 00.000.000/0001-00', 'APÓLICE DE SEGURO AUTOMÓVEL', 'Apólice nº 0531.77.000123-4', 'Segurado: FULANO DE MENTIRA', 'CPF: 123.456.789-09',
    'Veículo: Modelo Exemplo 1.0 Placa: ABC1D23 Chassi: 9BWZZZ377VT004251', 'Vigência: das 24h de 10/01/2026 às 24h de 10/01/2027', 'Coberturas', 'Casco (colisão, incêndio e roubo): 100% da tabela FIPE',
    'Danos materiais a terceiros: R$ 100.000,00', 'Danos corporais a terceiros: R$ 100.000,00', 'Franquia básica: R$ 3.500,00', 'Prêmio total: R$ 2.345,67', 'Forma de pagamento: 10 x R$ 234,57',
    'Corretor: Corretora Exemplo Ltda - SUSEP 12345', 'Tel (11) 3333-4444 corretora@exemplo.com.br', 'Assistência 24h: 0800 123 4567', 'Sinistro: 0800 765 4321'].join('\n');
  const VIDA = ['VIDA EXEMPLO SEGUROS S.A.', 'SEGURO DE VIDA INDIVIDUAL', 'Apólice nº 7700.12.345678', 'Segurado: BELTRANO DE MENTIRA', 'Vigência: 01/02/2026 a 01/02/2027', 'Coberturas',
    'Morte: R$ 200.000,00', 'Invalidez permanente por acidente: R$ 100.000,00', 'Prêmio total: R$ 1.200,00', 'Central de atendimento: 0800 555 1234'].join('\n');

  console.log('\n— K3a: o leitor do aparelho');
  const k3a = await p.evaluate((t) => Contratos.local(t), AUTO);
  conferir(k3a.tipo === 'seguro_carro' && k3a.empresa === 'SEGURADORA EXEMPLO SEGUROS S.A.', 'K3a. tipo (seguro de carro) e seguradora (' + k3a.tipo + ' | ' + k3a.empresa + ')');
  conferir(k3a.inicio === '2026-01-11' && k3a.fim === '2027-01-10', 'K3a. vigência "das 24h de X": começa no dia seguinte (' + k3a.inicio + ' → ' + k3a.fim + ')');
  conferir(k3a.sec.number === '0531.77.000123-4' && k3a.sec.valor === 'R$ 2.345,67' && k3a.sec.parcelas === '10 x R$ 234,57', 'K3a. número, prêmio e parcelas (' + JSON.stringify([k3a.sec.number, k3a.sec.valor, k3a.sec.parcelas]) + ')');
  conferir(/Casco/.test(k3a.sec.coberturas) && /Danos materiais/.test(k3a.sec.coberturas) && /Franquia: R\$ 3\.500,00/.test(k3a.sec.coberturas) && k3a.franquia === '3.500,00' && !/Prêmio/.test(k3a.sec.coberturas), 'K3a. coberturas e franquia (' + JSON.stringify(k3a.sec.coberturas) + ')');
  conferir(k3a.sec.corretorNome === 'Corretora Exemplo Ltda' && k3a.sec.corretorTel === '(11) 3333-4444' && k3a.sec.corretorEmail === 'corretora@exemplo.com.br', 'K3a. corretor: nome, telefone e e-mail (' + JSON.stringify([k3a.sec.corretorNome, k3a.sec.corretorTel, k3a.sec.corretorEmail]) + ')');
  conferir(k3a.telefones === 'Assistência 24h: 0800 123 4567\nSinistro: 0800 765 4321', 'K3a. telefones de assistência e sinistro, sem o do corretor (' + JSON.stringify(k3a.telefones) + ')');
  const k3a2 = await p.evaluate((t) => Contratos.local(t), VIDA);
  conferir(k3a2.tipo === 'seguro_vida' && k3a2.empresa === 'VIDA EXEMPLO SEGUROS S.A.' && k3a2.inicio === '2026-02-01' && k3a2.fim === '2027-02-01' && /Morte/.test(k3a2.sec.coberturas) && k3a2.telefones === 'Central de atendimento: 0800 555 1234', 'K3a. seguro de vida: tipo, seguradora, vigência sem "24h", coberturas e central (' + JSON.stringify(k3a2) + ')');

  console.log('\n— K3b: mascarar');
  const k3b = await p.evaluate((t) => Contratos.mascarar(t), AUTO);
  conferir(!/123\.456\.789-09/.test(k3b) && !/ABC1D23/.test(k3b) && !/9BWZZZ377VT004251/.test(k3b) && !/FULANO/.test(k3b), 'K3b. para a IA, sem CPF, placa, chassi e o nome do segurado');
  conferir(/SEGURADORA EXEMPLO/.test(k3b) && /Danos materiais/.test(k3b), 'K3b. a seguradora e as coberturas ficam');

  console.log('\n— K3c: a IA só quando falta algo');
  const k3c = await p.evaluate(async (a) => {
    const o = { on: AI.on, ask0: AI.ask0, can: Net.canAI, ocr: OCR.read }; window.__iaPr = [];
    AI.on = () => true; Net.canAI = () => true; AI.ask0 = async (pr) => { window.__iaPr.push(pr); return { tipo: 'seguro_vida', seguradora: 'IA Exemplo', inicio: '2026-05-01', fim: '2027-05-01', coberturas: ['Morte: R$ 50.000,00'], corretor: { nome: 'Corretor IA', tel: '(11) 4444-5555', email: 'x@y.com' }, assistencia: [{ nome: 'Central', tel: '0800 111 0000' }] }; };
    const fot = new File([new Uint8Array([1, 2, 3])], 'apolice.jpg', { type: 'image/jpeg' }), nada = () => {};
    try {
      OCR.read = async () => a.auto; const cheio = await Contratos._lerUm(fot, nada, nada); const n1 = window.__iaPr.length;
      OCR.read = async () => 'Apólice nº 9988776655\nSegurado: CICRANO DE MENTIRA CPF 987.654.321-00\nPlaca: XYZ9A87\nSeguro de vida em grupo'; const fraco = await Contratos._lerUm(fot, nada, nada);
      return { n1, n2: window.__iaPr.length, pr: window.__iaPr.slice(-1)[0] || '', cheio, fraco };
    } finally { AI.on = o.on; AI.ask0 = o.ask0; Net.canAI = o.can; OCR.read = o.ocr; }
  }, { auto: AUTO });
  conferir(k3c.n1 === 0 && k3c.cheio.empresa === 'SEGURADORA EXEMPLO SEGUROS S.A.' && !k3c.cheio.daIA.length, 'K3c. leitura completa no aparelho: a IA NÃO é chamada');
  conferir(k3c.n2 === 1 && !/987\.654\.321-00/.test(k3c.pr) && !/XYZ9A87/.test(k3c.pr) && !/CICRANO/.test(k3c.pr), 'K3c. faltou algo: a IA completa, com o texto mascarado (sem CPF, placa e nome)');
  conferir(k3c.fraco.empresa === 'IA Exemplo' && k3c.fraco.fim === '2027-05-01' && /Morte/.test(k3c.fraco.sec.coberturas) && k3c.fraco.sec.number === '9988776655' && k3c.fraco.daIA.includes('fim'), 'K3c. o que faltou vem da IA (marcado); o número só do aparelho');

  console.log('\n— K3d: conferir e salvar (seguro de vida)');
  const n3d = await p.evaluate(() => DB.raw('contratos').length);
  await p.evaluate((t) => { window.__k3f = new File([new TextEncoder().encode('%PDF-1.4 de mentira')], 'apolice-vida.pdf', { type: 'application/pdf' }); Contratos.conferir({ f: window.__k3f, lido: Contratos.local(t), guardar: false }, 0, 1).then((x) => { window.__k3d = x; }); }, VIDA);
  await dlg('[name="nome"]');
  const pre3 = await p.evaluate(() => { const q = (n) => document.querySelector('dialog[open] [name="' + n + '"]'); return { nome: q('nome').value, empresa: q('empresa').value, fim: q('fim').value, num: q('_sec.number').value, cob: q('_sec.coberturas').value, guardar: q('_guardar').checked, carro: !!q('_carro') }; });
  conferir(pre3.empresa === 'VIDA EXEMPLO SEGUROS S.A.' && pre3.fim === '2027-02-01' && pre3.num === '7700.12.345678' && /Morte/.test(pre3.cob) && /Seguro de vida/.test(pre3.nome), 'K3d. a conferência abre preenchida (também o que fica trancado) (' + JSON.stringify(pre3) + ')');
  conferir(pre3.guardar === false && !pre3.carro, 'K3d. "Guardar este arquivo" vem desmarcado; seguro de vida não pergunta carro');
  conferir(await p.evaluate((n) => DB.raw('contratos').length === n, n3d), 'K3d. antes do Salvar nada é gravado');
  await okDlg();
  const k3d = await p.evaluate(async () => { const c = DB.raw('contratos').find((x) => x.empresa === 'VIDA EXEMPLO SEGUROS S.A.'); const o = c && c.vaultId ? await Vault.decObj(DB.col('vault').get(c.vaultId).enc) : {}; return { c, o, ok: window.__k3d }; });
  conferir(!!k3d.c && k3d.c.tipo === 'seguro_vida' && k3d.c.estado === 'ativo' && !(k3d.c.files || []).length && k3d.o.number === '7700.12.345678' && k3d.ok === true, 'K3d. salvou o contrato, o número trancado e sem o arquivo');
  await p.evaluate(() => { Contratos.conferir({ f: window.__k3f, lido: { tipo: 'outro', empresa: 'Outra Exemplo' }, guardar: false }, 0, 1); });
  await dlg('[name="_guardar"]'); await p.check('dialog[open] [name="_guardar"]'); await okDlg();
  const k3d2 = await p.evaluate(() => { const c = DB.raw('contratos').find((x) => x.empresa === 'Outra Exemplo'); const f = c && (c.files || [])[0] ? DB.get('files', c.files[0]) : null; return { n: c ? (c.files || []).length : -1, vis: f && f.vis, enc: f && !!f.enc }; });
  conferir(k3d2.n === 1 && k3d2.vis === 'restrito' && k3d2.enc, 'K3d. com "Guardar": o arquivo fica junto, trancado (' + JSON.stringify(k3d2) + ')');

  console.log('\n— K3e: apólice de carro atualiza a ficha do carro');
  await p.evaluate((id) => DB.put('places', Object.assign({}, DB.get('places', id), { seguro: { seguradora: 'Antiga Exemplo', inicio: '2025-01-10', fim: '2026-01-10', bonus: 5 } })), ids.car);
  const n3e = await p.evaluate(() => DB.raw('contratos').filter((c) => Contratos.ativo(c)).length);
  await p.evaluate((t) => { Contratos.conferir({ f: null, lido: Contratos.local(t), guardar: false }, 0, 1).then((x) => { window.__k3e = x; }); }, AUTO);
  await dlg('[name="_carro"]');
  conferir(await p.evaluate((id) => document.querySelector('dialog[open] [name="_carro"]').value === id, ids.car), 'K3e. seguro de carro: pergunta qual carro (com um carro só, já vem escolhido)');
  await okDlg();
  const k3e = await p.evaluate(async (id) => {
    const c = DB.get('places', id), arq = DB.raw('contratos').filter((x) => x.origem === 'carro:' + id && x.empresa === 'Antiga Exemplo'), sc = await Cars.segredo(c);
    return { s: c.seguro, arq, ativos: DB.raw('contratos').filter((x) => Contratos.ativo(x)).length, num: sc && sc.number, ok: window.__k3e };
  }, ids.car);
  conferir(k3e.s.seguradora === 'SEGURADORA EXEMPLO SEGUROS S.A.' && k3e.s.inicio === '2026-01-11' && k3e.s.fim === '2027-01-10' && /Casco/.test(k3e.s.coberturas) && /Assistência 24h/.test(k3e.s.assist) && k3e.s.corretor.nome === 'Corretora Exemplo Ltda' && k3e.s.franquia === 3500 && k3e.s.bonus === 5,
    'K3e. a ficha do seguro do carro foi atualizada (seguradora, vigência, coberturas, assistência, corretor, franquia; a classe de bônus fica) (' + JSON.stringify(k3e.s) + ')');
  conferir(k3e.num === '0531.77.000123-4', 'K3e. o número da apólice foi trancado no item do carro');
  conferir(k3e.arq.length === 1 && k3e.arq[0].estado === 'encerrado' && k3e.arq[0].encerrado.como === 'trocado' && k3e.arq[0].encerrado.em === '2026-01-10', 'K3e. o seguro de antes virou um contrato encerrado "trocado por outro" (' + JSON.stringify(k3e.arq.map((x) => x.encerrado)) + ')');
  conferir(k3e.ativos === n3e && k3e.ok === true, 'K3e. nenhum contrato ativo a mais (um lugar só)');
  await p.evaluate((t) => { Contratos.conferir({ f: null, lido: Contratos.local(t), guardar: false }, 0, 1); }, AUTO);
  await dlg('[name="_carro"]'); await okDlg();
  conferir(await p.evaluate((id) => DB.raw('contratos').filter((x) => x.origem === 'carro:' + id && x.empresa === 'SEGURADORA EXEMPLO SEGUROS S.A.').length === 0, ids.car), 'K3e. ler a MESMA apólice de novo não arquiva nada');

  console.log('\n— K3f: na tela e na 📬 caixa');
  const k3f = await p.evaluate(() => {
    const a = { name: 'apolice.pdf', type: 'application/pdf' }, m = { assunto: 'Sua apólice chegou' };
    const r = { sug: Caixa.sugestao(m, a), op: Caixa.opcoes(a).map((x) => x[0]).join('/'), bt: (() => { const d = document.createElement('div'); d.innerHTML = Contratos.view(); return !!d.querySelector('[data-act="ctr.ler"]'); })() };
    const r0 = S.role; S.role = 'membro'; r.membro = { op: Caixa.opcoes(a).map((x) => x[0]).join('/'), bt: (() => { const d = document.createElement('div'); d.innerHTML = Contratos.view(); return !!d.querySelector('[data-act="ctr.ler"]'); })() }; S.role = r0;
    const sr = window.SolverRecursos; window.SolverRecursos = { ligado: (id) => id !== 'documentos.contratos' }; r.off = { sug: Caixa.sugestao(m, a), op: Caixa.opcoes(a).map((x) => x[0]).join('/') }; window.SolverRecursos = sr;
    return r;
  });
  conferir(k3f.sug === 'contrato' && /contrato/.test(k3f.op) && k3f.bt, 'K3f. "apolice.pdf": a 📬 caixa sugere "📑 Contrato ou apólice"; a tela tem "📷 Ler apólice ou contrato" (' + JSON.stringify(k3f) + ')');
  conferir(!/contrato/.test(k3f.membro.op) && !k3f.membro.bt, 'K3f. membro: sem o destino e sem o botão');
  conferir(k3f.off.sug !== 'contrato' && !/contrato/.test(k3f.off.op), 'K3f. interruptor desligado: a caixa não oferece o destino (CA-7)');

  console.log('\n— K4: ajuda');
  const k4 = await p.evaluate(() => { const H = HELP(); const d = document.createElement('div'); d.innerHTML = Contratos.view(); return { h: !!H.contratos && H.contratos.steps.length === 4 && /Contratos/.test(H.contratos.t), bt: !!d.querySelector('[data-act="help"][data-t="contratos"]') }; });
  conferir(k4.h && k4.bt, 'K4. a ajuda "📑 Contratos e apólices" existe e a tela tem o ❓ (' + JSON.stringify(k4) + ')');
  await p.evaluate(() => { ACT.help({ t: 'contratos' }); }); await p.waitForTimeout(400);
  conferir(await p.evaluate(() => /Contratos e apólices/.test((document.querySelector('dialog[open]') || {}).innerText || '')), 'K4. o ❓ abre a ajuda');
  await p.evaluate(() => document.querySelectorAll('dialog[open] [data-x]').forEach((b) => b.click())); await p.waitForTimeout(300);

  /* ---------- K1g: EN ---------- */
  await p.evaluate(() => setLang('en')); await abrir();
  conferir(/Contracts/.test(await texto()), 'K1g. EN: "Contracts"');
  await p.evaluate(() => setLang('pt'));

  conferir(!lixo.erros.length, 'sem erro na página (' + lixo.erros.join(' | ') + ')');
  conferir(!lixo.nativos.length, 'sem alert/confirm nativo (' + lixo.nativos.join(' | ') + ')');
  await terminar(falhas, browser, 'Contratos e apólices (OmniLifeONE 2.31.0)');
})().catch((e) => { console.error(e); process.exit(1); });
