const crypto = require('crypto');

const DEV_SECRET = process.env.JWT_SECRET || 'mybank-dev-secret-change-in-prod';
const TTL_SECONDS = 3600;

function base64Url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function signDevJwt(payload) {
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const exp = Math.floor(Date.now() / 1000) + TTL_SECONDS;
  const body = base64Url(JSON.stringify({ ...payload, exp }));
  const sig = crypto
    .createHmac('sha256', DEV_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${sig}`;
}

function verifyDevJwt(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto
    .createHmac('sha256', DEV_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  if (sig !== expected) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
  if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) return null;
  return payload;
}

module.exports = (req, res, next) => {
  // Parse JSON body if not already parsed
  if (!req.body && ['POST', 'PUT', 'PATCH'].includes(req.method)) {
    let raw = '';
    req.on('data', (chunk) => (raw += chunk));
    req.on('end', () => {
      try {
        req.body = raw ? JSON.parse(raw) : {};
      } catch {
        req.body = {};
      }
      handleAuth(req, res, next);
    });
    return;
  }
  handleAuth(req, res, next);
};

function handleAuth(req, res, next) {
  const db = req.app?.db; // json-server v0.x attaches router.db; for v1+ read db.json directly
  const fs = require('fs');
  const path = require('path');

  const readUsers = () => {
    if (db) return db.get('users').value() || [];
    const dbPath = path.resolve(process.cwd(), 'db.json');
    const parsed = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    return parsed.users || [];
  };

  if (req.method === 'POST' && req.path === '/api/auth/login') {
    const customerId = String(req.body?.customerId || '').trim().toUpperCase();
    const password = String(req.body?.password || '');
    const users = readUsers();
    const user = users.find(
      (u) => String(u.customerId || '').toUpperCase() === customerId && u.password === password
    );

    if (!user) {
      return res.status(401).json({ message: 'Invalid Customer ID and/or Password.' });
    }

    const token = signDevJwt({
      sub: user.id,
      customerId: user.customerId,
      role: user.role || 'customer',
      name: user.name,
      email: user.email,
    });

    res.setHeader(
      'Set-Cookie',
      `mybank_jwt=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${TTL_SECONDS}`
    );

    const { password: _pw, ...safeUser } = user;
    return res.status(200).json({
      authenticated: true,
      expiresIn: TTL_SECONDS,
      token,
      user: safeUser,
    });
  }

  if (req.method === 'POST' && req.path === '/api/auth/checkToken') {
    const cookieHeader = req.headers.cookie || '';
    const match = cookieHeader.match(/(?:^|;\s*)mybank_jwt=([^;]+)/);
    const authHeader = req.headers.authorization || '';
    const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const token = (match && match[1]) || req.body?.token || bearer;

    const decoded = verifyDevJwt(token);
    if (!decoded) {
      return res.status(401).json({ valid: false, expired: true, message: 'Invalid or expired token.' });
    }

    return res.status(200).json({
      valid: true,
      expired: false,
      expiresAt: decoded.exp * 1000,
      user: {
        id: decoded.sub,
        customerId: decoded.customerId,
        name: decoded.name,
        email: decoded.email,
        role: decoded.role,
      },
    });
  }

  next();
}