# Quiz Demanda Qualificada

Diagnóstico gamificado para tatuadores e estúdios (Tatuador de Elite + Castelo Ads). São 5 perguntas, uma nota de 0 a 10, um radar de atributos e a liberação do e-book **Demanda Qualificada** depois do cadastro.

## Estrutura

```
public/
  index.html   página completa do quiz (HTML, CSS e JS num só arquivo)
  logo.png     logo Tatuador de Elite
  capa.jpg     capa do e-book
  ebook.pdf    e-book Demanda Qualificada
api/
  lead.js      backend que recebe os cadastros e repassa para o webhook/CRM
vercel.json    configuração de hospedagem (Vercel)
```

## Como colocar no ar (Vercel)

1. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e importe este repositório.
2. Em **Settings → Environment Variables**, cadastre:
   - `LEAD_WEBHOOK_URL`: endereço do webhook que vai receber os leads (Make, Zapier, n8n, RD Station, Google Sheets via Apps Script etc.). **Obrigatória.**
   - `LEAD_WEBHOOK_TOKEN`: opcional. Vai no cabeçalho `Authorization: Bearer ...`.
   - `ALLOWED_ORIGIN`: opcional. É o domínio do quiz, por exemplo `https://quiz.casteloads.com.br`, e bloqueia envios vindos de outros sites.
3. Faça o deploy. Para usar um domínio próprio, vá em **Settings → Domains**.

Sem a `LEAD_WEBHOOK_URL`, o backend responde `503` e a tela final mostra um aviso de que o cadastro **não** foi salvo. Nada é simulado.

## Configurações na página (`public/index.html`, início do `<script>`)

| Constante | Para que serve |
|---|---|
| `EVAL_URL` | Destino do botão "Quero minha avaliação estratégica". Hoje aponta para casteloads.com.br. Troque por um link de WhatsApp (`https://wa.me/55...`) ou de agendamento. |
| `META_PIXEL_ID` | ID do Meta Pixel. Vazio desativa. |
| `GA4_ID` | ID do Google Analytics 4 (`G-XXXX`). Vazio desativa. |

Ainda falta preencher na política de privacidade: `[CANAL DE CONTATO PARA PRIVACIDADE]` e `[Link da política de privacidade completa]`.

## Dados enviados ao webhook

Lead (`tipo: "lead"`): `lead_id`, `nome`, `telefone`, `instagram`, `resposta_p1` a `resposta_p4`, `faixa_faturamento`, `pontuacao_posicionamento`, `pontuacao_trafego`, `pontuacao_conscientizacao`, `pontuacao_qualidade_leads`, `pontuacao_geral`, `classificacao`, `pontos_melhoria`, `qualificacao_comercial`, `autorizacao_contato_comercial`, `aceite_privacidade`, `data_hora`, `origem`, `utm`, `clique_download`, `clique_avaliacao` e `recebido_em`.

Cliques (`tipo: "evento"`): `lead_id`, `evento` (`clique_download` ou `clique_avaliacao`) e `data_hora`. Use o `lead_id` para atualizar o lead no CRM.

## Eventos de rastreamento

`page_view`, `quiz_iniciado`, `quiz_resposta` (só o número da pergunta), `quiz_concluido`, `diagnostico_visualizado`, `material_desbloqueio_clique`, `cadastro_realizado`, `ebook_download`, `lead_qualificado` e `avaliacao_estrategica_clique`.

Nenhum evento leva dados pessoais, faturamento ou respostas do questionário. Eles vão para o `dataLayer`, para o `gtag` e para o `fbq` (como `trackCustom`), quando esses estiverem carregados.

## Regras de negócio

- POS, TRF, CNS e QLD valem 0, 5 ou 10 pontos. A nota geral é a média dos quatro, com uma casa decimal. O faturamento não entra na nota.
- Cenários: menos de 4 é **Captação vulnerável**, de 4 a menos de 7,5 é **Potencial inexplorado** e de 7,5 a 10 é **Captação avançada**. Quem tira 10/10 recebe um texto de revisão e aprimoramento.
- Pontos de melhoria: os atributos com a menor nota, todos juntos em caso de empate.
- Grupo 02 (faturamento a partir de R$ 10 mil): vê o bloco extra da avaliação estratégica individual.
