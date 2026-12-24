const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const redirect = (path) =>
  new Response(null, {
    status: 303,
    headers: { Location: path },
  });

const read = (form, key) => String(form.get(key) ?? '').trim();

export async function onRequestPost({ request, env }) {
  const form = await request.formData().catch(() => null);
  if (!form) return redirect('/contact/?error=invalid');

  // Bots fill hidden fields. Pretend success and send nothing.
  if (read(form, 'website')) {
    return redirect('/contact/thanks/');
  }

  const name = read(form, 'name');
  const company = read(form, 'company');
  const email = read(form, 'email');
  const message = read(form, 'message');

  if (!name || !email || !message) return redirect('/contact/?error=invalid');
  if (!EMAIL_RE.test(email)) return redirect('/contact/?error=invalid');
  if (name.length > 100 || company.length > 120 || email.length > 254 || message.length > 5000) {
    return redirect('/contact/?error=invalid');
  }

  if (!env.MAILER) {
    console.error('MAILER binding is missing');
    return redirect('/contact/?error=send');
  }

  const text = [
    `お名前: ${name}`,
    company ? `会社名: ${company}` : null,
    `メールアドレス: ${email}`,
    '',
    message,
  ]
    .filter((line) => line !== null)
    .join('\n');

  try {
    const response = await env.MAILER.fetch('https://mailer/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: `【お問い合わせ】${name}${company ? `（${company}）` : ''}`,
        text,
        replyTo: email,
      }),
    });

    if (response.status !== 204) {
      console.error('Mailer responded', response.status);
      return redirect('/contact/?error=send');
    }
  } catch (error) {
    console.error('Mailer request failed', error);
    return redirect('/contact/?error=send');
  }

  return redirect('/contact/thanks/');
}
