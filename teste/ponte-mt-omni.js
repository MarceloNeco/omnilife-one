/* 💰 Gastos → MoneyTRIO pela Ponte do servidor (2.30.0, ficha docs/specs/ponte-moneytrio.md, Parte 1), em 390 px.
   A nuvem de mentira: o PonteMT acha que é chefe ou responsável na nuvem; a chave da família é uma AES do teste; o
   sol_ponte_enviar responde daqui. Confere:
     P1  CA-3/CA-5d serviço do carro: uma mensagem "gasto" {v:1, cif} que abre com a chave da família: ref servico:<id>,
         valor, data, VEICULO, "Mecânica e revisão", o apelido do carro (sem placa) e o carro_ref, per, moeda, origem
     P2  CA-5   abrir e salvar sem mudar nada: não manda de novo ("Já foi ao MoneyTRIO")
     P3  CA-5b  mudar o valor: o MESMO ref com o valor novo (correção)
     P4  CA-5c  virar orçamento e apagar o serviço: acao "apagar" com o mesmo ref
     P5  CA-4   Senhas da casa fechadas: fica na fila; ao abrir, vai uma vez só
     P6  CA-6   integração desligada na plataforma (sol_ponte_enviar devolve vazio): avisa e não fica na fila
     P7  CA-7   troca da chave em curso: fica na fila; depois vai
     P8  CA-5e  compra no Crédito: ref compra:<id>, forma "cartao", HABITACAO/Supermercado
     P9  manutenção da casa (✓ Feito): ref manut:<id>:<data>, HABITACAO/"Manutenção", sem carro
     P10 CA-5f  e-mail do docs@: sem a caixinha e nada vai; pelo omni@ a caixinha aparece
     P11 RN-10  quem não manda (membro, só neste aparelho): nem a caixinha aparece
     P12 RN-31  na troca da chave, o gasto não lido fechado com a chave de antes vai de novo com a nova e só então sai da fila
     P13 RN-16  ⚙ → Integrações: os gastos antigos presos no aparelho só listados; o texto novo; nada de preço
   Só valores de mentira. Uso: node teste/rodar.js */
const { criarConferir, abrirApp, iniciar, terminar } = require('./_base');
const { falhas, conferir } = criarConferir();
const PLACA = 'ABC1D23';

(async () => {
  const browser = await iniciar();
  console.log('\n[celular, nuvem de mentira]');
  const { p, lixo } = await abrirApp(browser, 'celular', { semEntrar: true });
  await p.evaluate(() => ACT['gate.local']());
  await p.waitForSelector('#fn', { timeout: 10000 });
  await p.fill('#fn', 'Família Teste'); await p.fill('#mn', 'Pessoa Teste'); await p.click('#go');
  await p.waitForFunction(() => S.booted, null, { timeout: 15000 });
  await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (e) {} }));
  const car = await p.evaluate(async () => {
    await Vault.setup('senha-de-mentira-123'); AOne.save({ hello: 1, tips: { house: 1, cars: 1, shop: 1 } });
    S.family = S.family || { id: '22222222-2222-2222-2222-222222222222', name: 'Família Teste' };
    const me = People.get(S.meId); if (me) await DB.put('people', Object.assign({}, me, { nick: 'Pessoinha' }));
    PonteMT.pode = () => window.__pode !== false;
    window.__vf = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
    window.__vf0 = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
    Cofre.vf = window.__vf; Cofre.kv = 1; Cofre.fk = 'fk-1'; Cofre.gid = S.family.id; Cofre.outras = [];
    Cofre.aberto = () => window.__aberto !== false;
    Cofre.registro = () => ({}); Giro.local = () => null;
    window.__ponte = []; window.__lidas = []; window.__ligada = true;
    const rpc0 = Conta.rpc.bind(Conta);
    Conta.rpc = async (n, x) => {
      if (n === 'sol_ponte_enviar') { window.__ponte.push(JSON.parse(JSON.stringify(x))); return window.__ligada ? 'id-' + window.__ponte.length : null; }
      if (n === 'sol_ponte_marcar_lido') { window.__lidas.push(x.p_id); return true; }
      return rpc0(n, x);
    };
    window.__abrir = async (cif, k) => JSON.parse(new TextDecoder().decode(await Cofre.decifrar(k || window.__vf, JSON.parse(cif))));
    window.__toasts = []; new MutationObserver(() => document.querySelectorAll('#toasts .toast').forEach((x) => { if (!window.__toasts.includes(x.textContent)) window.__toasts.push(x.textContent); })).observe(document.querySelector('#toasts') || document.body, { childList: true, subtree: true });
    const c = await DB.put('places', { kind: 'veiculo', parent: '', name: 'Carro Exemplo', carro: { marca: 'Marca', modelo: 'Modelo 1.0', placa: 'ABC1D23' } });
    return c.id;
  });
  const formAberto = () => p.waitForSelector('.modal [name="itens"]', { timeout: 8000 }).then(() => true, () => false);
  const salvar = async () => { await p.click('.modal:has([name="itens"]) [data-ok]'); await p.waitForFunction(() => !document.querySelector('.modal [name="itens"]'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(500); };
  const enviadas = () => p.evaluate(async () => { const out = []; for (const m of window.__ponte) out.push({ m, d: await window.__abrir(m.p_dados.cif).catch(() => null) }); return out; });
  const novo = async (itens, opc) => { await p.evaluate((a) => { ACT['vida.new']({ id: a.car }); }, { car }); await formAberto(); await p.fill('.modal [name="itens"]', itens); if (opc && opc.mt === false) await p.setChecked('.modal [name="mt"]', false); await salvar(); };

  /* ---------- P1 ---------- */
  console.log('\n— P1: serviço do carro → gasto cifrado');
  await novo('Troca de óleo: 250,00\nFiltro de óleo: 60,00');
  let e = await enviadas();
  const s1 = await p.evaluate((c) => Vida.servicos(c)[0], car);
  conferir(e.length === 1 && e[0].m.p_de === 'omnilife-one' && e[0].m.p_para === 'moneytrio' && e[0].m.p_tipo === 'gasto' && e[0].m.p_grupo === await p.evaluate(() => S.family.id) && e[0].m.p_dados.v === 1 && typeof e[0].m.p_dados.cif === 'string',
    'P1. uma mensagem na Ponte: de omnilife-one para moneytrio, tipo gasto, {v:1, cif}, da família');
  const d1 = e[0] && e[0].d;
  conferir(!!d1 && d1.v === 1 && d1.ref === 'servico:' + s1.id && d1.valor === 310 && d1.data === s1.d && d1.grupo === 'VEICULO' && d1.sub === 'Mecânica e revisão' && d1.origem === 'omnilife-one' && d1.moeda === 'BRL',
    'P1. abre com a chave da família: ref servico:<id>, R$ 310, a data, VEICULO, "Mecânica e revisão", origem e moeda (' + JSON.stringify(d1) + ')');
  conferir(!!d1 && d1.carro === 'Carro Exemplo' && d1.carro_ref === car && d1.per === 'Pessoinha', 'P1. o apelido do carro, o carro_ref e quem anotou (per)');
  conferir(!JSON.stringify(e).includes(PLACA) && !JSON.stringify(e[0].m.p_dados).includes('Troca'), 'P1. a placa não vai em lugar nenhum, e nada vai em claro fora do cif');
  conferir(await p.evaluate((c) => !!Vida.servicos(c)[0].mtEnviado, car), 'P1. o serviço fica marcado como enviado');

  /* ---------- P2 ---------- */
  console.log('\n— P2: salvar de novo sem mudar nada');
  await p.evaluate((id) => { ACT['vida.edit']({ id }); }, s1.id); await formAberto();
  conferir(await p.evaluate(() => !document.querySelector('.modal [name="mt"]') && /Já foi ao MoneyTRIO/.test(document.querySelector('.modal').textContent) && !!document.querySelector('.modal [name="mtsub"]')), 'P2. ao abrir de novo: "Já foi ao MoneyTRIO" (a categoria continua para corrigir)');
  await salvar();
  conferir((await enviadas()).length === 1, 'P2. salvar sem mudar nada não manda de novo');

  /* ---------- P3 ---------- */
  console.log('\n— P3: correção');
  await p.evaluate((id) => { ACT['vida.edit']({ id }); }, s1.id); await formAberto();
  await p.fill('.modal [name="itens"]', 'Troca de óleo: 280,00\nFiltro de óleo: 60,00'); await salvar();
  e = await enviadas();
  conferir(e.length === 2 && e[1].d && e[1].d.ref === d1.ref && e[1].d.valor === 340 && !e[1].d.acao, 'P3. mudou o valor: vai o MESMO ref com R$ 340 (correção)');

  /* ---------- P4 ---------- */
  console.log('\n— P4: virar orçamento e apagar');
  await p.evaluate((id) => { ACT['vida.edit']({ id }); }, s1.id); await formAberto();
  await p.selectOption('.modal [name="tipo"]', 'orcamento'); await salvar();
  e = await enviadas();
  conferir(e.length === 3 && e[2].d && e[2].d.ref === d1.ref && e[2].d.acao === 'apagar' && await p.evaluate((c) => !Vida.servicos(c).find((x) => x.orc).mtEnviado, car), 'P4. virou orçamento: vai acao "apagar" com o mesmo ref, e o serviço deixa de estar enviado');
  await novo('Pneu dianteiro: 400,00');
  const s4 = await p.evaluate((c) => Vida.servicos(c).find((x) => /Pneu/.test(x.title)), car);
  e = await enviadas();
  conferir(e.length === 4 && e[3].d.sub === 'Pneus', 'P4. pneu: sugere "Pneus" (' + (e[3] && e[3].d && e[3].d.sub) + ')');
  await p.evaluate(async (id) => { await Vida.apagar(DB.get('maint', id)); }, s4.id); await p.waitForTimeout(400);
  e = await enviadas();
  conferir(e.length === 5 && e[4].d.ref === 'servico:' + s4.id && e[4].d.acao === 'apagar', 'P4. apagar o serviço: vai acao "apagar" com o mesmo ref');

  /* ---------- P5 ---------- */
  console.log('\n— P5: Senhas da casa fechadas');
  console.log('   estado antes: ' + JSON.stringify(await p.evaluate(() => ({ vf: !!Cofre.vf, fk: Cofre.fk, kv: Cofre.kv, ab: Cofre.aberto(), pode: PonteMT.pode(), lig: PonteMT.ligado(), fila: PonteMT.pendentes(), on: navigator.onLine, fam: !!S.family }))));
  await p.evaluate(() => { window.__aberto = false; });
  await novo('Lavagem completa: 80,00');
  const p5 = await p.evaluate(() => ({ n: window.__ponte.length, pend: PonteMT.pendentes() }));
  await p.evaluate(async () => { window.__aberto = true; await PonteMT.enviar(); await PonteMT.enviar(); });
  e = await enviadas();
  conferir(p5.n === 5 && p5.pend === 1 && e.length === 6 && e[5].d.sub === 'Lavagem' && await p.evaluate(() => PonteMT.pendentes()) === 0, 'P5. fechadas: fica na fila (1); ao abrir, vai uma vez só (' + JSON.stringify({ p5, n: e.length, ult: e[e.length - 1] && e[e.length - 1].d, pend: await p.evaluate(() => PonteMT.pendentes()) }) + ')');

  /* ---------- P6 ---------- */
  console.log('\n— P6: integração desligada na plataforma');
  await p.evaluate(() => { window.__ligada = false; window.__toasts = []; });
  await novo('Estacionamento shopping: 20,00');
  await p.waitForTimeout(400);
  const p6 = await p.evaluate(() => ({ pend: PonteMT.pendentes(), t: window.__toasts.join(' | ') }));
  conferir(p6.pend === 0 && /desligada/.test(p6.t), 'P6. sol_ponte_enviar vazio: avisa que a integração está desligada e não fica na fila (' + p6.t + ')');
  await p.evaluate(() => { window.__ligada = true; });

  /* ---------- P7 ---------- */
  console.log('\n— P7: troca da chave em curso');
  await p.evaluate(() => { window.__giro0 = Giro.emCurso; window.__nb0 = Cofre.noBanco; Cofre.registro = () => ({ fk: 'fk-1' }); Cofre.noBanco = async () => ({ giro: { estado: 'trocando' }, reg: { fk: 'fk-1', kv: 1 } }); Giro.emCurso = () => true; });
  const n7 = (await enviadas()).length;
  await novo('Multa de trânsito: 130,00');
  const p7 = await p.evaluate(() => ({ n: window.__ponte.length, pend: PonteMT.pendentes() }));
  await p.evaluate(async () => { Giro.emCurso = () => false; Cofre.ehAtual = () => true; await PonteMT.enviar(); Giro.emCurso = window.__giro0; Cofre.noBanco = window.__nb0; Cofre.registro = () => ({}); });
  e = await enviadas();
  conferir(p7.n === n7 && p7.pend === 1 && e.length === n7 + 1 && e[n7].d.sub === 'Multas', 'P7. no meio da troca: fica na fila; depois vai (' + JSON.stringify(p7) + ')');

  /* ---------- P8 ---------- */
  console.log('\n— P8: compra no Crédito');
  await p.evaluate(async () => { await DB.put('shop', { name: 'Leite', qty: 1, unit: 'L', cat: 'mercearia', done: true }); go('shop'); });
  await p.waitForTimeout(400);
  await p.evaluate(() => Shop.finish());
  await p.waitForSelector('.modal #fp', { timeout: 6000 });
  conferir(await p.evaluate(() => !!document.querySelector('.modal #fmt') && document.querySelector('.modal #fmt').checked), 'P8. a caixinha "Enviar este gasto para o MoneyTRIO" aparece marcada');
  await p.fill('.modal #fs', 'Mercado Exemplo'); await p.selectOption('.modal #fp', 'Credito'); await p.fill('.modal #ft', '45,90');
  await p.click('.modal [data-ok]'); await p.waitForTimeout(800);
  e = await enviadas();
  const d8 = e[e.length - 1].d, pur = await p.evaluate(() => DB.all('purchases').find((x) => x.store === 'Mercado Exemplo'));
  conferir(!!pur && d8.ref === 'compra:' + pur.id && d8.valor === 45.9 && d8.forma === 'cartao' && d8.grupo === 'HABITACAO' && d8.sub === 'Supermercado' && !d8.carro && pur.sentMT, 'P8. compra: ref compra:<id>, R$ 45,90, forma "cartao", HABITACAO/Supermercado (' + JSON.stringify(d8) + ')');
  conferir(!e.some((x) => x.m.p_tipo !== 'gasto'), 'P8. nada de preço vai (RN-17)');

  /* ---------- P9 ---------- */
  console.log('\n— P9: manutenção da casa');
  const mid = await p.evaluate(async () => (await DB.put('maint', { title: 'Limpeza da caixa d\'água (teste)', cat: 'casa', interval: 180 })).id);
  await p.evaluate((id) => { ACT['mt.done']({ id }); }, mid); await p.waitForSelector('dialog[open] [name="cost"]');
  conferir(await p.evaluate(() => !!document.querySelector('dialog[open] [name="mt"]') && !document.querySelector('dialog[open] [name="mtsub"]')), 'P9. ✓ Feito da casa: a caixinha aparece, sem categoria de carro');
  await p.fill('dialog[open] [name="cost"]', '150'); await p.locator('dialog[open] [data-ok]').click(); await p.waitForTimeout(600);
  e = await enviadas();
  const d9 = e[e.length - 1].d;
  conferir(/^manut:/.test(d9.ref) && d9.ref === 'manut:' + mid + ':' + d9.data && d9.grupo === 'HABITACAO' && d9.sub === 'Manutenção' && d9.valor === 150 && !d9.carro, 'P9. ref manut:<id>:<data>, HABITACAO/"Manutenção", sem carro (' + JSON.stringify(d9) + ')');

  /* ---------- P10 ---------- */
  console.log('\n— P10: e-mail do docs@');
  const n10 = (await enviadas()).length;
  await p.evaluate((c) => { Vida.editar(c, null, null, null, { docs: true }); }, car); await formAberto();
  conferir(await p.evaluate(() => !document.querySelector('.modal [name="mt"]') && /docs@/.test(document.querySelector('.modal').textContent)), 'P10. docs@: sem a caixinha, com o porquê');
  await p.fill('.modal [name="itens"]', 'Revisão completa: 900,00'); await salvar();
  conferir((await enviadas()).length === n10, 'P10. docs@: nada vai ao MoneyTRIO');
  await p.evaluate((c) => { Vida.editar(c, null, null, null, { docs: false }); }, car); await formAberto();
  conferir(await p.evaluate(() => !!document.querySelector('.modal [name="mt"]')), 'P10. pelo omni@: a caixinha aparece');
  await p.evaluate(() => document.querySelector('.modal [data-x]').click()); await p.waitForTimeout(300);

  /* ---------- P11 ---------- */
  console.log('\n— P11: quem não manda');
  await p.evaluate(() => { window.__pode = false; });
  await p.evaluate((c) => { ACT['vida.new']({ id: c }); }, car); await formAberto();
  const p11 = await p.evaluate(() => ({ mt: !!document.querySelector('.modal [name="mt"]'), sub: !!document.querySelector('.modal [name="mtsub"]') }));
  await p.evaluate(() => document.querySelector('.modal [data-x]').click()); await p.waitForTimeout(300);
  await p.evaluate(async () => { await DB.put('shop', { name: 'Pão', qty: 1, unit: 'un', cat: 'padaria', done: true }); Shop.finish(); });
  await p.waitForSelector('.modal #fp', { timeout: 6000 });
  const p11b = await p.evaluate(() => !!document.querySelector('.modal #fmt'));
  await p.evaluate(() => document.querySelector('.modal [data-x]').click()); await p.waitForTimeout(300);
  conferir(!p11.mt && !p11.sub && !p11b, 'P11. membro ou "só neste aparelho": a caixinha do MoneyTRIO nem aparece (serviço e compra)');
  await p.evaluate(() => { window.__pode = true; });

  /* ---------- P12 ---------- */
  console.log('\n— P12: troca da chave com gasto não lido');
  const p12 = await p.evaluate(async () => {
    const dados = { v: 1, ref: 'servico:velho', valor: 99, data: '2026-11-01', grupo: 'VEICULO', sub: 'Pneus', desc: 'x', per: 'Pessoinha', origem: 'omnilife-one', moeda: 'BRL' };
    const cifVelho = JSON.stringify(Object.assign({ c: 1, kv: 0, fk: 'fk-0' }, await Cofre.cifrar(window.__vf0, new TextEncoder().encode(JSON.stringify(dados)))));
    Cofre.outras = [{ kv: 0, fk: 'fk-0', vf: window.__vf0 }];
    const n0 = window.__ponte.length; window.__lidas = [];
    Giro.ponteNaoLidas = async () => [{ id: 'msg-velha', tipo: 'gasto', dados: { v: 1, cif: cifVelho } }, { id: 'msg-nova', tipo: 'gasto', dados: { v: 1, cif: JSON.stringify({ c: 1, kv: 1, fk: 'fk-1', iv: 'x', ct: 'y' }) } }];
    await Giro.marcarPonte('fk-1');
    const novas = window.__ponte.slice(n0);
    const reaberta = novas[0] ? await window.__abrir(novas[0].p_dados.cif) : null;
    const lidas1 = window.__lidas.slice();
    /* sem a chave de antes neste aparelho: fica como está */
    Cofre.outras = []; window.__lidas = []; const n1 = window.__ponte.length;
    await Giro.marcarPonte('fk-1');
    return { novas: novas.length, fk: novas[0] && JSON.parse(novas[0].p_dados.cif).fk, igual: JSON.stringify(reaberta) === JSON.stringify(dados), lidas1, semChave: { n: window.__ponte.length - n1, lidas: window.__lidas.length } };
  });
  conferir(p12.novas === 1 && p12.fk === 'fk-1' && p12.igual && p12.lidas1.join() === 'msg-velha', 'P12. o gasto fechado com a chave de antes vai de novo com a nova (o mesmo conteúdo) e só ele sai da fila (' + JSON.stringify(p12) + ')');
  conferir(p12.semChave.n === 0 && p12.semChave.lidas === 0, 'P12. sem a chave de antes neste aparelho: nada vai e nada sai da fila');

  /* ---------- P13 ---------- */
  console.log('\n— P13: ⚙ → Integrações');
  const p13 = await p.evaluate(() => {
    localStorage.setItem('ecossistema.ponte.v1', JSON.stringify({ v: 1, msgs: [{ id: 'a', de: 'omnilife-one', para: 'moneytrio', tipo: 'gasto', dados: { valor: 77.7, desc: 'Gasto antigo exemplo (OmniLifeONE)', data: '2026-10-01' } }, { id: 'b', de: 'omnilife-one', para: 'moneytrio', tipo: 'preco', dados: { item: 'Leite', valor: 5 } }] }));
    const div = document.createElement('div'); div.innerHTML = SetViews.integr(); return div.textContent;
  });
  conferir(/Gastos antigos que não chegaram ao MoneyTRIO/.test(p13) && /Gasto antigo exemplo/.test(p13) && /nada é reenviado/.test(p13), 'P13. os gastos antigos presos no aparelho aparecem só para conferir');
  conferir(/pelo servidor/.test(p13) && !/pega esses gastos/.test(p13) && /Nada esperando/.test(p13), 'P13. o texto diz a verdade (vai pelo servidor; nada esperando)');

  /* ---------- EN ---------- */
  await p.evaluate(() => setLang('en')); await p.waitForTimeout(200);
  conferir(await p.evaluate(() => /Old expenses that never reached MoneyTRIO/.test(SetViews.integr())), 'EN. ⚙ → Integrations in English');
  await p.evaluate(() => setLang('pt'));

  conferir(!lixo.erros.length, 'sem erro na página (' + lixo.erros.join(' | ') + ')');
  conferir(!lixo.nativos.length, 'sem alert/confirm nativo (' + lixo.nativos.join(' | ') + ')');
  await terminar(falhas, browser, 'gastos → MoneyTRIO pela Ponte (OmniLifeONE 2.30.0)');
})().catch((e) => { console.error(e); process.exit(1); });
