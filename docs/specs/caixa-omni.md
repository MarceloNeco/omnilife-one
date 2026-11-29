# Ficha: 📬 Caixa de e-mails da família (omni@)

App: OmniLifeONE · Unidade: `caixa-omni` · Versão base da extração: 2.29.1 (28/Nov/2026), revisada na 2.30.1 · Estado: aprovada pelo dono (28/Nov/2026)
Arquivos: `index.html` (bloco `Caixa`: `pode`, `vis`, `conferir`, `_limpar`, `sugestao`, `opcoes`, `row`, `abrir`, `descartar`, `marcarLido`, `baixar`, `senhaPdf`, `ler`, `_lerUm`; `ACT["caixa.abrir"]`; `CloudDriver.poll`; o `visibilitychange`; `Inbox.unread`/`level`/`feed`; `ShopImport.abrirPdf`/`senhas`; `Garantias._lerUm`/`importar`/`conferir`; `Vida._lerTexto`/`editar`) · Testes: `teste/caixa-omni.js`

## 1. Para que serve
Alguém da família manda para **omni@solverone.com.br** a nota de um aparelho, o bilhete da garantia, o papel da oficina ou
uma lista pronta de equipamentos. O e-mail aparece na 📥 Inbox de quem cuida da família (chefe ou responsável). Ali a
pessoa escolhe para onde vai cada anexo, confere o que o leitor achou e salva. Assim, ninguém precisa baixar o anexo e
subir de novo no app.

## 2. Regras de negócio
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | Só chefe ou responsável, com a família na nuvem e a conta SolverONE ligada, vê e lê a caixa; para os outros o app nem pergunta ao servidor. | 🟢 | `Caixa.pode()`, `Caixa.vis()`, `Caixa.conferir()` |
| RN-2 | O app pergunta primeiro só quantos e-mails esperam (`intake_unread_count`); com 0 não pede a lista. | 🟢 | `Caixa.conferir()` |
| RN-3 | O app pergunta no máximo a cada 15 minutos (ao abrir, ao voltar ao app e no ciclo da nuvem); sem internet não pergunta. | 🟢 | `Caixa.INTERVALO`, `Caixa.conferir()`, `CloudDriver.poll`, `visibilitychange` |
| RN-4 | A lista traz só os não lidos, até 50 por vez. | 🟢 (o limite de 50 é 🟡: escolha técnica, não decisão do dono) | `Caixa.conferir()` (`p_only_unread`, `p_limit: 50`) |
| RN-5 | O aviso "📬 Chegou/Chegaram N e-mails" aparece uma vez para cada e-mail novo. | 🟢 | `Caixa._vistos` |
| RN-6 | Na 📥 Inbox, cada e-mail é uma linha "Importante" com assunto, quem mandou, a data e quantos anexos; tudo que vem do servidor é mostrado como texto, nunca como HTML. | 🟢 | `Caixa._limpar()`, `Caixa.row()`, `Inbox.feed` |
| RN-7 | O resumo `.txt` que o motor cria (arquivo 0) não aparece como anexo. | 🟢 | `Caixa._limpar()` (`f.n > 0`) |
| RN-8 | Destino sugerido: `.json` = 📋 lista pronta; foto ou PDF com palavra de oficina no assunto ou no nome (e carro cadastrado) = 🚗 carro; outra foto ou PDF = 🧾 equipamento; o resto = deixar de fora. Só aparecem destinos de recursos ligados. | 🟢 | `Caixa.sugestao()`, `Caixa.opcoes()`, `Rec.ok("garantias")`, `Rec.ok("cars","vida")` |
| RN-9 | "🚫 Não é para o OmniLife", depois de confirmado, marca o e-mail como lido sem baixar nada. | 🟢 | `Caixa.abrir()`, `Caixa.descartar()` |
| RN-10 | Cada anexo é baixado com o login da pessoa (o servidor decide se ela pode). | 🟢 | `Caixa.baixar()` |
| RN-11 | PDF com senha: ANTES de perguntar, o app tenta sozinho os "Dados para abrir arquivos com senha" da família (`intake_file_password_values`, com o login da pessoa, uma vez por leitura), com as combinações comuns (CPF inteiro e os 3 a 6 primeiros dígitos, os 4 ou 5 últimos; CNPJ inteiro, a raiz de 8 e os 4 a 6 primeiros; CEP inteiro e os 5 primeiros; nascimento DDMMAAAA, DDMMAA, DDMM, AAAA e AAAAMMDD). Só se nada abrir, pergunta, até 5 tentativas. Os dados e a senha ficam só na memória, nunca aparecem e nunca são gravados. | 🟡 (2.30.1, "pode" do dono de 29/Nov/2026; antes: D-I3, só perguntava) | `Caixa.senhaPdf()`, `Caixa.senhasDaFamilia()`, `Caixa.candidatas()`, `ShopImport.senhas`, `ShopImport.abrirPdf()` |
| RN-12 | A leitura roda em segundo plano (`Fundo`), com andamento e botão de cancelar; o app continua livre. | 🟢 | `Caixa._lerUm()` |
| RN-13 | Um e-mail é lido por vez; o que a pessoa manda ler enquanto outro é lido entra na fila e começa sozinho quando o atual termina. Tocar de novo num e-mail que está sendo lido ou na fila só avisa. | 🟢 (pedido do dono, 28/Nov/2026, 2.29.1) | `Caixa.ler()`, `Caixa._fila`, `Caixa._atual`, `Caixa.abrir()` |
| RN-14 | A pessoa confere cada anexo antes de salvar; o original só é guardado se ela marcar "Guardar" (começa desmarcado); fica o texto e os campos lidos. | 🟢 (decisão D-I4) | `Garantias.conferir()` (`guardar: false`), `Vida.editar()` (`guardarOpcional`) |
| RN-15 | O e-mail só é marcado como lido quando todos os anexos escolhidos foram salvos; cancelar, erro ao baixar ou falta de senha deixam o e-mail na Inbox. | 🟢 | `Caixa._lerUm()`, `Caixa.marcarLido()` |
| RN-16 | Se marcar como lido falha, o app avisa e o e-mail continua na Inbox. | 🟢 | `Caixa.marcarLido()` |
| RN-17 | Nada da caixa é gravado no aparelho: a lista e a fila ficam só na memória (fechar o app esvazia a fila; os e-mails continuam no servidor, não lidos). | 🟢 | bloco `Caixa` (sem `DB` nem `localStorage`) |
| RN-18 | O app mostra tudo o que o motor entrega para `omnilife-one`. Qual endereço (docs@, moneytrio@, omni@) entrega para qual app é regra do motor-intake. | 🟡 depende do motor: o dono pediu (28/Nov/2026) moneytrio@ só para o MoneyTRIO, omni@ só para o OmniLife e docs@ para os dois | contrato `motor-intake/supabase/functions/intake-email/README.md` |
| RN-21 | ⚙ → Integrações tem "🔑 Dados para abrir arquivos com senha", que abre a tela comum da plataforma (`senhas-arquivos.js`, cópia igual ao master do rootify-one): a mesma lista do MoneyTRIO; só chefe e responsável cadastram. | 🟡 (2.30.1, decisão D-C6 e "pode" de 29/Nov/2026) | `SolverSenhasArquivos.configurar()`/`abrir()` |
| RN-19 | E-mail sem anexo: a janela diz que não há nada para ler; o texto do corpo não é lido. | 🔴 lacuna: ler o corpo ou não | PERGUNTAS.md #1 |
| RN-20 | A caixa não tem interruptor próprio no RootifyONE; obedece só aos de Equipamentos e garantias e de Vida do carro. | 🔴 lacuna: precisa de um interruptor próprio? | PERGUNTAS.md #2 |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | membro, criança, sem conta ou "só neste aparelho" | o app confere a caixa | não pergunta nada ao servidor e não mostra e-mail | `teste/caixa-omni.js` ("C1. …") |
| CA-2 | responsável na nuvem, 0 e-mails | o app confere | só `intake_unread_count` com `omnilife-one` e a família; não lista | "C2. …" |
| CA-3 | 6 e-mails novos | o app confere e a pessoa abre a 📥 Inbox | contador, depois lista; a 📥 do topo conta; aviso uma vez; linhas com assunto escapado, 44 px, sem rolagem lateral | "C3. …" |
| CA-4 | conferiu há menos de 15 min | volta ao app | não pergunta de novo; depois de 16 min pergunta | "C4. …" |
| CA-5 | um e-mail com anexos | a pessoa toca nele | a janela lista os anexos (sem o .txt), sugere o destino e explica 24 h e "Guardar" | "C5. …" |
| CA-6 | e-mail sem interesse | "🚫 Não é para o OmniLife" e confirma | marca só ele como lido, sem baixar, e ele sai da Inbox | "C5. …" ("Não é para o OmniLife") |
| CA-7 | nota de aparelho | "📖 Ler agora" e OK na conferência | baixa com o login; "Guardar" desmarcado; nada gravado antes do OK; ficha sem o arquivo; marca como lido | "C6. …" |
| CA-8 | conferência aberta | a pessoa cancela | não marca; o e-mail fica na Inbox | "C7. …" |
| CA-9 | papel da oficina e carro cadastrado | lê e salva | conferência do serviço com "Guardar a foto" desmarcado; não guarda a foto; marca | "C8. …" |
| CA-10 | lista pronta `.json` | lê | resumo do 📥, "Trazer", e então marca | "C9. …" |
| CA-11 | PDF com senha | lê | pede a senha (campo de senha); errada pede de novo; certa lê; a senha não fica em lugar nenhum; desistir não marca | "C10. …" |
| CA-11b | PDF com senha feita de um dado que a família cadastrou | lê | abre sozinho, sem perguntar nada; o dado não aparece nem fica guardado | `teste/caixa-omni.js` ("C10b. …"; sem acerto, "C10c. …") |
| CA-11c | ⚙ → Integrações | toca em "Dados para abrir arquivos com senha" | abre a tela comum | `teste/caixa-omni.js` ("C10d. …") |
| CA-12 | o servidor não acha o anexo, ou falha ao marcar | lê ou dispensa | avisa e não marca; nada quebra | "C11. …" |
| CA-13 | um e-mail sendo lido | a pessoa abre outro e manda ler | ele entra na fila (aviso "Na fila"), nada baixado antes da vez; tocar de novo avisa "já está na fila"; quando o primeiro termina, o segundo começa sozinho; no fim a fila esvazia | "C12. …" |
| CA-14 | idioma EN | abre um e-mail | a janela em inglês | "EN. …" |
| CA-15 | idioma ES | abre um e-mail | a janela em espanhol | **sem teste** (o app ainda não mostra ES) |

## 4. Telas e fluxo
Entrada: 📥 do cabeçalho → Inbox, linhas 📬 no grupo "Importante" (rota `#/inbox`). Também o aviso "📬 Chegaram N e-mails".
Passos: tocar no e-mail → janela "📬 E-mail recebido" (um seletor de destino por anexo, nota de privacidade) → "📖 Ler
agora" ou "🚫 Não é para o OmniLife" → (carro: escolher o carro; PDF com senha: digitar a senha) → pílula do `Fundo` →
uma conferência por anexo → aviso final ("✅ Pronto…" ou "O e-mail continua na 📥 Inbox…"). Ajuda: passo 📬 no `HELP.inbox`.
Textos em PT, EN e ES (`tt`); o seletor do app ainda mostra só PT e EN.

## 5. Dados
- No servidor (motor-intake, Supabase `qvdvkqydhnadhewcidia`): funções `intake_unread_count`, `intake_message_list`,
  `intake_mark_read` (`p_app = 'omnilife-one'`, `p_group` = id da família) e a Edge Function `intake-email?step=file`.
  Os arquivos ficam cifrados lá e são apagados 24 h depois de lidos por todos os apps (30 dias se ninguém ler).
- No aparelho: nada da caixa. O que a pessoa salva vai para as coleções de sempre (`things` com `garantia`, serviço do carro,
  `files` só com "Guardar"), pelo caminho normal de cada tela.
- Sem migração: a unidade nasceu na 2.29.0.

## 6. Segurança e LGPD
- Dado pessoal: assunto, remetente e anexos (notas fiscais, papéis do carro). Só chefe e responsável veem (RN-1); o
  servidor confere de novo pelo login (RN-10).
- O texto do servidor nunca vira HTML (RN-6). Senha de PDF nunca gravada (RN-11). Nada da caixa fica no aparelho (RN-17).
- O original só fica com "Guardar" (RN-14), para gastar pouco espaço e guardar só o necessário.
- Interruptores obedecidos: `garantias` e `cars`/`vida` (RN-8). Sem interruptor próprio (RN-20).

## 7. Diretrizes da plataforma que valem aqui
Definição de pronto (aviso do dono de 13/Nov/2026): (1) manual: passo 📬 na ajuda da Inbox; (2) AssistONE: não mexido
(é da conversa ASSISTONE); (3) Novidades: 2.29.0 e 2.29.1 em `versoes.json`; (4) termos: não aplicável hoje, a caixa não
muda os termos; (5) comunicações: o aviso de e-mail parado é do motor-intake; (6) RootifyONE: falta o id do recurso (RN-20);
(7) ArchONE: dependência OmniLife → motor-intake; (8) EaglePlanONE: "OmniLife lê o omni@" concluído; (9) retrocompatibilidade:
unidade nova, nada antigo muda; (10) segurança e LGPD: seção 6; (11) qualidade: `teste/caixa-omni.js` com mutações;
(12) registro: esta ficha, `PENDENCIAS.md` #116 e #117, `ARQUITETURA.md`.
Trabalho demorado no `Fundo` (RN-12). Textos em PT, EN e ES; o seletor mostra ES só quando o app estiver 100 % traduzido.

## 8. Lacunas e perguntas
- PERGUNTAS.md #1: ler o texto do corpo do e-mail quando não há anexo? (RN-19)
- PERGUNTAS.md #2: a caixa precisa de um interruptor próprio no RootifyONE? (RN-20)
- Dependência externa (não é pergunta): o motor-intake separar as entregas por endereço (RN-18).

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 28/Nov/2026 | 2.29.0 | Unidade nova: RN-1 a RN-12 e RN-14 a RN-17 (D-I1 a D-I4) | dono, pelo motor-intake (fatia 7) |
| 28/Nov/2026 | 2.29.1 | RN-13: fila, um e-mail por vez; o segundo espera a vez e começa sozinho (antes: "Espere") | dono |
| 28/Nov/2026 | 2.29.1 | Extração inicial desta ficha (o código da 2.29.0 e da 2.29.1 veio antes da diretriz SDD) | diretriz SDD |
| 29/Nov/2026 | 2.30.1 | RN-11 muda: tenta antes os dados da família para abrir arquivos com senha, só depois pergunta; RN-21: o item em ⚙ (tela comum) | dono ("pode") |
| 28/Nov/2026 | 2.29.1 | Ficha aprovada ("pode"); perguntas #1 e #2 continuam abertas, sem impedir | dono |
