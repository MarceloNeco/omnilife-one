/* 📬 A caixa de e-mails da família (2.29.0, omni@solverone.com.br pelo motor-intake), em 390 px. As Senhas da casa abertas
   e a nuvem de mentira: as funções intake_* (Conta.rpc) e o download (GET /functions/v1/intake-email?step=file) respondem
   daqui, como o contrato do motor-intake (supabase/functions/intake-email/README.md). Confere:
     C1  quem não é chefe nem responsável, sem conta ou "só neste aparelho": não pergunta nada ao servidor e não vê e-mail
     C2  intake_unread_count primeiro (p_app "omnilife-one", p_group = a família); 0 = não lista nada
     C3  com e-mails: intake_message_list; a 📥 conta os e-mails; "📬 Chegaram N e-mails" uma vez só; a 📥 Inbox mostra
         assunto, quem mandou, a data e quantos anexos, com o assunto escapado (sem <img onerror>)
     C4  no máximo a cada 15 minutos (abrir e voltar ao app dentro desse prazo não pergunta de novo); forçar pergunta
     C5  a janela do e-mail: os anexos (o resumo .txt, arquivo 0, fica de fora), o destino sugerido (.json = lista pronta,
         papel de oficina = carro, foto ou PDF = equipamento) e "🚫 Não é para o OmniLife" (marca como lido sem baixar)
     C6  🧾 equipamento: baixa com o login (Authorization e apikey), lê, abre a conferência com "Guardar este arquivo"
         DESMARCADO (D-I4); nada gravado e nada marcado antes do OK; OK grava a ficha sem o arquivo e marca como lido
     C7  cancelar a conferência: não marca como lido (o e-mail continua na Inbox)
     C8  🚗 carro: a conferência do serviço com "Guardar a foto da nota" desmarcado; salvar não guarda a foto e marca
     C9  📋 lista pronta (omnilife.garantias): o resumo do 📥, Trazer, e então marca como lido
     C10 PDF com senha (D-I3): pergunta a senha (campo de senha), errada pergunta de novo, certa lê; a senha não fica em
         lugar nenhum (localStorage, IndexedDB, registros, console); desistir não marca como lido
     C10b–d (2.30.1) os dados da família para abrir arquivos com senha tentados antes de perguntar; sem acerto, pergunta; ⚙
     C11 o servidor não acha o arquivo (404) ou falha ao marcar: avisa, não marca, nada quebra
     C12 a fila (2.29.1): um e-mail lido por vez; o segundo entra na fila e começa sozinho quando o primeiro termina
     C13 📑 contrato ou apólice (2.31.0): sugere o destino, lê, confere com "Guardar" desmarcado, salva e marca como lido
   Só valores de mentira. Uso: node teste/rodar.js */
const { criarConferir, abrirApp, iniciar, terminar } = require('./_base');
const { falhas, conferir } = criarConferir();
const SB = 'https://qvdvkqydhnadhewcidia.supabase.co';
const SENHA_PDF = 'senha-pdf-de-mentira-9';
const U = (n) => 'aaaaaaaa-0000-4000-8000-00000000000' + n;
const XSS = '<img src=x onerror="window.__xss=1">';
const PDF = (s) => Buffer.from('%PDF-1.4\n% ' + s + '\n');
const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 74, 70, 73, 70, 0, 1, 0, 1, 0, 0]);
const LISTA = { formato: 'omnilife.garantias', versao: 1, geradoEm: '2026-11-28',
  itens: [{ ref: 'caixa-0001', nome: 'Ventilador Exemplo', marca: 'Marca Exemplo', modelo: 'VX-1', duravel: true,
    compra: { data: '2026-01-10', entrega: '', loja: 'Loja Exemplo', vendedor: '' }, fabrica: { meses: 12, fim: '', legalInclusa: 'naosei' },
    estendida: { tem: 'nao', quem: 'naosei', seguradora: '', contaDe: 'naosei', inicio: '', fim: '', meses: null, emitidoEm: '', acionar: { tel: '', whats: '', app: '' }, situacao: '' },
    saiu: null, protegido: { pedido: 'PED-CAIXA-0001', bilhete: '', serie: '', chaveNF: '', valorCent: 15000, precoCent: null, pagamento: '', cartaoFinal: '' },
    arquivos: [], atendimentos: [], obs: '' }] };
const det = (assunto, arquivos) => ({ subject: assunto, from: 'Pessoa Teste <pessoa@teste.com>', from_email: 'pessoa@teste.com', date: '2026-11-28T12:00:00Z', base_name: 'x', original: null, notes: [],
  files: [{ n: 0, name: '2026-11-28 pessoa - ' + assunto + '.txt', type: 'text/plain', size: 100 }].concat(arquivos) });
const MSGS = [
  { id: U(1), received_at: '2026-11-28T12:01:00Z', address: 'omni@solverone.com.br', via: 'email', status: 'stored', read_at: null,
    details: det('Nota da geladeira ' + XSS, [{ n: 1, name: 'nota-geladeira.pdf', type: 'application/pdf', size: 30 }]) },
  { id: U(2), received_at: '2026-11-28T12:02:00Z', address: 'omni@solverone.com.br', via: 'email', status: 'stored', read_at: null,
    details: det('Revisão do carro na oficina', [{ n: 1, name: 'ordem-de-servico.jpg', type: 'image/jpeg', size: 16 }]) },
  { id: U(3), received_at: '2026-11-28T12:03:00Z', address: 'omni@solverone.com.br', via: 'email', status: 'stored', read_at: null,
    details: det('Meus equipamentos', [{ n: 1, name: 'equipamentos.json', type: 'application/octet-stream', size: 900 }]) },
  { id: U(4), received_at: '2026-11-28T12:04:00Z', address: 'omni@solverone.com.br', via: 'email', status: 'stored', read_at: null,
    details: det('Propaganda', []) },
  { id: U(5), received_at: '2026-11-28T12:05:00Z', address: 'omni@solverone.com.br', via: 'email', status: 'stored', read_at: null,
    details: det('Fatura com senha', [{ n: 1, name: 'fatura.pdf', type: 'application/pdf', size: 30 }]) },
  { id: U(6), received_at: '2026-11-28T12:06:00Z', address: 'omni@solverone.com.br', via: 'email', status: 'stored', read_at: null,
    details: det('Arquivo que sumiu', [{ n: 1, name: 'sumiu.pdf', type: 'application/pdf', size: 30 }]) }
];
const ARQ = { [U(1) + '/1']: { b: PDF('nota de mentira'), t: 'application/pdf' }, [U(2) + '/1']: { b: JPG, t: 'image/jpeg' },
  [U(3) + '/1']: { b: Buffer.from(JSON.stringify(LISTA)), t: 'application/octet-stream' }, [U(5) + '/1']: { b: PDF('TRANCADO fatura de mentira'), t: 'application/pdf' } };
const NOTA = 'NOTA FISCAL\nLOJA EXEMPLO COMERCIO LTDA\nGELADEIRA EXEMPLO FX-200\nData de emissão: 10/03/2024\nValor total R$ 2.500,00\nTexto de mentira com mais de trinta letras.';
const OFICINA = 'OFICINA EXEMPLO\nData: 10/11/2026\nTroca de óleo: 150,00\nFiltro de ar: 60,00';

(async () => {
  const browser = await iniciar();
  console.log('\n[celular, Senhas da casa abertas, nuvem de mentira]');
  const { p, lixo } = await abrirApp(browser, 'celular', { semEntrar: true });
  const consoleTxt = []; p.on('console', (m) => consoleTxt.push(m.text()));
  /* o download (Edge Function intake-email, step=file): confere o login e devolve o arquivo */
  const downloads = [];
  await p.route(SB + '/functions/v1/intake-email**', (route) => {
    const req = route.request(), url = new URL(req.url()), h = req.headers();
    const ch = url.searchParams.get('id') + '/' + url.searchParams.get('n');
    downloads.push({ step: url.searchParams.get('step'), app: url.searchParams.get('app'), ch, auth: h.authorization || '', apikey: h.apikey || '', metodo: req.method() });
    const a = ARQ[ch];
    if (!a || h.authorization !== 'Bearer tok-mentira') return route.fulfill({ status: 404, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: '{"error":"not-found"}' });
    return route.fulfill({ status: 200, contentType: a.t, headers: { 'access-control-allow-origin': '*', 'content-disposition': 'attachment' }, body: a.b });
  });
  await p.evaluate(() => ACT['gate.local']());
  await p.waitForSelector('#fn', { timeout: 10000 });
  await p.fill('#fn', 'Família Teste'); await p.fill('#mn', 'Pessoa Teste'); await p.click('#go');
  await p.waitForFunction(() => S.booted, null, { timeout: 15000 });
  await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (e) {} }));
  await p.evaluate(async (a) => {
    await Vault.setup('senha-de-mentira-123'); AOne.save({ hello: 1, tips: { house: 1, cars: 1, garantias: 1, inbox: 1 } });
    AI.on = () => false;
    window.__mt = []; PonteMT.mostra = () => true; PonteMT.gasto = (ref, d) => { window.__mt.push(Object.assign({ ref }, d)); return true; };
    await DB.put('places', { kind: 'veiculo', name: 'Carro Exemplo', vis: 'familia' });
    /* a nuvem de mentira: o motor-intake responde daqui */
    window.__cx = { rpc: [], msgs: a.msgs, falharMarcar: false };
    Caixa.naNuvem = () => true;
    S.family = S.family || { id: '22222222-2222-2222-2222-222222222222', name: 'Família Teste' };   /* a família da nuvem (no modo local não há) */
    Conta.on = () => true; Conta.token = async () => 'tok-mentira';
    const rpc0 = Conta.rpc.bind(Conta);
    Conta.rpc = async (n, x) => {
      if (!/^intake_/.test(n)) return rpc0(n, x);
      window.__cx.rpc.push({ n, a: JSON.parse(JSON.stringify(x)) });
      const nao = window.__cx.msgs.filter((m) => !m.read_at);
      if (n === 'intake_unread_count') return nao.length;
      if (n === 'intake_message_list') return JSON.parse(JSON.stringify(nao));
      if (n === 'intake_mark_read') { if (window.__cx.falharMarcar) throw Object.assign(new Error('falha de mentira'), { status: 503 }); window.__cx.msgs.forEach((m) => { if (x.p_ids.includes(m.id)) m.read_at = new Date().toISOString(); }); return x.p_ids.length; }
      if (n === 'intake_file_password_values') { if (window.__fpv) return JSON.parse(JSON.stringify(window.__fpv)); throw Object.assign(new Error('sem dados'), { status: 404 }); }
      throw Object.assign(new Error('função desconhecida'), { status: 404 });
    };
    /* os leitores de mentira (o OCR e o pdf.js): texto conhecido, sem baixar biblioteca */
    window.__ocr = 'NOTA';
    OCR.read = async () => window.__ocr;
    window.__pdf = [];
    window.pdfjsLib = { GlobalWorkerOptions: {}, getDocument(o) {
      const txt = new TextDecoder().decode(o.data instanceof ArrayBuffer ? new Uint8Array(o.data) : o.data);
      window.__pdf.push({ senha: o.password === undefined ? null : '(dada)', isEval: o.isEvalSupported });
      if (/TRANCADO/.test(txt) && o.password !== window.__senhaCerta) return { promise: Promise.reject(Object.assign(new Error(o.password ? 'Incorrect Password' : 'No password given'), { name: 'PasswordException', code: o.password ? 2 : 1 })) };
      return { promise: Promise.resolve({ numPages: 1, getPage: async () => ({ getTextContent: async () => ({ items: String(window.__pdfTexto).split('\n').map((s) => ({ str: s, hasEOL: true })) }) }) }) };
    } };
    loadScript.cache = loadScript.cache || {}; loadScript.cache[LIBS.pdfjs] = Promise.resolve();
    window.__toasts = []; new MutationObserver(() => document.querySelectorAll('#toasts .toast').forEach((x) => { if (!window.__toasts.includes(x.textContent)) window.__toasts.push(x.textContent); })).observe(document.querySelector('#toasts'), { childList: true, subtree: true });
  }, { msgs: [] });
  const rpcs = () => p.evaluate(() => window.__cx.rpc.map((r) => r.n));
  const zerar = () => p.evaluate(() => { window.__cx.rpc = []; window.__toasts = []; });

  /* ---------- C1: quem não pode ---------- */
  console.log('\n— C1: só chefe e responsável, só na nuvem, só com conta');
  for (const [nome, prep] of [['membro', () => { S.role = 'membro'; }], ['criança', () => { S.role = 'crianca'; }], ['sem conta', () => { Conta.on = () => false; }], ['só neste aparelho', () => { Caixa.naNuvem = () => false; }]]) {
    const r = await p.evaluate(async (prep) => {
      const role = S.role, on = Conta.on, nn = Caixa.naNuvem; window.__cx.rpc = []; window.__cx.msgs.splice(0, 9e9);
      eval('(' + prep + ')')(); let n = null;
      try { n = await Caixa.conferir(true); } finally { S.role = role; Conta.on = on; Caixa.naNuvem = nn; }
      return { n, rpc: window.__cx.rpc.length, lista: Caixa.lista.length };
    }, String(prep));
    conferir(r.rpc === 0 && !r.n && r.lista === 0, 'C1. ' + nome + ': não pergunta nada ao servidor e não tem e-mail (' + JSON.stringify(r) + ')');
  }

  /* ---------- C2: nada novo ---------- */
  console.log('\n— C2: o contador primeiro; 0 = para');
  await zerar();
  const c2 = await p.evaluate(async () => { const n = await Caixa.conferir(true); return { n, rpc: window.__cx.rpc, fam: S.family && S.family.id, papel: S.role }; });
  conferir(c2.n === 0 && c2.rpc.length === 1 && c2.rpc[0].n === 'intake_unread_count' && c2.rpc[0].a.p_app === 'omnilife-one' && c2.rpc[0].a.p_group === c2.fam && !!c2.fam,
    'C2. responsável (' + c2.papel + '): só intake_unread_count(p_app "omnilife-one", p_group = a família) e, com 0, não lista (' + JSON.stringify(c2.rpc) + ')');

  /* ---------- C3: chegam e-mails ---------- */
  console.log('\n— C3: chegam 6 e-mails');
  await p.evaluate((msgs) => { window.__cx.msgs.push(...msgs); window.__cx.rpc = []; }, MSGS);
  const c3 = await p.evaluate(async () => { const n = await Caixa.conferir(true); await new Promise((r) => setTimeout(r, 300)); return { n, rpc: window.__cx.rpc.map((r) => r.n), lista: window.__cx.rpc.find((r) => r.n === 'intake_message_list'), u: Inbox.unread(), badge: document.querySelector('#inboxbtn').textContent, toasts: window.__toasts.slice() }; });
  conferir(c3.n === 6 && c3.rpc.join(',') === 'intake_unread_count,intake_message_list' && c3.lista && c3.lista.a.p_app === 'omnilife-one' && c3.lista.a.p_only_unread === true, 'C3. 6 e-mails: o contador e depois a lista, só os não lidos (' + c3.rpc.join(',') + ')');
  conferir(c3.u >= 6 && /6/.test(c3.badge), 'C3. a 📥 do topo conta os e-mails (' + c3.u + ', "' + c3.badge + '")');
  conferir(c3.toasts.some((t) => /📬/.test(t) && /6 e-mails/.test(t)), 'C3. o aviso "📬 Chegaram 6 e-mails" (' + c3.toasts.join(' | ') + ')');
  await zerar();
  await p.evaluate(async () => { await Caixa.conferir(true); await new Promise((r) => setTimeout(r, 300)); });
  conferir(!(await p.evaluate(() => window.__toasts.some((t) => /📬/.test(t)))), 'C3. conferir de novo sem nada novo não repete o aviso');
  await p.evaluate(() => go('inbox')); await p.waitForTimeout(500);
  const c3i = await p.evaluate(() => { const s = document.querySelector('#screen'); const rows = [...s.querySelectorAll('[data-act="caixa.abrir"]')]; return { n: rows.length, txt: rows.map((r) => r.innerText).join(' || '), xss: !!window.__xss || !!s.querySelector('img[src="x"]'), alt: rows.every((r) => r.getBoundingClientRect().height >= 44), larg: document.documentElement.scrollWidth <= innerWidth + 1 }; });
  conferir(c3i.n === 6 && /Nota da geladeira/.test(c3i.txt) && /Pessoa Teste/.test(c3i.txt) && /1 anexo/.test(c3i.txt) && /sem anexo/i.test(c3i.txt), 'C3. a 📥 Inbox mostra cada e-mail: assunto, quem mandou e os anexos (' + c3i.txt.slice(0, 300) + ')');
  conferir(!c3i.xss && /<img src=x/.test(c3i.txt), 'C3. o assunto aparece como texto (o <img onerror> não vira imagem)');
  conferir(c3i.alt && c3i.larg, 'C3. 390 px: cada linha com 44 px de altura e sem rolagem para o lado');

  /* ---------- C4: de 15 em 15 minutos ---------- */
  console.log('\n— C4: no máximo a cada 15 minutos');
  await zerar();
  const c4 = await p.evaluate(async () => {
    await Caixa.conferir(); const a = window.__cx.rpc.length;
    document.dispatchEvent(new Event('visibilitychange')); await new Promise((r) => setTimeout(r, 200)); const b = window.__cx.rpc.length;
    Caixa._t -= 16 * 60e3; await Caixa.conferir(); const c = window.__cx.rpc.length;
    return { a, b, c };
  });
  conferir(c4.a === 0 && c4.b === 0 && c4.c >= 1, 'C4. dentro de 15 min não pergunta de novo (nem ao voltar ao app); depois de 16 min pergunta (' + JSON.stringify(c4) + ')');

  /* ---------- C5: a janela do e-mail e "Não é para o OmniLife" ---------- */
  console.log('\n— C5: a janela do e-mail');
  const janela = async (id) => { await p.evaluate((id) => { ACT['caixa.abrir']({ id }); }, id); return p.waitForSelector('dialog[open] [data-cxler]', { timeout: 6000 }).then(() => true, () => false); };
  const dests = () => p.evaluate(() => [...document.querySelectorAll('dialog[open] select[name^="d"]')].map((s) => s.name + '=' + s.value + ':' + [...s.options].map((o) => o.value).join('/')));
  conferir(await janela(U(1)), 'C5. tocar no e-mail abre a janela dele');
  const j1 = await p.evaluate(() => ({ txt: document.querySelector('dialog[open]').innerText, fora: !!document.querySelector('dialog[open] [data-cxfora]') }));
  conferir(!/\.txt/.test(j1.txt) && /nota-geladeira\.pdf/.test(j1.txt) && j1.fora, 'C5. a janela lista os anexos (o resumo .txt não) e tem "🚫 Não é para o OmniLife"');
  conferir(/24 horas/.test(j1.txt) && /Guardar/.test(j1.txt), 'C5. explica que fica só o que for lido (o arquivo só com "Guardar") e que o servidor apaga em 24 horas');
  conferir((await dests()).join(' ') === 'd1=equip:equip/carro/contrato/fora', 'C5. PDF de nota: sugere 🧾 equipamento (' + (await dests()).join(' ') + ')');
  await p.evaluate(() => document.querySelectorAll('dialog[open]').forEach((d) => d.querySelector('[data-x]') && d.querySelector('[data-x]').click())); await p.waitForTimeout(300);
  await janela(U(2)); conferir((await dests()).join(' ').startsWith('d1=carro'), 'C5. papel da oficina com carro cadastrado: sugere 🚗 carro (' + (await dests()).join(' ') + ')');
  await p.evaluate(() => document.querySelector('dialog[open] [data-x]').click()); await p.waitForTimeout(300);
  await janela(U(3)); conferir((await dests()).join(' ').startsWith('d1=lista'), 'C5. .json: sugere 📋 lista pronta (' + (await dests()).join(' ') + ')');
  await p.evaluate(() => document.querySelector('dialog[open] [data-x]').click()); await p.waitForTimeout(300);
  await zerar(); const dl0 = downloads.length;
  await janela(U(4));
  const j4 = await p.evaluate(() => document.querySelector('dialog[open]').innerText);
  conferir(/sem anexo/i.test(j4), 'C5. e-mail sem anexo: a janela diz que não há nada para ler');
  await p.click('dialog[open] [data-cxfora]'); await p.waitForTimeout(300);
  await p.click('dialog[open] [data-yes]'); await p.waitForTimeout(500);
  const c5 = await p.evaluate((id) => ({ rpc: window.__cx.rpc, lido: !!window.__cx.msgs.find((m) => m.id === id).read_at, naLista: Caixa.lista.some((m) => m.id === id) }), U(4));
  conferir(c5.lido && !c5.naLista && c5.rpc.some((r) => r.n === 'intake_mark_read' && r.a.p_app === 'omnilife-one' && r.a.p_ids.join() === U(4)) && downloads.length === dl0,
    '"🚫 Não é para o OmniLife" (com confirmação): marca só aquele e-mail como lido, sem baixar nada, e ele sai da Inbox');

  /* ---------- C6: equipamento ---------- */
  console.log('\n— C6: 🧾 equipamento');
  await zerar();
  await p.evaluate((t) => { window.__pdfTexto = t; }, NOTA);
  const antes6 = await p.evaluate(() => ({ t: DB.raw('things').length, f: DB.raw('files').length }));
  await janela(U(1)); await p.click('dialog[open] [data-cxler]');
  const conf6 = await p.waitForSelector('dialog[open] [name="_tipo"]', { timeout: 12000 }).then(() => true, () => false);
  const d6 = downloads.filter((d) => d.ch === U(1) + '/1');
  conferir(d6.length === 1 && d6[0].step === 'file' && d6[0].app === 'omnilife-one' && d6[0].auth === 'Bearer tok-mentira' && /^sb_publishable_/.test(d6[0].apikey) && d6[0].metodo === 'GET',
    'C6. baixa o anexo com o login: GET step=file, app=omnilife-one, Authorization e apikey (' + JSON.stringify(d6) + ')');
  const c6 = conf6 ? await p.evaluate(() => { const m = document.querySelector('dialog[open]'); const g = m.querySelector('[name="_guardar"]'); return { guardar: g ? g.checked : null, nome: (m.querySelector('[name="name"]') || {}).value }; }) : {};
  const meio6 = await p.evaluate(() => ({ t: DB.raw('things').length, f: DB.raw('files').length, marcou: window.__cx.rpc.some((r) => r.n === 'intake_mark_read') }));
  conferir(conf6 && c6.guardar === false, 'C6. a conferência abre com "Guardar este arquivo" DESMARCADO (D-I4) (' + JSON.stringify(c6) + ')');
  conferir(meio6.t === antes6.t && meio6.f === antes6.f && !meio6.marcou, 'C6. antes do OK nada é gravado e nada é marcado como lido');
  if (conf6) { await p.fill('dialog[open] [name="name"]', 'Geladeira Caixa'); await p.click('dialog[open] [data-ok]'); await p.waitForTimeout(800); }
  const s6 = await p.evaluate((id) => ({ t: DB.raw('things').find((x) => x.name === 'Geladeira Caixa'), f: DB.raw('files').length, lido: !!window.__cx.msgs.find((m) => m.id === id).read_at, toasts: window.__toasts.slice() }), U(1));
  conferir(!!s6.t && s6.t.garantia && (s6.t.garantia.arquivos || []).length === 0 && s6.f === antes6.f, 'C6. OK: a ficha nova, sem o arquivo original guardado');
  conferir(s6.lido, 'C6. depois de salvar, o e-mail é marcado como lido (' + s6.toasts.join(' | ') + ')');

  /* ---------- C7: cancelar ---------- */
  console.log('\n— C7: cancelar a conferência');
  await p.evaluate((m) => { window.__cx.msgs.push(Object.assign({}, m, { id: 'aaaaaaaa-0000-4000-8000-000000000017' })); }, MSGS[0]);
  ARQ['aaaaaaaa-0000-4000-8000-000000000017/1'] = ARQ[U(1) + '/1'];
  await p.evaluate(async () => { await Caixa.conferir(true); });
  await zerar();
  await janela('aaaaaaaa-0000-4000-8000-000000000017'); await p.click('dialog[open] [data-cxler]');
  const conf7 = await p.waitForSelector('dialog[open] [name="_tipo"]', { timeout: 12000 }).then(() => true, () => false);
  if (conf7) { await p.click('dialog[open] [data-x]'); await p.waitForTimeout(700); }
  const s7 = await p.evaluate(() => ({ marcou: window.__cx.rpc.some((r) => r.n === 'intake_mark_read'), naLista: Caixa.lista.some((m) => m.id === 'aaaaaaaa-0000-4000-8000-000000000017') }));
  conferir(conf7 && !s7.marcou && s7.naLista, 'C7. cancelou a conferência: não marca como lido e o e-mail continua na Inbox');

  /* ---------- C8: carro ---------- */
  console.log('\n— C8: 🚗 carro');
  await zerar();
  await p.evaluate((t) => { window.__ocr = t; }, OFICINA);
  const antes8 = await p.evaluate(() => ({ m: DB.raw('maint').length, f: DB.raw('files').length }));
  await janela(U(2)); await p.click('dialog[open] [data-cxler]');
  const conf8 = await p.waitForSelector('dialog[open] [name="itens"]', { timeout: 12000 }).then(() => true, () => false);
  const c8 = conf8 ? await p.evaluate(() => { const g = document.querySelector('dialog[open] [name="_guardarFoto"]'), mt = document.querySelector('dialog[open] [name="mt"]'); return { guardar: g ? g.checked : null, itens: document.querySelector('dialog[open] [name="itens"]').value, mt: mt ? mt.checked : null }; }) : {};
  conferir(conf8 && c8.guardar === false && /óleo/i.test(c8.itens || ''), 'C8. a conferência do serviço do carro, com o que foi lido e "Guardar a foto da nota" desmarcado (' + JSON.stringify(c8) + ')');
  conferir(c8.mt === true, 'C8. pelo omni@: "Enviar o custo para o MoneyTRIO" aparece marcado (2.30.0)');
  if (conf8) { await p.click('dialog[open] [data-ok]'); await p.waitForTimeout(900); }
  const s8 = await p.evaluate((id) => ({ m: DB.raw('maint').length, novo: DB.raw('maint').slice(-1)[0], f: DB.raw('files').length, lido: !!window.__cx.msgs.find((m) => m.id === id).read_at }), U(2));
  conferir(await p.evaluate(() => window.__mt.some((d) => /^servico:/.test(d.ref) && d.grupo === 'VEICULO')), 'C8. o custo do serviço vai ao MoneyTRIO pelo PonteMT');
  conferir(await p.evaluate(() => Caixa._limpar({ id: 'x', address: 'Docs@SolverONE.com.br', details: {} }).para === 'docs@solverone.com.br'), 'C8. a caixa guarda para qual endereço veio o e-mail (docs@ não manda ao MoneyTRIO: teste ponte-mt-omni.js P10)');
  conferir(s8.m === antes8.m + 1 && (s8.novo.files || []).length === 0 && s8.f === antes8.f && s8.lido, 'C8. salvou o serviço sem a foto e marcou o e-mail como lido (' + JSON.stringify({ m: s8.m, files: s8.novo && s8.novo.files, lido: s8.lido }) + ')');

  /* ---------- C9: lista pronta ---------- */
  console.log('\n— C9: 📋 lista pronta');
  await zerar();
  await janela(U(3)); await p.click('dialog[open] [data-cxler]');
  const res9 = await p.waitForSelector('dialog[open] [data-yes]', { timeout: 12000 }).then(() => true, () => false);
  const t9 = res9 ? await p.evaluate(() => document.querySelector('dialog[open]').innerText) : '';
  const marcou9 = await p.evaluate(() => window.__cx.rpc.some((r) => r.n === 'intake_mark_read'));
  conferir(res9 && /Vai trazer/.test(t9) && !marcou9, 'C9. o resumo do 📥 ("Vai trazer…") antes de gravar; ainda não marcado (' + t9.slice(0, 120) + ')');
  if (res9) { await p.click('dialog[open] [data-yes]'); await p.waitForSelector('dialog[open] [data-x]', { timeout: 12000 }).catch(() => {}); await p.click('dialog[open] [data-x]').catch(() => {}); await p.waitForTimeout(600); }
  const s9 = await p.evaluate((id) => ({ t: DB.raw('things').some((x) => x.name === 'Ventilador Exemplo'), lido: !!window.__cx.msgs.find((m) => m.id === id).read_at }), U(3));
  conferir(s9.t && s9.lido, 'C9. trouxe o equipamento da lista e marcou o e-mail como lido (' + JSON.stringify(s9) + ')');

  /* ---------- C10: PDF com senha ---------- */
  console.log('\n— C10: PDF com senha');
  await zerar();
  await p.evaluate((s) => { window.__senhaCerta = s; window.__pdf = []; }, SENHA_PDF);
  await janela(U(5)); await p.click('dialog[open] [data-cxler]');
  const pede1 = await p.waitForSelector('dialog[open] input[type="password"]', { timeout: 12000 }).then(() => true, () => false);
  const tp1 = pede1 ? await p.evaluate(() => document.querySelector('dialog[open]').innerText) : '';
  conferir(pede1 && /senha/i.test(tp1) && /fatura\.pdf/.test(tp1), 'C10. o PDF tem senha: o app pergunta (campo de senha) e diz qual arquivo (' + tp1.slice(0, 160) + ')');
  if (pede1) { await p.fill('dialog[open] input[type="password"]', 'errada-1'); await p.click('dialog[open] [data-ok]'); }
  const pede2 = await p.waitForFunction(() => { const m = document.querySelector('dialog[open]'); return m && m.querySelector('input[type="password"]') && /não abriu|errada|incorrect/i.test(m.innerText); }, null, { timeout: 8000 }).then(() => true, () => false);
  conferir(pede2, 'C10. senha errada: diz que não abriu e pergunta de novo');
  if (pede2) { await p.fill('dialog[open] input[type="password"]', SENHA_PDF); await p.click('dialog[open] [data-ok]'); }
  const conf10 = await p.waitForSelector('dialog[open] [name="_tipo"]', { timeout: 12000 }).then(() => true, () => false);
  conferir(conf10, 'C10. senha certa: lê o PDF e abre a conferência');
  if (conf10) { await p.click('dialog[open] [data-x]'); await p.waitForTimeout(500); }
  const s10 = await p.evaluate(async (s) => {
    const ls = JSON.stringify(Object.assign({}, localStorage)), ss = JSON.stringify(Object.assign({}, sessionStorage));
    let idb = ''; try { for (const st of ['kv']) { const v = await IDB.get(st, 'x').catch(() => null); idb += JSON.stringify(v || ''); } } catch (e) {}
    const reg = JSON.stringify(['things', 'files', 'vault', 'maint', 'settings'].map((c) => { try { return DB.raw(c); } catch (e) { return null; } }));
    return { em: [ls, ss, idb, reg].some((x) => x.includes(s)), marcou: window.__cx.rpc.some((r) => r.n === 'intake_mark_read'), pdf: window.__pdf };
  }, SENHA_PDF);
  conferir(!s10.em && !consoleTxt.some((t) => t.includes(SENHA_PDF)), 'C10. a senha não fica guardada (localStorage, sessionStorage, registros, console)');
  conferir(!s10.marcou, 'C10. desistir na conferência: não marca como lido');
  conferir(s10.pdf.every((x) => x.isEval === false), 'C10. o leitor de PDF continua com isEvalSupported: false (D-G10)');

  /* ---------- C10b/C10c (2.30.1): os dados da família para abrir arquivos com senha, tentados antes de perguntar ---------- */
  console.log('\n— C10b: o PDF abre sozinho com os dados da família');
  const CPF_FICT = '52998224725';
  await zerar();
  await p.evaluate((a) => { window.__fpv = [{ id: 'fp1', label: 'Pessoa Teste', kind: 'cpf', value: a.cpf }, { id: 'fp2', label: '', kind: 'birthdate', value: '15031980' }]; window.__senhaCerta = a.cpf.slice(0, 5); window.__pdf = []; }, { cpf: CPF_FICT });
  await janela(U(5)); await p.click('dialog[open] [data-cxler]');
  const c10b = await Promise.race([
    p.waitForSelector('dialog[open] [name="_tipo"]', { timeout: 12000 }).then(() => 'conferencia', () => 'nada'),
    p.waitForSelector('dialog[open] input[type="password"]', { timeout: 12000 }).then(() => 'pediu', () => 'nada')
  ]);
  const r10b = await p.evaluate(() => ({ rpc: window.__cx.rpc.filter((r) => r.n === 'intake_file_password_values'), dialogo: document.querySelector('dialog[open]') ? document.querySelector('dialog[open]').innerText : '' }));
  conferir(c10b === 'conferencia', 'C10b. com um CPF cadastrado e a senha = os 5 primeiros dígitos: abre a conferência sem perguntar nada (' + c10b + ')');
  conferir(r10b.rpc.length === 1 && r10b.rpc[0].a.p_group === await p.evaluate(() => S.family.id), 'C10b. pede os dados da família uma vez, com a família certa (' + JSON.stringify(r10b.rpc) + ')');
  conferir(!r10b.dialogo.includes(CPF_FICT) && !r10b.dialogo.includes(CPF_FICT.slice(0, 5)), 'C10b. o dado não aparece na tela');
  if (c10b === 'conferencia') { await p.click('dialog[open] [data-x]'); await p.waitForTimeout(500); }
  const s10b = await p.evaluate(async (c) => {
    const ls = JSON.stringify(Object.assign({}, localStorage)), ss = JSON.stringify(Object.assign({}, sessionStorage));
    const reg = JSON.stringify(['things', 'files', 'vault', 'maint', 'settings'].map((x) => { try { return DB.raw(x); } catch (e) { return null; } }));
    return [ls, ss, reg].some((x) => x.includes(c) || x.includes('15031980'));
  }, CPF_FICT);
  conferir(!s10b && !consoleTxt.some((t) => t.includes(CPF_FICT) || t.includes('15031980')), 'C10b. os dados da família não ficam guardados (localStorage, sessionStorage, registros, console)');
  console.log('\n— C10c: nenhum dado abre → pergunta como antes');
  await zerar();
  await p.evaluate(() => { window.__fpv = [{ id: 'fp3', label: '', kind: 'cep', value: '01000000' }]; window.__senhaCerta = 'outra-senha-9'; });
  await janela(U(5)); await p.click('dialog[open] [data-cxler]');
  const pede10c = await p.waitForSelector('dialog[open] input[type="password"]', { timeout: 12000 }).then(() => true, () => false);
  conferir(pede10c, 'C10c. com dados que não abrem: pergunta a senha, como antes');
  if (pede10c) { await p.click('dialog[open] [data-x]'); await p.waitForTimeout(600); }
  await p.evaluate(() => { window.__fpv = null; });

  /* ---------- C10d (2.30.1): ⚙ → Integrações → Dados para abrir arquivos com senha ---------- */
  const c10d = await p.evaluate(() => {
    const m0 = S.mode; S.mode = 'cloud';   /* o item só aparece com a família na nuvem */
    const semNuvem = (() => { S.mode = 'local'; const d = document.createElement('div'); d.innerHTML = SetViews.integr(); S.mode = 'cloud'; return !d.querySelector('[data-act="senhasArq.abrir"]'); })();
    const div = document.createElement('div'); div.innerHTML = SetViews.integr();
    const b = div.querySelector('[data-act="senhasArq.abrir"]'); let abriu = false;
    const a0 = window.SolverSenhasArquivos && SolverSenhasArquivos.abrir;
    if (window.SolverSenhasArquivos) SolverSenhasArquivos.abrir = () => { abriu = true; };
    try { ACT['senhasArq.abrir']({}); } catch (e) {}
    if (a0) SolverSenhasArquivos.abrir = a0;
    S.mode = m0;
    return { tem: !!b, txt: b ? b.closest('.card').textContent : '', abriu, master: !!window.SolverSenhasArquivos, semNuvem };
  });
  conferir(c10d.semNuvem, 'C10d. "só neste aparelho": o item não aparece (os dados ficam no servidor da família)');
  conferir(c10d.master && c10d.tem && /Dados para abrir arquivos com senha/.test(c10d.txt) && c10d.abriu, 'C10d. ⚙ → Integrações tem "Dados para abrir arquivos com senha" e abre a tela comum (' + JSON.stringify(c10d) + ')');

  /* ---------- C11: 404 e falha ao marcar ---------- */
  console.log('\n— C11: o servidor não acha o arquivo; falha ao marcar');
  await zerar();
  await janela(U(6)); await p.click('dialog[open] [data-cxler]'); await p.waitForTimeout(1500);
  const s11 = await p.evaluate((id) => ({ marcou: window.__cx.rpc.some((r) => r.n === 'intake_mark_read'), naLista: Caixa.lista.some((m) => m.id === id), toasts: window.__toasts.slice(), aberto: !!document.querySelector('dialog[open] [name="_tipo"]') }), U(6));
  conferir(!s11.marcou && s11.naLista && !s11.aberto && s11.toasts.some((t) => /não (consegui|deu)/i.test(t)), 'C11. 404: avisa que não conseguiu baixar e não marca (' + s11.toasts.join(' | ') + ')');
  await zerar();
  await p.evaluate(() => { window.__cx.falharMarcar = true; });
  await janela('aaaaaaaa-0000-4000-8000-000000000017'); await p.click('dialog[open] [data-cxfora]'); await p.waitForTimeout(300); await p.click('dialog[open] [data-yes]'); await p.waitForTimeout(600);
  const s11b = await p.evaluate(() => ({ naLista: Caixa.lista.some((m) => m.id === 'aaaaaaaa-0000-4000-8000-000000000017'), toasts: window.__toasts.slice() }));
  conferir(s11b.naLista && s11b.toasts.some((t) => /tente de novo|depois/i.test(t)), 'C11. falha ao marcar como lido: avisa e o e-mail continua na Inbox (' + s11b.toasts.join(' | ') + ')');
  await p.evaluate(() => { window.__cx.falharMarcar = false; });

  /* ---------- C12: a fila (um e-mail lido por vez; o segundo espera a vez e começa sozinho) ---------- */
  console.log('\n— C12: a fila');
  const A12 = 'aaaaaaaa-0000-4000-8000-000000000018', B12 = 'aaaaaaaa-0000-4000-8000-000000000019';
  await p.evaluate((a) => { a.ids.forEach((id) => window.__cx.msgs.push(Object.assign({}, a.m, { id }))); }, { m: MSGS[0], ids: [A12, B12] });
  ARQ[A12 + '/1'] = ARQ[U(1) + '/1']; ARQ[B12 + '/1'] = ARQ[U(1) + '/1'];
  await p.evaluate(async () => { await Caixa.conferir(true); });
  await zerar();
  /* segura a leitura do primeiro, como um anexo grande e demorado */
  await p.evaluate(() => { window.__solta = null; window.__hold = new Promise((r) => { window.__solta = r; }); const o = Garantias._lerUm; window.__lerUm0 = o; Garantias._lerUm = async function (...a) { await window.__hold; return o.apply(this, a); }; });
  await janela(A12); await p.click('dialog[open] [data-cxler]'); await p.waitForTimeout(500);
  const j12 = await janela(B12);
  conferir(j12, 'C12. enquanto o primeiro é lido, dá para abrir outro e-mail (sem "Espere")');
  if (j12) { await p.click('dialog[open] [data-cxler]'); await p.waitForTimeout(500); }
  const s12a = await p.evaluate(() => ({ toasts: window.__toasts.slice() }));
  conferir(s12a.toasts.some((t) => /na fila/i.test(t)) && !downloads.some((d) => d.ch === B12 + '/1'), 'C12. o segundo entra na fila e não baixa nada antes da vez (' + s12a.toasts.join(' | ') + ')');
  await zerar();
  await p.evaluate((id) => { ACT['caixa.abrir']({ id }); }, B12); await p.waitForTimeout(400);
  const s12b = await p.evaluate(() => ({ toasts: window.__toasts.slice(), janela: !!document.querySelector('dialog[open] [data-cxler]') }));
  conferir(!s12b.janela && s12b.toasts.some((t) => /já está na fila/i.test(t)), 'C12. tocar de novo no e-mail da fila só avisa que ele já está na fila (' + s12b.toasts.join(' | ') + ')');
  await p.evaluate(() => window.__solta());
  const conf12a = await p.waitForSelector('dialog[open] [name="_tipo"]', { timeout: 12000 }).then(() => true, () => false);
  const antesB = downloads.some((d) => d.ch === B12 + '/1');
  if (conf12a) { await p.click('dialog[open] [data-x]'); await p.waitForTimeout(300); }
  const conf12b = await p.waitForSelector('dialog[open] [name="_tipo"]', { timeout: 12000 }).then(() => true, () => false);
  conferir(conf12a && !antesB && conf12b && downloads.some((d) => d.ch === B12 + '/1'), 'C12. quando o primeiro termina, o segundo começa sozinho (baixa e abre a conferência dele)');
  if (conf12b) { await p.click('dialog[open] [data-x]'); await p.waitForTimeout(500); }
  const s12c = await p.evaluate((ids) => ({ lendo: Caixa._lendo, fila: Caixa._fila.length, naLista: ids.every((id) => Caixa.lista.some((m) => m.id === id)) }), [A12, B12]);
  conferir(!s12c.lendo && s12c.fila === 0 && s12c.naLista, 'C12. no fim a fila esvazia; os dois cancelados continuam na Inbox (' + JSON.stringify(s12c) + ')');
  await p.evaluate(() => { Garantias._lerUm = window.__lerUm0; });

  /* ---------- C13: 📑 contrato ou apólice (2.31.0, ficha contratos RN-9, CA-6) ---------- */
  console.log('\n— C13: 📑 contrato ou apólice');
  const A13 = 'aaaaaaaa-0000-4000-8000-000000000020';
  const VIDA13 = ['VIDA EXEMPLO SEGUROS S.A.', 'SEGURO DE VIDA INDIVIDUAL', 'Apólice nº 7700.12.345678', 'Vigência: 01/02/2026 a 01/02/2027', 'Coberturas', 'Morte: R$ 200.000,00', 'Central de atendimento: 0800 555 1234'].join('\n');
  await p.evaluate((m) => window.__cx.msgs.push(m), { id: A13, received_at: '2026-11-28T12:20:00Z', address: 'omni@solverone.com.br', via: 'email', status: 'stored', read_at: null, details: det('Sua apólice do seguro de vida', [{ n: 1, name: 'apolice.pdf', type: 'application/pdf', size: 30 }]) });
  ARQ[A13 + '/1'] = { b: PDF('apolice de mentira'), t: 'application/pdf' };
  await p.evaluate(async (t) => { window.__pdfTexto = t; await Caixa.conferir(true); }, VIDA13);
  await zerar();
  await janela(A13);
  conferir((await dests()).join(' ').startsWith('d1=contrato'), 'C13. "apolice.pdf": sugere 📑 Contrato ou apólice (' + (await dests()).join(' ') + ')');
  const antes13 = await p.evaluate(() => DB.raw('contratos').length);
  await p.click('dialog[open] [data-cxler]');
  const conf13 = await p.waitForSelector('dialog[open] [name="nome"]', { timeout: 12000 }).then(() => true, () => false);
  const c13 = conf13 ? await p.evaluate(() => { const q = (n) => document.querySelector('dialog[open] [name="' + n + '"]'); return { empresa: q('empresa').value, fim: q('fim').value, guardar: q('_guardar') ? q('_guardar').checked : null }; }) : {};
  conferir(conf13 && c13.empresa === 'VIDA EXEMPLO SEGUROS S.A.' && c13.fim === '2027-02-01' && c13.guardar === false, 'C13. lê e abre a conferência preenchida, com "Guardar" desmarcado (' + JSON.stringify(c13) + ')');
  conferir(await p.evaluate((a) => DB.raw('contratos').length === a.n && !window.__cx.msgs.find((m) => m.id === a.id).read_at, { n: antes13, id: A13 }), 'C13. antes do Salvar nada é gravado e o e-mail não é marcado como lido');
  if (conf13) { await p.click('dialog[open] [data-ok]'); await p.waitForTimeout(900); }
  const s13 = await p.evaluate((id) => ({ c: DB.raw('contratos').find((x) => x.empresa === 'VIDA EXEMPLO SEGUROS S.A.'), lido: !!window.__cx.msgs.find((m) => m.id === id).read_at }), A13);
  conferir(!!s13.c && s13.c.tipo === 'seguro_vida' && !(s13.c.files || []).length && s13.lido, 'C13. salvou o contrato (sem o arquivo) e marcou o e-mail como lido');

  /* ---------- EN ---------- */
  console.log('\n— EN');
  await p.evaluate(() => setLang('en')); await p.waitForTimeout(300);
  await janela(U(5));
  const en = await p.evaluate(() => document.querySelector('dialog[open]').innerText);
  conferir(/Not for OmniLife/i.test(en) && /24 hours/.test(en), 'EN. the e-mail window in English');
  await p.evaluate(() => document.querySelector('dialog[open] [data-x]').click());
  await p.evaluate(() => setLang('pt'));

  conferir(!lixo.erros.length, 'sem erro na página (' + lixo.erros.join(' | ') + ')');
  conferir(!lixo.nativos.length, 'sem alert/confirm nativo (' + lixo.nativos.join(' | ') + ')');
  await terminar(falhas, browser, 'a caixa de e-mails da família (omni@) no OmniLifeONE 2.29.1');
})().catch((e) => { console.error(e); process.exit(1); });
