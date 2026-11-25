import dns from 'node:dns/promises';
import net from 'node:net';

// Reads a public web page as plain text. Refuses private addresses so it cannot be pointed at internal services.
const isPrivate = (ip: string) =>
  net.isIPv4(ip) ? /^(10\.|127\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) : /^(::1?$|fc|fd|fe80)/i.test(ip);

async function assertPublic(u: URL) {
  if (!['http:', 'https:'].includes(u.protocol)) throw new Error('Only http and https links work');
  const addrs = net.isIP(u.hostname) ? [{ address: u.hostname }] : await dns.lookup(u.hostname, { all: true });
  if (addrs.some((a) => isPrivate(a.address))) throw new Error('That address is not allowed');
}

export async function fetchPageText(raw: string): Promise<string> {
  let url = new URL(raw);
  for (let hop = 0; hop < 4; hop++) {
    await assertPublic(url);
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(10_000), headers: { 'User-Agent': 'LearnifyBot/1.0' } });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) { url = new URL(res.headers.get('location')!, url); continue; }
    if (!res.ok) throw new Error(`The page answered ${res.status}`);
    const type = res.headers.get('content-type') ?? '';
    if (!/html|text/.test(type)) throw new Error('That link is not a web page');
    const html = (await res.text()).slice(0, 500_000);
    const text = html
      .replace(/<(script|style|noscript|svg|nav|footer|header|form)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ').trim();
    if (text.length < 200) throw new Error('Not enough readable text on that page');
    return text;
  }
  throw new Error('Too many redirects');
}
