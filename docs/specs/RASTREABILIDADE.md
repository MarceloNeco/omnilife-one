# Rastreabilidade: código → regra → teste

| Arquivo → função | Ficha e regra | Teste que prova |
|---|---|---|
| `index.html` → `Caixa.pode()`, `Caixa.vis()` | caixa-omni RN-1 | `teste/caixa-omni.js` C1 |
| `index.html` → `Caixa.conferir()` | caixa-omni RN-2, RN-3, RN-4, RN-5 | C2, C3, C4 |
| `index.html` → `Caixa._limpar()`, `Caixa.row()`, `Inbox.feed` | caixa-omni RN-6, RN-7 | C3, C5 |
| `index.html` → `Caixa.sugestao()`, `Caixa.opcoes()` | caixa-omni RN-8 | C5 |
| `index.html` → `Caixa.abrir()`, `Caixa.descartar()` | caixa-omni RN-9 | C5 |
| `index.html` → `Caixa.baixar()` | caixa-omni RN-10 | C6, C11 |
| `index.html` → `Caixa.senhaPdf()`, `Caixa.senhasDaFamilia()`, `Caixa.candidatas()`, `ShopImport.abrirPdf()` | caixa-omni RN-11 | C10, C10b, C10c |
| `index.html` → `SenhasArq`; `senhas-arquivos.js` (master) | caixa-omni RN-21 | C10d |
| `index.html` → `Caixa._lerUm()` (Fundo) | caixa-omni RN-12, RN-15 | C6, C7, C8, C9, C11 |
| `index.html` → `Caixa.ler()`, `Caixa._fila` | caixa-omni RN-13 | C12 |
| `index.html` → `Garantias.conferir()`, `Vida.editar()` | caixa-omni RN-14 | C6, C8 |
| `index.html` → `Caixa.marcarLido()` | caixa-omni RN-15, RN-16 | C6, C9, C11 |
| `index.html` → bloco `Caixa` | caixa-omni RN-17 | C10 (a senha não fica no armazenamento); a lista e a fila fora do aparelho: **sem teste** |
| `index.html` → textos `tt()` da caixa | caixa-omni CA-14, CA-15 | EN (ES: sem teste) |
| `index.html` → `SaudeMT.enviar()` | ponte-moneytrio RN-4 | `teste/giro-omni.js` G13, `teste/giro-moneytrio-omni.js` G6 |
| `index.html` → `Maint` (D-G2) | ponte-moneytrio RN-6 | `teste/garantias-omni.js` |
| `index.html` → `PonteMT.gasto()`, `montar()`, `_enviar()` | ponte-moneytrio RN-8 a RN-12, RN-23, RN-26, RN-27 | `teste/ponte-mt-omni.js` P1–P3, P5–P8 |
| `index.html` → `PonteMT.apagar()`; `Vida.editar()`/`Vida.apagar()`; compra apagada | ponte-moneytrio RN-24 | P4 |
| `index.html` → `MT_SUB_CARRO`, `mtSubCarro()`, `mtSubOk()` | ponte-moneytrio RN-25 | P1, P4, `teste/veiculos-omni.js` |
| `index.html` → `PonteMT.mostra()` e as caixinhas | ponte-moneytrio RN-10, RN-13 | P11, `teste/garantias-omni.js` |
| `index.html` → `Vida.editar(…, {docs})`, `Caixa._limpar()` (`para`) | ponte-moneytrio RN-28 | P10, `teste/caixa-omni.js` C8 |
| `index.html` → `Giro.marcarPonte()`, `Giro.regastar()` | ponte-moneytrio RN-31 | P12 |
| `index.html` → `PonteMT.antigos()`, `SetViews.integr()` | ponte-moneytrio RN-16, RN-17 | P13 |
| (Parte 2, a construir) | ponte-moneytrio RN-18 a RN-22, RN-29, RN-30 | CA-8 a CA-12: **sem teste** |
| `index.html` → `Contratos.deFora()`, `Contratos.todos()`, `ACT["ctr.ir"]` | contratos RN-1 | `teste/contratos-omni.js` K1a |
| `index.html` → `Contratos.editar()`, `CT_TIPOS` | contratos RN-2, RN-18 | K1b, K1d |
| `index.html` → `Contratos.segredo()`, `Contratos.guardarSegredo()` (`"cv_" + id`) | contratos RN-3 | K1b, K1d |
| `index.html` → `Contratos.pode()`, `Contratos.ver()` | contratos RN-11 | K1c |
| `index.html` → `Contratos.seg()`, `SCREENS.docs` (`#/docs/contratos`) | contratos RN-13 | K1e |
| `index.html` → `Rec.SUB["docs/contratos"]`, `Rec.ACT.ctr`; `recursos-do-app.json` "documentos.contratos" | contratos RN-12 | K1f |
| `index.html` → `Contratos.view()` ("Vencem logo", 60 dias) | contratos seção 4 | K1a |
| `index.html` → `Contratos.encerrar()`, `CT_COMO`, `_hist()` | contratos RN-14, RN-18 | K2a, K2d |
| `index.html` → `Contratos.arqView()`, `arquivados()`, `desarquivar()`, `SCREENS.docs.after` (`#ctrq`) | contratos RN-15 | K2b, K2c |
| `index.html` → `Contratos.renovou()`, o cartão "Venceu: renovou ou encerrou?" | contratos RN-16 | K2d |
| `index.html` → `Contratos.marcos()`, `agenda()`; `Alerts.list`, o aviso do celular, `Agenda.occurrences`, `ev.edit` | contratos RN-4 | K2e |
| `index.html` → `Contratos._copia()`, `_tirarDeLa()`, `_arquivou()` | contratos RN-17 | K2g |
| `index.html` → `Search.sources()` (grupo "kt") | contratos RN-19 | K2f |
| `index.html` → `Contratos.local()`, `mascarar()`, `prompt()`, `daIA()`, `_juntar()`, `_lerUm()` | contratos RN-5 | K3a, K3b, K3c |
| `index.html` → `Contratos.noCarro()` | contratos RN-6 | K3e |
| `index.html` → `Contratos.conferir()`, `lerArquivos()` (senha do PDF: `Caixa.senhaPdf`) | contratos RN-7, RN-8 | K3d (a senha: `teste/caixa-omni.js` C10b) |
| `index.html` → `Caixa.contratoOk()`, `sugestao()`, `opcoes()`, `_lerUm()` (destino `contrato`) | contratos RN-9, RN-12 | K3f, `teste/caixa-omni.js` C13 |
| (nada vai ao MoneyTRIO: não há chamada à Ponte no bloco) | contratos RN-10 | leitura do código |
| `index.html` → `Contratos.AJUDA()`, `HELP.contratos`, `Rec.AJUDA.contratos` | contratos seção 7 (manual) | K4 |
