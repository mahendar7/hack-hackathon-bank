const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DEV_SECRET = process.env.JWT_SECRET || 'mybank-dev-secret-change-in-prod';
const TTL_SECONDS = 24 * 3600; // 24 hours for dev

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

// In-memory store for recent transfers
if (!global.recentTransfers) {
  global.recentTransfers = [
    {
      id: "TXN20240115001",
      date: "2024-01-15",
      beneficiary: "Amit Patel",
      amount: 5000,
      status: "success"
    },
    {
      id: "TXN20240114002",
      date: "2024-01-14",
      beneficiary: "Deepak Sharma",
      amount: 10000,
      status: "success"
    },
    {
      id: "TXN20240113003",
      date: "2024-01-13",
      beneficiary: "Amit Patel",
      amount: 2500,
      status: "success"
    },
    {
      id: "TXN20240112004",
      date: "2024-01-12",
      beneficiary: "Priya Singh",
      amount: 7500,
      status: "pending"
    },
    {
      id: "TXN20240111005",
      date: "2024-01-11",
      beneficiary: "Deepak Sharma",
      amount: 3000,
      status: "success"
    }
  ];
}

// Map beneficiary IDs to names for display
const beneficiaryMap = {
  "BEN001": "Amit Patel",
  "BEN002": "Deepak Sharma",
  "BEN003": "Priya Singh"
};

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
  console.log(`[Middleware] ${req.method} ${req.path}`, { body: req.body, auth: req.headers.authorization });

  const db = req.app?.db; // json-server v0.x attaches router.db; for v1+ read db.json directly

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

  // Handle GET /recentTransfers - return recent fund transfers
  if (req.method === 'GET' && req.path === '/recentTransfers') {
    console.log('[RecentTransfers] Returning recent transfers');
    return res.status(200).json(global.recentTransfers);
  }

  // Handle GET /beneficiaries - return beneficiaries for the logged-in user
  if (req.method === 'GET' && req.path === '/beneficiaries') {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    console.log('[Beneficiaries] Token:', token);

    if (!token) {
      console.log('[Beneficiaries] No token provided');
      return res.status(401).json({ error: 'Unauthorized', message: 'No token provided' });
    }

    // Mock beneficiaries data - in production, filter by user from token
    const beneficiaries = [
      {
        id: "BEN001",
        customerId: "CUST001",
        name: "Amit Patel",
        accountNumber: "2345678901",
        bankName: "My Bank",
        ifscCode: "MYBANK0001",
        relationship: "Friend",
        createdAt: "2024-02-10T10:00:00Z"
      },
      {
        id: "BEN002",
        customerId: "CUST001",
        name: "Deepak Sharma",
        accountNumber: "3456789012",
        bankName: "My Bank",
        ifscCode: "MYBANK00002",
        relationship: "Colleague",
        createdAt: "2024-02-15T14:30:00Z"
      }
    ];

    console.log('[Beneficiaries] Returning beneficiaries');
    return res.status(200).json(beneficiaries);
  }

  // Handle GET /accounts - return user's accounts filtered by customerId
  if (req.method === 'GET' && req.path === '/accounts') {
    const customerId = req.query?.customerId;

    console.log('[Accounts] Request customerId:', customerId);

    if (!customerId) {
      console.log('[Accounts] Missing customerId parameter');
      return res.status(400).json({ error: 'Invalid request', message: 'customerId parameter is required' });
    }

    const dbPath = path.resolve(process.cwd(), 'db.json');
    const dbContent = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const userAccounts = dbContent.accounts?.filter((acc) => acc.customerId === customerId) || [];

    console.log('[Accounts] Returning accounts for customerId:', { customerId, count: userAccounts.length });
    return res.status(200).json(userAccounts);
  }

  if (req.method === 'POST' && req.path === '/transfer/send-otp') {
    const { customerId, fromAccountId, toAccountId, amount } = req.body;

    console.log('[SendOTP] Request:', { customerId, fromAccountId, toAccountId, amount });

    if (!customerId || !fromAccountId || !toAccountId || !amount) {
      console.log('[SendOTP] Missing required fields');
      return res.status(400).json({ error: 'Invalid request', message: 'customerId, fromAccountId, toAccountId and amount are required' });
    }

    // Validate amount is a positive number
    if (typeof amount !== 'number' || amount <= 0) {
      console.log('[SendOTP] Invalid amount');
      return res.status(400).json({ error: 'Invalid request', message: 'Amount must be greater than 0' });
    }

    // Get user's accounts and validate fromAccountId
    const dbPath = path.resolve(process.cwd(), 'db.json');
    const dbContent = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const userAccounts = dbContent.accounts?.filter((acc) => acc.customerId === customerId) || [];
    const selectedAccount = userAccounts.find((acc) => acc.id === fromAccountId);

    if (!selectedAccount) {
      console.log('[SendOTP] Invalid from account');
      return res.status(400).json({ error: 'Invalid request', message: 'Invalid from account' });
    }

    console.log('[SendOTP] Account balance check:', { fromAccountId, accountBalance: selectedAccount.balance, requestedAmount: amount });

    // Validate amount doesn't exceed selected account balance
    if (amount > selectedAccount.balance) {
      console.log('[SendOTP] Insufficient balance');
      return res.status(400).json({
        error: 'Insufficient balance',
        message: `Amount exceeds available balance. Available: ₹${selectedAccount.balance}, Requested: ₹${amount}`,
        availableBalance: selectedAccount.balance,
      });
    }

    const otpId = 'OTP' + Date.now();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    if (!global.otpStore) global.otpStore = {};
    global.otpStore[otpId] = { otp, fromAccountId, toAccountId, amount, customerId, createdAt: Date.now(), expiresAt: Date.now() + 10 * 60 * 1000 };

    console.log('[SendOTP] Generated OTP:', { otpId, otp });
    return res.status(200).json({ otpId, message: `OTP sent. Valid for 10 minutes. Test OTP: ${otp}` });
  }

  if (req.method === 'POST' && req.path === '/transfer/verify-otp') {
    const { customerId, otpId, otp, fromAccountId, toAccountId, amount } = req.body;

    console.log('[VerifyOTP] Request:', { customerId, otpId, otp, fromAccountId, toAccountId, amount });

    if (!customerId || !otpId || !otp) {
      console.log('[VerifyOTP] Missing required fields');
      return res.status(400).json({ error: 'Invalid request', message: 'customerId, otpId, otp are required' });
    }

    // Check balance before proceeding with verification
    const dbPath = path.resolve(process.cwd(), 'db.json');
    const dbContent = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    const userAccounts = dbContent.accounts?.filter((acc) => acc.customerId === customerId) || [];
    const selectedAccount = userAccounts.find((acc) => acc.id === fromAccountId);

    if (!selectedAccount) {
      console.log('[VerifyOTP] Invalid from account at verification');
      return res.status(400).json({ error: 'Invalid request', message: 'Invalid from account' });
    }

    if (amount > selectedAccount.balance) {
      console.log('[VerifyOTP] Insufficient balance at verification');
      return res.status(400).json({
        error: 'Insufficient balance',
        message: `Amount exceeds available balance. Available: ₹${selectedAccount.balance}, Requested: ₹${amount}`,
        availableBalance: selectedAccount.balance,
      });
    }

    if (!global.otpStore || !global.otpStore[otpId]) {
      console.log('[VerifyOTP] OTP not found or expired');
      return res.status(400).json({ error: 'Invalid OTP', message: 'OTP expired or not found' });
    }

    const storedOtp = global.otpStore[otpId];
    if (storedOtp.expiresAt < Date.now()) {
      delete global.otpStore[otpId];
      console.log('[VerifyOTP] OTP expired');
      return res.status(400).json({ error: 'OTP expired', message: 'Please request a new OTP' });
    }

    if (storedOtp.otp !== otp || storedOtp.toAccountId !== toAccountId || storedOtp.amount !== amount || storedOtp.customerId !== customerId) {
      console.log('[VerifyOTP] OTP verification failed');
      return res.status(400).json({ error: 'OTP verification failed', message: 'Invalid OTP or transaction details do not match' });
    }

    delete global.otpStore[otpId];
    
    // Add new transaction to recent transfers (at the beginning of the array)
    const transactionId = 'TXN' + Date.now();
    const beneficiaryName = beneficiaryMap[toAccountId] || 'Unknown';
    const today = new Date().toISOString().split('T')[0]; // Format: YYYY-MM-DD
    
    const newTransaction = {
      id: transactionId,
      date: today,
      beneficiary: beneficiaryName,
      amount: amount,
      status: "success"
    };
    
    global.recentTransfers.unshift(newTransaction); // Add to beginning
    console.log('[VerifyOTP] Added new transaction:', newTransaction);
    console.log('[VerifyOTP] OTP verified successfully');
    
    return res.status(200).json({ transactionId, status: 'success', message: `Transfer of ₹${amount} completed successfully` });
  }

  next();
}