const CANONICAL_HOST = 'bluewood.co.jp';

export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.replace(/\.$/, '').toLowerCase();

  if (host === `www.${CANONICAL_HOST}`) {
    url.protocol = 'https:';
    url.hostname = CANONICAL_HOST;
    return Response.redirect(url.toString(), 301);
  }

  return context.next();
}
