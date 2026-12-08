// Frame 1 (overview) and frame 4 (the same overview, showing what changed).
import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import {
  euro, isWaiting, leftText, LIMIT, MONTH, nameOf, notConfirmed, START, TODAY, totals,
  type Category, type CategoryId, type Person, type State, type Tx,
} from './data';
import { Bar, Dot, Left, Money, StatusChips } from './parts';
import { LOOK } from './look';

type Props = {
  state: State;
  viewer: Person;
  updated: boolean;
  filter: CategoryId | null;
  onFilter: (id: CategoryId | null) => void;
  onTx: (id: string) => void;
  onResolve: () => void;
  onAdd: () => void;
  onBudgets: () => void;
  onRename: (id: CategoryId) => void;
};

const quiet = { color: 'text.secondary' } as const;
const card = { p: { xs: 2, sm: 3 }, minWidth: 0 } as const;
const gap = { xs: 2, md: 3 };
const focusRing = { '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main' } };

// Shows one category in the list and scrolls there.
function showList(onFilter: Props['onFilter'], id: CategoryId) {
  onFilter(id);
  setTimeout(() => document.getElementById('transactions')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}

function MainBudget({ state, viewer, updated, onAdd, onBudgets }: Props) {
  const all = totals(state);
  return (
    <Card sx={{ ...card, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 3 }}>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 2 }}>
        <Box>
          <Typography variant="caption" component="p" sx={{ ...quiet, mb: 1.5 }}>Joint budget · {MONTH}</Typography>
          <Typography variant="h1">{updated ? 'Updated overview' : 'Household overview'}</Typography>
          <Typography variant="body2" sx={quiet}>Olivia and James · today is Tuesday {TODAY}</Typography>
          <Typography variant="body2" sx={{ mt: 1 }}>
            <b>{euro(all.spent)}</b> spent of <b>{euro(all.budget)}</b>
            {all.disputed > 0 && ` · includes ${euro(all.disputed)} disputed`}
          </Typography>
        </Box>
        <Box sx={{ textAlign: { sm: 'right' } }}>
          <Typography variant="caption" component="p" sx={{ ...quiet, mb: 1.5 }}>{all.left < 0 ? 'Over budget' : 'Left to spend'}</Typography>
          <Box sx={{ color: all.left < 0 ? 'error.main' : 'text.primary' }}><Money cents={all.left} size={38} /></Box>
          <Typography variant="caption" component="p" sx={quiet}>
            {all.waiting
              ? <>{euro(all.waiting)} waiting, not counted<br />if confirmed: {leftText(all.left - all.waiting)}</>
              : 'nothing waiting for confirmation'}
          </Typography>
        </Box>
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5 }}>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd}>Add transaction</Button>
        {viewer === 'Olivia' ? (
          <Button variant="contained" color="secondary" onClick={onBudgets}>Change budgets</Button>
        ) : (
          <Typography variant="body2" sx={{ ...quiet, display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <LockOutlinedIcon fontSize="small" /> Only Olivia can change monthly budgets.
          </Typography>
        )}
      </Box>
    </Card>
  );
}

// The green box: one thing to deal with at a time, with a small square for each.
function Attention({ state, viewer, onTx, onResolve, onFilter }: Props) {
  const [picked, setPicked] = useState(0);
  const items = [
    ...state.txs.filter(isWaiting).map((t) => {
      const mine = !t.dispute && notConfirmed(t).includes(viewer);
      return {
        key: t.id, go: onResolve, button: mine ? 'Review payment' : 'View payment',
        title: t.dispute ? 'Confirmation on hold' : mine ? 'Needs your confirmation' : `Waiting for ${notConfirmed(t).join(' and ')}`,
        text: `${t.title}, ${euro(t.amount)}. Payments above €150 count once you both confirm.`,
      };
    }),
    ...state.categories.filter((c) => totals(state, c.id).left < 0).map((c) => ({
      key: c.id as string, go: () => showList(onFilter, c.id), button: 'Show spending',
      title: `${c.name} is over budget`,
      text: `${c.name} is over budget by ${euro(totals(state, c.id).left)}. See what was spent there.`,
    })),
    ...state.txs.filter((t) => t.dispute).map((t) => ({
      key: 'd' + t.id, go: onResolve, button: 'Resolve dispute',
      title: `Disputed by ${t.dispute!.by === viewer ? 'you' : t.dispute!.by}`,
      text: `${t.title}, ${euro(t.amount)}: ${t.dispute!.reason.toLowerCase()}.`,
    })),
    ...state.txs.filter((t) => t.hint).map((t) => ({
      key: 'h' + t.id, go: () => onTx(t.id), button: 'Check category',
      title: 'Is this the right category?',
      text: `${t.title}, ${euro(t.amount)}, is in ${nameOf(state, t.category)}.`,
    })),
  ];
  const index = Math.min(picked, Math.max(0, items.length - 1));
  const item = items[index];
  return (
    <Box
      component="section"
      aria-label="Needs attention"
      sx={{
        position: 'relative', overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 230, minWidth: 0,
        borderRadius: '12px', p: { xs: 2, sm: 3 }, color: 'primary.contrastText', bgcolor: 'primary.main',
        backgroundImage: 'repeating-radial-gradient(ellipse at 90% 110%, transparent 0 22px, rgba(255,255,255,.07) 22px 24px)',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Typography variant="caption">{items.length ? `Needs attention · ${index + 1} of ${items.length}` : 'Needs attention'}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {items.length > 1 && items.map((x, i) => (
            <ButtonBase
              key={x.key}
              aria-label={`Show item ${i + 1}: ${x.title}`}
              aria-current={i === index}
              onClick={() => setPicked(i)}
              sx={{ p: 0.75, borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid #fff' } }}
            >
              <Box sx={{ width: 9, height: 9, borderRadius: '2px', bgcolor: i === index ? '#fff' : 'rgba(255,255,255,.35)' }} />
            </ButtonBase>
          ))}
        </Box>
      </Box>
      <Box aria-live="polite" sx={{ flex: 1, pr: { sm: 13 } }}>
        <Typography variant="h2" sx={{ mb: 1 }}>{item ? item.title : 'All settled'}</Typography>
        <Typography variant="body2">{item ? item.text : 'Nothing needs your attention right now.'}</Typography>
      </Box>
      {item && (
        <Button variant="contained" color="secondary" onClick={item.go} sx={{ alignSelf: 'flex-start', mt: 2 }}>{item.button}</Button>
      )}
      {/* Decoration only, like a little calendar page. */}
      <Box aria-hidden sx={{ display: { xs: 'none', sm: 'grid' }, placeItems: 'center', position: 'absolute', right: 24, bottom: 24, width: 84, height: 96, borderRadius: 2, bgcolor: '#fff', color: 'primary.main', borderTop: '16px solid #f4836a' }}>
        {item ? <FactCheckOutlinedIcon sx={{ fontSize: 46 }} /> : <CheckRoundedIcon sx={{ fontSize: 52 }} />}
      </Box>
    </Box>
  );
}

function CategoryCard({ state, c, filter, onFilter, onRename }: Props & { c: Category }) {
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const t = totals(state, c.id);
  const flagged = state.txs.filter((x) => x.category === c.id && x.dispute).reduce((sum, x) => sum + x.amount, 0);
  const { Icon, color } = LOOK[c.id];
  const selected = filter === c.id;
  return (
    <Card sx={{ position: 'relative', minWidth: 0, border: '2px solid', borderColor: selected ? 'primary.main' : 'transparent' }}>
      <CardActionArea
        aria-pressed={selected}
        onClick={() => onFilter(selected ? null : c.id)}
        sx={{ p: { xs: 1.5, sm: 2.5 }, pb: { xs: 5, sm: 5 }, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1, mb: 2 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, overflowWrap: 'anywhere' }}>{c.name}</Typography>
            <Typography variant="caption" component="p" sx={quiet}>spent of {euro(t.budget)}</Typography>
          </Box>
          <Box aria-hidden sx={{ display: { xs: 'none', sm: 'grid' }, placeItems: 'center', width: 38, height: 38, flexShrink: 0, borderRadius: 2, bgcolor: `${color}22`, color }}>
            <Icon fontSize="small" />
          </Box>
        </Box>
        <Box sx={{ mb: 1 }}><Money cents={t.spent} size={24} /></Box>
        <Bar spent={t.spent} budget={t.budget} label={`${c.name}: ${euro(t.spent)} spent of ${euro(t.budget)}`} />
        <Box sx={{ mt: 1 }}><Left left={t.left} /></Box>
        {flagged > 0 && <Typography variant="caption" sx={{ color: 'warning.main' }}>⚑ {euro(flagged)} disputed{t.disputed ? ' (counted)' : ''}</Typography>}
        {t.waiting > 0 && <Typography variant="caption" sx={{ color: 'info.main' }}>⏳ {euro(t.waiting)} waiting (not counted)</Typography>}
      </CardActionArea>
      {/* The menu button sits on top of the card, not inside its clickable area. */}
      <IconButton size="small" aria-label={`More options for ${c.name}`} onClick={(e) => setMenu(e.currentTarget)} sx={{ position: 'absolute', right: 4, bottom: 4 }}>
        <MoreVertIcon fontSize="small" />
      </IconButton>
      <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
        <MenuItem onClick={() => { setMenu(null); showList(onFilter, c.id); }}>See transactions</MenuItem>
        <MenuItem onClick={() => { setMenu(null); onRename(c.id); }}>Rename category</MenuItem>
      </Menu>
    </Card>
  );
}

function TxLine({ state, t, viewer, onTx }: { state: State; t: Tx; viewer: Person; onTx: (id: string) => void }) {
  const tint = t.dispute ? 'warning' : isWaiting(t) ? 'info' : null;
  return (
    <ButtonBase
      onClick={() => onTx(t.id)}
      sx={{
        display: 'grid', width: '100%', textAlign: 'left', alignItems: 'center', columnGap: 1.5, rowGap: 0.25, px: 1, py: 1.25,
        gridTemplateColumns: { xs: 'minmax(0,1fr) auto', sm: '48px minmax(0,1fr) auto 20px', lg: '48px minmax(0,1.5fr) minmax(0,1fr) 84px 20px' },
        gridTemplateAreas: {
          xs: '"name amount" "category amount" "status status"',
          sm: '"date name amount go" "date category amount go" "date status amount go"',
          lg: '"date name category amount go" "date status category amount go"',
        },
        borderBottom: 1, borderBottomColor: 'divider',
        // Disputed and waiting rows also get a dashed edge and a written label.
        borderLeft: '3px dashed', borderLeftColor: tint ? `${tint}.main` : 'transparent',
        bgcolor: tint ? `${tint}.light` : 'transparent',
        '&:hover': { bgcolor: tint ? `${tint}.light` : 'background.default' },
        ...focusRing,
      }}
    >
      <Typography variant="caption" sx={{ gridArea: 'date', fontWeight: 700, display: { xs: 'none', sm: 'block' }, whiteSpace: 'nowrap' }}>
        {t.date === TODAY ? 'Today' : t.date}
      </Typography>
      <Box sx={{ gridArea: 'name', minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{t.title}</Typography>
        <Typography variant="caption" component="p" sx={quiet}>
          <Box component="span" sx={{ display: { sm: 'none' } }}>{t.date} · </Box>
          added by {t.addedBy === viewer ? 'you' : t.addedBy}
        </Typography>
      </Box>
      <Box sx={{ gridArea: 'category', display: 'flex', alignItems: 'center', gap: 0.75 }}>
        <Dot id={t.category} />
        <Typography variant="caption">{nameOf(state, t.category)}</Typography>
      </Box>
      <Box sx={{ gridArea: 'status' }}>
        {/* Ordinary confirmed rows stay quiet; the others carry a clear label. */}
        {tint ? <StatusChips t={t} viewer={viewer} /> : (
          <Typography variant="caption" sx={{ ...quiet, display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
            <CheckRoundedIcon sx={{ fontSize: 14 }} />{t.amount > LIMIT ? 'Confirmed by both' : 'Confirmed'}
          </Typography>
        )}
      </Box>
      <Box sx={{ gridArea: 'amount', textAlign: 'right', whiteSpace: 'nowrap' }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>{euro(t.amount)}</Typography>
        {isWaiting(t) && <Typography variant="caption" component="p" sx={quiet}>not counted</Typography>}
      </Box>
      <ChevronRightRoundedIcon fontSize="small" sx={{ gridArea: 'go', display: { xs: 'none', sm: 'block' }, color: 'text.secondary' }} />
    </ButtonBase>
  );
}

function Transactions({ state, viewer, filter, onFilter, onTx, onResolve }: Props) {
  const [all, setAll] = useState(false);
  // Newest first. Dates look like "8 Dec".
  const list = state.txs.filter((t) => !filter || t.category === filter).sort((a, b) => parseInt(b.date, 10) - parseInt(a.date, 10));
  const shown = filter || all ? list : list.slice(0, 7);
  return (
    <Card id="transactions" component="section" sx={{ ...card, scrollMarginTop: 16 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Typography variant="h2">Latest transactions</Typography>
        <IconButton
          aria-label="Open approvals and disputes"
          onClick={onResolve}
          sx={{ borderRadius: 2, bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.dark' } }}
        >
          <ArrowForwardRoundedIcon fontSize="small" />
        </IconButton>
      </Box>
      {filter && <Chip label={`Only ${nameOf(state, filter)}`} onDelete={() => onFilter(null)} sx={{ mb: 1 }} />}
      {shown.map((t) => <TxLine key={t.id} state={state} t={t} viewer={viewer} onTx={onTx} />)}
      {!shown.length && <Typography variant="body2">No transactions in this category.</Typography>}
      {!filter && list.length > 7 && (
        <Box sx={{ textAlign: 'center', mt: 1 }}>
          <Button color="inherit" onClick={() => setAll(!all)}>{all ? 'See fewer' : `See all ${list.length}`}</Button>
        </Box>
      )}
    </Card>
  );
}

// The ring is one MUI progress circle per category, each turned to start where the last one ended.
function Expenses({ state, filter, onFilter }: Props) {
  const all = totals(state);
  const picked = state.categories.find((c) => c.id === filter);
  const parts = state.categories.map((c) => ({ c, share: all.spent ? (totals(state, c.id).spent / all.spent) * 100 : 0 }));
  const figures = [
    { label: 'spent', value: all.spent },
    { label: 'waiting', value: all.waiting },
    { label: 'disputed', value: all.disputed },
  ];
  return (
    <Card component="section" sx={card}>
      <Typography variant="h2" sx={{ mb: 2 }}>All expenses</Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5, pb: 2, borderBottom: 1, borderColor: 'divider' }}>
        {figures.map((f) => (
          <Box key={f.label}>
            <Typography variant="caption" component="p" sx={quiet}>{f.label}</Typography>
            <Money cents={f.value} size={18} />
          </Box>
        ))}
      </Box>
      <Typography variant="caption" component="p" sx={{ mt: 1.5, fontWeight: 700 }}>{MONTH} by category</Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 3, py: 2 }}>
        <Box sx={{ position: 'relative', width: 190, height: 190, flexShrink: 0 }}>
          {parts.map(({ c, share }, i) => share > 0 && (
            <CircularProgress
              key={c.id}
              aria-hidden
              variant="determinate"
              value={Math.max(0.5, share - 1.2)}
              size={190}
              thickness={filter === c.id ? 3.8 : 2.4}
              sx={{ position: 'absolute', inset: 0, color: LOOK[c.id].color, rotate: `${parts.slice(0, i).reduce((sum, p) => sum + p.share, 0) * 3.6}deg` }}
            />
          ))}
          <Box sx={{ position: 'absolute', inset: 18, borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', bgcolor: picked ? `${LOOK[picked.id].color}14` : 'background.default' }}>
            <Typography variant="caption" sx={quiet}>{picked ? picked.name : 'Total spent'}</Typography>
            <Money cents={picked ? totals(state, picked.id).spent : all.spent} size={22} />
            {picked && <Typography variant="caption">{leftText(totals(state, picked.id).left)}</Typography>}
          </Box>
        </Box>
        <Box>
          {state.categories.map((c) => (
            <ButtonBase
              key={c.id}
              aria-pressed={filter === c.id}
              onClick={() => onFilter(filter === c.id ? null : c.id)}
              sx={{ display: 'flex', width: '100%', justifyContent: 'flex-start', gap: 1, px: 1, py: 0.6, borderRadius: 1, bgcolor: filter === c.id ? 'background.default' : 'transparent', ...focusRing }}
            >
              <Dot id={c.id} />
              <Typography variant="caption" sx={{ fontWeight: filter === c.id ? 700 : 500 }}>{c.name}</Typography>
            </ButtonBase>
          ))}
        </Box>
      </Box>
    </Card>
  );
}

function Changes({ state }: { state: State }) {
  const done = state.log.slice(START.log.length);
  const rows = state.categories.flatMap((c) => {
    const before = totals(START, c.id);
    const now = totals(state, c.id);
    const name = nameOf(START, c.id);
    // A rename alone is listed below, not here: no amounts changed.
    const changed = before.spent !== now.spent || before.budget !== now.budget;
    return changed ? [{ c, before, now, name }] : [];
  });
  return (
    <Card sx={{ ...card, border: 1, borderColor: 'primary.main' }}>
      <Typography variant="h2" sx={{ mb: 1 }}>What changed today ({TODAY})</Typography>
      {!done.length && (
        <Typography variant="body2">Nothing has changed yet. Fix a category, confirm a payment or settle a dispute, then come back.</Typography>
      )}
      {rows.map(({ c, before, now, name }) => (
        <Box key={c.id} sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1.5, py: 0.75, borderBottom: 1, borderColor: 'divider' }}>
          <Typography sx={{ fontWeight: 700, minWidth: 120 }}>{name === c.name ? c.name : `${name} → ${c.name}`}</Typography>
          <Typography variant="body2">
            Spent {euro(before.spent)} → <b>{euro(now.spent)}</b>
            {before.budget !== now.budget && <> · budget {euro(before.budget)} → <b>{euro(now.budget)}</b></>}
            {' '}· was {leftText(before.left)}, now <Box component="span" sx={{ display: 'inline-block', ml: 0.5 }}><Left left={now.left} /></Box>
          </Typography>
        </Box>
      ))}
      {done.length > 0 && (
        <Box component="ul" sx={{ m: 0, mt: 1.5, pl: 2.5 }}>
          {[...done].reverse().map((entry, i) => (
            <Typography component="li" variant="body2" key={done.length - i}><b>{entry.who}</b> {entry.text}</Typography>
          ))}
        </Box>
      )}
    </Card>
  );
}

export default function OverviewPage(props: Props) {
  const { state, updated } = props;
  const two = { xs: 'minmax(0,1fr)', md: 'minmax(0,1.5fr) minmax(0,1fr)' };
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap }}>
      {updated && <Changes state={state} />}
      <Box sx={{ display: 'grid', gridTemplateColumns: two, gap }}>
        <MainBudget {...props} />
        <Attention {...props} />
      </Box>
      <Box
        component="section"
        aria-label="Budget and spending by category"
        sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0,1fr))', md: 'repeat(3, minmax(0,1fr))' }, gap: { xs: 1.5, md: 3 } }}
      >
        {state.categories.map((c) => <CategoryCard key={c.id} {...props} c={c} />)}
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: two, gap, alignItems: 'start' }}>
        <Transactions {...props} />
        <Expenses {...props} />
      </Box>
      <Typography variant="body2" sx={quiet}>
        <b>How totals work:</b> payments above €150 count only after you have both confirmed them. Disputed payments stay counted until the dispute is settled.
        {' '}Either of you can add, move or dispute a transaction and rename categories; only Olivia can change budgets.
      </Typography>
    </Box>
  );
}
