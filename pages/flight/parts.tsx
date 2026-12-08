import { Children, Fragment, type ReactNode } from 'react';
import FlightIcon from '@mui/icons-material/Flight';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import LuggageOutlinedIcon from '@mui/icons-material/LuggageOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { AIRLINE, BAG, CHANGE_FEE, euro, OUTBOUND, signedEuro, TICKET, totalFor, type Flight, type Option } from './data';
import { GOLD } from './flightTheme';

// One white card holding several flights, divided like a tear-off ticket:
// a dashed line with a half circle cut out at each end.
export function FlightList({ children }: { children: ReactNode }) {
  const notch = { position: 'absolute', top: -10, width: 20, height: 20, borderRadius: '50%', bgcolor: 'background.default' } as const;
  return (
    <Card>
      {Children.toArray(children).map((child, i) => (
        <Fragment key={i}>
          {i > 0 && (
            <Box aria-hidden sx={{ position: 'relative', borderTop: '2px dashed', borderColor: 'divider' }}>
              <Box sx={{ ...notch, left: -10 }} />
              <Box sx={{ ...notch, right: -10 }} />
            </Box>
          )}
          {child}
        </Fragment>
      ))}
    </Card>
  );
}

function End({ time, code, city, right }: { time: string; code: string; city: string; right?: boolean }) {
  return (
    <Box sx={{ textAlign: right ? 'right' : 'left' }}>
      <Typography variant="h3" component="p">{code}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{time}</Typography>
      <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{city}</Typography>
    </Box>
  );
}

// Where from, how long, where to.
function Route({ flight }: { flight: Flight }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flex: 1, minWidth: 0 }}>
      <End code={flight.fromCode} time={flight.departs} city={flight.from} />
      <Box sx={{ flex: 1, textAlign: 'center', minWidth: 76 }}>
        <Typography variant="overline" component="p" sx={{ color: 'text.secondary' }}>{AIRLINE}</Typography>
        <Typography variant="body2" sx={{ color: 'secondary.main', fontWeight: 800 }}>{flight.duration}</Typography>
        <Typography variant="overline" component="p">Direct</Typography>
      </Box>
      <End code={flight.toCode} time={flight.arrives} city={flight.to} right />
    </Box>
  );
}

// A round mark standing where an airline logo would be.
function Mark({ number }: { number: string }) {
  return (
    <Box sx={{ width: 76, flexShrink: 0, textAlign: 'center', display: { xs: 'none', sm: 'block' } }}>
      <Box sx={{ width: 40, height: 40, mx: 'auto', borderRadius: '50%', border: '2px solid', borderColor: 'primary.main', color: 'primary.main', display: 'grid', placeItems: 'center' }}>
        <FlightIcon fontSize="small" sx={{ transform: 'rotate(45deg)' }} />
      </Box>
      <Typography variant="caption" component="p" sx={{ fontWeight: 800, mt: 0.5, whiteSpace: 'nowrap' }}>{number}</Typography>
    </Box>
  );
}

// One flight: heading, route, and on the right whatever can be done with it ("side").
export function FlightRow({ heading, flight, badge, side, children, muted, highlight }: {
  heading: string;
  flight: Flight;
  badge?: ReactNode;
  side?: ReactNode;
  children?: ReactNode;
  muted?: boolean;
  highlight?: boolean;
}) {
  return (
    <Box sx={{ p: { xs: 2, sm: 2.5 }, bgcolor: muted ? '#f1f5f5' : undefined, boxShadow: highlight ? `inset 5px 0 0 ${GOLD}` : undefined }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
        <Box>
          <Typography variant="h2">{heading}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {flight.date}
            <Box component="span" sx={{ display: { sm: 'none' } }}> · {flight.number}</Box>
          </Typography>
        </Box>
        {badge}
      </Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'stretch', sm: 'center' }, gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, minWidth: 0 }}>
          <Mark number={flight.number} />
          <Route flight={flight} />
        </Box>
        {side && <Box sx={{ width: { sm: 200 }, flexShrink: 0, display: 'flex', flexDirection: 'column', alignItems: { xs: 'stretch', sm: 'flex-end' }, gap: 1 }}>{side}</Box>}
      </Box>
      {children}
    </Box>
  );
}

// The outbound flight: shaded, with a lock and the reason. It has no buttons at all.
export function LockedOutbound() {
  return (
    <FlightRow
      heading="Outbound"
      flight={OUTBOUND}
      muted
      badge={<Chip icon={<LockOutlinedIcon />} label="Locked" size="small" variant="outlined" />}
    >
      <Typography variant="body2" sx={{ mt: 1.5, color: 'text.secondary' }}>
        Cannot be changed: {AIRLINE}’s change rules for this booking cover the return flight only.
      </Typography>
    </FlightRow>
  );
}

// What does not change, whichever flight is picked.
export function Included() {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
      <Chip label={`${TICKET} ticket`} sx={{ bgcolor: 'primary.light' }} />
      <Chip icon={<LuggageOutlinedIcon />} label={`${BAG} included`} sx={{ bgcolor: 'primary.light' }} />
    </Box>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, py: 0.5 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>{label}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 800, whiteSpace: 'nowrap' }}>{value}</Typography>
    </Box>
  );
}

// Change fee, fare difference and total, in that order.
export function PriceBreakdown({ option, totalLabel = 'Total to pay' }: { option: Option; totalLabel?: string }) {
  return (
    <Box>
      <Line label="Change fee" value={euro(CHANGE_FEE)} />
      <Line label={option.difference < 0 ? 'Fare difference (cheaper fare)' : 'Fare difference (dearer fare)'} value={signedEuro(option.difference)} />
      <Divider sx={{ my: 0.75 }} />
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2 }}>
        <Typography variant="h2" component="p">{totalLabel}</Typography>
        <Typography variant="h3" component="p" sx={{ fontWeight: 800 }}>{euro(totalFor(option))}</Typography>
      </Box>
    </Box>
  );
}
