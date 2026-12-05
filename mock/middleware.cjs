module.exports = (req, res, next) => {
  // Handle OTP send endpoint
  if (req.method === 'POST' && req.path === '/transfers/send-otp') {
    const { fromAccountId, toAccountId, amount } = req.body;

    if (!fromAccountId || !toAccountId || !amount) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'fromAccountId, toAccountId, and amount are required',
      });
    }

    // Simulate OTP generation and sending
    const otpId = 'OTP' + Date.now();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store OTP temporarily (in production, this would be in a database)
    if (!global.otpStore) {
      global.otpStore = {};
    }
    global.otpStore[otpId] = {
      otp,
      fromAccountId,
      toAccountId,
      amount,
      createdAt: Date.now(),
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
    };

    return res.status(200).json({
      otpId,
      message: `OTP sent to registered phone and email. Valid for 10 minutes. Test OTP: ${otp}`,
    });
  }

  // Handle OTP verification endpoint
  if (req.method === 'POST' && req.path === '/transfers/verify-otp') {
    const { otpId, otp, fromAccountId, toAccountId, amount } = req.body;

    if (!global.otpStore || !global.otpStore[otpId]) {
      return res.status(400).json({
        error: 'Invalid OTP',
        message: 'OTP expired or not found',
      });
    }

    const storedOtp = global.otpStore[otpId];

    // Check OTP expiry
    if (storedOtp.expiresAt < Date.now()) {
      delete global.otpStore[otpId];
      return res.status(400).json({
        error: 'OTP expired',
        message: 'Please request a new OTP',
      });
    }

    // Verify OTP and transaction details match
    if (
      storedOtp.otp !== otp ||
      storedOtp.fromAccountId !== fromAccountId ||
      storedOtp.toAccountId !== toAccountId ||
      storedOtp.amount !== amount
    ) {
      return res.status(400).json({
        error: 'OTP verification failed',
        message: 'Invalid OTP or transaction details do not match',
      });
    }

    // Clear used OTP
    delete global.otpStore[otpId];

    // Create transaction
    const transactionId = 'TXN' + Date.now();

    return res.status(200).json({
      transactionId,
      status: 'success',
      message: `Transfer of ₹${amount} completed successfully`,
    });
  }

  next();
};