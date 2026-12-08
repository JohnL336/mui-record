import AddIcon from '@mui/icons-material/Add';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import RemoveIcon from '@mui/icons-material/Remove';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { headline, shortDate, type State } from './data';
import { rowSx } from './learningTheme';
import { solutions } from './solutions';

export type Update = (next: State) => void;
// Picks one of the banner's choices, to be previewed on the calendar.
export type Choose = (id: string) => void;

// "Will I make it?", with the ways to put it right when the answer is "not as it stands".
export function Status({ state, onChoose, chosen }: { state: State; onChoose: Choose; chosen?: string | null }) {
  const { severity, title, text } = headline(state);
  const options = solutions(state);

  return (
    <Alert severity={severity} sx={{ '& .MuiAlert-message': { flex: 1, minWidth: 0 } }}>
      <AlertTitle sx={{ fontWeight: 600, fontSize: 18 }}>{title}</AlertTitle>
      {text}
      {options.length > 0 && (
        <>
          <Box sx={{ display: 'grid', gap: 1, mt: 1.5, gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))' }}>
            {options.map((option) => (
              <Box
                key={option.id}
                sx={{ bgcolor: 'background.paper', color: 'text.primary', borderRadius: '20px', p: 1.5, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1, border: '2px solid', borderColor: chosen === option.id ? '#1565c0' : 'transparent' }}
              >
                <Typography variant="body2" sx={{ flex: 1 }}>{option.detail}</Typography>
                <Button size="small" variant={chosen === option.id ? 'contained' : 'outlined'} aria-pressed={chosen === option.id} onClick={() => onChoose(option.id)}>
                  {option.label}
                </Button>
              </Box>
            ))}
          </Box>
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            Nothing changes until you have seen the preview and confirmed it.
          </Typography>
        </>
      )}
    </Alert>
  );
}

// The round white arrow in the corner of a coloured card.
export function ArrowButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <IconButton aria-label={label} onClick={onClick} sx={{ bgcolor: '#fff', flexShrink: 0, '&:hover': { bgcolor: '#101010', color: '#fff' } }}>
      <NorthEastIcon fontSize="small" />
    </IconButton>
  );
}

// A number with minus and plus.
export function Stepper({ value, label, onMinus, onPlus, minusOff, plusOff }: {
  value: string;
  label: string;
  onMinus: () => void;
  onPlus: () => void;
  minusOff?: boolean;
  plusOff?: boolean;
}) {
  const sx = { border: 1, borderColor: 'divider', bgcolor: 'background.paper' };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
      <IconButton size="small" sx={sx} aria-label={`Less: ${label}`} disabled={minusOff} onClick={onMinus}><RemoveIcon fontSize="small" /></IconButton>
      <Typography variant="h3" component="span" sx={{ minWidth: 34, textAlign: 'center', whiteSpace: 'nowrap' }}>{value}</Typography>
      <IconButton size="small" sx={sx} aria-label={`More: ${label}`} disabled={plusOff} onClick={onPlus}><AddIcon fontSize="small" /></IconButton>
    </Box>
  );
}

// How far through the term, in days.
export function TermBar({ state }: { state: State }) {
  const total = state.weeks * 7;
  const passed = Math.min(state.today, total);
  return (
    <Box>
      <Box sx={{ ...rowSx, justifyContent: 'space-between', mb: 0.75 }}>
        <Typography variant="h3" component="p">{total - passed} days left</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>{passed} of {total} days passed · ends {shortDate(total - 1)}</Typography>
      </Box>
      <Box aria-hidden sx={{ display: 'flex', gap: '2px', height: 14 }}>
        {Array.from({ length: total }, (_, day) => (
          <Box key={day} sx={{ flex: 1, borderRadius: '3px', bgcolor: day < passed ? '#9dbbb5' : day === state.today ? '#101010' : '#e2e2e2' }} />
        ))}
      </Box>
    </Box>
  );
}
