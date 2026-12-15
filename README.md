# Quiz Demanda Qualificada

Diagnóstico gamificado para tatuadores e estúdios (Tatuador de Elite + Castelo Ads). São 5 perguntas, uma nota de 0 a 10, um radar de atributos e a liberação do e-book **Demanda Qualificada** depois do cadastro.

## Estrutura

```
index.html   página completa do quiz (HTML, CSS e JS num só arquivo)
logo.png     logo Tatuador de Elite
capa.jpg     capa do e-book
ebook.pdf    e-book Demanda Qualificada
```

Para publicar, envie os quatro arquivos para a raiz do site, por exemplo `public_html/`. Não precisa de backend.

## Configurações (`index.html`, início do `<script>`)

| Constante | Para que serve |
|---|---|
| `WEBHOOK_URL` | Webhook do Make que recebe as respostas, o cadastro e os cliques: `https://hook.eu2.make.com/k9inhqnixuvovt99t7pvlgw2iu2zits0` |
| `EVAL_URL` | Destino do botão "Quero minha avaliação estratégica". Hoje aponta para casteloads.com.br. |
| `META_PIXEL_ID` | ID do Meta Pixel. Vazio desativa. |
| `GA4_ID` | ID do Google Analytics 4 (`G-XXXX`). Vazio desativa. |

O envio é um `POST` `application/x-www-form-urlencoded` (modo `no-cors`), e o Make recebe cada campo separado. Nada é enviado em duplicidade. A resposta do webhook não pode ser lida pela página, então os erros aparecem só no histórico de execuções do cenário no Make. Em todos os envios vão `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` e `utm_term` (vazios quando ausentes).

## Dados enviados ao webhook

Cada pessoa recebe um `session_id` ao começar o quiz. Ele liga as respostas ao cadastro.

Resposta (`tipo=resposta`), enviada a cada pergunta respondida: `session_id`, `pergunta` (1 a 5), `atributo` (POS, TRF, CNS, QLD ou R$), `resposta`, `pontuacao` (0, 5 ou 10, vazia na pergunta 5), `data_hora` e `origem`. Se a pessoa voltar e trocar uma resposta, a pergunta é enviada de novo: vale a mais recente.

Lead (`tipo=lead`), enviado no cadastro: `lead_id`, `session_id`, `nome`, `telefone`, `instagram`, `resposta_p1` a `resposta_p4`, `faixa_faturamento`, `pontuacao_posicionamento`, `pontuacao_trafego`, `pontuacao_conscientizacao`, `pontuacao_qualidade_leads`, `pontuacao_geral`, `classificacao`, `pontos_melhoria` (separados por vírgula), `qualificacao_comercial`, `aceite_privacidade`, `data_hora`, `origem`, `clique_download` e `clique_avaliacao`.

Cliques (`tipo=evento`): `lead_id`, `session_id`, `evento` (`clique_download` ou `clique_avaliacao`), `clique_download` ou `clique_avaliacao` (`true`) e `data_hora`.

No Make, use um filtro ou roteador pelo campo `tipo` para tratar cada envio.

## Eventos de rastreamento

`page_view`, `quiz_iniciado`, `quiz_resposta` (só o número da pergunta), `quiz_concluido`, `diagnostico_visualizado`, `material_desbloqueio_clique`, `cadastro_realizado`, `ebook_download`, `lead_qualificado` e `avaliacao_estrategica_clique`. Nenhum evento leva dados pessoais, faturamento ou respostas.

Ainda falta preencher na política de privacidade: `[CANAL DE CONTATO PARA PRIVACIDADE]` e `[Link da política de privacidade completa]`.
