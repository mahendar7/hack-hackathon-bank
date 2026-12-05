import { useState, useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { TransferForm, type TransferFormInputs } from "./TransferForm";
import { OtpVerification } from "./OtpVerification";
import { TransferSuccess } from "./TransferSuccess";
import { RecentTransactions } from "./RecentTransactions";

export function FundTransferPage() {
  const [step, setStep] = useState<"form" | "otp" | "success">("form");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [otpId, setOtpId] = useState<string | null>(null);
  const [transferData, setTransferData] = useState<TransferFormInputs | null>(
    null,
  );
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (step === "otp" && success) {
      const timer = setTimeout(() => {
        setSuccess(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [step, success]);

  const handleTransferFormSuccess = (data: TransferFormInputs, id: string) => {
    setError(null);
    setOtpId(id);
    setTransferData(data);
    setStep("otp");
    setSuccess("OTP sent successfully. Please enter it to proceed.");
  };

  const handleOtpVerificationSuccess = (txnId: string) => {
    setSuccess(`Transfer successful! Transaction ID: ${txnId}`);
    setTransactionId(txnId);
    setStep("success");
    setError(null);
    setRefreshTrigger((prev) => prev + 1);
    setTimeout(() => {
      setStep("form");
      setSuccess(null);
      setOtpId(null);
      setTransferData(null);
      setTransactionId(null);
    }, 3000);
  };

  const handleBackToForm = () => {
    setStep("form");
    setOtpId(null);
    setTransferData(null);
    setError(null);
    setSuccess(null);
  };

  return (
    <Box>
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          mb: 4,
        }}
      >
        Fund Transfer
      </Typography>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "40% 60%" },
          gap: 3,
        }}
      >
        {/* Left: Transfer Form or OTP or Success */}
        <Box>
          {step === "form" && (
            <TransferForm
              error={error}
              success={success}
              onSuccess={handleTransferFormSuccess}
            />
          )}

          {step === "otp" && otpId && transferData && (
            <OtpVerification
              otpId={otpId}
              transferData={transferData}
              error={error}
              success={success}
              onSuccess={handleOtpVerificationSuccess}
              onBack={handleBackToForm}
            />
          )}

          {step === "success" && transactionId && (
            <TransferSuccess transactionId={transactionId} />
          )}
        </Box>

        {/* Right: Recent Transactions */}
        <Box>
          <RecentTransactions refreshTrigger={refreshTrigger} />
        </Box>
      </Box>
    </Box>
  );
}
