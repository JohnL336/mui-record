import FlightIcon from '@mui/icons-material/Flight';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { CHANGE_FEE, euro, OPTIONS, totalFor, type Flight, type OptionId } from './data';
import { GOLD, GOLD_LIGHT, GREEN_DARK } from './flightTheme';

// A very rough dotted map of western Europe, as [longitude, latitude] outlines.
const LAND: [number, number][][] = [
  [[-9.5, 43.5], [-1.5, 43.5], [3, 42.5], [0, 39], [-2, 36.7], [-6, 36], [-9, 37], [-9.5, 39]],
  [[-4.5, 48.5], [-1, 46], [-1.5, 43.5], [3, 42.5], [7, 43.5], [13, 45.5], [24, 44], [24, 55], [14, 54], [9, 55.5], [8, 53.5], [4, 52], [1.5, 50]],
  [[7, 44], [13, 45.5], [18.5, 40], [16, 38], [15, 40], [11, 42.5], [8, 44]],
  [[-5.5, 50], [1.5, 51], [1.5, 53], [-2, 56], [-3, 58.5], [-6, 57.5], [-5, 54], [-3, 53.5], [-5, 52]],
  [[-10, 51.5], [-6, 52], [-6, 55], [-10, 54]],
  [[5, 58], [8, 58], [11, 59], [12, 56], [14, 56], [19, 59.5], [19, 63], [5, 63]],
];

const x = (lon: number) => ((lon + 12) / 36) * 260;
const y = (lat: number) => ((62 - lat) / 28) * 170;

function inside(px: number, py: number, shape: [number, number][]) {
  let hit = false;
  shape.forEach(([lon, lat], i) => {
    const [lon2, lat2] = shape[(i + 1) % shape.length];
    const [ax, ay, bx, by] = [x(lon), y(lat), x(lon2), y(lat2)];
    if (ay > py !== by > py && px < ((bx - ax) * (py - ay)) / (by - ay) + ax) hit = !hit;
  });
  return hit;
}

const DOTS: string[] = [];
for (let py = 4; py < 170; py += 7) {
  for (let px = 4; px < 260; px += 7) {
    if (LAND.some((shape) => inside(px, py, shape))) DOTS.push(`M${px} ${py}h.01`);
  }
}

const BER = { x: x(13.5), y: y(52.5) };
const LIS = { x: x(-9.1), y: y(38.8) };
const BEND = { x: 85, y: 30 };
// The middle of the curve, where the plane sits.
const MID = { x: (BER.x + 2 * BEND.x + LIS.x) / 4, y: (BER.y + 2 * BEND.y + LIS.y) / 4 };

function City({ at, name, below }: { at: { x: number; y: number }; name: string; below?: boolean }) {
  return (
    <>
      <circle cx={at.x} cy={at.y} r="4.5" fill={GOLD} />
      <text x={at.x} y={at.y + (below ? 17 : -10)} textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800" letterSpacing="0.6">{name}</text>
    </>
  );
}

// The dark green card: the return route on a map, and the totals to compare.
export default function RoutePanel({ flight, changed, unavailable }: { flight: Flight; changed: boolean; unavailable: OptionId[] }) {
  return (
    <Card component="aside" aria-label="Return route" sx={{ bgcolor: 'primary.main', color: '#fff', display: 'flex', flexDirection: { xs: 'column', sm: 'row', lg: 'column' } }}>
      <Box sx={{ p: 2.5, flex: 1, minWidth: 0 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <Box>
            <Typography variant="overline" component="p">From</Typography>
            <Typography variant="h3" component="p" sx={{ fontWeight: 800 }}>{flight.fromCode}</Typography>
          </Box>
          <Typography variant="overline" sx={{ pb: 0.5 }}>Direct</Typography>
          <Box sx={{ textAlign: 'right' }}>
            <Typography variant="overline" component="p">To</Typography>
            <Typography variant="h3" component="p" sx={{ fontWeight: 800 }}>{flight.toCode}</Typography>
          </Box>
        </Box>
        <Box sx={{ position: 'relative', maxWidth: 300, mx: 'auto', mt: 1 }}>
          <SvgIcon viewBox="0 0 260 170" titleAccess="Map of the route from Berlin to Lisbon" sx={{ width: '100%', height: 'auto', display: 'block' }}>
            <path d={DOTS.join('')} stroke="#fff" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d={`M${BER.x} ${BER.y}Q${BEND.x} ${BEND.y} ${LIS.x} ${LIS.y}`} stroke={GOLD} strokeWidth="2" fill="none" />
            <City at={BER} name="BERLIN" />
            <City at={LIS} name="LISBON" below />
          </SvgIcon>
          <FlightIcon sx={{ position: 'absolute', left: `${(MID.x / 260) * 100}%`, top: `${(MID.y / 170) * 100}%`, color: GOLD, fontSize: 30, transform: 'translate(-50%, -50%) rotate(-117deg)' }} />
        </Box>
        <Typography variant="overline" component="p" sx={{ textAlign: 'center' }}>
          {flight.date} · {flight.departs}
        </Typography>
      </Box>

      <Box sx={{ bgcolor: GREEN_DARK, p: 2.5, flex: { sm: 1, lg: 'none' } }}>
        <Typography variant="overline" component="p" sx={{ color: GOLD_LIGHT }}>{changed ? 'Your change' : 'Change totals, 17 March'}</Typography>
        {changed ? (
          <Typography variant="body2">Confirmed. The return shown above is now booked.</Typography>
        ) : (
          <>
            {OPTIONS.map((option) => (
              <Box key={option.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: 0.5 }}>
                <Typography variant="body2">{option.departs} flight</Typography>
                <Typography variant="body2" sx={{ fontWeight: 800 }}>{unavailable.includes(option.id) ? 'Sold out' : euro(totalFor(option))}</Typography>
              </Box>
            ))}
            <Typography variant="caption" component="p" sx={{ mt: 1, opacity: 0.85 }}>
              Totals include the {euro(CHANGE_FEE)} change fee and the fare difference.
            </Typography>
          </>
        )}
      </Box>
    </Card>
  );
}
