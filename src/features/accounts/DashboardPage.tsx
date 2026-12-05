import { Box, Typography } from '@mui/material';

export function DashboardPage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary">
        TODO: Display user accounts, recent transactions, and quick actions.
      </Typography>
    </Box>
  );
}
