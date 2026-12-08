import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmberOutlined';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { names } from './data';
import type { Shipment } from './data';

const PLACES = { home: HomeOutlinedIcon, pickup: StorefrontOutlinedIcon, other: LocationOnOutlinedIcon };
const STATES = {
  ok: { Icon: CheckCircleOutlineIcon, color: 'success.main' },
  check: { Icon: WarningAmberIcon, color: 'warning.main' },
  bad: { Icon: ErrorOutlineIcon, color: 'error.main' },
};

// One delivery: what, when, where, and whether Sophie can receive it.
function ShipmentCard({ shipment, title, was }: { shipment: Shipment; title: string; was?: string }) {
  const Place = PLACES[shipment.place];
  const { Icon, color } = STATES[shipment.state];
  return (
    <Card sx={{ p: 1.75, border: 1, borderColor: 'divider', borderRadius: '14px' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 1 }}>
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'text.secondary', textTransform: 'uppercase' }}>{title}</Typography>
        {was && <Typography variant="caption" sx={{ color: 'text.secondary' }}>{was}</Typography>}
      </Box>
      <Typography component="p" sx={{ fontSize: 24, fontWeight: 500, color: 'primary.main', my: 0.5 }}>{shipment.when}</Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>{names(shipment.items)}</Typography>
      <Box sx={{ display: 'flex', gap: 0.75, mt: 0.75 }}>
        <Place fontSize="small" sx={{ color: 'text.secondary' }} />
        <Typography variant="body2">{shipment.where}</Typography>
      </Box>
      <Box sx={{ display: 'flex', gap: 0.75, mt: 0.5, color }}>
        <Icon fontSize="small" />
        <Typography variant="body2">{shipment.note}</Typography>
      </Box>
    </Card>
  );
}

export default ShipmentCard;
