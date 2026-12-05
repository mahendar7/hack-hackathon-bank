const fs = require('fs');
const path = require('path');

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
  console.log(`[Middleware] ${req.method} ${req.path}`, { body: req.body, auth: req.headers.authorization });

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
        ifscCode: "MYBANK0002",
        relationship: "Colleague",
        createdAt: "2024-02-15T14:30:00Z"
      }
    ];

    console.log('[Beneficiaries] Returning beneficiaries');
    return res.status(200).json(beneficiaries);
  }

  if (req.method === 'POST' && req.path === '/transfer/send-otp') {
    const { toAccountId, amount } = req.body;
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    console.log('[SendOTP] Request:', { toAccountId, amount, token });

    if (!toAccountId || !amount) {
      console.log('[SendOTP] Missing required fields');
      return res.status(400).json({ error: 'Invalid request', message: 'toAccountId and amount are required' });
    }

    if (!token) {
      console.log('[SendOTP] No token provided');
      return res.status(401).json({ error: 'Unauthorized', message: 'No token provided' });
    }

    const otpId = 'OTP' + Date.now();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    if (!global.otpStore) global.otpStore = {};
    global.otpStore[otpId] = { otp, toAccountId, amount, createdAt: Date.now(), expiresAt: Date.now() + 10 * 60 * 1000 };

    console.log('[SendOTP] Generated OTP:', { otpId, otp });
    return res.status(200).json({ otpId, message: `OTP sent. Valid for 10 minutes. Test OTP: ${otp}` });
  }

  if (req.method === 'POST' && req.path === '/transfer/verify-otp') {
    const { otpId, otp, toAccountId, amount } = req.body;
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');

    console.log('[VerifyOTP] Request:', { otpId, otp, toAccountId, amount, token });

    if (!token) {
      console.log('[VerifyOTP] No token provided');
      return res.status(401).json({ error: 'Unauthorized', message: 'No token provided' });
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

    if (storedOtp.otp !== otp || storedOtp.toAccountId !== toAccountId || storedOtp.amount !== amount) {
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
};
