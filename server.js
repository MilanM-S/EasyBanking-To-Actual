const http = require('http'), fs = require('fs');
const api = require('@actual-app/api');
const { ACTUAL_SERVER_URL, ACTUAL_PASSWORD, ACTUAL_SYNC_ID, ACTUAL_ENCRYPTION_PASSWORD, DATA_DIR = '/data', PORT = 80 } = process.env;
const SAVED = DATA_DIR + '/saved.json';
const OWN = DATA_DIR + '/own-accounts.json';
const readSaved = (file = SAVED) => { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { if (e.code === 'ENOENT') return {}; throw e; } };

// One Actual session at a time, freshly synced for every request.
let queue = Promise.resolve();
function withBudget(work) {
  const job = queue.then(async () => {
    fs.mkdirSync(DATA_DIR + '/cache', { recursive: true });
    await api.init({ dataDir: DATA_DIR + '/cache', serverURL: ACTUAL_SERVER_URL, password: ACTUAL_PASSWORD });
    try {
      await api.downloadBudget(ACTUAL_SYNC_ID, ACTUAL_ENCRYPTION_PASSWORD ? { password: ACTUAL_ENCRYPTION_PASSWORD } : undefined);
      return await work();
    } finally { await api.shutdown(); }
  });
  queue = job.catch(() => {});
  return job;
}

async function importRows({ account, rows }) {
  const payees = await api.getPayees();
  const ids = new Map(payees.map(p => [p.name.toLowerCase(), p.id]));
  if (rows.some(r => r.TransferTo === account)) throw new Error('A transfer cannot go to the account you are importing into.');
  const list = [];
  for (const r of rows) {
    let payee;
    if (r.TransferTo) {
      payee = payees.find(p => p.transfer_acct === r.TransferTo)?.id;
      if (!payee) throw new Error('No transfer payee found for ' + r.Payee);
    } else {
      const key = r.Payee.toLowerCase();
      if (!ids.has(key)) ids.set(key, await api.createPayee({ name: r.Payee }));
      payee = ids.get(key);
    }
    list.push({ date: r.Date, amount: Math.round(Number(r.Amount) * 100), payee, notes: r.Notes,
      imported_id: r.Ref, imported_payee: r.Bank, cleared: true });
  }
  const res = await api.importTransactions(account, list);
  await api.sync();
  if (res.errors?.length) throw new Error(res.errors.map(e => e.message).join(', '));
  return { added: res.added.length, updated: res.updated.length };
}

async function route(req, body) {
  if (req.method === 'GET' && req.url === '/api/state') return withBudget(async () => ({
    payees: (await api.getPayees()).map(p => p.name).filter(Boolean),
    accounts: (await api.getAccounts()).filter(a => !a.closed).map(a => ({ id: a.id, name: a.name })),
    saved: readSaved(),
    own: readSaved(OWN),
  }));
  if (req.method === 'POST' && req.url === '/api/saved') {
    const saved = body.reset ? {} : { ...readSaved(), ...body.changes };
    for (const k in saved) if (!saved[k]) delete saved[k];
    fs.writeFileSync(SAVED, JSON.stringify(saved, null, 1));
    return saved;
  }
  if (req.method === 'POST' && req.url === '/api/own') {
    const own = { ...readSaved(OWN), ...body.changes };
    for (const k in own) if (!own[k]) delete own[k];
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(OWN, JSON.stringify(own, null, 1));
    return own;
  }
  if (req.method === 'POST' && req.url === '/api/import') return withBudget(() => importRows(body));
  return null;
}

http.createServer(async (req, res) => {
  const send = (code, type, data) => { res.writeHead(code, { 'Content-Type': type }); res.end(data); };
  try {
    if (req.method === 'GET' && req.url === '/') return send(200, 'text/html; charset=utf-8', fs.readFileSync(__dirname + '/index.html'));
    if (req.method === 'GET' && req.url === '/icon.svg') return send(200, 'image/svg+xml', fs.readFileSync(__dirname + '/icon.svg'));
    // Requiring JSON stops other websites from posting to this app through your browser.
    if (req.method === 'POST' && req.headers['content-type'] !== 'application/json') return send(415, 'text/plain', 'JSON only');
    let raw = '';
    for await (const chunk of req) { raw += chunk; if (raw.length > 5e6) throw new Error('File too large'); }
    const out = await route(req, raw ? JSON.parse(raw) : {});
    if (out === null) return send(404, 'text/plain', 'Not found');
    send(200, 'application/json', JSON.stringify(out));
  } catch (e) {
    console.error(e);
    send(500, 'application/json', JSON.stringify({ error: e.message || String(e) }));
  }
}).listen(PORT, () => console.log('Listening on ' + PORT));