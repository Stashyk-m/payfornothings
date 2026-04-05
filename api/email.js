export const config = { runtime: 'edge' };

export default async function handler(req) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405, headers });

  let body;
  try { body = await req.json(); }
  catch { return new Response(JSON.stringify({ error: 'Invalid JSON' }), { status: 400, headers }); }

  const { email, name, qty, unit, taxPct, subtotal, taxAmt, total, receiptNumber, joke, currency = '$' } = body;

  if (!email || !email.includes('@')) {
    return new Response(JSON.stringify({ error: 'Invalid email' }), { status: 400, headers });
  }

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Receipt of Nothing</title>
</head>
<body style="margin:0;padding:0;background:#0d0c0b;font-family:'Courier New',monospace;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0d0c0b;padding:40px 20px;">
  <tr><td align="center">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#161513;border:0.5px solid #3a3733;border-radius:6px;overflow:hidden;">

      <!-- Header -->
      <tr><td style="padding:36px 36px 8px;text-align:center;">
        <p style="margin:0;font-family:Georgia,serif;font-size:18px;color:#f0ece3;letter-spacing:0.06em;">nothing, inc.</p>
        <p style="margin:6px 0 0;font-size:10px;letter-spacing:0.22em;color:#807868;text-transform:lowercase;">nothing. now with ai.</p>
        <p style="margin:6px 0 0;font-size:9px;letter-spacing:0.2em;color:#4a4640;text-transform:uppercase;">${receiptNumber}</p>
      </td></tr>

      <!-- Divider -->
      <tr><td style="padding:20px 36px 0;">
        <hr style="border:none;border-top:0.5px solid #252320;margin:0;">
      </td></tr>

      <!-- Line items -->
      <tr><td style="padding:0 36px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          ${[
            ['Item', 'Nothing'],
            ['Recipient', name],
            ['Description', '—'],
            ['Delivery', 'Not applicable'],
            ['Contents', 'None'],
            ['Refunds', 'Obviously not'],
            ['Satisfaction', 'Guaranteed*'],
          ].map(([k, v]) => `
          <tr>
            <td style="padding:8px 0;font-size:11px;color:#807868;letter-spacing:0.04em;border-bottom:0.5px solid #252320;">${k}</td>
            <td style="padding:8px 0;font-size:11px;color:#b8b0a0;letter-spacing:0.04em;border-bottom:0.5px solid #252320;text-align:right;">${v}</td>
          </tr>`).join('')}
        </table>
      </td></tr>

      <!-- Totals -->
      <tr><td style="padding:16px 36px 0;">
        <hr style="border:none;border-top:0.5px solid #3a3733;margin:0 0 8px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="font-size:11px;color:#807868;padding:4px 0;">Nothing (×${qty})</td>
            <td style="font-size:11px;color:#b8b0a0;padding:4px 0;text-align:right;">${currency}${parseFloat(subtotal).toFixed(2)}</td>
          </tr>
          ${taxPct > 0 ? `<tr>
            <td style="font-size:11px;color:#807868;padding:4px 0;">Tax for Nothing (${taxPct}%)</td>
            <td style="font-size:11px;color:#b8b0a0;padding:4px 0;text-align:right;">${currency}${parseFloat(taxAmt).toFixed(2)}</td>
          </tr>` : ''}
        </table>
        <hr style="border:none;border-top:0.5px solid #3a3733;margin:8px 0 0;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="font-size:15px;color:#d4a853;padding:12px 0 0;letter-spacing:0.05em;">Total paid for nothing</td>
            <td style="font-size:15px;color:#d4a853;padding:12px 0 0;text-align:right;letter-spacing:0.05em;">${currency}${parseFloat(total).toFixed(2)}</td>
          </tr>
        </table>
      </td></tr>

      <!-- Certificate -->
      <tr><td style="padding:28px 36px 0;">
        <hr style="border:none;border-top:0.5px solid #252320;margin:0 0 24px;">
        <p style="margin:0;font-family:Georgia,serif;font-size:12px;font-style:italic;color:#b8b0a0;text-align:center;line-height:1.9;">
          This certifies that you have willingly exchanged<br>
          real money for nothing whatsoever.<br><br>
          We are as surprised as you are.
        </p>
      </td></tr>

      <!-- AI joke -->
      <tr><td style="padding:20px 36px 0;">
        <hr style="border:none;border-top:0.5px solid #252320;margin:0 0 20px;">
        <p style="margin:0;font-size:13px;color:#f0ece3;text-align:center;line-height:1.75;letter-spacing:0.03em;">${joke}</p>
        <p style="margin:8px 0 0;font-size:9px;color:#252320;text-align:center;letter-spacing:0.14em;">✦ powered by ai</p>
      </td></tr>

      <!-- Fine print -->
      <tr><td style="padding:20px 36px 32px;">
        <hr style="border:none;border-top:0.5px solid #1e1c1a;margin:0 0 16px;">
        <p style="margin:0;font-size:9px;color:#3a3733;text-align:center;letter-spacing:0.08em;line-height:1.9;">
          *satisfaction not guaranteed &nbsp;·&nbsp; tax for nothing is non-refundable<br>
          nothing, inc. is not liable for nothing &nbsp;·&nbsp; payfornothing.store
        </p>
      </td></tr>

    </table>

    <!-- Footer -->
    <p style="margin:20px 0 0;font-size:10px;color:#3a3733;text-align:center;letter-spacing:0.1em;">
      &copy; nothing, inc. &nbsp;·&nbsp; payfornothing.store
    </p>
  </td></tr>
</table>
</body>
</html>`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'nothing, inc. <receipt@payfornothing.store>',
        to: [email],
        subject: `Your receipt for nothing — ${receiptNumber}`,
        html,
      }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Send failed');
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}
