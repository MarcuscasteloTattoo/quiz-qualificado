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
| `WEBHOOK_URL` | Webhook que recebe os cadastros e os cliques. **Ainda não preenchido.** Enquanto estiver vazio, nada é enviado e a tela final avisa que o cadastro não foi salvo. |
| `EVAL_URL` | Destino do botão "Quero minha avaliação estratégica". Hoje aponta para casteloads.com.br. |
| `META_PIXEL_ID` | ID do Meta Pixel. Vazio desativa. |
| `GA4_ID` | ID do Google Analytics 4 (`G-XXXX`). Vazio desativa. |

O envio é um `POST` com corpo JSON (`Content-Type: text/plain`, em modo `no-cors`). Isso funciona com Make, n8n e Zapier sem configurar CORS, e cada lead é enviado uma única vez. Como a resposta do webhook não pode ser lida nesse modo, erros do lado do webhook só aparecem no histórico de execuções dele.

## Dados enviados ao webhook

Lead (`tipo: "lead"`): `lead_id`, `nome`, `telefone`, `instagram`, `resposta_p1` a `resposta_p4`, `faixa_faturamento`, `pontuacao_posicionamento`, `pontuacao_trafego`, `pontuacao_conscientizacao`, `pontuacao_qualidade_leads`, `pontuacao_geral`, `classificacao`, `pontos_melhoria`, `qualificacao_comercial`, `aceite_privacidade`, `data_hora`, `origem`, `utm`, `clique_download` e `clique_avaliacao`.

Cliques (`tipo: "evento"`): `lead_id`, `evento` (`clique_download` ou `clique_avaliacao`), `clique_download` ou `clique_avaliacao` (`true`) e `data_hora`. Use o `lead_id` para atualizar o lead.

## Eventos de rastreamento

`page_view`, `quiz_iniciado`, `quiz_resposta` (só o número da pergunta), `quiz_concluido`, `diagnostico_visualizado`, `material_desbloqueio_clique`, `cadastro_realizado`, `ebook_download`, `lead_qualificado` e `avaliacao_estrategica_clique`. Nenhum evento leva dados pessoais, faturamento ou respostas.

Ainda falta preencher na política de privacidade: `[CANAL DE CONTATO PARA PRIVACIDADE]` e `[Link da política de privacidade completa]`.
