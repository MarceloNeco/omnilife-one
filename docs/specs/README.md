# Especificações do OmniLifeONE (`docs/specs/`)

Modelo e regras: `rootify-one/docs/specs/sdd-solverone.md` (diretriz do dono, 28/Nov/2026). Toda mudança de
comportamento começa pela ficha da unidade que ela toca; o dono dá o "pode" na ficha, e só depois vem o código com teste.
O app ainda não foi extraído inteiro: aqui só entram as unidades que estamos mexendo.

Legenda: 🟢 confirmada no código · 🟡 inferida · 🔴 lacuna (vira pergunta em `PERGUNTAS.md`).

| Unidade | Ficha | Estado | Versão base | Data |
|---|---|---|---|---|
| 📬 Caixa de e-mails da família (omni@) | [caixa-omni.md](caixa-omni.md) | aprovada (28/Nov/2026) | 2.29.1 | 28/Nov/2026 |
| 💰 Ponte com o MoneyTRIO | [ponte-moneytrio.md](ponte-moneytrio.md) | aprovada; Parte 1 feita na 2.30.0, Parte 2 espera o MoneyTRIO | 2.30.0 | 28/Nov/2026 |
| 📑 Contratos e apólices | [contratos.md](contratos.md) | aprovada (29/Nov/2026), a construir | 2.30.1 | 29/Nov/2026 |

Outros arquivos: [PERGUNTAS.md](PERGUNTAS.md) (lacunas para o dono) · [RASTREABILIDADE.md](RASTREABILIDADE.md) (código → regra → teste).
