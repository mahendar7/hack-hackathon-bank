import { Box, Card, CardContent, Typography } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

interface TransferSuccessProps {
  transactionId: string;
}

export function TransferSuccess({ transactionId }: TransferSuccessProps) {
  return (
    <Card elevation={2}>
      <CardContent>
        <Box sx={{ textAlign: "center", py: 4 }}>
          <CheckCircleIcon
            sx={{
              fontSize: 48,
              color: "success.main",
              mb: 2,
              animation: "pulse 2s infinite",
              "@keyframes pulse": {
                "0%": { opacity: 1 },
                "50%": { opacity: 0.7 },
                "100%": { opacity: 1 },
              },
            }}
          />
          <Typography variant="h6" color="success.main" sx={{ mb: 1 }}>
            Transfer Completed
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Your transfer was successful.
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Transaction ID: <strong>{transactionId}</strong>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
