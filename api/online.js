// Live "players online" counter for funkid.app.
// Each open tab sends a heartbeat with a random anonymous id (made fresh in the
// browser, never tied to a person) and which game it is on. No names, no IPs,
// no cookies are stored. Ids expire on their own after ~90 seconds.
// Storage: Upstash Redis (free) added from the Vercel dashboard (Storage tab).

const TTL = 90; // seconds a heartbeat counts as "online"
const KEY = 'fk:online';
const PAGES = /^(hub|[a-z0-9-]{1,40})$/;

function creds() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

async function pipeline(c, cmds) {
  const r = await fetch(c.url.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + c.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!r.ok) throw new Error('store ' + r.status);
  return (await r.json()).map((x) => x.result);
}

// Fallback when no database is connected: keep the heartbeats in this
// function's memory. Vercel reuses a warm function for many visitors, so on a
// small site this gives a good live estimate. Connecting Upstash makes it exact.
const mem = new Map(); // id -> { t, page }
function memoryCount(id, page, now, detail) {
  mem.set(id, { t: now, page });
  const games = {};
  for (const [k, v] of mem) {
    if (v.t < now - TTL) { mem.delete(k); continue; }
    games[v.page] = (games[v.page] || 0) + 1;
  }
  if (mem.size > 5000) mem.clear(); // safety cap
  const body = { ok: true, online: mem.size, mode: 'memory' };
  if (detail) body.games = games;
  return body;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const c = creds();
  const q = req.query || {};
  const id = String(q.id || '');
  const page = String(q.page || 'hub');
  const detail = q.detail === '1';
  if (!/^[a-z0-9]{8,24}$/.test(id) || !PAGES.test(page)) {
    return res.status(400).json({ ok: false });
  }

  const now = Math.floor(Date.now() / 1000);
  if (!c) return res.status(200).json(memoryCount(id, page, now, detail));
  try {
    const cmds = [
      ['ZADD', KEY, String(now), id],
      ['SET', 'fk:p:' + id, page, 'EX', String(TTL)],
      ['ZREMRANGEBYSCORE', KEY, '-inf', String(now - TTL)],
      ['ZCARD', KEY],
    ];
    if (detail) cmds.push(['ZRANGE', KEY, '0', '499']);
    const out = await pipeline(c, cmds);
    const body = { ok: true, online: Number(out[3]) || 0 };

    if (detail) {
      const ids = out[4] || [];
      const games = {};
      if (ids.length) {
        const [pages] = await pipeline(c, [['MGET', ...ids.map((x) => 'fk:p:' + x)]]);
        for (const p of pages || []) if (p) games[p] = (games[p] || 0) + 1;
      }
      body.games = games;
    }
    return res.status(200).json(body);
  } catch (e) {
    return res.status(200).json({ ok: false, reason: 'store-error' });
  }
};
