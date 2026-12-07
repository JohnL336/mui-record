import CloseIcon from '@mui/icons-material/Close';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { yoga } from './classData';
import Detail from './Detail';
import SpotsChip from './SpotsChip';
import YogaDetails from './YogaDetails';

type Props = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

// The booking popup. It closes with the X, the Esc key, or a click outside the window.
function BookingDialog({ open, onClose, onConfirm }: Props) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="booking-title">
      <DialogContent sx={{ p: { xs: 2, sm: 4 } }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
          <Typography id="booking-title" variant="h5" component="h2" sx={{ fontWeight: 700, fontSize: '1.75rem' }}>
            Book {yoga.name}
          </Typography>
          <IconButton aria-label="Close" onClick={onClose} sx={{ mr: -1 }}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <SpotsChip warning label={`${yoga.spotsLeft} spots left`} />
        <Stack sx={{ mt: 2, mb: 2 }}>
          <YogaDetails />
          <Detail label="About">{yoga.about}</Detail>
          <Detail label="Arrive">{yoga.arrive}</Detail>
          <Detail label="Cost">
            <strong>£0</strong>
            {yoga.cost.replace('£0', '')}
          </Detail>
          <Detail label="Cancelling">{yoga.cancelling}</Detail>
          <Detail label="Bring">{yoga.bring}</Detail>
        </Stack>
        <Button variant="contained" size="large" fullWidth disableElevation onClick={onConfirm}>
          Confirm booking
        </Button>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2 }}>
          Your spot is not held until you confirm.
        </Typography>
      </DialogContent>
    </Dialog>
  );
}

export default BookingDialog;
