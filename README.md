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
| `WHATSAPP_NUMERO` / `WHATSAPP_MENSAGEM` | Botão "Quero minha avaliação estratégica" (só para o Grupo 2, abaixo de "Baixar meu e-book"). Abre o WhatsApp do +55 31 97259-9897 com a mensagem: "Olá! Acabei de receber meu diagnóstico Demanda Qualificada e quero agendar minha avaliação estratégica individual." |
| `META_PIXEL_ID` | ID do Meta Pixel. Vazio desativa. |
| `GA4_ID` | ID do Google Analytics 4 (`G-XXXX`). Vazio desativa. |

O envio é um `POST` `application/x-www-form-urlencoded` (modo `no-cors`), e o Make recebe cada campo separado. Nada é enviado em duplicidade. A resposta do webhook não pode ser lida pela página, então os erros aparecem só no histórico de execuções do cenário no Make. Em todos os envios vão `utm_source`, `utm_medium`, `utm_campaign`, `utm_content` e `utm_term` (vazios quando ausentes).

## Dados enviados ao webhook

**O quiz faz um único envio por pessoa:** quando ela conclui o cadastro e vai para a tela de baixar o e-book. Nada é enviado durante as perguntas, nem quando o formulário tem erro, nem nos cliques (o download e a avaliação continuam registrados só como eventos de rastreamento).

Campos, em ordem (35):
- **Identificação:** `lead_id`, `session_id`
- **Contato:** `nome`, `instagram`, `pais`, `codigo_pais`, `telefone`, `telefone_ddd`, `telefone_e164`, `whatsapp_link`
  - Brasil: `telefone` = `(11) 98765-4321`, `telefone_ddd` = `11`
  - Outros países: `telefone` = `+351 912 345 678`
- **Respostas:** `resposta_p1_posicionamento`, `resposta_p2_trafego`, `resposta_p3_conscientizacao`, `resposta_p4_qualidade_leads`, `resposta_p5_faturamento`
- **Pontuação:** `pontuacao_posicionamento`, `pontuacao_trafego`, `pontuacao_conscientizacao`, `pontuacao_qualidade_leads`, `pontuacao_vendas`, `pontuacao_geral` (`6,4` no Brasil, `6.4` nos demais)
- **Diagnóstico:** `classificacao`, `pontos_melhoria`, `qualificacao_comercial`
- **Consentimento:** `aceite_privacidade` (`sim`)
- **Data e origem:** `data` (`15/12/2026` no Brasil, `2026-12-15` nos demais), `hora`, `fuso_horario`, `data_hora_iso` (UTC), `origem`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`

## Telefone

O seletor tem 19 países (Brasil, Portugal, EUA/Canadá, Argentina, Chile, Uruguai, Paraguai, Colômbia, México, Peru, Espanha, Itália, França, Alemanha, Reino Unido, Irlanda, Suíça, Austrália e Japão) e a opção "Outro país", em que a pessoa digita o número com o código do país. O seletor mostra a bandeira e o código do país escolhido; as bandeiras são desenhos SVG simplificados, dentro do próprio `index.html` (objeto `FLAGS`). Cada país tem a sua máscara e a validação de tamanho. O 0 inicial de discagem nacional (como `0xx` no Brasil ou `07...` no Reino Unido) é removido automaticamente. Para incluir ou ajustar um país, edite a lista `PAISES` no `index.html`.

## Eventos de rastreamento

`page_view`, `quiz_iniciado`, `quiz_resposta` (só o número da pergunta), `quiz_concluido`, `diagnostico_visualizado`, `material_desbloqueio_clique`, `cadastro_realizado`, `ebook_download`, `lead_qualificado` e `avaliacao_estrategica_clique`. Nenhum evento leva dados pessoais, faturamento ou respostas.

Ainda falta preencher na política de privacidade: `[CANAL DE CONTATO PARA PRIVACIDADE]` e `[Link da política de privacidade completa]`.

## Regras de pontuação

- **Polos e notas:** o radar tem 5 polos. Posicionamento, Tráfego pago, Conscientização e Qualidade dos leads valem 0, 5 ou 10. Vendas vem da faixa de faturamento (pergunta 5): até R$ 5 mil = 2; de 5 a 10 mil = 4; de 10 a 20 mil = 6; de 20 a 50 mil = 7; de 50 a 100 mil = 9; acima de 100 mil = 10.
- **Nota geral:** média dos 5 polos, com uma casa decimal.
- **Classificação:** menos de 4 é Captação vulnerável; de 4 a menos de 7,5 é Potencial inexplorado; de 7,5 a 10 é Captação avançada. Com 10/10, o texto é de revisão e aprimoramento.
- **Barras:** abaixo de 4 é "Ponto crítico" (vermelho); de 4 a menos de 8 é "Precisa evoluir" (dourado); 8 ou mais é "Ponto forte" (verde).
- **Pontos de melhoria:** os polos com a menor nota (todos, em caso de empate), cada um com a sua orientação. **Pontos fortes:** os polos com nota 8 ou mais que não estejam entre os de melhoria.
- **Grupo 2** (faturamento a partir de R$ 10 mil): vê o convite para a avaliação estratégica, independentemente da nota.
