import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { CURRENT_RETURN, euro, OPTIONS, OUTBOUND, totalFor, type OptionId } from './data';
import { FlightList, FlightRow, PriceBreakdown } from './parts';

// Frame 2: the current return, then the two possible replacements with their prices.
export default function ChoosePage({ unavailable, onPick, onBack }: {
  unavailable: OptionId[];
  onPick: (id: OptionId) => void;
  onBack: () => void;
}) {
  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <Box>
        <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ ml: -1.5 }}>Back to booking</Button>
        <Typography variant="h1">Choose a new return flight</Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Berlin to Lisbon on Wednesday, 17 March 2027, one day earlier. Nothing changes until you confirm on the next screen.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', bgcolor: 'background.paper', borderRadius: 6, px: 2.5, py: 1.25 }}>
        <LockOutlinedIcon fontSize="small" color="action" />
        <Typography variant="body2">
          <b>Outbound stays as booked and cannot be changed:</b> {OUTBOUND.date}, {OUTBOUND.departs}, Lisbon to Berlin.
        </Typography>
      </Box>

      <FlightList>
        <FlightRow heading="Your current return" flight={CURRENT_RETURN} muted badge={<Chip size="small" label="Booked now" />} />
      </FlightList>

      <Typography variant="h1" component="h2" sx={{ mt: 1 }}>New options ({OPTIONS.length - unavailable.length})</Typography>
      {unavailable.length === OPTIONS.length && (
        <Alert severity="warning">
          Neither option is available any more. You keep your current return on {CURRENT_RETURN.date} at {CURRENT_RETURN.departs}, and nothing has been charged.
        </Alert>
      )}

      <FlightList>
        {OPTIONS.map((option) => {
          const gone = unavailable.includes(option.id);
          return (
            <FlightRow
              key={option.id}
              heading={option.name}
              flight={option}
              muted={gone}
              badge={
                gone ? <Chip size="small" color="error" variant="outlined" label="No longer available" />
                  : option.difference < 0 ? <Chip size="small" color="success" label="Lower total" />
                    : null
              }
              side={
                <>
                  {!gone && <Typography variant="h3" component="p" sx={{ fontWeight: 800, textAlign: { xs: 'left', sm: 'right' } }}>{euro(totalFor(option))}</Typography>}
                  <Button variant="contained" color="secondary" disabled={gone} onClick={() => onPick(option.id)}>
                    {gone ? 'Unavailable' : `Review ${option.departs} · ${euro(totalFor(option))}`}
                  </Button>
                </>
              }
            >
              {gone ? (
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1.5 }}>This fare sold out before the change was confirmed.</Typography>
              ) : (
                <Box sx={{ mt: 2, bgcolor: 'primary.light', borderRadius: 4, px: 2, py: 1.25 }}>
                  <PriceBreakdown option={option} />
                  <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 0.5 }}>
                    {option.difference < 0
                      ? `The ${euro(-option.difference)} saving comes off the change fee. You still pay, with no refund.`
                      : 'The change fee and the higher fare are paid together.'}
                  </Typography>
                </Box>
              )}
            </FlightRow>
          );
        })}
      </FlightList>

      <Button onClick={onBack} sx={{ justifySelf: 'center' }}>Keep my current flight</Button>
    </Box>
  );
}
