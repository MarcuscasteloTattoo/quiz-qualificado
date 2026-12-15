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

Cada pessoa recebe um `session_id` ao começar o quiz. Ele liga as respostas ao cadastro. Em todos os envios vão `data`, `hora`, `fuso_horario` e `data_hora_iso` (UTC):
- **Brasil:** `data` no formato `15/12/2026` e `hora` como `08:11`.
- **Outros países:** `data` no formato `2026-12-15`. A hora é sempre a do fuso da pessoa.
- Antes do cadastro, o formato da data é escolhido pelo idioma ou fuso do navegador.

**Resposta** (`tipo=resposta`), enviada a cada pergunta respondida: `session_id`, `pergunta` (1 a 5), `atributo` (POS, TRF, CNS, QLD ou R$), `resposta`, `pontuacao` (0, 5 ou 10 nas perguntas 1 a 4; na pergunta 5, a nota de Vendas: 2, 4, 6, 7, 9 ou 10), datas e `origem`. Se a pessoa voltar e trocar uma resposta, a pergunta é enviada de novo, e vale a mais recente.

**Lead** (`tipo=lead`), enviado no cadastro, nesta ordem:
- Identificação: `lead_id`, `session_id`
- Contato: `nome`, `instagram`, `pais`, `codigo_pais`, `telefone`, `telefone_ddd`, `telefone_e164`, `whatsapp_link`
  - Brasil: `telefone` = `(11) 98765-4321` e `telefone_ddd` = `11`
  - Outros países: `telefone` = `+351 912 345 678`, com o código do país, e `telefone_ddd` vazio
  - `telefone_e164` = `+5511987654321` e `whatsapp_link` = `https://wa.me/5511987654321`
- Respostas: `resposta_p1_posicionamento`, `resposta_p2_trafego`, `resposta_p3_conscientizacao`, `resposta_p4_qualidade_leads`, `resposta_p5_faturamento`
- Pontuação: `pontuacao_posicionamento`, `pontuacao_trafego`, `pontuacao_conscientizacao`, `pontuacao_qualidade_leads`, `pontuacao_vendas`, `pontuacao_geral` (`6,3` no Brasil, `6.3` nos demais)
- Diagnóstico: `classificacao`, `pontos_melhoria` (separados por vírgula), `qualificacao_comercial`
- Consentimento: `aceite_privacidade` (`sim`)
- Data e origem: `data`, `hora`, `fuso_horario`, `data_hora_iso`, `origem`, `utm_*`
- Cliques: `clique_download` e `clique_avaliacao` (`não`; os eventos de clique trazem `sim`)

**Cliques** (`tipo=evento`): `lead_id`, `session_id`, `evento` (`clique_download` ou `clique_avaliacao`), `clique_download` ou `clique_avaliacao` (`sim`) e as datas.

No Make, use um filtro ou roteador pelo campo `tipo` para tratar cada envio.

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
