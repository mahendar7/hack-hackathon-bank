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
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import { useSendOtpMutation } from "./fundTransferApi";
import { useGetBeneficiariesQuery } from "../beneficiaries/beneficiariesApi";

const transferSchema = z.object({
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
  const { data: beneficiaries = [], isLoading: isBeneficiariesLoading } =
    useGetBeneficiariesQuery();

  const [sendOtp, { isLoading: isSendingOtp }] = useSendOtpMutation();

  const transferForm = useForm<TransferFormInputs>({
    resolver: zodResolver(transferSchema),
  });

  const handleSubmit: SubmitHandler<TransferFormInputs> = async (data) => {
    try {
      const response = await sendOtp(data).unwrap();
      onSuccess(data, response.otpId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Card elevation={2}>
      <CardHeader
        title="New Transfer"
        subheader="Send money to your beneficiaries"
        titleTypographyProps={{ variant: "h6", fontWeight: 600 }}
        subheaderTypographyProps={{ variant: "body2" }}
      />
      <Divider />
      <CardContent>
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
                      label="Select Beneficiary"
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

            <TextField
              fullWidth
              label="Amount (₹)"
              type="number"
              placeholder="Enter amount"
              disabled={isSendingOtp}
              {...transferForm.register("amount", {
                valueAsNumber: true,
              })}
              error={!!transferForm.formState.errors.amount}
              helperText={transferForm.formState.errors.amount?.message}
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
              disabled={isSendingOtp || isBeneficiariesLoading}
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
