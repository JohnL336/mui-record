import type { ReactNode } from 'react';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import CheckIcon from '@mui/icons-material/Check';
import LuggageIcon from '@mui/icons-material/Luggage';
import PersonIcon from '@mui/icons-material/Person';
import PlaceIcon from '@mui/icons-material/Place';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Step from '@mui/material/Step';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { BAG, TICKET, type Option } from './data';

const STEPS = [
  { long: 'Your booking', short: 'Booking' },
  { long: 'Compare flights', short: 'Compare' },
  { long: 'Review and confirm', short: 'Review' },
];

// A rounded, soft-coloured field that only shows information.
function Pill({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.25, bgcolor: 'primary.light', borderRadius: 999, px: 2, minHeight: 44 }}>
      {icon}
      <Typography variant="overline" sx={{ lineHeight: 1.4 }}>{children}</Typography>
    </Box>
  );
}

// The white card at the top: the trip at a glance, and the three steps of the change.
export default function TripBar({ activeStep, changedTo }: { activeStep: number; changedTo: Option | null }) {
  return (
    <Card sx={{ p: { xs: 1.5, sm: 2.5 }, display: 'flex', flexWrap: 'wrap', gap: 1.5, '& > *': { flex: '1 1 auto' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: { xs: 1, sm: 2 }, bgcolor: 'primary.light', borderRadius: 999, px: 2, minHeight: 44 }}>
        <PlaceIcon fontSize="small" />
        <Typography variant="overline">Lisbon (LIS)</Typography>
        <Box sx={{ width: 32, height: 32, flexShrink: 0, borderRadius: '50%', bgcolor: 'primary.main', color: '#fff', display: 'grid', placeItems: 'center' }}>
          <SyncAltIcon fontSize="small" titleAccess="and back" />
        </Box>
        <Typography variant="overline">Berlin (BER)</Typography>
      </Box>
      <Pill icon={<CalendarMonthOutlinedIcon fontSize="small" />}>12 – {changedTo ? 17 : 18} March 2027</Pill>
      <Pill icon={<PersonIcon fontSize="small" />}>1 traveller</Pill>
      <Pill icon={<LuggageIcon fontSize="small" />}>{TICKET} · {BAG}</Pill>

      <Stepper activeStep={activeStep} connector={null} sx={{ flexBasis: '100% !important', bgcolor: 'primary.light', borderRadius: 999 }}>
        {STEPS.map((step, i) => {
          const current = i === activeStep;
          return (
            <Step key={step.long} aria-current={current ? 'step' : undefined} sx={{ flex: 1, px: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, minHeight: 44, borderRadius: 999, bgcolor: current ? 'primary.main' : undefined, color: current ? '#fff' : 'text.secondary' }}>
                {i < activeStep && <CheckIcon sx={{ fontSize: 16 }} titleAccess="Done" />}
                <Typography variant="button" sx={{ textAlign: 'center' }}>
                  <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{step.long}</Box>
                  <Box component="span" sx={{ display: { sm: 'none' } }}>{step.short}</Box>
                </Typography>
              </Box>
            </Step>
          );
        })}
      </Stepper>
    </Card>
  );
}
