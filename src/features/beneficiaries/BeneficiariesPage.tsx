import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import SearchIcon from '@mui/icons-material/Search';
import SearchOffIcon from '@mui/icons-material/SearchOff';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { useAppSelector } from '../../app/hooks';
import { BENEFICIARY_RELATIONSHIPS } from '../../types/index';
import type {
  Beneficiary,
  BeneficiaryRelationship,
  TransferNavigationState,
} from '../../types/index';
import {
  getApiErrorMessage,
  useAddBeneficiaryMutation,
  useDeleteBeneficiaryMutation,
  useGetBeneficiariesQuery,
  useGetCustomerAccountsQuery,
  useUpdateBeneficiaryMutation,
} from './beneficiariesApi';
import { BeneficiaryCard } from './BeneficiaryCard';
import { BeneficiaryFormDialog } from './BeneficiaryFormDialog';
import { maskAccountNumber } from './beneficiaryDisplay';
import type { BeneficiaryFormData } from './beneficiaryValidation';

/**
 * Login is not wired up yet, so in development fall back to the first seeded
 * customer. Remove the fallback once the auth flow stores customerId.
 */
const DEV_FALLBACK_CUSTOMER_ID = import.meta.env.DEV ? 'CUST001' : undefined;

const CARD_GRID = {
  display: 'grid',
  gap: 2,
  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
} as const;

type DialogState =
  | { kind: 'closed' }
  | { kind: 'form'; beneficiary: Beneficiary | null }
  | { kind: 'delete'; beneficiary: Beneficiary };

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <Paper
      variant="outlined"
      sx={{ borderRadius: 3, borderStyle: 'dashed', py: 8, px: 3, textAlign: 'center' }}
    >
      <Avatar
        sx={(theme) => ({
          width: 72,
          height: 72,
          mx: 'auto',
          mb: 2,
          bgcolor: alpha(theme.palette.primary.main, 0.1),
          color: 'primary.main',
        })}
      >
        <PeopleAltOutlinedIcon sx={{ fontSize: 36 }} />
      </Avatar>
      <Typography variant="h6" sx={{ fontWeight: 600 }}>
        No beneficiaries yet
      </Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5, mb: 3 }}>
        Add someone you pay regularly to make transfers quicker.
      </Typography>
      <Button variant="contained" startIcon={<PersonAddAlt1Icon />} onClick={onAdd}>
        Add your first beneficiary
      </Button>
    </Paper>
  );
}

export function BeneficiariesPage() {
  const navigate = useNavigate();
  const customerId =
    useAppSelector((state) => state.auth.user?.customerId) ?? DEV_FALLBACK_CUSTOMER_ID;

  const [search, setSearch] = useState('');
  const [relationshipFilter, setRelationshipFilter] = useState<BeneficiaryRelationship | 'All'>(
    'All'
  );
  const [dialog, setDialog] = useState<DialogState>({ kind: 'closed' });
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const {
    data: beneficiaries = [],
    isLoading,
    isError,
    refetch,
  } = useGetBeneficiariesQuery(customerId ?? '', { skip: !customerId });
  const { data: accounts = [] } = useGetCustomerAccountsQuery(customerId ?? '', {
    skip: !customerId,
  });
  const [addBeneficiary] = useAddBeneficiaryMutation();
  const [updateBeneficiary] = useUpdateBeneficiaryMutation();
  const [deleteBeneficiary, { isLoading: isDeleting }] = useDeleteBeneficiaryMutation();

  if (!customerId) {
    return (
      <Alert severity="warning">Unable to identify your customer profile. Please log in again.</Alert>
    );
  }

  const query = search.trim().toLowerCase();
  const filtered = beneficiaries.filter(
    (b) =>
      (relationshipFilter === 'All' || b.relationship === relationshipFilter) &&
      (!query ||
        b.name.toLowerCase().includes(query) ||
        b.bankName.toLowerCase().includes(query) ||
        b.accountNumber.endsWith(query) ||
        b.ifscCode.toLowerCase().includes(query))
  );
  const isFiltering = query !== '' || relationshipFilter !== 'All';

  const openDialog = (next: DialogState) => {
    setSuccessMessage(null);
    setDialog(next);
  };

  const closeDialog = () => {
    setDialog({ kind: 'closed' });
    setDeleteError(null);
  };

  const clearFilters = () => {
    setSearch('');
    setRelationshipFilter('All');
  };

  const handleFormSubmit = async (data: BeneficiaryFormData) => {
    const editing = dialog.kind === 'form' ? dialog.beneficiary : null;
    try {
      if (editing) {
        await updateBeneficiary({
          id: editing.id,
          name: data.name,
          bankName: data.bankName,
          relationship: data.relationship,
        }).unwrap();
        setSuccessMessage(`Beneficiary "${data.name}" updated.`);
      } else {
        await addBeneficiary({
          customerId,
          name: data.name,
          accountNumber: data.accountNumber,
          ifscCode: data.ifscCode,
          bankName: data.bankName,
          relationship: data.relationship,
        }).unwrap();
        setSuccessMessage(`Beneficiary "${data.name}" added.`);
      }
      closeDialog();
    } catch (err) {
      throw new Error(
        getApiErrorMessage(err, `Could not ${editing ? 'update' : 'add'} beneficiary. Please try again.`),
        { cause: err }
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (dialog.kind !== 'delete') return;
    try {
      await deleteBeneficiary(dialog.beneficiary.id).unwrap();
      setSuccessMessage(`Beneficiary "${dialog.beneficiary.name}" removed.`);
      closeDialog();
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, 'Could not delete beneficiary. Please try again.'));
    }
  };

  const openAdd = () => openDialog({ kind: 'form', beneficiary: null });

  return (
    <Box>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 3, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'center' } }}
      >
        <Box>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Typography variant="h4" sx={{ fontWeight: 700 }}>
              Beneficiaries
            </Typography>
            {!isLoading && beneficiaries.length > 0 && (
              <Chip label={beneficiaries.length} size="small" color="primary" />
            )}
          </Stack>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Manage the people and businesses you send money to.
          </Typography>
        </Box>
        <Button
          variant="contained"
          size="large"
          startIcon={<PersonAddAlt1Icon />}
          onClick={openAdd}
          sx={{ borderRadius: 2, px: 3, boxShadow: 'none' }}
        >
          Add beneficiary
        </Button>
      </Stack>

      {/* Inline status messages */}
      <Collapse in={!!successMessage}>
        <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setSuccessMessage(null)}>
          {successMessage}
        </Alert>
      </Collapse>

      {isError && (
        <Alert
          severity="error"
          sx={{ mb: 2, borderRadius: 2 }}
          action={
            <Button color="inherit" size="small" onClick={() => refetch()}>
              Retry
            </Button>
          }
        >
          Could not load beneficiaries.
        </Alert>
      )}

      {/* Search and filters */}
      {beneficiaries.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 3 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by name, bank, IFSC or last digits of account"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                sx: { borderRadius: 2 },
              },
            }}
          />
          <Stack direction="row" sx={{ mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
            {(['All', ...BENEFICIARY_RELATIONSHIPS] as const).map((r) => {
              const selected = relationshipFilter === r;
              return (
                <Chip
                  key={r}
                  label={r}
                  clickable
                  color={selected ? 'primary' : 'default'}
                  variant={selected ? 'filled' : 'outlined'}
                  onClick={() => setRelationshipFilter(r)}
                />
              );
            })}
          </Stack>
        </Paper>
      )}

      {/* Content */}
      {isLoading ? (
        <Box sx={CARD_GRID} aria-busy="true" aria-label="Loading beneficiaries">
          {Array.from({ length: 3 }, (_, i) => (
            <Card key={i} variant="outlined" sx={{ borderRadius: 3 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                  <Skeleton variant="circular" width={48} height={48} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton width="60%" />
                    <Skeleton width="30%" />
                  </Box>
                </Stack>
                <Skeleton sx={{ mt: 2 }} />
                <Skeleton width="80%" />
              </CardContent>
            </Card>
          ))}
        </Box>
      ) : isError ? null : beneficiaries.length === 0 ? (
        <EmptyState onAdd={openAdd} />
      ) : filtered.length === 0 ? (
        <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
          <SearchOffIcon sx={{ fontSize: 48, mb: 1, opacity: 0.6 }} />
          <Typography variant="subtitle1" color="text.primary" sx={{ fontWeight: 600 }}>
            No matching beneficiaries
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            Try a different search or relationship filter.
          </Typography>
          {isFiltering && (
            <Button onClick={clearFilters} size="small">
              Clear filters
            </Button>
          )}
        </Box>
      ) : (
        <Box sx={CARD_GRID}>
          {filtered.map((b) => (
            <BeneficiaryCard
              key={b.id}
              beneficiary={b}
              onEdit={() => openDialog({ kind: 'form', beneficiary: b })}
              onDelete={() => openDialog({ kind: 'delete', beneficiary: b })}
              onTransfer={() => {
                // Passed as router state, not a query param, so it never appears in the URL.
                const state: TransferNavigationState = { beneficiaryId: b.id };
                navigate('/app/transfer', { state });
              }}
            />
          ))}
        </Box>
      )}

      <BeneficiaryFormDialog
        open={dialog.kind === 'form'}
        beneficiary={dialog.kind === 'form' ? dialog.beneficiary : null}
        existingBeneficiaries={beneficiaries}
        ownAccountNumbers={accounts.map((a) => a.accountNumber)}
        onClose={closeDialog}
        onSubmit={handleFormSubmit}
      />

      {/* Delete confirmation */}
      <Dialog
        open={dialog.kind === 'delete'}
        onClose={isDeleting ? undefined : closeDialog}
        maxWidth="xs"
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: 3 } } }}
      >
        <DialogTitle sx={{ textAlign: 'center', pt: 4 }}>
          <Avatar
            sx={(theme) => ({
              width: 56,
              height: 56,
              mx: 'auto',
              mb: 2,
              bgcolor: alpha(theme.palette.error.main, 0.1),
              color: 'error.main',
            })}
          >
            <WarningAmberRoundedIcon fontSize="large" />
          </Avatar>
          Delete beneficiary?
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center' }}>
          {deleteError && (
            <Alert severity="error" sx={{ mb: 2, textAlign: 'left' }}>
              {deleteError}
            </Alert>
          )}
          {dialog.kind === 'delete' && (
            <DialogContentText>
              <strong>{dialog.beneficiary.name}</strong> (A/C{' '}
              {maskAccountNumber(dialog.beneficiary.accountNumber)}) will be removed. You will need
              to add them again to transfer funds.
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button fullWidth variant="outlined" onClick={closeDialog} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            fullWidth
            color="error"
            variant="contained"
            onClick={handleDeleteConfirm}
            disabled={isDeleting}
            sx={{ boxShadow: 'none' }}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
