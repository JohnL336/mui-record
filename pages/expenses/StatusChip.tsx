import FiberManualRecordIcon from '@mui/icons-material/FiberManualRecord';
import Chip from '@mui/material/Chip';
import { STATUS_LABEL } from './data';
import type { Status } from './data';

// A coloured dot plus the word, so colour is never the only clue.
const dot: Record<Status, string> = { pending: '#2f5fae', flagged: '#e08600', approved: '#1f9d63', rejected: '#d1342b' };

function StatusChip({ status }: { status: Status }) {
  return (
    <Chip
      size="small"
      icon={<FiberManualRecordIcon />}
      label={STATUS_LABEL[status]}
      sx={{ bgcolor: 'grey.100', fontWeight: 500, '& .MuiChip-icon': { fontSize: 9, color: dot[status], ml: 1 } }}
    />
  );
}

export default StatusChip;
