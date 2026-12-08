import CheckIcon from '@mui/icons-material/Check';
import DownloadIcon from '@mui/icons-material/Download';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { USED } from './data';

type Props = { requested: boolean; onRequest: () => void; variant?: 'contained' | 'outlined' };

// Offered wherever files could matter. It is never required before cancelling.
function DownloadFiles({ requested, onRequest, variant = 'outlined' }: Props) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, textAlign: 'center' }}>
      <Button variant={variant} startIcon={requested ? <CheckIcon /> : <DownloadIcon />} disabled={requested} onClick={onRequest}>
        {requested ? 'Download started' : `Download all files (${USED} GB)`}
      </Button>
      <Typography variant="caption" role="status" sx={{ color: 'text.secondary' }}>
        {requested ? 'Prototype: no files are really downloaded.' : 'Optional. A large download can take a while.'}
      </Typography>
    </Box>
  );
}

export default DownloadFiles;
