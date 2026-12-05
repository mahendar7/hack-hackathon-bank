import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Grid,
  Divider,
  Chip,
  Stack,
  Tabs,
  Tab,
  Alert,
  Paper,
} from '@mui/material';
import {
  AccountBalance as BankIcon,
  Savings as SavingsIcon,
  BusinessCenter as CurrentIcon,
  SwapHoriz as TransferIcon,
  CreditCard as CardIcon,
  Security as SecurityIcon,
  VerifiedUser as PrivacyIcon,
  ArrowForward as ArrowForwardIcon,
  LockOutlined as LockIcon,
  SupportAgent as SupportIcon,
  AccountBalanceWallet as WalletIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const BRAND = {
  navy: '#0B3B75',
  navyDark: '#07274E',
  navyHover: '#082C58',
  accentBlue: '#1D4ED8',
  bgCanvas: '#F4F7FB',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
};

const SEGMENTS = ['Personal', 'NRI', 'Corporate', 'MSME'];

const PRODUCT_TABS = {
  0: {
    label: 'Accounts',
    items: [
      {
        badge: 'Popular',
        title: 'HCL Bank Savings Account',
        subtitle: 'Everyday banking with real-time ₹ balance & instant statements',
        highlights: ['Zero-hassle balance view', 'Last 10 transactions tracker', 'Digital passbook'],
      },
      {
        badge: 'Business',
        title: 'HCL Bank Current Account',
        subtitle: 'Built for smooth cash flow, recurring payables & business activity',
        highlights: ['High transaction readiness', 'Clear CR / DR ledger', 'Dedicated account view'],
      },
      {
        badge: 'Family & Youth',
        title: 'HCL Bank Salary & Family Accounts',
        subtitle: 'Streamlined account management for individuals and dependents',
        highlights: ['Quick beneficiary setup', 'Instant alerts', '24/7 digital access'],
      },
    ],
  },
  1: {
    label: 'Transfers & OTP',
    items: [
      {
        badge: '2FA Protected',
        title: 'OTP-Verified Fund Transfers',
        subtitle: 'Confirm every transfer with third-party OTP verification before settlement',
        highlights: ['Email & OTP validation', 'Instant balance update', 'Custom remarks support'],
      },
      {
        badge: 'Quick Pay',
        title: 'Beneficiary Directory',
        subtitle: 'Save and manage trusted recipients with account numbers & remarks',
        highlights: ['One-click transfer launch', 'Clear recipient details', 'Error-checked validation'],
      },
      {
        badge: 'Receipts',
        title: 'Instant Transfer Confirmation',
        subtitle: 'View transaction date, DR status, remarks, and updated available balance',
        highlights: ['Immediate confirmation', 'Accurate ledger sync', 'Clear failure alerts'],
      },
    ],
  },
  2: {
    label: 'Cards & Deposits',
    items: [
      {
        badge: 'Everyday',
        title: 'Debit & Digital Cards',
        subtitle: 'Convenient everyday spending linked smoothly to your bank account',
        highlights: ['Instant card controls', 'Secure online payments', 'Reward offers'],
      },
      {
        badge: 'Grow Savings',
        title: 'Fixed & Recurring Deposits',
        subtitle: 'Structured deposit options to build disciplined savings over time',
        highlights: ['Predictable planning', 'Transparent terms', 'Easy portfolio view'],
      },
      {
        badge: 'Smart Offers',
        title: 'Partner & Lifestyle Privileges',
        subtitle: 'Curated offers across travel, electronics, and daily essentials',
        highlights: ['Seasonal deals', 'Member privileges', 'Simple redemption'],
      },
    ],
  },
};

export function PublicPage() {
  const navigate = useNavigate();
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [productTab, setProductTab] = useState(0);

  const activeProducts = PRODUCT_TABS[productTab]?.items || [];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: BRAND.bgCanvas,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Segment Strip — similar to HDFC Bank segment switcher */}
      <Box
        sx={{
          bgcolor: BRAND.navyDark,
          color: '#CBD5E1',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
            sx={{ py: 0.75 }}
          >
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
              {SEGMENTS.map((seg, idx) => (
                <Button
                  key={seg}
                  size="small"
                  onClick={() => setSegmentIndex(idx)}
                  sx={{
                    minWidth: 'auto',
                    px: 1.5,
                    py: 0.25,
                    fontSize: '0.75rem',
                    fontWeight: segmentIndex === idx ? 700 : 500,
                    color: segmentIndex === idx ? '#FFFFFF' : '#CBD5E1',
                    bgcolor:
                      segmentIndex === idx ? 'rgba(255,255,255,0.14)' : 'transparent',
                    borderRadius: 1,
                    textTransform: 'none',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.1)',
                      color: '#FFFFFF',
                    },
                  }}
                >
                  {seg}
                </Button>
              ))}
            </Stack>

            <Typography variant="caption" sx={{ color: '#94A3B8' }}>
              You are viewing: <strong style={{ color: '#FFFFFF' }}>HCL Bank {SEGMENTS[segmentIndex]}</strong>
            </Typography>
          </Stack>
        </Container>
      </Box>

      {/* Main Sticky Navy Header */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: BRAND.navy,
          borderBottom: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between', minHeight: 66 }}>
            <Box
              onClick={() => navigate('/')}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                cursor: 'pointer',
              }}
            >
              <BankIcon sx={{ fontSize: 30, color: '#FFFFFF' }} />
              <Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: '-0.01em',
                    color: '#FFFFFF',
                    lineHeight: 1.1,
                  }}
                >
                  HCL Bank
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: '#BFDBFE', fontSize: '0.7rem', letterSpacing: '0.02em' }}
                >
                  Simple. Secure. Banking.
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="outlined"
                onClick={() => navigate('/login')}
                sx={{
                  color: '#FFFFFF',
                  borderColor: 'rgba(255,255,255,0.5)',
                  textTransform: 'none',
                  fontWeight: 600,
                  borderRadius: 1.5,
                  px: 2.5,
                  '&:hover': {
                    borderColor: '#FFFFFF',
                    bgcolor: 'rgba(255,255,255,0.08)',
                  },
                }}
              >
                Login
              </Button>
              <Button
                variant="contained"
                onClick={() => navigate('/register')}
                sx={{
                  bgcolor: '#FFFFFF',
                  color: BRAND.navy,
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: 1.5,
                  px: 2.5,
                  boxShadow: 'none',
                  '&:hover': {
                    bgcolor: '#E2E8F0',
                    boxShadow: 'none',
                  },
                }}
              >
                Register
              </Button>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Hero Banner & Quick Access Card */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0B3B75 0%, #15549E 65%, #1D4ED8 100%)',
          color: '#FFFFFF',
          py: { xs: 5, md: 7 },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip
                label={`${SEGMENTS[segmentIndex]} Banking Portal`}
                size="small"
                sx={{
                  bgcolor: 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                  fontWeight: 600,
                  mb: 2,
                }}
              />
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 800,
                  fontSize: { xs: '2rem', md: '2.65rem' },
                  lineHeight: 1.18,
                  letterSpacing: '-0.02em',
                  mb: 2,
                }}
              >
                Trusted Digital Banking with HCL Bank
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: '#E2E8F0',
                  maxWidth: 560,
                  lineHeight: 1.7,
                  mb: 3.5,
                }}
              >
                View your Savings and Current account summaries, inspect recent CR/DR
                transactions, manage beneficiaries, and complete OTP-verified fund
                transfers in one unified experience.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/login')}
                  sx={{
                    bgcolor: '#FFFFFF',
                    color: BRAND.navy,
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 3.5,
                    py: 1.25,
                    borderRadius: 1.5,
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#EFF6FF', boxShadow: 'none' },
                  }}
                >
                  Customer Login
                </Button>
                <Button
                  variant="outlined"
                  size="large"
                  onClick={() => navigate('/register')}
                  sx={{
                    color: '#FFFFFF',
                    borderColor: 'rgba(255,255,255,0.6)',
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 3.5,
                    py: 1.25,
                    borderRadius: 1.5,
                    '&:hover': {
                      borderColor: '#FFFFFF',
                      bgcolor: 'rgba(255,255,255,0.1)',
                    },
                  }}
                >
                  New Customer Register
                </Button>
              </Stack>
            </Grid>

            {/* Right Quick-Action Banking Card */}
            <Grid item xs={12} md={5}>
              <Paper
                elevation={0}
                sx={{
                  bgcolor: '#FFFFFF',
                  color: BRAND.textPrimary,
                  borderRadius: 3,
                  p: 3,
                  border: `1px solid ${BRAND.border}`,
                  boxShadow: '0 14px 34px rgba(7, 39, 78, 0.22)',
                }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{ fontWeight: 700, color: BRAND.navy, mb: 0.5 }}
                >
                  Quick Banking Access
                </Typography>
                <Typography variant="body2" sx={{ color: BRAND.textSecondary, mb: 2.5 }}>
                  Sign in with your Customer ID & Password to access your accounts.
                </Typography>

                <Stack spacing={1.5}>
                  {[
                    {
                      icon: <WalletIcon sx={{ color: BRAND.navy }} />,
                      label: 'Account Summary & Details',
                      desc: 'Savings & Current balances + last 10 transactions',
                    },
                    {
                      icon: <TransferIcon sx={{ color: BRAND.accentBlue }} />,
                      label: 'Beneficiaries & Fund Transfer',
                      desc: 'Send funds with OTP verification & remarks',
                    },
                    {
                      icon: <SecurityIcon sx={{ color: '#16A34A' }} />,
                      label: 'OTP Security Flow',
                      desc: 'Email OTP check before completing transfers',
                    },
                  ].map((row) => (
                    <Box
                      key={row.label}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        p: 1.25,
                        borderRadius: 2,
                        bgcolor: BRAND.bgCanvas,
                        border: `1px solid ${BRAND.border}`,
                      }}
                    >
                      {row.icon}
                      <Box>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 700, color: BRAND.textPrimary }}
                        >
                          {row.label}
                        </Typography>
                        <Typography variant="caption" sx={{ color: BRAND.textSecondary }}>
                          {row.desc}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Stack>

                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => navigate('/login')}
                  sx={{
                    mt: 2.5,
                    bgcolor: BRAND.navy,
                    textTransform: 'none',
                    fontWeight: 600,
                    py: 1.15,
                    borderRadius: 1.5,
                    boxShadow: 'none',
                    '&:hover': { bgcolor: BRAND.navyHover, boxShadow: 'none' },
                  }}
                >
                  Proceed to Login
                </Button>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Security & Customer Advisory Strip (HDFC-style safety banner) */}
      <Container maxWidth="lg" sx={{ mt: 3 }}>
        <Alert
          severity="info"
          icon={<SecurityIcon />}
          sx={{
            borderRadius: 2,
            border: '1px solid #BFDBFE',
            bgcolor: '#EFF6FF',
            color: BRAND.textPrimary,
          }}
        >
          <strong>Stay Safe with HCL Bank:</strong> Never share your Password or OTP
          with anyone. Always verify your transaction details and confirm OTP before
          completing any fund transfer.
        </Alert>
      </Container>

      {/* Discover Products Section */}
      <Container maxWidth="lg" sx={{ py: 5, flexGrow: 1 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, color: BRAND.textPrimary }}
            >
              Discover HCL Bank Products
            </Typography>
            <Typography variant="body2" sx={{ color: BRAND.textSecondary }}>
              Explore core accounts, transfer capabilities, and everyday banking tools
            </Typography>
          </Box>

          <Tabs
            value={productTab}
            onChange={(_, val) => setProductTab(val)}
            sx={{
              bgcolor: '#FFFFFF',
              borderRadius: 2,
              border: `1px solid ${BRAND.border}`,
              px: 0.5,
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                minHeight: 42,
              },
              '& .Mui-selected': {
                color: BRAND.navy,
              },
              '& .MuiTabs-indicator': {
                bgcolor: BRAND.navy,
                height: 3,
              },
            }}
          >
            <Tab label="Accounts" />
            <Tab label="Transfers & OTP" />
            <Tab label="Cards & Deposits" />
          </Tabs>
        </Stack>

        <Grid container spacing={3} sx={{ mb: 5 }}>
          {activeProducts.map((item) => (
            <Grid item xs={12} md={4} key={item.title}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 2.5,
                  border: `1px solid ${BRAND.border}`,
                  bgcolor: '#FFFFFF',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Chip
                    label={item.badge}
                    size="small"
                    sx={{
                      bgcolor: '#EFF6FF',
                      color: BRAND.navy,
                      fontWeight: 700,
                      mb: 1.5,
                    }}
                  />
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, color: BRAND.textPrimary, mb: 1 }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: BRAND.textSecondary, mb: 2, lineHeight: 1.6 }}
                  >
                    {item.subtitle}
                  </Typography>

                  <Stack spacing={0.75}>
                    {item.highlights.map((point) => (
                      <Typography
                        key={point}
                        variant="caption"
                        sx={{ color: BRAND.textPrimary, fontWeight: 500 }}
                      >
                        • {point}
                      </Typography>
                    ))}
                  </Stack>
                </CardContent>

                <Box sx={{ px: 3, pb: 2.5 }}>
                  <Button
                    size="small"
                    endIcon={<ArrowForwardIcon fontSize="small" />}
                    onClick={() => navigate('/login')}
                    sx={{
                      color: BRAND.navy,
                      fontWeight: 700,
                      textTransform: 'none',
                      p: 0,
                    }}
                  >
                    Access in NetBanking
                  </Button>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* About HCL Bank & Privacy Policy */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 2.5,
                border: `1px solid ${BRAND.border}`,
                bgcolor: '#FFFFFF',
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 1.5 }}>
                  <CurrentIcon sx={{ color: BRAND.navy }} />
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, color: BRAND.textPrimary }}
                  >
                    About HCL Bank
                  </Typography>
                </Stack>
                <Typography
                  variant="body2"
                  sx={{ color: BRAND.textSecondary, lineHeight: 1.7 }}
                >
                  HCL Bank is committed to delivering dependable, transparent, and
                  customer-first digital banking. Customers can seamlessly check account
                  summaries, review detailed transaction histories, maintain beneficiary
                  lists, and execute OTP-verified fund transfers with confidence.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 2.5,
                border: `1px solid ${BRAND.border}`,
                bgcolor: '#FFFFFF',
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <Stack direction="row" alignItems="center" spacing={1.2} sx={{ mb: 1.5 }}>
                  <PrivacyIcon sx={{ color: '#16A34A' }} />
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, color: BRAND.textPrimary }}
                  >
                    Privacy & Data Protection
                  </Typography>
                </Stack>
                <Typography
                  variant="body2"
                  sx={{ color: BRAND.textSecondary, lineHeight: 1.7, mb: 1.5 }}
                >
                  We safeguard customer identity, account numbers, transaction logs, and
                  beneficiary records under strict security controls. Fund transfers are
                  processed only after OTP validation matches the active transaction.
                </Typography>
                <Stack direction="row" alignItems="center" spacing={0.8}>
                  <LockIcon sx={{ fontSize: 16, color: '#16A34A' }} />
                  <Typography
                    variant="caption"
                    sx={{ color: '#15803D', fontWeight: 600 }}
                  >
                    Encrypted sessions & OTP-backed transaction confirmation
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Portal-Style Footer */}
      <Divider sx={{ borderColor: BRAND.border }} />
      <Box sx={{ bgcolor: '#FFFFFF', pt: 4.5, pb: 3 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4} sx={{ mb: 3.5 }}>
            <Grid item xs={12} md={4}>
              <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1.5 }}>
                <BankIcon sx={{ fontSize: 24, color: BRAND.navy }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 800, color: BRAND.navy }}>
                  HCL Bank
                </Typography>
              </Stack>
              <Typography variant="body2" sx={{ color: BRAND.textSecondary, lineHeight: 1.65 }}>
                Simple. Secure. Banking. Designed for clear account visibility,
                beneficiary management, and OTP-protected transfers.
              </Typography>
            </Grid>

            <Grid item xs={6} sm={4} md={2.6}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: BRAND.textPrimary, mb: 1.5 }}
              >
                Banking Services
              </Typography>
              <Stack spacing={1}>
                {['Savings Account', 'Current Account', 'Fund Transfer', 'Beneficiaries'].map(
                  (link) => (
                    <Typography
                      key={link}
                      variant="body2"
                      onClick={() => navigate('/login')}
                      sx={{
                        color: BRAND.textSecondary,
                        cursor: 'pointer',
                        '&:hover': { color: BRAND.navy },
                      }}
                    >
                      {link}
                    </Typography>
                  )
                )}
              </Stack>
            </Grid>

            <Grid item xs={6} sm={4} md={2.6}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: BRAND.textPrimary, mb: 1.5 }}
              >
                Customer Portal
              </Typography>
              <Stack spacing={1}>
                <Typography
                  variant="body2"
                  onClick={() => navigate('/login')}
                  sx={{
                    color: BRAND.navy,
                    fontWeight: 600,
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Login
                </Typography>
                <Typography
                  variant="body2"
                  onClick={() => navigate('/register')}
                  sx={{
                    color: BRAND.navy,
                    fontWeight: 600,
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Register
                </Typography>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={4} md={2.8}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 700, color: BRAND.textPrimary, mb: 1.5 }}
              >
                Security & Support
              </Typography>
              <Stack spacing={1}>
                <Stack direction="row" alignItems="center" spacing={0.8}>
                  <SupportIcon sx={{ fontSize: 16, color: BRAND.navy }} />
                  <Typography variant="body2" sx={{ color: BRAND.textSecondary }}>
                    24x7 Customer Desk
                  </Typography>
                </Stack>
                <Stack direction="row" alignItems="center" spacing={0.8}>
                  <CardIcon sx={{ fontSize: 16, color: BRAND.navy }} />
                  <Typography variant="body2" sx={{ color: BRAND.textSecondary }}>
                    OTP & Fraud Advisory
                  </Typography>
                </Stack>
              </Stack>
            </Grid>
          </Grid>

          <Divider sx={{ borderColor: BRAND.border, mb: 2.5 }} />
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="caption" sx={{ color: BRAND.textSecondary }}>
              © {new Date().getFullYear()} HCL Bank. All rights reserved.
            </Typography>
            <Typography variant="caption" sx={{ color: BRAND.textSecondary }}>
              Simple. Secure. Banking.
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}