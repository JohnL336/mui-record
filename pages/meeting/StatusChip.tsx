import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import Chip from '@mui/material/Chip';
import type { Status } from './meetingData';

// Icon, words and border style all differ, so the meaning does not depend on colour alone.
function StatusChip({ status }: { status: Status }) {
  if (status === 'ai') {
    return <Chip size="small" variant="outlined" color="secondary" icon={<AutoAwesomeIcon />} label="AI draft · not checked" sx={{ borderStyle: 'dashed' }} />;
  }
  return (
    <Chip
      size="small"
      color="success"
      icon={status === 'edited' ? <HowToRegIcon /> : <CheckCircleIcon />}
      label={status === 'edited' ? 'Edited by you' : 'Verified by you'}
    />
  );
}

export default StatusChip;
