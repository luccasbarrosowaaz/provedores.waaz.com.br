// Webhook do Mercado Pago (configure esta URL no painel do MP: /api/mercadopago).
// Com banco de dados conectado, aqui atualizamos o status da assinatura do provedor.
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  console.log('MP webhook', body?.type || body?.topic, body?.data?.id || body?.id);
  return new Response('ok');
}
export async function GET() { return new Response('ok'); }
