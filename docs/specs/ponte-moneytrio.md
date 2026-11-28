# Ficha: 💰 Ponte com o MoneyTRIO (gastos e papéis entre os apps)

App: OmniLifeONE · Unidade: `ponte-moneytrio` · Versão base da extração: 2.29.1 (28/Nov/2026) · Estado: aprovada pelo dono (28/Nov/2026); Parte 1 feita na 2.30.0; Parte 2 espera o MoneyTRIO
Arquivos: `index.html` (`Bridge`: `post`, `cfg`, `enabled`, `pending`, `antigosCarro`, `mtPrices`, `refPrice`; `SaudeMT`; os envios em `Shop` (fim da compra), `ShopImport.toMT`, `Maint` ("✓ Feito"), `Vida.editar`; o cartão de ⚙ → Integrações `integr()`) · Contrato da Ponte: `rootify-one/PLATAFORMA-DADOS.md` (C5, `sol_ponte`) · Testes: `teste/ponte-mt-omni.js`, `teste/vida-carro-omni.js`, `teste/veiculos-omni.js`, `teste/garantias-omni.js`, `teste/giro-omni.js`, `teste/giro-moneytrio-omni.js`, `teste/mock-sol.js`

## 1. Para que serve
Quem usa o OmniLife e o MoneyTRIO não precisa anotar a mesma coisa duas vezes. O gasto da oficina anotado no OmniLife
aparece no MoneyTRIO para a pessoa confirmar. A nota de oficina ou de aparelho que chegou pelo MoneyTRIO aparece no
OmniLife para a pessoa confirmar. Pedido do dono e do motor-intake (28/Nov/2026): cada endereço de e-mail entrega só ao
seu app, e o que for do outro app segue pela Ponte.

## 2. Regras de negócio

### O que existe hoje (extração)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | "💰 Enviar gastos para o MoneyTrio" (⚙ → Integrações, ligado por padrão) deixa o gasto guardado **só neste aparelho** (`localStorage` `ecossistema.ponte.v1`), sem cifrar, nas compras, no "✓ Feito" da manutenção da casa e do carro e no serviço da Vida do carro. | 🟢 | `Bridge.post()`, `Bridge.cfg()`; chamadas em `Shop`, `ShopImport.toMT`, `Maint`, `Vida.editar` |
| RN-2 | O MoneyTRIO **nunca lê** esse lugar: nenhum gasto do OmniLife chegou lá até hoje, e o texto de ⚙ → Integrações promete o contrário. | 🟢 (conferido no MoneyTRIO 3.147: só lê `saude-resumo`) | `investify-me/modulos/ponte-omnilife.js`; PENDENCIAS #62 |
| RN-3 | Os preços de referência do MoneyTRIO (`investifyme.dados.v1`) não chegam mais ao OmniLife (cada app tem o seu endereço). | 🟢 | `Bridge.mtPrices()`; PENDENCIAS #62 |
| RN-4 | A Saúde vai de verdade pela Ponte do servidor (`saude-resumo`), cifrada com a chave da família, só por chefe ou responsável, pendente enquanto as Senhas da casa estão fechadas. | 🟢 | `SaudeMT.enviar()` |
| RN-5 | Serviço do carro já enviado (`mtEnviado`) não vai de novo; orçamento não vai. | 🟢 | `Vida.editar()` (`manda`, `ja`) |
| RN-6 | Cuidado de pet ou de equipamento não manda gasto (decisão do dono D-G2 e resposta de 23/Nov/2026). | 🟢 | `Maint` (comentário D-G2), PENDENCIAS #103 e #113 |
| RN-7 | O OmniLife não lê nada que o MoneyTRIO mande pela Ponte. | 🟢 | sem `sol_ponte_minha_caixa('omnilife-one')` no `index.html` |

### Parte 1: OmniLife → MoneyTRIO (formato confirmado pelo MoneyTRIO, 28/Nov/2026)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-8 | Os gastos de hoje (RN-1) passam a ir pela Ponte do servidor: `sol_ponte_enviar('omnilife-one','moneytrio','gasto', {v:1, cif}, família)`, cifrados com a chave da família, como a Saúde. | 🟢 formato confirmado pelo MoneyTRIO (28/Nov/2026) | resposta do MoneyTRIO |
| RN-9 | Cada gasto leva um `ref` único e estável (`compra:<id>`, `manut:<id>:<data>`, `servico:<id>`); no MoneyTRIO a chave é app + `ref`. | 🟢 formato confirmado | resposta do MoneyTRIO |
| RN-10 | Quem manda: chefe ou responsável na nuvem, com as Senhas da casa abertas. Fechadas ou sem internet: o gasto fica pendente neste aparelho e vai sozinho quando abrirem (sem pedir PIN só para isso), como a Saúde. | 🟡 proposta | modelo `SaudeMT` |
| RN-11 | Se a pessoa desligou essa integração na plataforma (`sol_ponte_enviar` devolve vazio), nada vai e o OmniLife diz isso. | 🟡 proposta | `PLATAFORMA-DADOS.md` (C5) |
| RN-12 | Nunca no meio da troca da chave de segurança, nem com a chave de antes (igual à Saúde). | 🟡 proposta | `SaudeMT.enviar()` |
| RN-13 | Aparelho novo comprado (Equipamentos e garantias) **não** manda o valor ao MoneyTRIO. | 🟢 decisão do dono (28/Nov/2026: "só o carro"; a compra já entra pela fatura do cartão) | — |
| RN-14 | No MoneyTRIO, o gasto NÃO vira lançamento sozinho: aparece em "Comprovantes a conferir" com o lançamento do banco que bate, e a pessoa liga, lança à mão ou diz que não é gasto. | 🟢 confirmado pelo MoneyTRIO (o lado deles, depois da 3.148) | resposta do MoneyTRIO |
| RN-23 | Corrigir um gasto já enviado (valor, data, categoria ou forma) manda o MESMO `ref` de novo, com os valores novos: é correção, nunca item novo. Substitui a regra antiga "não vai de novo" (RN-5) para gastos já enviados. | 🟡 proposta (contrato do MoneyTRIO) | — |
| RN-24 | Apagar no OmniLife um gasto já enviado (o serviço, a compra, ou virar orçamento) manda `acao:"apagar"` com o mesmo `ref`. No MoneyTRIO some se não foi confirmado; se foi, a pessoa decide. | 🟡 proposta (contrato do MoneyTRIO) | — |
| RN-25 | Carro: `grupo` "VEICULO" e `sub` da lista do MoneyTRIO (Mecânica e revisão, Funilaria e pintura, Pneus, Seguro Auto, IPVA e licenciamento, Combustível, Estacionamento, Tag e pedágio, Multas, Lavagem). A escolha de categoria do OmniLife passa a mostrar essa lista (hoje mostra "Revisao Periodica" e "Mecânico / Eletrico / Funilaria", que deixam de existir). Mercado: "HABITACAO"/"Supermercado". Casa: "HABITACAO"/"Manutenção" (sugestão; o MoneyTRIO pergunta se não conhecer). | 🟡 proposta (lista do MoneyTRIO) | `MT_SUB_CARRO`, `mtSubCarro()` |
| RN-26 | O gasto do carro leva `carro` (o apelido, NUNCA a placa) e `carro_ref` (o id do carro no OmniLife). | 🟡 proposta (contrato do MoneyTRIO) | — |
| RN-27 | `per` = o apelido de quem anotou; `forma` traduzida: Crédito → `cartao`, Débito → `debito`, Pix → `pix`, Dinheiro → `dinheiro`, Boleto → `boleto`; vale-alimentação e outras ficam sem `forma`. `cartao_final` e `parcelas` só quando o OmniLife souber (hoje não pergunta). | 🟡 proposta | `PAYS` |
| RN-31 | Na troca da chave de segurança, um gasto ainda não lido pelo MoneyTRIO e fechado com a chave de antes vai de novo com a nova (mesmo `ref`) e só então sai da fila; sem as duas chaves neste aparelho, fica como está. (Consequência técnica da RN-12: sem isso o gasto se perderia ou travaria o "Terminar a troca".) | 🟢 | `Giro.marcarPonte()`, `Giro.regastar()` |
| RN-32 | Limite conhecido: apagar um lembrete de manutenção inteiro não desfaz no MoneyTRIO os custos já enviados pelo "✓ Feito"; editar no aparelho B um serviço enviado pelo aparelho A manda uma vez a correção mesmo sem mudança. | 🟢 | `PonteMT.gasto()`, `Maint` |
| RN-28 | Serviço do carro salvo de um e-mail que chegou pelo **docs@** não vai pela Ponte (o MoneyTRIO já recebeu o mesmo e-mail): "Mandar ao MoneyTRIO" vem desligado, com o motivo. Pelo **omni@**, vai normalmente. | 🟡 proposta (regra do MoneyTRIO) | `Caixa` (campo `address` do e-mail) |
| RN-15 | As compras do mercado e a manutenção da casa também vão, pelo mesmo caminho do carro. | 🟢 decisão do dono ("pode" de 28/Nov/2026, com a recomendação) | — |
| RN-16 | Os gastos antigos presos neste aparelho (RN-1) não são reenviados; ⚙ → Integrações mostra a lista só para conferir (como já faz com os do carro de antes da 2.20.1). | 🟢 decisão do dono ("pode" de 28/Nov/2026, com a recomendação) | — |
| RN-17 | Os preços (OmniLife → MoneyTRIO `preco` e a volta `precos`) ficam de fora por agora; o envio de `preco` deixa de ser gravado. | 🟢 decisão do dono ("pode" de 28/Nov/2026, com a recomendação) | — |

### Parte 2: MoneyTRIO → OmniLife (formato confirmado; o código começa depois que o MoneyTRIO mandar, depois da 3.148)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-18 | O OmniLife lê a sua caixa da Ponte (`sol_ponte_minha_caixa('omnilife-one')`), só chefe ou responsável, junto com a 📬 caixa de e-mails (no máximo a cada 15 min). | 🟡 proposta | — |
| RN-19 | Dois tipos chegam, sempre depois de a pessoa confirmar no MoneyTRIO: `servico-carro` (nota ou orçamento de oficina) e `equipamento` (nota de aparelho, sem o arquivo), cifrados com a chave da família. | 🟢 formato confirmado | resposta do MoneyTRIO |
| RN-20 | Cada um aparece na 📥 Inbox ("🔗 Do MoneyTRIO"); tocar abre a mesma conferência de hoje (🚗 serviço do carro, escolhendo o carro; 🧾 equipamento), já preenchida; "🚫 Não é para o OmniLife" dispensa. Com o `carro_ref` conhecido, o carro já vem escolhido; sem ele, o app pergunta qual carro. | 🟡 proposta | reaproveita `Vida.editar()` e `Garantias.conferir()` |
| RN-29 | O OmniLife marca a mensagem como lida (`sol_ponte_marcar_lido`) assim que a GUARDA para a pessoa conferir, não quando ela confirma. O que espera conferência fica guardado na nuvem da família, cifrado e só para chefe e responsável, para qualquer um deles ver o mesmo. | 🟡 proposta (regra do MoneyTRIO; o lugar exato se detalha quando a Parte 2 começar) | — |
| RN-30 | Mensagem com `v` maior ou campo desconhecido: o campo é ignorado, nunca dá erro. | 🟢 regra dos dois lados | resposta do MoneyTRIO |
| RN-21 | O que veio do MoneyTRIO não volta para lá como gasto (o serviço nasce com `mtEnviado`). | 🟡 proposta | — |
| RN-22 | Sem as Senhas da casa abertas a mensagem não abre: a linha diz "Abra as Senhas da casa para ver". | 🟡 proposta | — |

## 3. Critérios de aceite
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | integração ligada | o dono salva um serviço do carro com custo | hoje: fica em `ecossistema.ponte.v1` (RN-1) | `teste/vida-carro-omni.js` (Bridge de mentira) |
| CA-2 | Saúde ligada, Senhas abertas | muda o médico | `saude-resumo` cifrado vai pela Ponte | `teste/giro-omni.js` (G13), `teste/giro-moneytrio-omni.js` (G6) |
| CA-3 | Parte 1, Senhas abertas, na nuvem | salva um serviço do carro com custo e "Mandar ao MoneyTRIO" | uma mensagem `gasto` na `sol_ponte`, `{v:1, cif}`, que abre com a chave da família e traz valor, data, grupo, sub, descrição e `ref` | `teste/ponte-mt-omni.js` P1 |
| CA-4 | Parte 1, Senhas fechadas | salva o serviço | fica pendente; ao abrir as Senhas, vai uma vez só | `teste/ponte-mt-omni.js` P5 |
| CA-5 | Parte 1 | salva de novo o mesmo serviço sem mudar nada | não manda de novo | `teste/ponte-mt-omni.js` P2 |
| CA-5b | Parte 1, serviço já enviado | muda o valor | manda o mesmo `ref` com o valor novo | `teste/ponte-mt-omni.js` P3 |
| CA-5c | Parte 1, serviço já enviado | apaga o serviço (ou vira orçamento) | manda `acao:"apagar"` com o mesmo `ref` | `teste/ponte-mt-omni.js` P4 |
| CA-5d | Parte 1 | anota um serviço do carro | `grupo` VEICULO, `sub` da lista do MoneyTRIO, `carro` = apelido, `carro_ref`, sem placa em lugar nenhum | `teste/ponte-mt-omni.js` P1, P4; `veiculos-omni.js` |
| CA-5e | Parte 1, compra no Crédito | termina a compra | `forma` = `cartao`, `per` = apelido de quem anotou | `teste/ponte-mt-omni.js` P8 |
| CA-5f | Parte 1, e-mail do docs@ com nota de oficina | salva o serviço pela 📬 caixa | não manda ao MoneyTRIO e diz por quê; pelo omni@, manda | `teste/ponte-mt-omni.js` P10; `caixa-omni.js` C8 |
| CA-6 | Parte 1, integração desligada na plataforma | salva | nada vai e o app avisa | `teste/ponte-mt-omni.js` P6 |
| CA-7 | Parte 1, troca da chave em curso | salva | fica pendente e vai com a chave nova | `teste/ponte-mt-omni.js` P7, P12 |
| CA-8 | Parte 2, uma `servico-carro` do MoneyTRIO | o responsável abre a 📥 Inbox e confirma | vira um serviço na Vida do carro, marca como lido e não volta ao MoneyTRIO | **sem teste** (a fazer) |
| CA-9 | Parte 2, uma `equipamento` | confirma | vira um aparelho em Equipamentos e garantias e marca como lido | **sem teste** (a fazer) |
| CA-10 | Parte 2 | "🚫 Não é para o OmniLife" | marca como lido sem salvar | **sem teste** (a fazer) |
| CA-11 | Parte 2, membro ou criança | abre a 📥 Inbox | não vê nada da Ponte | **sem teste** (a fazer) |
| CA-13 | Parte 1, membro ou "só neste aparelho" | anota serviço ou compra | a caixinha do MoneyTRIO nem aparece | `teste/ponte-mt-omni.js` P11 |
| CA-14 | Parte 1, gasto não lido com a chave de antes | a troca da chave termina | vai de novo com a nova e só então sai da fila | `teste/ponte-mt-omni.js` P12 |
| CA-12 | Parte 1 e 2, com o MoneyTRIO de verdade | os dois apps conversam | o MoneyTRIO mostra o gasto para confirmar; o OmniLife mostra o que ele mandou | **sem teste** (a fazer, como o G6 com `MONEYTRIO=`) |

## 4. Telas e fluxo
- ⚙ → Integrações → "💰 MoneyTrio (BudgetONE)": o interruptor de hoje; o texto de ajuda passa a dizer a verdade (vai pelo
  servidor, só com as Senhas da casa abertas, a pessoa confirma no MoneyTRIO); "⏳ N gastos esperando" quando houver pendentes.
- Onde se manda (sem mudança de tela): fim da compra, "✓ Feito" da manutenção, serviço da Vida do carro (inclusive pela 📬 caixa).
- Parte 2: 📥 Inbox, linhas "🔗 Do MoneyTRIO" no grupo "Importante" → a conferência de sempre.
- Textos em PT, EN e ES.

## 5. Dados
- Hoje: `localStorage` `ecossistema.ponte.v1` (`{v, msgs:[{id, de, para, tipo, dados, criadoEm, lidoEm}]}`), até 800 mensagens.
- Formato confirmado pelo MoneyTRIO (28/Nov/2026): `sol_ponte` (Supabase, contrato C5; não se apaga). `dados` = `{v:1, cif}`;
  `cif` = o pacote do cofre `{c:1, kv, fk, iv, ct}` com a chave da família.
  - `gasto` (OmniLife → MoneyTRIO): `{v:1, ref, valor, data, grupo, sub, desc, per, forma, origem:"omnilife-one", moeda?,
    parcelas?, cartao_final?, carro?, carro_ref?, acao?}`. `valor` em reais, positivo, 2 casas (o total, se parcelado);
    `data` AAAA-MM-DD; `moeda` "BRL" se faltar; `forma` ∈ pix · cartao · dinheiro · boleto · debito; `acao:"apagar"`.
  - `servico-carro` (MoneyTRIO → OmniLife): `{v:1, ref:"mt:<id>", data, valor, oficina, desc, itens?:[{produto, quantidade,
    valor}], km?, orcamento?, parcelas?, categoria?, carro?, carro_ref?, origem:"moneytrio"}`.
  - `equipamento` (MoneyTRIO → OmniLife): `{v:1, ref, data, valor, loja, nome, marca?, modelo?, garantia_meses?,
    origem:"moneytrio"}`; o arquivo da nota não vai.
- Pendentes da Parte 1: neste aparelho, até irem (sem cifrar, como hoje; só valor, data e descrição).

## 6. Segurança e LGPD
- Valores, datas, oficina, loja e nome do aparelho: só chefe e responsável abrem (chave da família); nem a SolverONE lê.
- O valor pago de um aparelho continua trancado nas Senhas da casa (regra das Garantias); a Parte 2 grava lá também.
- Nada da Ponte vai para membro nem criança. Integração opcional, desligável pela pessoa (C5).

## 7. Diretrizes da plataforma que valem aqui
Integração nova (Parte 2) só com a regra zero (pedido do dono pelo motor-intake, 28/Nov/2026). Definição de pronto:
(1) ajuda de ⚙ → Integrações; (3) Novidades; (6) RootifyONE: interruptor da integração (`sol_ponte_config`); (7) ArchONE:
OmniLife ↔ MoneyTRIO pela `sol_ponte`; (9) retrocompatibilidade: RN-16; (10) segurança: seção 6; (11) testes CA-3 a CA-12;
(12) esta ficha. Trabalho de abrir e cifrar é rápido: não precisa do `Fundo`.

## 8. Lacunas e perguntas
- Nenhuma pergunta aberta (as #3 a #5 foram respondidas no "pode" de 28/Nov/2026).
- Dependência: o MoneyTRIO confirmar o formato (seção 5) e fazer o lado dele (mostrar para confirmar; mandar `servico-carro`
  e `equipamento`).

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 06/Nov/2026 | 2.23.0 | RN-4: Saúde pela Ponte | MoneyTRIO, aprovado pelo dono |
| 28/Nov/2026 | 2.29.1 | Extração (RN-1 a RN-7) e proposta das Partes 1 e 2 (RN-8 a RN-22); RN-13 decidida pelo dono | dono, pelo motor-intake |
| 28/Nov/2026 | 2.29.1 | Ficha aprovada ("pode"); RN-15, RN-16 e RN-17 decididas com as recomendações | dono |
| 28/Nov/2026 | 2.30.0 | Parte 1 feita (`PonteMT`), com o "pode" do dono; RN-31 (a troca da chave reenvia o gasto não lido) e RN-32 (limites) acrescentadas como consequência técnica; RN-5 substituída pela RN-23 | dono |
| 28/Nov/2026 | 2.29.1 | Formato confirmado pelo MoneyTRIO: RN-8, RN-9, RN-14, RN-19 e RN-30 confirmadas; novas RN-23 a RN-29 (correção e apagar pelo mesmo `ref`, categorias do carro do MoneyTRIO, apelido do carro sem placa, `per` e `forma`, docs@ não passa pela Ponte, marcar lido ao guardar). Espera o "pode" | MoneyTRIO |
