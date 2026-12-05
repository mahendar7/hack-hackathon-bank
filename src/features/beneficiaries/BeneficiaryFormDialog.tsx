import type { ReactNode } from 'react';
import { useFormik } from 'formik';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CloseIcon from '@mui/icons-material/Close';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import PinOutlinedIcon from '@mui/icons-material/PinOutlined';
import TagOutlinedIcon from '@mui/icons-material/TagOutlined';
import { BENEFICIARY_RELATIONSHIPS } from '../../types/index';
import type { Beneficiary } from '../../types/index';
import { RELATIONSHIP_COLOR } from './beneficiaryDisplay';
import {
  beneficiaryValidationSchema,
  checkBeneficiaryBusinessRules,
  toBeneficiaryFormData,
} from './beneficiaryValidation';
import type { BeneficiaryFormData, BeneficiaryFormValues } from './beneficiaryValidation';

interface BeneficiaryFormDialogProps {
  open: boolean;
  /** When set, the dialog edits this beneficiary; otherwise it adds a new one. */
  beneficiary: Beneficiary | null;
  existingBeneficiaries: Beneficiary[];
  ownAccountNumbers: string[];
  onClose: () => void;
  /** Resolves on success; rejects with an Error whose message is shown in the dialog. */
  onSubmit: (data: BeneficiaryFormData) => Promise<void>;
}

const emptyValues: BeneficiaryFormValues = {
  name: '',
  accountNumber: '',
  confirmAccountNumber: '',
  ifscCode: '',
  bankName: '',
  relationship: '',
};

function toFormValues(b: Beneficiary | null): BeneficiaryFormValues {
  if (!b) return emptyValues;
  return {
    name: b.name,
    accountNumber: b.accountNumber,
    confirmAccountNumber: b.accountNumber,
    ifscCode: b.ifscCode,
    bankName: b.bankName,
    relationship: b.relationship,
  };
}

export function BeneficiaryFormDialog({
  open,
  beneficiary,
  existingBeneficiaries,
  ownAccountNumbers,
  onClose,
  onSubmit,
}: BeneficiaryFormDialogProps) {
  const isEdit = beneficiary !== null;

  const formik = useFormik<BeneficiaryFormValues>({
    initialValues: toFormValues(beneficiary),
    // Reset the form whenever the dialog switches to a different beneficiary.
    enableReinitialize: true,
    validationSchema: beneficiaryValidationSchema,
    onSubmit: async (values, helpers) => {
      helpers.setStatus(undefined);
      const data = toBeneficiaryFormData(values);

      const ruleError = checkBeneficiaryBusinessRules(data, {
        existing: existingBeneficiaries,
        ownAccountNumbers,
        excludeId: beneficiary?.id,
      });
      if (ruleError) {
        helpers.setFieldError('accountNumber', ruleError);
        return;
      }

      try {
        await onSubmit(data);
        helpers.resetForm();
      } catch (err) {
        // `status` holds the message from the server, shown at the top of the dialog.
        helpers.setStatus(
          err instanceof Error ? err.message : 'Something went wrong. Please try again.'
        );
      }
    },
  });

  /** Error text for a field, shown only after the user has left that field (or pressed submit). */
  const errorFor = (field: keyof BeneficiaryFormValues) =>
    formik.touched[field] ? formik.errors[field] : undefined;

  const handleClose = () => {
    if (formik.isSubmitting) return;
    formik.resetForm();
    onClose();
  };

  const serverError = formik.status as string | undefined;

  /** Puts an icon at the start of a text field. */
  const withIcon = (icon: ReactNode) => ({
    startAdornment: (
      <InputAdornment position="start" sx={{ color: 'text.secondary' }}>
        {icon}
      </InputAdornment>
    ),
  });

  /** Greyed-out look for fields that can't be changed when editing. */
  const lockedSx = isEdit ? { bgcolor: 'action.hover' } : undefined;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { borderRadius: 3 } } }}
    >
      <form onSubmit={formik.handleSubmit} noValidate>
        <DialogTitle sx={{ pb: 1 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Avatar
              sx={(theme) => ({
                bgcolor: alpha(theme.palette.primary.main, 0.1),
                color: 'primary.main',
              })}
            >
              {isEdit ? <EditOutlinedIcon /> : <PersonAddAlt1Icon />}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" component="span" sx={{ fontWeight: 600, display: 'block' }}>
                {isEdit ? 'Edit beneficiary' : 'Add beneficiary'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {isEdit
                  ? 'Update the name, bank name or relationship.'
                  : 'Enter the details exactly as they appear on the bank account.'}
              </Typography>
            </Box>
            <IconButton aria-label="Close" onClick={handleClose} disabled={formik.isSubmitting}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent>
          {serverError && (
            <Alert severity="error" sx={{ mt: 1, borderRadius: 2 }}>
              {serverError}
            </Alert>
          )}

          <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mt: 2, mb: 1.5 }}>
            Beneficiary details
          </Typography>
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '3fr 2fr' } }}>
            <TextField
              label="Beneficiary name"
              required
              autoFocus
              {...formik.getFieldProps('name')}
              error={!!errorFor('name')}
              helperText={errorFor('name') ?? 'As per bank records'}
              slotProps={{
                htmlInput: { maxLength: 50 },
                input: withIcon(<BadgeOutlinedIcon fontSize="small" />),
              }}
            />
            <TextField
              select
              label="Relationship"
              required
              name="relationship"
              value={formik.values.relationship}
              onChange={formik.handleChange}
              error={!!errorFor('relationship')}
              helperText={errorFor('relationship')}
            >
              {BENEFICIARY_RELATIONSHIPS.map((r) => (
                <MenuItem key={r} value={r}>
                  <Box
                    component="span"
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      mr: 1.5,
                      display: 'inline-block',
                      bgcolor: `${RELATIONSHIP_COLOR[r]}.main`,
                    }}
                  />
                  {r}
                </MenuItem>
              ))}
            </TextField>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="overline" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Bank account
          </Typography>
          {isEdit && (
            <Alert severity="info" variant="outlined" sx={{ mb: 2, borderRadius: 2 }}>
              Account number and IFSC code cannot be changed. To pay a different account, add a
              new beneficiary.
            </Alert>
          )}
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
            <TextField
              label="Account number"
              required
              {...formik.getFieldProps('accountNumber')}
              error={!!errorFor('accountNumber')}
              helperText={errorFor('accountNumber') ?? '9 to 18 digits'}
              sx={{ gridColumn: isEdit ? '1 / -1' : undefined }}
              slotProps={{
                htmlInput: {
                  maxLength: 18,
                  inputMode: 'numeric',
                  autoComplete: 'off',
                  readOnly: isEdit,
                },
                input: { ...withIcon(<PinOutlinedIcon fontSize="small" />), sx: lockedSx },
              }}
            />
            {!isEdit && (
              <TextField
                label="Confirm account number"
                required
                {...formik.getFieldProps('confirmAccountNumber')}
                error={!!errorFor('confirmAccountNumber')}
                helperText={errorFor('confirmAccountNumber') ?? 'Re-type; pasting is disabled'}
                onPaste={(e) => e.preventDefault()}
                slotProps={{
                  htmlInput: { maxLength: 18, inputMode: 'numeric', autoComplete: 'off' },
                  input: withIcon(<PinOutlinedIcon fontSize="small" />),
                }}
              />
            )}
            <TextField
              label="IFSC code"
              required
              {...formik.getFieldProps('ifscCode')}
              // Show IFSC in capitals as the user types.
              onChange={(e) => formik.setFieldValue('ifscCode', e.target.value.toUpperCase())}
              error={!!errorFor('ifscCode')}
              helperText={errorFor('ifscCode') ?? '11 characters, e.g. SBIN0001234'}
              slotProps={{
                htmlInput: {
                  maxLength: 11,
                  autoComplete: 'off',
                  readOnly: isEdit,
                  style: { fontFamily: 'monospace', letterSpacing: 1 },
                },
                input: { ...withIcon(<TagOutlinedIcon fontSize="small" />), sx: lockedSx },
              }}
            />
            <TextField
              label="Bank name"
              required
              {...formik.getFieldProps('bankName')}
              error={!!errorFor('bankName')}
              helperText={errorFor('bankName')}
              slotProps={{
                htmlInput: { maxLength: 100 },
                input: withIcon(<AccountBalanceOutlinedIcon fontSize="small" />),
              }}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, pt: 1, gap: 1 }}>
          <Button variant="outlined" onClick={handleClose} disabled={formik.isSubmitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={formik.isSubmitting}
            sx={{ px: 3, boxShadow: 'none' }}
            startIcon={
              formik.isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined
            }
          >
            {isEdit ? 'Save changes' : 'Add beneficiary'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
