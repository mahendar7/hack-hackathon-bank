import { useForm, Controller } from "react-hook-form";
import type { SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Button,
  Typography,
  Alert,
  CircularProgress,
  Autocomplete,
  Divider,
  Avatar,
  Paper,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { getCachedUser } from "../../services/jwtSession";
import { useSendOtpMutation } from "./fundTransferApi";
import { useGetBeneficiariesQuery } from "../beneficiaries/beneficiariesApi";
import { useGetAccountsQuery } from "../accounts/accountsApi";

const transferSchema = z.object({
  fromAccountId: z.string().min(1, "From account is required"),
  toAccountId: z.string().min(1, "Beneficiary is required"),
  amount: z.number().min(1, "Amount must be greater than 0"),
});

export type TransferFormInputs = z.infer<typeof transferSchema>;

interface TransferFormProps {
  error: string | null;
  success: string | null;
  onSuccess: (data: TransferFormInputs, otpId: string) => void;
}

export function TransferForm({ error, success, onSuccess }: TransferFormProps) {
  const cachedUser = getCachedUser();
  
  const { data: beneficiaries = [], isLoading: isBeneficiariesLoading } =
    useGetBeneficiariesQuery(cachedUser?.customerId || '', { skip: !cachedUser?.customerId });
  const { data: accounts = [], isLoading: isAccountsLoading } =
    useGetAccountsQuery(cachedUser?.customerId || '', { skip: !cachedUser?.customerId });

  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();

  const transferForm = useForm<TransferFormInputs>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromAccountId: accounts.length > 0 ? accounts[0].id : "",
    },
  });

  const selectedAccountId = transferForm.watch("fromAccountId");
  const selectedAmount = transferForm.watch("amount");
  
  const selectedAccount = accounts.find((acc) => acc.id === selectedAccountId);
  const selectedBalance = selectedAccount?.balance || 0;
  const isAmountExceedsBalance = selectedAmount > selectedBalance;

  const handleSubmit: SubmitHandler<TransferFormInputs> = async (data) => {
    if (isAmountExceedsBalance) {
      return;
    }
    if (!cachedUser?.customerId) {
      console.error('[TransferForm] No customerId available');
      return;
    }
    try {
      const response = await sendOtp({
        customerId: cachedUser.customerId,
        ...data,
      }).unwrap();
      onSuccess(data, response.otpId);
    } catch (err: unknown) {
      console.error('[TransferForm] Error:', err);
      // Error will be handled by parent component via RTK Query error handling
    }
  };

  return (
    <Card elevation={2}>
      <CardHeader
        title="New Transfer"
        subheader="Send money to your beneficiaries"
        slotProps={{
          title: { variant: "h6", sx: { fontWeight: 600 } },
          subheader: { variant: "body2" }
        }}
      />
      <Divider />
      <CardContent>
        {/* From Account Card */}
        {selectedAccount && (
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              mb: 3,
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              borderRadius: 2,
              color: "white",
            }}
          >
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 0.5 }}>
              Balance in {selectedAccount.accountType}
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              ₹{selectedBalance.toLocaleString("en-IN")}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8, display: "block", mt: 1 }}>
              Account: {selectedAccount.accountNumber}
            </Typography>
          </Paper>
        )}

        {error && (
          <Alert
            severity="error"
            sx={{
              mb: 3,
              borderRadius: 1,
              animation: "slideDown 0.3s ease-out",
              "@keyframes slideDown": {
                from: {
                  opacity: 0,
                  transform: "translateY(-10px)",
                },
                to: {
                  opacity: 1,
                  transform: "translateY(0)",
                },
              },
            }}
          >
            {error}
          </Alert>
        )}

        {success && (
          <Alert
            severity="success"
            sx={{
              mb: 3,
              borderRadius: 1,
              animation: "slideDown 0.3s ease-out",
              "@keyframes slideDown": {
                from: {
                  opacity: 0,
                  transform: "translateY(-10px)",
                },
                to: {
                  opacity: 1,
                  transform: "translateY(0)",
                },
              },
            }}
          >
            {success}
          </Alert>
        )}

        <form onSubmit={transferForm.handleSubmit(handleSubmit)}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            {/* From Account Selector */}
            <Controller
              name="fromAccountId"
              control={transferForm.control}
              render={({ field }) => (
                <Autocomplete
                  options={accounts}
                  getOptionLabel={(option) =>
                    typeof option === "string"
                      ? option
                      : `${option.accountType} - ${option.accountNumber}`
                  }
                  isOptionEqualToValue={(option, value) => {
                    if (typeof value === "string") return option.id === value;
                    return option.id === value.id;
                  }}
                  value={
                    accounts.find((acc) => acc.id === field.value) || null
                  }
                  onChange={(_, value) => {
                    field.onChange(value ? value.id : "");
                  }}
                  loading={isAccountsLoading}
                  disabled={isSendingOtp || isAccountsLoading}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="From Account"
                      error={!!transferForm.formState.errors.fromAccountId}
                      helperText={
                        transferForm.formState.errors.fromAccountId?.message
                      }
                    />
                  )}
                  renderOption={(props, option) => (
                    <Box
                      component="li"
                      {...props}
                      sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
                    >
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {option.accountType}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.accountNumber}
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        ₹{option.balance.toLocaleString("en-IN")}
                      </Typography>
                    </Box>
                  )}
                />
              )}
            />

            {/* To Beneficiary Selector */}
            <Controller
              name="toAccountId"
              control={transferForm.control}
              render={({ field }) => (
                <Autocomplete
                  options={beneficiaries}
                  getOptionLabel={(option) =>
                    typeof option === "string"
                      ? option
                      : `${option.name} - ${option.accountNumber}`
                  }
                  isOptionEqualToValue={(option, value) => {
                    if (typeof value === "string") return option.id === value;
                    return option.id === value.id;
                  }}
                  value={
                    beneficiaries.find((b) => b.id === field.value) ||
                    null
                  }
                  onChange={(_, value) => {
                    field.onChange(value ? value.id : "");
                  }}
                  loading={isBeneficiariesLoading}
                  disabled={isSendingOtp || isBeneficiariesLoading}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="To Beneficiary"
                      error={!!transferForm.formState.errors.toAccountId}
                      helperText={
                        transferForm.formState.errors.toAccountId?.message
                      }
                    />
                  )}
                  renderOption={(props, option) => (
                    <Box
                      component="li"
                      {...props}
                      sx={{ display: "flex", gap: 1, alignItems: "center" }}
                    >
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          bgcolor: "primary.light",
                          fontSize: "0.9rem",
                        }}
                      >
                        {option.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {option.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {option.accountNumber} • My Bank
                        </Typography>
                      </Box>
                    </Box>
                  )}
                />
              )}
            />

            {/* Amount Field */}
            <TextField
              fullWidth
              label="Amount (₹)"
              type="number"
              placeholder="Enter amount"
              disabled={isSendingOtp}
              {...transferForm.register("amount", {
                valueAsNumber: true,
              })}
              error={!!transferForm.formState.errors.amount || isAmountExceedsBalance}
              helperText={
                transferForm.formState.errors.amount?.message ||
                (isAmountExceedsBalance
                  ? `Amount exceeds available balance of ₹${selectedBalance.toLocaleString("en-IN")}`
                  : "")
              }
              slotProps={{
                htmlInput: {
                  step: "1",
                  min: "1",
                },
              }}
            />

            <Button
              fullWidth
              variant="contained"
              size="large"
              type="submit"
              disabled={isSendingOtp || isBeneficiariesLoading || isAmountExceedsBalance || isAccountsLoading}
              startIcon={
                isSendingOtp ? (
                  <CircularProgress size={20} />
                ) : (
                  <SendIcon />
                )
              }
              sx={{
                py: 1.5,
                fontSize: "1rem",
                fontWeight: 600,
                textTransform: "none",
              }}
            >
              {isSendingOtp ? "Sending OTP..." : "Send OTP"}
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  );
}
