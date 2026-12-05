import {
  Box,
  Card,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Typography,
  Avatar,
  Divider,
  CircularProgress,
  IconButton,
} from "@mui/material";
import { useEffect, useState } from "react";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import ErrorIcon from "@mui/icons-material/Error";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useGetRecentTransactionsQuery } from "./fundTransferApi";

const getStatusColor = (
  status: "success" | "pending" | "failed"
): "success" | "warning" | "error" => {
  switch (status) {
    case "success":
      return "success";
    case "pending":
      return "warning";
    case "failed":
      return "error";
    default:
      return "success";
  }
};

const getStatusIcon = (status: "success" | "pending" | "failed") => {
  switch (status) {
    case "success":
      return <CheckCircleIcon sx={{ fontSize: 20 }} />;
    case "pending":
      return <PendingIcon sx={{ fontSize: 20 }} />;
    case "failed":
      return <ErrorIcon sx={{ fontSize: 20 }} />;
    default:
      return <CheckCircleIcon sx={{ fontSize: 20 }} />;
  }
};

interface RecentTransactionsProps {
  refreshTrigger?: number;
}

export function RecentTransactions({ refreshTrigger }: RecentTransactionsProps) {
  const { data: transactions = [], isLoading, error, refetch } = useGetRecentTransactionsQuery();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (refreshTrigger !== undefined) {
      refetch();
    }
  }, [refreshTrigger, refetch]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  };

  return (
    <Card elevation={2} sx={{ height: "100%" }}>
      <CardHeader
        title="Recent Transactions"
        titleTypographyProps={{ variant: "h6", fontWeight: 600 }}
        action={
          <IconButton
            onClick={handleManualRefresh}
            disabled={isLoading || isRefreshing}
            size="small"
            sx={{
              transition: "transform 0.3s ease",
              transform: isRefreshing ? "rotate(360deg)" : "rotate(0deg)",
            }}
          >
            <RefreshIcon />
          </IconButton>
        }
      />
      <Divider />
      {isLoading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Box sx={{ p: 2 }}>
          <Typography color="error">Failed to load transactions</Typography>
        </Box>
      ) : transactions.length === 0 ? (
        <Box sx={{ p: 2 }}>
          <Typography color="text.secondary">No transactions found</Typography>
        </Box>
      ) : (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "grey.50" }}>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>
                  Beneficiary
                </TableCell>
                <TableCell sx={{ fontWeight: 600, color: "text.secondary" }}>
                  Date
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ fontWeight: 600, color: "text.secondary" }}
                >
                  Amount
                </TableCell>
                <TableCell
                  align="center"
                  sx={{ fontWeight: 600, color: "text.secondary" }}
                >
                  Status
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow
                  key={transaction.id}
                  hover
                  sx={{
                    "&:hover": {
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  <TableCell>
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: "primary.light",
                          fontSize: "0.85rem",
                        }}
                      >
                        {transaction.beneficiary.charAt(0)}
                      </Avatar>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 500 }}
                      >
                        {transaction.beneficiary}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {new Date(transaction.date).toLocaleDateString(
                        "en-IN",
                        {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        }
                      )}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      ₹{transaction.amount.toLocaleString("en-IN")}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={
                        transaction.status.charAt(0).toUpperCase() +
                        transaction.status.slice(1)
                      }
                      color={getStatusColor(transaction.status)}
                      variant="filled"
                      size="small"
                      icon={getStatusIcon(transaction.status)}
                      sx={{
                        fontWeight: 500,
                        "& .MuiChip-icon": {
                          marginRight: "4px",
                        },
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Card>
  );
}
