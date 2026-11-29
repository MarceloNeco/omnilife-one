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

  /* ---------- K1g: EN ---------- */
  await p.evaluate(() => setLang('en')); await abrir();
  conferir(/Contracts/.test(await texto()), 'K1g. EN: "Contracts"');
  await p.evaluate(() => setLang('pt'));

  conferir(!lixo.erros.length, 'sem erro na página (' + lixo.erros.join(' | ') + ')');
  conferir(!lixo.nativos.length, 'sem alert/confirm nativo (' + lixo.nativos.join(' | ') + ')');
  await terminar(falhas, browser, 'Contratos e apólices (OmniLifeONE 2.31.0)');
})().catch((e) => { console.error(e); process.exit(1); });
