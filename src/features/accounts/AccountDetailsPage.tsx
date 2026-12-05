import { useParams } from 'react-router-dom';
import { Box, Typography } from '@mui/material';

export function AccountDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Account Details
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        Account ID: {id}
      </Typography>
      <Typography variant="body1" color="text.secondary">
        TODO: Display account details and transaction history.
      </Typography>
    </Box>
  );
}
