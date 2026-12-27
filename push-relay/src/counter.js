// One of these per calling system. It keeps a day and a number, nothing else.
export class DailyCounter {
  constructor(state) {
    this.storage = state.storage;
  }

  async fetch(request) {
    const { day, want, limit } = await request.json();
    const stored = await this.storage.get("count");
    const used = stored?.day === day ? stored.used : 0;
    const granted = Math.max(0, Math.min(want, limit - used));
    if (granted > 0) await this.storage.put("count", { day, used: used + granted });
    return Response.json({ granted, used: used + granted });
  }
}

export async function reserve(env, caller, want, limit, now) {
  const stub = env.DAILY_COUNTER.get(env.DAILY_COUNTER.idFromName(caller));
  // The day turns over at midnight Malaysia time.
  const day = new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
  const res = await stub.fetch("https://counter/take", {
    method: "POST",
    body: JSON.stringify({ day, want, limit }),
  });
  if (!res.ok) throw new Error("counter");
  return res.json();
}
