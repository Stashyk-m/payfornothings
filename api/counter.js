export const config = { runtime: 'edge' };

export default async function handler(req) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });

  const url  = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    return new Response(JSON.stringify({ error: 'Redis not configured' }), { status: 500, headers });
  }

  const redis = async (cmd) => {
    const res = await fetch(`${url}/${cmd.map(encodeURIComponent).join('/')}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  };

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type'); // 'visitor' or 'payer'

    if (req.method === 'POST' && type === 'visitor') {
      await redis(['INCR', 'visitors']);
    }
    if (req.method === 'POST' && type === 'payer') {
      await redis(['INCR', 'payers']);
    }

    // Always return both counts
    const [v, p] = await Promise.all([
      redis(['GET', 'visitors']),
      redis(['GET', 'payers']),
    ]);

    return new Response(JSON.stringify({
      visitors: parseInt(v.result) || 0,
      payers:   parseInt(p.result) || 0,
    }), { status: 200, headers });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500, headers });
  }
}
