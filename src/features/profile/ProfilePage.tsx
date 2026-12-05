import { Box, Typography } from '@mui/material';

export function ProfilePage() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Profile
      </Typography>
      <Typography variant="body1" color="text.secondary">
        TODO: Display user profile information and allow editing profile details.
      </Typography>
    </Box>
  );
}
