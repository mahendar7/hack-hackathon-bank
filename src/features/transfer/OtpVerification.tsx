import { useForm } from "react-hook-form";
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
  CircularProgress,
  Divider,
  Alert,
} from "@mui/material";
import { getCachedUser } from "../../services/jwtSession";
import { useVerifyOtpMutation } from "./fundTransferApi";
import type { TransferFormInputs } from "./TransferForm";

const otpSchema = z.object({
  otp: z.string().length(6, "OTP must be 6 digits"),
});

type OtpFormInputs = z.infer<typeof otpSchema>;

interface OtpVerificationProps {
  otpId: string;
  transferData: TransferFormInputs;
  error: string | null;
  success: string | null;
  onSuccess: (transactionId: string) => void;
  onBack: () => void;
}

export function OtpVerification({
  otpId,
  transferData,
  error,
  success,
  onSuccess,
  onBack,
}: OtpVerificationProps) {
  const cachedUser = getCachedUser();
  const [verifyOtp, { isLoading: isVerifying }] = useVerifyOtpMutation();

  const otpForm = useForm<OtpFormInputs>({
    resolver: zodResolver(otpSchema),
  });

  const handleSubmit: SubmitHandler<OtpFormInputs> = async (data) => {
    if (!cachedUser?.customerId) {
      console.error('[OtpVerification] No customerId available');
      return;
    }
    try {
      const response = await verifyOtp({
        customerId: cachedUser.customerId,
        otpId,
        otp: data.otp,
        fromAccountId: transferData.fromAccountId,
        toAccountId: transferData.toAccountId,
        amount: transferData.amount,
      }).unwrap();

      onSuccess(response.transactionId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Card elevation={2}>
      <CardHeader
        title="Verify OTP"
        subheader="Enter the 6-digit code sent to you"
        slotProps={{
          title: { variant: "h6", sx: { fontWeight: 600 } },
          subheader: { variant: "body2" }
        }}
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

        <form onSubmit={otpForm.handleSubmit(handleSubmit)}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <TextField
              fullWidth
              label="Enter OTP"
              placeholder="6-digit code"
              disabled={isVerifying}
              {...otpForm.register("otp")}
              error={!!otpForm.formState.errors.otp}
              helperText={otpForm.formState.errors.otp?.message}
              slotProps={{
                htmlInput: {
                  maxLength: 6,
                },
              }}
            />

            <Box sx={{ display: "flex", gap: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={onBack}
                disabled={isVerifying}
              >
                Back
              </Button>
              <Button
                fullWidth
                variant="contained"
                type="submit"
                disabled={isVerifying}
                startIcon={
                  isVerifying ? (
                    <CircularProgress size={20} />
                  ) : undefined
                }
                sx={{
                  py: 1.5,
                  fontSize: "1rem",
                  fontWeight: 600,
                  textTransform: "none",
                }}
              >
                {isVerifying ? "Verifying..." : "Verify & Transfer"}
              </Button>
            </Box>
          </Box>
        </form>
      </CardContent>
    </Card>
  );
}
