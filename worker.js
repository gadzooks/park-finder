// @ts-check
// Accounts are passkeys, so there are no passwords to store. Everything lives in R2:
//   users/<user>/visits/<park>/<when>    empty object; when = 2024-05-01 | 2024 | 1990s | unsure, then ~2 for a repeat
//   users/<user>/todo/<park>             empty object
//   users/<user>/trails/<place>/<when>   a route from photos (see public/line.js); place is a park or 'other',
//                                        when an exact date, then ~2 for a second hike that day
//   users/<user>/theme                   theme name
//   users/<user>/share                   share code, if the person shares their parks
//   shares/<code>                        { uid, name }, read by anyone with the link
//   creds/<passkey id>                   { uid, name, publicKey, counter }
//   sessions/<hash of cookie>            { uid, name, expires }
//   challenges/<challenge>               { kind, uid, name, expires }, used once
import { generateRegistrationOptions, verifyRegistrationResponse, generateAuthenticationOptions, verifyAuthenticationResponse } from "@simplewebauthn/server";
import { isoBase64URL as b64 } from "@simplewebauthn/server/helpers";
import { snap, valid, MAX_BYTES, MAX_PTS, HEAD_KM } from "./public/line.js";

const ITEM = /^\/api\/me\/(visits\/[a-z-]{3,40}\/(?:\d{4}-\d\d-\d\d|\d{4}|\d{3}0s|unsure)(?:~\d{1,2})?|todo\/[a-z-]{3,40})$/;
const THEME = /^\/api\/me\/theme\/([a-z]{3,12})$/;
const TRAIL = /^\/api\/me\/(trails\/[a-z-]{3,40}\/\d{4}-\d\d-\d\d(?:~\d{1,2})?)$/;
const DAY = 86400, SESSION = 180 * DAY;

const json = (data, status = 200, cookies = []) => {
  const r = Response.json(data, { status, headers: { "cache-control": "no-store" } });
  cookies.forEach(c => r.headers.append("set-cookie", c));
  return r;
};
const token = () => b64.fromBuffer(crypto.getRandomValues(new Uint8Array(32)));
const hash = async s => b64.fromBuffer(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))));
const live = d => d && d.expires > Date.now() ? d : null;

export default {
  /** @param {Request} req @param {Env} env */
  async fetch(req, { BUCKET, LIMIT, MATCH_URL, HEADS_URL }) {
    const url = new URL(req.url), path = url.pathname, on = `${req.method} ${path}`;
    const read = async key => (await BUCKET.get(key))?.json();
    const write = (key, data) => BUCKET.put(key, JSON.stringify(data));
    const cookie = name => req.headers.get("cookie")?.match(new RegExp(`(?:^|; )${name}=([\\w-]{43})(?:;|$)`))?.[1];
    const setCookie = (name, value, age) => `${name}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${age}${url.protocol === "https:" ? "; Secure" : ""}`;

    if (req.method !== "GET" && req.headers.get("origin") !== url.origin) return json({ error: "Wrong site" }, 403);

    // ---- Create an account or sign in ----
    const step = path.match(/^\/api\/(register|login)(\/options)?$/);
    if (step && req.method === "POST") {
      const [, kind, start] = step;
      if (!(await LIMIT.limit({ key: req.headers.get("cf-connecting-ip") ?? "local" })).success) return json({ error: "Too many tries. Wait a minute and try again." }, 429);
      const body = await req.json().catch(() => null) ?? {};

      if (start) {
        const name = String(body.name ?? "").trim().slice(0, 40), uid = crypto.randomUUID();
        if (kind === "register" && !name) return json({ error: "Enter a name for the account." }, 400);
        const options = kind === "register"
          ? await generateRegistrationOptions({ rpName: "Park finder", rpID: url.hostname, userName: name, userDisplayName: name, userID: new TextEncoder().encode(uid), authenticatorSelection: { residentKey: "required", userVerification: "required" } })
          : await generateAuthenticationOptions({ rpID: url.hostname, userVerification: "required" });
        await write(`challenges/${options.challenge}`, { kind, uid, name, expires: Date.now() + 300_000 });
        return json(options, 200, [setCookie("challenge", options.challenge, 300)]);
      }

      const challenge = cookie("challenge"), key = `challenges/${challenge}`;
      const asked = challenge && live(await read(key));
      if (asked) await BUCKET.delete(key);
      if (!challenge || asked?.kind !== kind) return json({ error: "That took too long. Try again." }, 400);
      const expected = { response: body, expectedChallenge: challenge, expectedOrigin: url.origin, expectedRPID: url.hostname };
      let user;
      try {
        if (kind === "register") {
          const { verified, registrationInfo: info } = await verifyRegistrationResponse(expected);
          if (!verified) throw Error("Not verified");
          user = { uid: asked.uid, name: asked.name };
          await write(`creds/${info.credential.id}`, { ...user, publicKey: b64.fromBuffer(info.credential.publicKey), counter: info.credential.counter });
        } else {
          const id = /^[\w-]{10,900}$/.test(body.id) ? body.id : "";
          const cred = id && await read(`creds/${id}`);
          if (!cred) return json({ error: "No account here uses that passkey." }, 400);
          const { verified, authenticationInfo: info } = await verifyAuthenticationResponse({ ...expected, credential: { id, publicKey: b64.toBuffer(cred.publicKey), counter: cred.counter } });
          if (!verified) throw Error("Not verified");
          if (info.newCounter !== cred.counter) await write(`creds/${id}`, { ...cred, counter: info.newCounter });
          user = { uid: cred.uid, name: cred.name };
        }
      } catch { return json({ error: "That passkey could not be checked. Try again." }, 400); }

      const session = token();
      await write(`sessions/${await hash(session)}`, { ...user, expires: Date.now() + SESSION * 1000 });
      return json({ ok: true }, 200, [setCookie("session", session, SESSION), setCookie("challenge", "", 0)]);
    }

    // Everything a person has saved, as lists of keys
    const lists = async uid => {
      const prefix = `users/${uid}/`, keys = [];
      let page;
      do {
        page = await BUCKET.list({ prefix, cursor: page?.cursor });
        keys.push(...page.objects.map(o => o.key.slice(prefix.length)));
      } while (page.truncated);
      const under = dir => keys.filter(k => k.startsWith(dir)).map(k => k.slice(dir.length));
      const text = async k => keys.includes(k) ? await (await BUCKET.get(prefix + k))?.text() : null;
      return { visits: under("visits/"), todo: under("todo/"), trails: under("trails/"), theme: await text("theme"), share: await text("share") };
    };

    // ---- Snap a route's legs to paths through a Valhalla server, and find its trailheads through an Overpass server.
    //      Open to anyone, so people can see a route before signing up ----
    if (on === "POST /api/match") {
      if (!(await LIMIT.limit({ key: "match:" + (req.headers.get("cf-connecting-ip") ?? "local") })).success) return json({ error: "Too many routes at once. Wait a minute and try again." }, 429);
      const body = await req.json().catch(() => null);
      const pts = body?.pts;
      if (!Array.isArray(pts) || pts.length > MAX_PTS * 3 || !valid({ v: 1, day: "2000-01-01", pts, legs: Array(Math.max(0, pts.length / 3 - 1)).fill(null) })) return json({ error: "Bad route" }, 400);
      const route = async stops => {
        const r = await fetch(`${MATCH_URL}/route`, {
          method: "POST",
          headers: { "content-type": "application/json", "user-agent": `park-finder (${url.origin})` },
          body: JSON.stringify({ locations: stops.map(p => ({ lat: p.lat, lon: p.lon, type: "break", radius: 50 })), costing: "pedestrian", directions_type: "maneuvers", units: "kilometers" }),
        });
        if (!r.ok) throw Error(`Valhalla ${r.status}`);
        const { trip } = await r.json();
        return trip.legs.map(l => ({ shape: l.shape, names: l.maneuvers.flatMap(m => (m.street_names ?? []).map(n => [n, m.length])) }));
      };
      // Trailheads in OpenStreetMap: tagged as one, or a car park named for a trail
      const heads = spots => findHeads(spots).catch(e => { console.error("Trailheads:", e.message); throw e; });
      const findHeads = async spots => {
        const near = `(around:${HEAD_KM * 1000},`;
        const ask = spots.map(p => `node[highway=trailhead]${near}${p.lat},${p.lon});nwr[amenity=parking][name~"trail",i]${near}${p.lat},${p.lon});`).join("");
        const r = await fetch(HEADS_URL, {
          method: "POST",
          headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": `park-finder (${url.origin})` },
          body: new URLSearchParams({ data: `[out:json][timeout:15];(${ask});out center 300;` }),
          signal: AbortSignal.timeout(20000),
        });
        if (!r.ok) throw Error(`Overpass ${r.status}: ${(await r.text()).slice(0, 200)}`);
        const { elements } = await r.json();
        return elements.map(e => ({ lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon })).filter(p => Number.isFinite(p.lat) && Number.isFinite(p.lon));
      };
      return json(await snap(pts, route, heads));
    }

    // ---- A shared list: anyone with the link can read it ----
    const code = on.match(/^GET \/api\/share\/([\w-]{16})$/)?.[1];
    if (code) {
      const shared = await read(`shares/${code}`);
      if (!shared) return json({ error: "This link has been turned off." }, 404);
      const { visits, todo } = await lists(shared.uid);
      return json({ name: shared.name, visits, todo });
    }

    // ---- Everything below needs the session cookie ----
    const session = cookie("session"), sessionKey = session && `sessions/${await hash(session)}`;
    const user = sessionKey ? live(await read(sessionKey)) : null;

    if (on === "GET /api/me") {
      if (!user) return json({ name: null });
      return json({ id: user.uid, name: user.name, ...await lists(user.uid) });
    }
    if (on === "POST /api/logout") {
      if (sessionKey) await BUCKET.delete(sessionKey);
      return json({ ok: true }, 200, [setCookie("session", "", 0)]);
    }
    if (!user) return json({ error: "Sign in first" }, 401);
    // A new link replaces the old one, so turning sharing off or on again stops the old link working
    if (path === "/api/me/share" && (req.method === "POST" || req.method === "DELETE")) {
      const mine = `users/${user.uid}/share`, old = await (await BUCKET.get(mine))?.text();
      if (old) await BUCKET.delete(`shares/${old}`);
      if (req.method === "DELETE") { await BUCKET.delete(mine); return json({ share: null }); }
      const share = b64.fromBuffer(crypto.getRandomValues(new Uint8Array(12)));
      await write(`shares/${share}`, { uid: user.uid, name: user.name });
      await BUCKET.put(mine, share);
      return json({ share });
    }
    // Routes are private: share links leave them out
    const trail = path.match(TRAIL)?.[1];
    if (trail && req.method === "GET") {
      const got = await BUCKET.get(`users/${user.uid}/${trail}`);
      return got ? new Response(got.body, { headers: { "content-type": "application/json", "cache-control": "no-store" } }) : json({ error: "No route here" }, 404);
    }
    if (trail && req.method === "PUT") {
      const text = await req.text();
      /** @type {import("./public/line.js").Route | null} */
      let route = null;
      try { route = text.length <= MAX_BYTES ? valid(JSON.parse(text)) : null; } catch { /* not JSON */ }
      if (!route) return json({ error: "Bad route" }, 400);
      await BUCKET.put(`users/${user.uid}/${trail}`, JSON.stringify(route));
      return json({ ok: true });
    }
    if (trail && req.method === "DELETE") { await BUCKET.delete(`users/${user.uid}/${trail}`); return json({ ok: true }); }
    const item = path.match(ITEM)?.[1], theme = path.match(THEME)?.[1];
    if (req.method === "PUT" && item) await BUCKET.put(`users/${user.uid}/${item}`, "");
    else if (req.method === "DELETE" && item) await BUCKET.delete(`users/${user.uid}/${item}`);
    else if (req.method === "PUT" && theme) await BUCKET.put(`users/${user.uid}/theme`, theme);
    else return json({ error: "Bad address" }, 400);
    return json({ ok: true });
  },
};
