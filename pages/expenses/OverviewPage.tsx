import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import LinearProgress from '@mui/material/LinearProgress';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { ORIGINAL, OWN_APPROVER, STATUS_LABEL, blockedBecause, byId, euro, isOwn, listed, nextStep, statusOf, sumOf, totals } from './data';
import type { Expense, Id, Review, Status } from './data';
import StatusChip from './StatusChip';
import TypeIcon from './TypeIcon';
import SpendChart from './SpendChart';
import { stripes } from './expensesTheme';

type Props = {
  review: Review;
  selected: Id[];
  onSelect: (ids: Id[]) => void;
  onOpen: (id: Id) => void;
  onSummary: () => void;
};

const FILTERS: ('all' | Status)[] = ['all', 'flagged', 'pending', 'approved', 'rejected'];

// Frame 1: every submission, grouped by status, with safe bulk selection.
function OverviewPage({ review, selected, onSelect, onOpen, onSummary }: Props) {
  const [filter, setFilter] = useState<'all' | Status>('all');
  const phone = useMediaQuery(useTheme().breakpoints.down('sm'));

  const all = listed(review);
  const rows = all.filter((e) => filter === 'all' || statusOf(e, review) === filter);
  const count = (f: 'all' | Status) => all.filter((e) => f === 'all' || statusOf(e, review) === f).length;
  // Only rows that can really be approved can ever be ticked.
  const canTick = rows.filter((e) => !blockedBecause(e, review)).map((e) => e.id);
  const allTicked = canTick.length > 0 && canTick.every((id) => selected.includes(id));
  const toggle = (id: Id) => onSelect(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  // "Select all" works on the rows in the current tab and keeps ticks made elsewhere.
  const toggleAll = () => onSelect(allTicked ? selected.filter((id) => !canTick.includes(id)) : [...new Set([...selected, ...canTick])]);
  const selectedAmount = sumOf(selected.map(byId));
  const money = totals(review);
  const heldBack = all.filter((e) => blockedBecause(e, review)).length;
  const withOther = sumOf(all.filter(isOwn));

  const tiles = [
    { label: 'Still open', value: euro(money.open), help: `Includes ${euro(withOther)} with ${OWN_APPROVER}`, accent: true },
    { label: 'Approved', value: euro(money.approved), help: `${count('approved')} of ${all.length} expenses` },
    { label: 'Flagged', value: String(count('flagged')), help: count('flagged') ? 'Need a look first' : 'No open flags' },
    { label: 'Rejected', value: euro(money.rejected), help: `${count('rejected')} expenses` },
  ];
  const share = Math.round((money.approved / money.claimed) * 100);

  const box = (e: Expense) => (
    <Checkbox
      checked={selected.includes(e.id)}
      disabled={!!blockedBecause(e, review)}
      onChange={() => toggle(e.id)}
      slotProps={{ input: { 'aria-label': `Select ${e.id}, ${e.employee} ${e.type}. ${blockedBecause(e, review)}` } }}
    />
  );
  const open = (e: Expense) => {
    const flagged = statusOf(e, review) === 'flagged';
    const label = !flagged ? 'View' : e.note ? 'Compare' : 'Check';
    return (
      <Button size="small" variant={flagged ? 'contained' : 'outlined'} onClick={() => onOpen(e.id)} aria-label={`${label} ${e.id}`}>
        {label}
      </Button>
    );
  };

  return (
    <>
      {!review.merged && (
        <Alert
          severity="warning"
          sx={{ mb: 2, alignItems: 'center' }}
          action={
            <Button color="inherit" variant="outlined" size="small" onClick={() => onOpen(ORIGINAL)}>
              Compare both
            </Button>
          }
        >
          Morgan submitted the same {euro(byId(ORIGINAL).amount)} dinner receipt twice. Merge the two before approving.
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 2, mb: 2 }}>
        <Card component="section" aria-label="Trip total" sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Box>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Claimed on this trip
            </Typography>
            <Typography variant="h4" component="p" sx={{ my: 0.5 }}>
              {euro(money.claimed)}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              The repeated dinner is counted once
            </Typography>
          </Box>
          <Box>
            <LinearProgress
              variant="determinate"
              color="secondary"
              value={share}
              aria-label="Share of the trip total that is approved"
              sx={{ height: 12, borderRadius: '999px', background: stripes('#e4e4e0'), '& .MuiLinearProgress-bar': { borderRadius: '999px' } }}
            />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
              <Typography variant="caption">{euro(money.approved)} approved</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {share}%
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 'auto', '& > *': { flex: 1 } }}>
            <Button variant="contained" onClick={onSummary}>
              See summary
            </Button>
            <Button variant="outlined" onClick={() => onOpen(ORIGINAL)}>
              Review expenses
            </Button>
          </Box>
        </Card>

        <Card sx={{ p: 1.5, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
          {tiles.map((tile) => (
            <Box
              key={tile.label}
              sx={{
                p: 2,
                borderRadius: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 1,
                ...(tile.accent ? { color: '#fff', background: 'linear-gradient(160deg, #cc4a1c, #ad300c)' } : { bgcolor: 'grey.50' }),
              }}
            >
              <Typography variant="body2">{tile.label}</Typography>
              <Typography variant="h4" component="p">
                {tile.value}
              </Typography>
              <Typography variant="caption" sx={{ color: tile.accent ? '#fff' : 'text.secondary' }}>
                {tile.help}
              </Typography>
            </Box>
          ))}
        </Card>

        <Box sx={{ display: 'grid', gridColumn: { md: '1 / -1', lg: 'auto' } }}>
          <SpendChart review={review} />
        </Box>
      </Box>

      <Card component="section" aria-label="Expense submissions" sx={{ p: { xs: 1, sm: 2 } }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, px: { xs: 1, sm: 0.5 }, py: 0.5 }}>
          <Typography variant="h2">Expenses</Typography>
          <Tabs value={filter} onChange={(_, value) => setFilter(value)} variant="scrollable" scrollButtons={false} aria-label="Filter by status" sx={{ maxWidth: '100%' }}>
            {FILTERS.map((f) => (
              <Tab key={f} value={f} label={`${f === 'all' ? 'All' : STATUS_LABEL[f]} (${count(f)})`} />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, px: 2, py: 1.5, my: 1.5, borderRadius: '16px', bgcolor: selected.length ? '#fdeee8' : 'grey.50' }}>
          <Box>
            <Typography variant="h3" component="p" role="status">
              {selected.length ? `${selected.length} selected · ${euro(selectedAmount)}` : 'Bulk approval'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Flagged, decided and your own expenses cannot be ticked ({heldBack} of {all.length} right now).
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            {phone && (
              <Button disabled={!canTick.length} onClick={toggleAll}>
                {allTicked ? 'Clear' : 'Select all'}
              </Button>
            )}
            <Button variant="contained" disabled={!selected.length} onClick={onSummary}>
              Review and approve
            </Button>
          </Box>
        </Box>

        {rows.length === 0 ? (
          <Typography sx={{ p: 3, textAlign: 'center', color: 'text.secondary' }}>No expenses with this status.</Typography>
        ) : phone ? (
          rows.map((e) => (
            <Box key={e.id} sx={{ display: 'flex', gap: 0.5, p: 1.5, borderTop: 1, borderColor: 'divider' }}>
              <Box>{box(e)}</Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <TypeIcon type={e.type} />
                    <Typography variant="h3" component="p">
                      {e.employee} · {e.type}
                    </Typography>
                  </Box>
                  <Typography variant="h3" component="p">
                    {euro(e.amount)}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                  {e.id}: {nextStep(e, review)}
                </Typography>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <StatusChip status={statusOf(e, review)} />
                  {open(e)}
                </Box>
              </Box>
            </Box>
          ))
        ) : (
          <Box sx={{ overflowX: 'auto', border: 1, borderColor: 'divider', borderRadius: '16px', '& tbody tr:last-of-type td': { borderBottom: 0 } }}>
            <Table size="small" sx={{ '& td, & th': { py: 1.25, px: 1.25 } }}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={allTicked}
                      indeterminate={!allTicked && selected.length > 0}
                      disabled={!canTick.length}
                      onChange={toggleAll}
                      slotProps={{ input: { 'aria-label': 'Select all that can be approved' } }}
                    />
                  </TableCell>
                  <TableCell>ID</TableCell>
                  <TableCell>Expense</TableCell>
                  <TableCell align="right">Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>What happens next</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((e) => (
                  <TableRow key={e.id} sx={{ bgcolor: selected.includes(e.id) ? 'grey.100' : 'transparent' }}>
                    <TableCell padding="checkbox">{box(e)}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{e.id}</TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                        <TypeIcon type={e.type} />
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                            {e.type}
                          </Typography>
                          <Typography variant="caption" component="p" sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}>
                            {e.employee}
                            {e.employee === 'Jordan' && ' (you)'}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right">{euro(e.amount)}</TableCell>
                    <TableCell>
                      <StatusChip status={statusOf(e, review)} />
                    </TableCell>
                    <TableCell>{nextStep(e, review)}</TableCell>
                    <TableCell align="right">{open(e)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )}
      </Card>
    </>
  );
}

export default OverviewPage;
