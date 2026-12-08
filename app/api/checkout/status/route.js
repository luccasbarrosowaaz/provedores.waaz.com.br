// Consulta o status real da assinatura no Mercado Pago (não confia no que vem na URL).
export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id');
  const token = process.env.MP_ACCESS_TOKEN;
  if (!id || !/^[\w-]+$/.test(id)) return Response.json({ error: 'ID inválido.' }, { status: 400 });
  if (!token) return Response.json({ error: 'Pagamento não configurado.' }, { status: 500 });
  const r = await fetch(`https://api.mercadopago.com/preapproval/${id}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return Response.json({ error: 'Assinatura não encontrada.' }, { status: 404 });
  return Response.json({ id: d.id, status: d.status, siteId: d.external_reference, next: d.next_payment_date || null });
}
