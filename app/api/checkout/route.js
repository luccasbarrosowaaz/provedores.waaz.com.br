// Cria a assinatura mensal (preapproval) no Mercado Pago. O token fica só no servidor.
export async function POST(req) {
  const token = process.env.MP_ACCESS_TOKEN;
  if (!token) return Response.json({ error: 'Pagamento ainda não configurado no servidor.' }, { status: 500 });
  let body;
  try { body = await req.json(); } catch { return Response.json({ error: 'Requisição inválida.' }, { status: 400 }); }
  const { email, siteId, name } = body || {};
  if (!/^\S+@\S+\.\S+$/.test(email || '') || !siteId) return Response.json({ error: 'Dados incompletos.' }, { status: 400 });
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  const origin = process.env.PUBLIC_URL || `https://${host}`;
  const r = await fetch('https://api.mercadopago.com/preapproval', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'X-Idempotency-Key': `${siteId}-${Date.now()}` },
    body: JSON.stringify({
      reason: `WAAZ Provedores - ${String(name || 'Site').slice(0, 60)}`,
      external_reference: siteId,
      payer_email: email,
      back_url: `${origin}/publicar/retorno`,
      auto_recurring: { frequency: 1, frequency_type: 'months', transaction_amount: 129.9, currency_id: 'BRL' },
      status: 'pending',
    }),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.init_point) {
    console.error('MP preapproval', r.status, d?.message, d?.cause);
    const msg = /payer|email/i.test(d?.message || '') ? 'O Mercado Pago recusou esse e-mail. Use o e-mail de uma conta Mercado Pago diferente da conta da WAAZ.' : 'Não foi possível iniciar a assinatura no Mercado Pago agora.';
    return Response.json({ error: msg }, { status: 400 });
  }
  return Response.json({ id: d.id, init_point: d.init_point });
}
