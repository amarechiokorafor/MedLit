// MedLit: counts who got the daily "Good news or bad news?" right.
//
// Runs on Cloudflare in front of the site, and only for /api/ addresses.
// Every other address is a plain file and never comes through here.
//
//   GET  /api/plays?day=2026-12-24              how it stands: {"right":3,"wrong":1}
//   POST /api/plays?day=2026-12-24  right k3f9  adds one answer, then the same reply
//
// Each day has its own counter, which starts at zero by itself. Nothing about
// the player is kept: only the two totals and the random ids that stop a
// retry from being counted twice.
import { DurableObject } from 'cloudflare:workers';

const reply = (data, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'no-store' }
});

// A day somewhere on Earth right now: today in UTC, or one either side.
function isNow(day) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) return false;
  return [-1, 0, 1].some(n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10) === day);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/plays') return reply({ error: 'not found' }, 404);
    const day = url.searchParams.get('day');
    if (!isNow(day)) return reply({ error: 'day' }, 400);
    const counter = env.PLAYS.get(env.PLAYS.idFromName(day));

    if (request.method === 'GET') return reply(await counter.read());
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);
    // Only our own pages may add an answer.
    if (request.headers.get('Origin') !== url.origin) return reply({ error: 'origin' }, 403);
    const answer = /^(right|wrong) ([a-z0-9]{1,16})$/.exec((await request.text()).slice(0, 40));
    if (!answer) return reply({ error: 'answer' }, 400);
    const counts = await counter.add(answer[1], answer[2], request.headers.get('CF-Connecting-IP') || '');
    return counts ? reply(counts) : reply({ error: 'slow down' }, 429);
  }
};

export class Plays extends DurableObject {
  recent = new Map();   // in memory only, never saved

  async read() {
    return (await this.ctx.storage.get('counts')) || { right: 0, wrong: 0 };
  }

  async add(answer, id, from) {
    const counts = await this.read();
    if (await this.ctx.storage.get('id:' + id)) return counts;

    // Thirty a minute from one connection is plenty for a full library and
    // stops someone running the number up with a script.
    const minute = Math.floor(Date.now() / 6e4);
    if (this.minute !== minute) { this.minute = minute; this.recent.clear(); }
    const n = (this.recent.get(from) || 0) + 1;
    this.recent.set(from, n);
    if (n > 30) return null;

    counts[answer]++;
    await this.ctx.storage.put({ counts, ['id:' + id]: 1 });
    return counts;
  }
}
