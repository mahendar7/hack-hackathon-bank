import { Container, Box, Typography, Card, CardContent, Link } from '@mui/material';
import { useNavigate } from 'react-router-dom';

export function PublicPage() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md">
      <Box sx={{ py: 4 }}>
        <Typography variant="h3" sx={{ mb: 4, textAlign: 'center' }}>
          My Bank - Public Information
        </Typography>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h5" sx={{ mb: 2 }}>
              About Our Bank
            </Typography>
            <Typography variant="body1" color="text.secondary">
              TODO: Add bank information, mission statement, and services overview.
            </Typography>
          </CardContent>
        </Card>

        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h5" sx={{ mb: 2 }}>
              Privacy Policy
            </Typography>
            <Typography variant="body1" color="text.secondary">
              TODO: Add detailed privacy policy and data protection information.
            </Typography>
          </CardContent>
        </Card>

        <Box sx={{ textAlign: 'center', mt: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
          <Link
            onClick={() => navigate('/login')}
            sx={{ cursor: 'pointer' }}
          >
            Login
          </Link>
          <Link
            onClick={() => navigate('/register')}
            sx={{ cursor: 'pointer' }}
          >
            Register
          </Link>
        </Box>
      </Box>
    </Container>
  );
}
