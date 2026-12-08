// Recebe o acesso do registrador e envia para a equipe WAAZ por e-mail (Resend).
// Nada é gravado em log. Requer RESEND_API_KEY e DOMAIN_REQUEST_EMAIL no servidor.
export async function POST(req) {
  const key = process.env.RESEND_API_KEY, to = process.env.DOMAIN_REQUEST_EMAIL;
  if (!key || !to) return Response.json({ error: 'not_configured' }, { status: 503 });
  const b = await req.json().catch(() => ({}));
  const esc = (s) => String(s || '').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.RESEND_FROM || 'WAAZ Provedores <provedores@waaz.com.br>', to: [to],
      subject: `Configurar DNS: ${esc(b.domain)} (${esc(b.provider)})`,
      html: `<p><b>Provedor:</b> ${esc(b.provider)}<br><b>Domínio:</b> ${esc(b.domain)}<br><b>Registrador:</b> ${esc(b.registrar)}<br><b>Usuário:</b> ${esc(b.user)}<br><b>Senha:</b> ${esc(b.pass)}<br><b>Contato:</b> ${esc(b.contact)}</p>`,
    }),
  });
  return r.ok ? Response.json({ ok: true }) : Response.json({ error: 'send_failed' }, { status: 502 });
}
