import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { COPY, euro, listed, statusOf, sumOf } from './data';
import type { Review, Status } from './data';
import { stripes } from './expensesTheme';

const parts: { label: string; wanted: Status[]; fill: string }[] = [
  { label: 'Approved', wanted: ['approved'], fill: '#1f1e18' },
  { label: 'Open', wanted: ['pending', 'flagged'], fill: stripes('#e8562a') },
  { label: 'Rejected', wanted: ['rejected'], fill: '#c9c8c2' },
];
const HEIGHT = 150;

// One bar per person: how much of their money is approved, still open or rejected.
function SpendChart({ review }: { review: Review }) {
  // The second copy of the dinner is never counted.
  const counted = listed(review).filter((e) => e.id !== COPY);
  const people = [...new Set(counted.map((e) => e.employee))].map((name) => {
    const own = counted.filter((e) => e.employee === name);
    return { name, total: sumOf(own), values: parts.map((p) => sumOf(own.filter((e) => p.wanted.includes(statusOf(e, review))))) };
  });
  const max = Math.max(...people.map((p) => p.total));

  return (
    <Card component="section" aria-label="Amounts by person" sx={{ p: { xs: 1.5, sm: 2.5 }, display: 'flex', flexDirection: 'column' }}>
      <Typography variant="h2">By person</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 2, mt: 0.5, mb: 1.5 }}>
        {parts.map((p) => (
          <Box key={p.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <Box sx={{ width: 10, height: 10, borderRadius: '3px', background: p.fill }} />
            <Typography variant="caption">{p.label}</Typography>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: { xs: 0.25, sm: 1 }, bgcolor: 'grey.50', borderRadius: '16px', py: 1.5, px: { xs: 0.5, sm: 1.5 }, mt: 'auto' }}>
        {people.map((person) => {
          const detail = `${person.name}: ${parts.map((p, i) => `${p.label.toLowerCase()} ${euro(person.values[i])}`).join(', ')}`;
          return (
            <Tooltip key={person.name} title={detail}>
              <Box role="img" aria-label={detail} tabIndex={0} sx={{ flex: 1, minWidth: 0, textAlign: 'center' }}>
                <Typography variant="caption" component="p">
                  {euro(person.total)}
                </Typography>
                <Box sx={{ height: HEIGHT, display: 'flex', flexDirection: 'column-reverse', alignItems: 'center', gap: '2px' }}>
                  {parts.map(
                    (p, i) =>
                      person.values[i] > 0 && (
                        <Box key={p.label} sx={{ width: '100%', maxWidth: 28, height: (person.values[i] / max) * (HEIGHT - 6), borderRadius: '6px', background: p.fill }} />
                      ),
                  )}
                </Box>
                <Typography variant="caption" component="p" noWrap sx={{ color: 'text.secondary', mt: 0.5 }}>
                  {person.name}
                </Typography>
              </Box>
            </Tooltip>
          );
        })}
      </Box>
    </Card>
  );
}

export default SpendChart;
