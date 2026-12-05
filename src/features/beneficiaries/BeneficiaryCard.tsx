import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import SendRoundedIcon from '@mui/icons-material/SendRounded';
import type { ReactNode } from 'react';
import type { Beneficiary } from '../../types/index';
import {
  RELATIONSHIP_COLOR,
  formatDate,
  getInitials,
  maskAccountNumber,
} from './beneficiaryDisplay';

interface BeneficiaryCardProps {
  beneficiary: Beneficiary;
  onEdit: () => void;
  onDelete: () => void;
  onTransfer: () => void;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontWeight: 500 }}
      >
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
        {children}
      </Typography>
    </Box>
  );
}

export function BeneficiaryCard({ beneficiary: b, onEdit, onDelete, onTransfer }: BeneficiaryCardProps) {
  const color = RELATIONSHIP_COLOR[b.relationship] ?? 'primary';

  return (
    <Card
      variant="outlined"
      sx={(theme) => ({
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 3,
        transition: 'box-shadow 160ms ease, transform 160ms ease, border-color 160ms ease',
        '&:hover': {
          boxShadow: theme.shadows[4],
          transform: 'translateY(-2px)',
          borderColor: alpha(theme.palette[color].main, 0.4),
        },
      })}
    >
      <CardContent
        sx={{ p: 2.5, '&:last-child': { pb: 2.5 }, flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
          <Avatar
            sx={(theme) => ({
              width: 48,
              height: 48,
              fontWeight: 600,
              bgcolor: alpha(theme.palette[color].main, 0.12),
              color: theme.palette[color].dark,
            })}
          >
            {getInitials(b.name)}
          </Avatar>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.3 }} noWrap>
              {b.name}
            </Typography>
            <Chip
              label={b.relationship}
              size="small"
              color={color}
              variant="outlined"
              sx={{ mt: 0.5, height: 22, fontSize: 12 }}
            />
          </Box>
          <Stack direction="row" sx={{ alignSelf: 'flex-start', mr: -1, mt: -0.5 }}>
            <Tooltip title="Edit">
              <IconButton size="small" aria-label={`Edit ${b.name}`} onClick={onEdit}>
                <EditOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton
                size="small"
                aria-label={`Delete ${b.name}`}
                onClick={onDelete}
                sx={{ '&:hover': { color: 'error.main' } }}
              >
                <DeleteOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Stack>
        </Stack>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
          <Detail label="Account">
            <Box component="span" sx={{ fontFamily: 'monospace', letterSpacing: 0.5 }}>
              {maskAccountNumber(b.accountNumber)}
            </Box>
          </Detail>
          <Detail label="IFSC">
            <Box component="span" sx={{ fontFamily: 'monospace', letterSpacing: 0.5 }}>
              {b.ifscCode}
            </Box>
          </Detail>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          sx={{ mt: 2, alignItems: 'center', color: 'text.secondary' }}
        >
          <AccountBalanceOutlinedIcon sx={{ fontSize: 18 }} />
          <Typography variant="body2" noWrap sx={{ flex: 1 }}>
            {b.bankName}
          </Typography>
          {b.createdAt && (
            <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>
              Added {formatDate(b.createdAt)}
            </Typography>
          )}
        </Stack>

        {/* mt: 'auto' pushes the button to the bottom so buttons line up across a row. */}
        <Box sx={{ mt: 'auto', pt: 2 }}>
          <Button
            fullWidth
            variant="contained"
            disableElevation
            startIcon={<SendRoundedIcon />}
            onClick={onTransfer}
            aria-label={`Send money to ${b.name}`}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
          >
            Send money
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
