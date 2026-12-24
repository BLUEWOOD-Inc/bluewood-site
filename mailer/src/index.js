export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response(null, { status: 405 });
    }

    const data = await request.json().catch(() => null);
    const subject = String(data?.subject ?? '')
      .replace(/[\r\n\t]+/g, ' ')
      .trim()
      .slice(0, 200);
    const text = String(data?.text ?? '').slice(0, 20000);
    const replyTo = String(data?.replyTo ?? '').trim();

    if (!subject || !text) {
      return new Response(null, { status: 400 });
    }

    try {
      await env.EMAIL.send({
        to: env.MAIL_TO,
        from: { email: env.MAIL_FROM, name: env.MAIL_FROM_NAME },
        subject,
        text,
        ...(replyTo ? { replyTo } : {}),
      });
      return new Response(null, { status: 204 });
    } catch (error) {
      console.error('Contact email failed', error);
      return new Response(null, { status: 502 });
    }
  },
};
