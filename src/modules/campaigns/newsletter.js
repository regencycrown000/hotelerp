// Builds a newsletter's email HTML from its blocks and the hotel's branding.
// Email clients need inline styles and tables, so this is plain string building.
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '').trim()) ? esc(String(u).trim()) : '');

export const DEFAULT_BRAND = { color: '#000082', logo: '', footer: '' };

export function newsletterHtml(campaign, property) {
  const brand = { ...DEFAULT_BRAND, ...(property?.branding || {}) };
  const color = /^#[0-9a-f]{3,8}$/i.test(brand.color) ? brand.color : DEFAULT_BRAND.color;
  const blocks = (campaign.blocks || []).map((b) => {
    if (b.kind === 'heading') return `<h2 style="margin:24px 0 8px;font-size:22px;color:#0f172a">${esc(b.text)}</h2>`;
    if (b.kind === 'text') return `<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#334155">${esc(b.text).replace(/\n/g, '<br>')}</p>`;
    if (b.kind === 'image' && safeUrl(b.url)) return `<img src="${safeUrl(b.url)}" alt="${esc(b.text)}" style="width:100%;border-radius:8px;margin:8px 0 16px;display:block">`;
    if (b.kind === 'button' && safeUrl(b.url)) {
      return `<p style="margin:20px 0"><a href="${safeUrl(b.url)}" style="background:${color};color:#fff;padding:12px 22px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block">${esc(b.text || 'Book now')}</a></p>`;
    }
    return '';
  }).join('\n');
  const logo = safeUrl(brand.logo)
    ? `<img src="${safeUrl(brand.logo)}" alt="${esc(property?.name)}" style="max-height:56px">`
    : `<span style="font-size:20px;font-weight:bold;color:#fff">${esc(property?.name)}</span>`;
  const contact = [property?.address, property?.city, property?.phone, property?.email].filter(Boolean).map(esc).join(' · ');
  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(campaign.subject || campaign.title)}</title></head>
<body style="margin:0;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fff;border-radius:10px;overflow:hidden">
<tr><td style="background:${color};padding:20px 28px">${logo}</td></tr>
<tr><td style="padding:8px 28px 24px">
${blocks}
</td></tr>
<tr><td style="background:#f8fafc;padding:16px 28px;font-size:12px;color:#64748b">${esc(brand.footer) || esc(property?.name)}${contact ? `<br>${contact}` : ''}</td></tr>
</table></td></tr></table>
</body></html>`;
}

export function downloadFile(name, text, type = 'text/html') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
