# Ficha: 📑 Contratos e apólices

App: OmniLifeONE · Unidade: `contratos` · Versão base: 2.30.1 (29/Nov/2026) · Estado: aprovada pelo dono (29/Nov/2026), com os acréscimos dele (estado, encerrar, arquivados, edição livre); construída na 2.31.0
Arquivos: `index.html` (bloco `Contratos`, 2.31.0; reaproveita `Cars` (seguro do carro), `Saude`/`health` (plano), `Garantias`
(estendida), `Caixa` (📬), `ShopImport.pdf`/`OCR`, `Alerts`, `Agenda`, `Vault` (Senhas da casa)) · Testes: `teste/contratos-omni.js` (K1–K4), `teste/caixa-omni.js` C13
Decisões de origem: D-C1 (tela que junta tudo, sem recadastrar), D-C4 (lê o documento, fica só o que foi lido; o arquivo só com "Guardar"), D-C6
(PDF com senha pelos dados da família). Pedido do dono de 29/Nov/2026 ("faça o contratos e a policy").

## 1. Para que serve
Num lugar só, tudo o que a família tem contratado e que vence: seguros (carro, vida, casa), plano de saúde, garantias estendidas e
contratos (aluguel, serviço, compra). Para cada um: de quem é, até quando vale, o que cobre, para quem ligar numa emergência e quem é o
corretor. O app avisa antes de vencer. A apólice que chega pelo omni@ (ou por foto/PDF) é lida e vira um item, sem digitar.

## 2. Regras de negócio (proposta)
| # | Regra | Confiança | Fonte |
|---|---|---|---|
| RN-1 | A tela junta o que já existe, sem copiar nem recadastrar: o seguro de cada carro (ficha do carro), o plano de saúde de cada pessoa (Saúde), as garantias estendidas (Equipamentos) e os contratos novos desta tela. Tocar num item que mora em outra tela leva para lá. | 🟡 proposta (D-C1) | — |
| RN-2 | Item novo desta tela: tipo (seguro de vida, seguro residencial, outro seguro, plano de saúde, aluguel, serviço, compra, outro), nome, empresa, de quem é ou o que cobre (pessoas, carro, casa), vigência (início e fim), renova sozinho (sim/não/não sei), coberturas (uma por linha), telefones de atendimento e assistência (um por linha), corretor (nome, telefone, e-mail), observações. | 🟡 proposta | — |
| RN-3 | Número da apólice ou do contrato e valores (prêmio, parcelas) ficam trancados nas Senhas da casa, como a placa do carro e o valor pago das garantias. | 🟡 proposta (regra das Garantias e do carro) | `Vault`, `CAR_SEC` |
| RN-4 | Avisos de vencimento: 30 dias e 7 dias antes do fim, na 📥 Inbox e na Agenda, para chefe e responsável. "Renova sozinho = sim" troca o texto para "confira a renovação". | 🟡 proposta | modelo `Alerts` dos documentos |
| RN-5 | Ler uma apólice (📬 omni@, foto ou PDF): o leitor do aparelho acha os campos do modelo da SUSEP (seguradora, nº, vigência, segurado, bem, coberturas, franquia, prêmio, parcelas, corretor, assistência 24h); sem acerto suficiente, a IA (pelo porteiro `solverone-ia`, com CPF, placa, chassi e nomes mascarados) completa. A pessoa confere tudo antes de salvar. | 🟡 proposta (o leitor aprende pelo modelo padrão, com exemplos de mentira — decisão do dono de 29/Nov/2026) | `Garantias._lerUm` (modelo) |
| RN-6 | Apólice de seguro de carro com um carro cadastrado: a conferência pergunta qual carro e atualiza a ficha do seguro DELE (um lugar só); o seguro que estava lá antes vira um contrato encerrado ("trocado por outro") nos Arquivados, para consulta. | 🟡 (D-C1; o histórico pelo pedido de auditoria do dono, 29/Nov/2026) | `Cars` |
| RN-7 | Fica no app só o que foi lido e conferido; o arquivo original só com "Guardar este arquivo" (desmarcado), trancado como os documentos do carro. | 🟢 regra já decidida (D-C4, D-I4) | `Caixa`, `Garantias.conferir` |
| RN-8 | PDF com senha: os dados da família primeiro, depois pergunta (a mesma regra da caixa). | 🟢 (2.30.1) | `Caixa.senhaPdf` |
| RN-9 | A 📬 caixa ganha o destino "📑 Contrato ou apólice" (sugerido quando o assunto ou o nome do arquivo fala de apólice, seguro, contrato, plano ou proposta). | 🟡 proposta | `Caixa.sugestao`/`opcoes` |
| RN-10 | Nada vai ao MoneyTRIO (o prêmio e as parcelas já entram pelo banco, como na compra de aparelho). | 🟡 proposta (mesma lógica da RN-13 da ponte) | — |
| RN-11 | Quem vê: a família toda vê nome, empresa, vigência, estado e os telefones de emergência (guincho, assistência); só chefe e responsável veem coberturas, corretor e o que está trancado, e só eles cadastram, editam e encerram. | 🟢 decisão do dono (29/Nov/2026) | — |
| RN-12 | Interruptor próprio no RootifyONE (`data-recurso="contratos"`); desligado, a tela some e a 📬 caixa não oferece o destino. | 🟡 proposta | `Rec.ok` |
| RN-13 | Onde fica: dentro de "Documentos" (uma parte "📑 Contratos"), sem item novo no menu principal; o dono vai rever o menu inteiro depois. | 🟢 decisão do dono (29/Nov/2026: "categorizada, não inventar opção no menu principal") | — |
| RN-14 | Todo contrato tem estado: **ativo** ou **encerrado**. Encerrar pede a data do encerramento (pode ser antes do fim da vigência) e como terminou: venceu · cancelei · a empresa cancelou · distrato (acordo) · quitado · trocado por outro · outro; e uma observação. | 🟢 pedido do dono (29/Nov/2026) | — |
| RN-15 | Encerrado = arquivado: sai da lista principal e dos avisos e vai para "🗄 Arquivados" (com busca), para consulta e auditoria. Desarquivar volta ao ativo. Arquivar não apaga nada. | 🟢 pedido do dono | — |
| RN-16 | Depois do fim da vigência, o contrato não se arquiva sozinho: aparece "Venceu: renovou ou encerrou?" (renovou = nova vigência; encerrou = RN-14). | 🟡 proposta | — |
| RN-17 | Itens que moram em outra tela (seguro do carro, plano da Saúde, garantia estendida) também se encerram aqui: fica uma cópia encerrada nos Arquivados e o app pergunta se tira de lá. | 🟡 proposta (pedido do dono: "qualquer contrato") | — |
| RN-18 | Edição livre: todo campo se edita a qualquer momento, também o que foi lido de uma apólice. Cada item guarda o histórico de estado (encerrou, desarquivou: quando e quem). | 🟢 pedido do dono ("flexibilidade de edição") | — |
| RN-19 | Os contratos (ativos e arquivados) entram na 🔍 busca do app. | 🟡 proposta (pedido do dono: busca) | `Busca` |

## 3. Critérios de aceite (a testar na construção)
| # | Dado | Quando | Então | Teste |
|---|---|---|---|---|
| CA-1 | um carro com seguro, uma pessoa com plano, um aparelho com estendida | abre a tela | os três aparecem, com vigência, sem nada copiado; tocar leva à tela de origem | `teste/contratos-omni.js` K1a |
| CA-2 | — | cadastra um seguro de vida | aparece na lista; nº e valor trancados nas Senhas da casa | `teste/contratos-omni.js` K1b |
| CA-3 | um contrato que vence em 30 e em 7 dias | o app confere os avisos | aviso na 📥 e na Agenda, uma vez cada | `teste/contratos-omni.js` K2e |
| CA-4 | uma apólice de mentira no modelo SUSEP (texto) | lê sem IA | seguradora, nº, vigência, coberturas, franquia, corretor e assistência achados | `teste/contratos-omni.js` K3a, K3b, K3c |
| CA-5 | apólice de seguro de carro e um carro cadastrado | confere e salva | a ficha do seguro do carro é atualizada; nenhum contrato duplicado | `teste/contratos-omni.js` K3e |
| CA-6 | e-mail do omni@ com "apolice.pdf" | abre na 📥 | sugere "📑 Contrato ou apólice"; lê; "Guardar" desmarcado; marca como lido só depois de salvar | `teste/caixa-omni.js` C13, `teste/contratos-omni.js` K3d, K3f |
| CA-7 | interruptor desligado | — | a tela e o destino somem | `teste/contratos-omni.js` K1f, K3f |
| CA-8 | membro da família | abre a tela | vê o que a RN-11 decidir, e não cadastra | `teste/contratos-omni.js` K1c |
| CA-9 | EN e ES | abre a tela | textos traduzidos | `teste/contratos-omni.js` K1g (EN; ES: sem teste) |
| CA-10 | um plano de saúde ativo com vigência até o ano que vem | encerra hoje, "cancelei" | sai da lista e dos avisos; aparece em Arquivados com a data e o motivo; desarquivar devolve | `teste/contratos-omni.js` K2a, K2b, K2c |
| CA-11 | um contrato que já venceu | abre a tela | "Venceu: renovou ou encerrou?"; não arquiva sozinho | `teste/contratos-omni.js` K2d |
| CA-12 | um contrato arquivado | busca pelo nome na 🔍 | acha, marcado "arquivado" | `teste/contratos-omni.js` K2f |
| CA-13 | um contrato lido de uma apólice | edita qualquer campo | salva; o histórico de estado continua | `teste/contratos-omni.js` K1d, K2a, K2c |

## 4. Telas e fluxo
☰ → 🗂️ Documentos → parte "📑 Contratos" (rota `#/docs/contratos`). Topo: "Vencem logo" (até 60 dias). Grupos: 🛡 Seguros · 🏥 Planos de saúde ·
🧾 Garantias estendidas · 📄 Contratos. Botões: "＋ Novo", "📷 Ler apólice ou contrato" (foto ou PDF) e "🗄 Arquivados" (com busca). Na ficha: "Encerrar" (ou "Desarquivar"). Ficha do item: vigência,
coberturas, telefones (tocar liga), corretor (ligar, e-mail), 🔒 nº e valores (com as Senhas da casa abertas), arquivo (se guardado).
Da 📬 caixa: destino "📑 Contrato ou apólice" → leitura no `Fundo` → conferência → salvar. Ajuda (manual) e passo no AssistONE
pedidos à conversa ASSISTONE (não mexemos no AssistONE).

## 5. Dados
Coleção nova `contratos` (na nuvem, cifrada como as outras, `vis` conforme RN-11): `{tipo, nome, empresa, pessoas[], bem:{tipo, id}, inicio,
fim, renova, coberturas, telefones, corretor:{nome, tel, email}, obs, files[], vaultId, estado: "ativo"|"encerrado", encerrado:{em, como, obs},
origem?: "carro:<id>"|"saude:<pessoa>"|"garantia:<id>" (cópia arquivada de item de outra tela), hist:[{em, por, acao}]}`. Nº e valores no item das Senhas da casa
(`vaultId`). Seguro do carro, plano e estendida continuam onde estão (RN-1). Sem migração.

## 6. Segurança e LGPD
Apólice tem CPF, endereço, placa, chassi e valores: para a IA vai só o texto mascarado; nº e valores trancados; o arquivo só com
"Guardar". Nada de dado real nos testes nem no repositório.

## 7. Diretrizes da plataforma que valem aqui
Regra zero (tela nova: este pedido do dono); IA só pelo `solverone-ia`; `Fundo` para a leitura; PT, EN e ES; Definição de pronto
(manual, Novidades, RootifyONE com o interruptor novo, ArchONE sem integração nova, testes, esta ficha).

## 8. Lacunas e perguntas
- Nenhuma pergunta aberta (#6 e #7 respondidas em 29/Nov/2026).
- Termos (respondido ao dono): distrato = acordo das duas partes (típico de imóvel na planta, Lei 13.786/2018); plano de saúde e
  seguro = cancelamento; financiamento = quitação antecipada. Na tela: "Encerrado" + "como terminou".

## 9. Histórico
| Data | Versão | O que mudou na regra | Quem pediu |
|---|---|---|---|
| 29/Nov/2026 | 2.30.1 | Proposta inicial (unidade nova) | dono |
| 29/Nov/2026 | 2.30.1 | Aprovada; RN-11 e RN-13 decididas; acrescentadas RN-14 a RN-19 (estado, encerrar com data e motivo, arquivados com busca, edição livre, histórico) | dono |
| 29/Nov/2026 | 2.31.0 | Construída (K1–K4). Detalhes da construção: a cópia arquivada de um item de outra tela esconde o original enquanto a vigência for a mesma; os avisos são só dos contratos desta tela (o carro, a saúde e as garantias já avisam nos deles); a IA só é chamada quando o aparelho não achou seguradora, vigência e coberturas | dono |
