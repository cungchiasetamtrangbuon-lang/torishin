'use strict';

// Torishin AI read-only data API.
// This service exposes selected financial fields from Firebase Realtime Database.
// It intentionally implements GET-only routes and contains no database write calls.

const http = require('http');
const crypto = require('crypto');
const admin = require('firebase-admin');

const PORT = Number(process.env.PORT || 3001);
const API_TOKEN = process.env.TORISHIN_AI_API_TOKEN || '';
const DB_URL = process.env.FIREBASE_DATABASE_URL ||
  'https://torishin-ace11-default-rtdb.asia-southeast1.firebasedatabase.app';

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!API_TOKEN || API_TOKEN.length < 32) {
  fail('TORISHIN_AI_API_TOKEN must be set to a random secret of at least 32 characters.');
}

let serviceAccount;
try {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '');
} catch {
  fail('FIREBASE_SERVICE_ACCOUNT_JSON must contain valid service-account JSON.');
}
if (!serviceAccount || !serviceAccount.project_id || !serviceAccount.private_key) {
  fail('FIREBASE_SERVICE_ACCOUNT_JSON is missing required service-account fields.');
}

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: DB_URL,
});
const db = admin.database();

function authorized(req) {
  const header = req.headers.authorization || '';
  const supplied = header.startsWith('Bearer ') ? header.slice(7) : '';
  const a = Buffer.from(supplied);
  const b = Buffer.from(API_TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function send(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  });
  res.end(JSON.stringify(payload));
}

// Only allow explicitly approved fields. Payroll, attendance, bookings and staff
// personal details are not exposed by this API.
function safeMonthData(month) {
  if (!month || typeof month !== 'object') return null;
  const allowed = {};
  for (const key of ['doanhThu', 'thucPham', 'ruou', 'chiKhac']) {
    if (Object.prototype.hasOwnProperty.call(month, key)) allowed[key] = month[key];
  }
  return allowed;
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return send(res, 405, { ok: false, error: 'Method not allowed. Read-only API.' });
    }

    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/health') {
      return send(res, 200, { ok: true, service: 'torishin-ai-readonly-api' });
    }

    if (!authorized(req)) {
      return send(res, 401, { ok: false, error: 'Unauthorized' });
    }

    if (url.pathname === '/v1/months') {
      const snap = await db.ref('torishin_rev/months').once('value');
      return send(res, 200, { ok: true, months: snap.val() || [] });
    }

    const match = url.pathname.match(/^\/v1\/month\/(T(?:[1-9]|1[0-2]))$/);
    if (match) {
      const monthId = match[1];
      const snap = await db.ref('torishin_rev/data/' + monthId).once('value');
      const data = safeMonthData(snap.val());
      if (!data) return send(res, 404, { ok: false, error: 'Month not found' });
      return send(res, 200, { ok: true, month: monthId, data });
    }

    if (url.pathname === '/v1/revenue') {
      const monthId = url.searchParams.get('month');
      if (!monthId || !/^T(?:[1-9]|1[0-2])$/.test(monthId)) {
        return send(res, 400, { ok: false, error: 'Use ?month=T1 through T12' });
      }
      const snap = await db.ref('torishin_rev/data/' + monthId + '/doanhThu').once('value');
      return send(res, 200, { ok: true, month: monthId, dailyRevenue: snap.val() || [] });
    }

    return send(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    console.error('API request failed:', err && err.message ? err.message : 'unknown error');
    return send(res, 500, { ok: false, error: 'Internal server error' });
  }
});

server.listen(PORT, () => {
  console.log('Torishin AI read-only API listening on port ' + PORT);
});
