// Recebe os cadastros do quiz e repassa para o seu webhook/CRM.
// As URLs e credenciais ficam SOMENTE em variáveis de ambiente do servidor:
//   LEAD_WEBHOOK_URL    (obrigatória)  ex.: webhook do Make, Zapier, n8n, RD Station, planilha etc.
//   LEAD_WEBHOOK_TOKEN  (opcional)     enviado como "Authorization: Bearer <token>"
//   ALLOWED_ORIGIN      (opcional)     ex.: https://quiz.seudominio.com.br  (bloqueia envios de outros sites)

const LEAD_FIELDS = [
  'lead_id', 'nome', 'telefone', 'instagram',
  'resposta_p1', 'resposta_p2', 'resposta_p3', 'resposta_p4', 'faixa_faturamento',
  'pontuacao_posicionamento', 'pontuacao_trafego', 'pontuacao_conscientizacao', 'pontuacao_qualidade_leads',
  'pontuacao_geral', 'classificacao', 'pontos_melhoria', 'qualificacao_comercial',
  'autorizacao_contato_comercial', 'aceite_privacidade', 'data_hora', 'origem', 'utm',
  'clique_download', 'clique_avaliacao'
];
const EVENTS = ['clique_download', 'clique_avaliacao'];

function clean(v) {
  if (typeof v === 'string') return v.slice(0, 300);
  if (typeof v === 'number' || typeof v === 'boolean' || v === null) return v;
  if (Array.isArray(v)) return v.slice(0, 10).map(clean);
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).slice(0, 20)) o[String(k).slice(0, 50)] = clean(v[k]);
    return o;
  }
  return undefined;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'method_not_allowed' }); }

  const allowed = process.env.ALLOWED_ORIGIN;
  if (allowed && req.headers.origin && req.headers.origin !== allowed) return res.status(403).json({ ok: false, error: 'forbidden_origin' });

  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (!webhook) {
    console.warn('[lead] LEAD_WEBHOOK_URL não configurada: o lead NÃO foi salvo.');
    return res.status(503).json({ ok: false, error: 'integration_not_configured' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = null; } }
  if (!body || typeof body !== 'object') return res.status(400).json({ ok: false, error: 'invalid_body' });

  let out;
  if (body.evento) {
    if (!EVENTS.includes(body.evento) || !body.lead_id) return res.status(400).json({ ok: false, error: 'invalid_event' });
    out = { tipo: 'evento', lead_id: clean(body.lead_id), evento: body.evento, data_hora: clean(body.data_hora) };
  } else {
    if (!body.nome || !body.telefone || !body.instagram || body.aceite_privacidade !== true) {
      return res.status(400).json({ ok: false, error: 'missing_fields' });
    }
    out = { tipo: 'lead' };
    for (const k of LEAD_FIELDS) if (k in body) out[k] = clean(body[k]);
    out.recebido_em = new Date().toISOString();
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.LEAD_WEBHOOK_TOKEN) headers.Authorization = 'Bearer ' + process.env.LEAD_WEBHOOK_TOKEN;
    const r = await fetch(webhook, { method: 'POST', headers, body: JSON.stringify(out) });
    if (!r.ok) {
      console.error('[lead] Webhook respondeu com status', r.status);
      return res.status(502).json({ ok: false, error: 'webhook_failed' });
    }
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('[lead] Falha ao chamar o webhook:', e && e.message);
    return res.status(502).json({ ok: false, error: 'webhook_unreachable' });
  }
};
