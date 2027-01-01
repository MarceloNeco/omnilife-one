/* Teste automático: conferência de integridade das bibliotecas de fora (item M6 da revisão de segurança, 2.31.1).
   O app tem um cofre de senhas; se alguém trocar uma biblioteca no endereço de fora (jsDelivr), o navegador precisa recusar.
     A. todo endereço de fora do mapa LIBS tem o seu sha384 registrado no LIBS_SRI (e não sobra registro de versão antiga)
     B. o <script> do loadScript e o <link> do CSS do Leaflet saem com integrity e crossOrigin="anonymous"
     C. arquivo adulterado: o navegador recusa, nada dele roda e o loadScript devolve erro; arquivo certo: carrega
   A internet é de mentira: o teste responde no lugar do jsDelivr, sempre com Access-Control-Allow-Origin: * (como o de verdade).
   Uso: node teste/rodar.js */
const crypto = require('crypto');
const { criarConferir, abrirApp, iniciar, terminar } = require('./_base');
const sri = (txt) => 'sha384-' + crypto.createHash('sha384').update(txt).digest('base64');

(async () => {
  const browser = await iniciar();
  const { falhas, conferir } = criarConferir();
  const { p, lixo } = await abrirApp(browser, 'celular');
  const ev = (f, a) => p.evaluate(f, a);

  /* a internet de mentira: cada endereço devolve o que estiver em "respostas" */
  const respostas = {};
  await p.route('https://cdn.jsdelivr.net/**', (r) => {
    const u = r.request().url();
    r.fulfill({ status: 200, contentType: /\.css$/.test(u) ? 'text/css' : 'application/javascript', headers: { 'Access-Control-Allow-Origin': '*' }, body: respostas[u] || '' });
  });
  const { LIBS, SRI } = await ev(() => ({ LIBS: Object.assign({}, LIBS), SRI: typeof LIBS_SRI === 'undefined' ? {} : Object.assign({}, LIBS_SRI) }));
  const scripts = Object.keys(LIBS).filter((k) => k !== 'pdfjsWorker' && k !== 'leafletCss');   /* o worker do pdf.js não passa pelo loadScript */

  console.log('\n[A. registro]');
  for (const [nome, url] of Object.entries(LIBS)) conferir(/^sha384-[A-Za-z0-9+/]{64}$/.test(SRI[url] || ''), nome + ': tem sha384 registrado para ' + url);
  conferir(Object.keys(SRI).length === Object.keys(LIBS).length && Object.keys(SRI).every((u) => Object.values(LIBS).includes(u)), 'o registro tem os mesmos endereços do mapa (nada faltando, nada sobrando)');

  /* pede a biblioteca do zero e conta o que aconteceu */
  const pedir = (url) => ev(async (u) => {
    delete window.__rodou; if (loadScript.cache) delete loadScript.cache[u];
    let ok = true; try { await loadScript(u); } catch (e) { ok = false; }
    const s = Array.from(document.querySelectorAll('script')).filter((x) => x.src === u).pop();
    return { ok, rodou: window.__rodou === true, integrity: s.integrity, cross: s.crossOrigin };
  }, url);

  console.log('\n[B e C. <script>: arquivo adulterado]');
  for (const nome of scripts) {
    const url = LIBS[nome];
    respostas[url] = 'window.__rodou = true; /* adulterado */';
    const r = await pedir(url);
    conferir(!!r.integrity && r.integrity === SRI[url] && r.cross === 'anonymous', nome + ': o <script> sai com integrity e crossOrigin="anonymous"');
    conferir(!r.ok && !r.rodou, nome + ': adulterado, o navegador recusa, nada roda e o loadScript devolve erro');
  }

  console.log('\n[C. <script>: arquivo certo]');
  /* o arquivo certo aqui é um texto de mentira com o sha384 dele registrado só na memória desta página */
  const certo = 'window.__rodou = true; /* certo */';
  respostas[LIBS.qr] = certo;
  await ev(([u, h]) => { if (typeof LIBS_SRI !== 'undefined') LIBS_SRI[u] = h; }, [LIBS.qr, sri(certo)]);
  const bom = await pedir(LIBS.qr);
  conferir(bom.ok && bom.rodou && bom.integrity === sri(certo), 'com o conteúdo certo (depois de uma recusa), a biblioteca carrega e roda');

  console.log('\n[B e C. <link> do CSS do Leaflet]');
  const css = async (corpo, registro) => {
    respostas[LIBS.leafletCss] = corpo; respostas[LIBS.leaflet] = '';
    return ev(async ([u, h]) => {
      if (h && typeof LIBS_SRI !== 'undefined') LIBS_SRI[u] = h;
      const velho = document.getElementById('leafcss'); if (velho) velho.remove();
      const espera = MapPick.lib().catch(() => {});
      const l = document.getElementById('leafcss');
      const ok = await new Promise((fim) => { l.addEventListener('load', () => fim(true)); l.addEventListener('error', () => fim(false)); });
      await espera;
      return { ok, valeu: getComputedStyle(document.documentElement).getPropertyValue('--teste-css').trim(), integrity: l.integrity, cross: l.crossOrigin };
    }, [LIBS.leafletCss, registro || '']);
  };
  const ruim = await css(':root{--teste-css:adulterado}');
  conferir(!!ruim.integrity && ruim.integrity === SRI[LIBS.leafletCss] && ruim.cross === 'anonymous', 'o <link> sai com integrity e crossOrigin="anonymous"');
  conferir(!ruim.ok && ruim.valeu === '', 'CSS adulterado: o navegador recusa e nenhum estilo dele vale');
  const cssCerto = ':root{--teste-css:certo}';
  const bomCss = await css(cssCerto, sri(cssCerto));
  conferir(bomCss.ok && bomCss.valeu === 'certo' && bomCss.integrity === sri(cssCerto), 'CSS com o conteúdo certo: carrega e vale');

  conferir(lixo.erros.length === 0, 'nenhum erro de script' + (lixo.erros.length ? ': ' + lixo.erros.join(' | ') : ''));
  await terminar(falhas, browser, 'bibliotecas de fora só entram com o conteúdo conferido.');
})().catch((e) => { console.error(e); process.exit(1); });
