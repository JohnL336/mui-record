import { useEffect, useState } from 'react';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Snackbar from '@mui/material/Snackbar';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import {
  euro, isWaiting, LIMIT, nameOf, notConfirmed, PEOPLE, START, TODAY,
  type CategoryId, type Person, type State, type Tx,
} from './data';
import { AddDialog, BudgetDialog, DisputeDialog, RemoveDialog, RenameDialog } from './dialogs';
import OverviewPage from './OverviewPage';
import ResolvePage from './ResolvePage';
import TransactionPage from './TransactionPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/budget/';
const here = () => window.location.search;

type Popup =
  | { kind: 'add' | 'budgets' }
  | { kind: 'dispute' | 'remove'; id: string }
  | { kind: 'rename'; category: CategoryId };

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [state, setState] = useState<State>(START);
  const [viewer, setViewer] = useState<Person>('Olivia');
  const [filter, setFilter] = useState<CategoryId | null>(null); // category shown in the list and chart
  const [popup, setPopup] = useState<Popup | null>(null);
  const [message, setMessage] = useState('');

  const wide = useMediaQuery(useTheme().breakpoints.up('md'));
  const params = new URLSearchParams(search);
  const step = params.get('step');
  const current = step === 'transaction' ? state.txs.find((t) => t.id === params.get('id')) : undefined;
  const view = current ? 'transaction' : step === 'resolve' || step === 'updated' ? step : 'overview';
  const popupTx = popup && 'id' in popup ? state.txs.find((t) => t.id === popup.id) : undefined;
  const openItems = state.txs.filter((t) => t.dispute || isWaiting(t)).length;

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => {
      setSearch(here());
      setPopup(null);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [search]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setPopup(null);
    setMessage('');
  }

  // Every action changes the data, records who did it, and says so.
  function act(change: Partial<State>, entry: string, said: string) {
    setState({ ...state, ...change, log: [...state.log, { who: viewer, text: entry }] });
    setPopup(null);
    setMessage(said);
  }
  const edit = (id: string, change: Partial<Tx>) => state.txs.map((t) => (t.id === id ? { ...t, ...change } : t));
  const label = (t: Tx) => `${euro(t.amount)} “${t.title}”`;

  function move(t: Tx, to: CategoryId) {
    // Fixing the category also settles a "wrong category" dispute and the hint.
    const settled = t.dispute?.reason === 'Wrong category';
    act(
      { txs: edit(t.id, { category: to, hint: undefined, dispute: settled ? undefined : t.dispute }) },
      `moved ${label(t)} from ${nameOf(state, t.category)} to ${nameOf(state, to)}${settled ? ' and settled the dispute' : ''}`,
      '',
    );
  }

  function confirm(t: Tx) {
    const confirmedBy = [...t.confirmedBy, viewer];
    const complete = confirmedBy.length === PEOPLE.length;
    act(
      { txs: edit(t.id, { confirmedBy }) },
      `confirmed ${label(t)}${complete ? '; it is now counted' : ''}`,
      complete ? `Confirmed by both. ${euro(t.amount)} is now counted.` : 'Your confirmation is saved.',
    );
  }

  const tabs = [
    { value: 'overview', label: 'Overview', query: '' },
    { value: 'resolve', label: wide ? 'Approvals & disputes' : 'Approvals', query: '?step=resolve' },
    { value: 'updated', label: 'What changed', query: '?step=updated' },
  ];

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <Box
        component="aside"
        aria-label="Prototype controls"
        sx={{ display: 'flex', columnGap: 2, rowGap: 1, alignItems: 'center', flexWrap: 'wrap', px: 2, py: 1, bgcolor: '#fff7df', borderBottom: '2px dashed', borderColor: 'warning.main' }}
      >
        <Typography variant="caption" sx={{ fontWeight: 700, color: 'warning.main' }}>
          PROTOTYPE CONTROLS (not part of the product)
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="body2">View as</Typography>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={viewer}
            onChange={(_, value: Person | null) => {
              if (!value) return;
              setViewer(value);
              setPopup(null);
              setMessage('');
            }}
            aria-label="View as"
          >
            {PEOPLE.map((p) => <ToggleButton key={p} value={p} sx={{ py: 0.25, px: 1.5, textTransform: 'none' }}>{p}</ToggleButton>)}
          </ToggleButtonGroup>
        </Box>
        <Button
          size="small"
          color="warning"
          onClick={() => {
            setState(START);
            setViewer('Olivia');
            setFilter(null);
            go('');
          }}
        >
          Start over
        </Button>
      </Box>

      <Box sx={{ maxWidth: 1120, mx: 'auto', px: { xs: 2, sm: 3 } }}>
        <Box component="header" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 0.5, py: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <Avatar variant="rounded" sx={{ width: 30, height: 30, bgcolor: 'primary.main' }}>
              <HomeRoundedIcon sx={{ fontSize: 20 }} />
            </Avatar>
            <Typography variant="h2" component="p">Our home budget</Typography>
          </Box>
          <Tabs
            component="nav"
            variant={wide ? 'standard' : 'fullWidth'}
            value={view === 'transaction' ? false : view}
            aria-label="Pages"
            sx={{ order: { xs: 3, md: 0 }, width: { xs: '100%', md: 'auto' }, '& .MuiTabs-indicator': { display: 'none' } }}
          >
            {tabs.map((tab) => (
              <Tab
                key={tab.value}
                value={tab.value}
                label={tab.label}
                onClick={() => go(tab.query)}
                sx={{ minWidth: 0, px: { xs: 0.5, md: 2 }, fontSize: 13.5, whiteSpace: 'nowrap', color: 'text.secondary', '&.Mui-selected': { color: 'text.primary', fontWeight: 700 } }}
              />
            ))}
          </Tabs>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, ml: 'auto' }}>
            <IconButton aria-label={`Approvals and disputes: ${openItems} open`} onClick={() => go('?step=resolve')}>
              <Badge badgeContent={openItems} color="error">
                <NotificationsNoneRoundedIcon />
              </Badge>
            </IconButton>
            <Avatar aria-hidden sx={{ width: 30, height: 30, fontSize: 14, fontWeight: 700, bgcolor: 'primary.light', color: 'primary.dark' }}>{viewer[0]}</Avatar>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{viewer}</Typography>
          </Box>
        </Box>

        <Box component="main">
          <Box sx={{ pt: 1, pb: 4, ...(view !== 'overview' && view !== 'updated' && { maxWidth: 900, mx: 'auto' }) }}>
            {(view === 'overview' || view === 'updated') && (
              <OverviewPage
                state={state}
                viewer={viewer}
                updated={view === 'updated'}
                filter={filter}
                onFilter={setFilter}
                onTx={(id) => go(`?step=transaction&id=${id}`)}
                onResolve={() => go('?step=resolve')}
                onAdd={() => setPopup({ kind: 'add' })}
                onBudgets={() => setPopup({ kind: 'budgets' })}
                onRename={(category) => setPopup({ kind: 'rename', category })}
              />
            )}
            {view === 'transaction' && current && (
              <TransactionPage
                key={current.id}
                state={state}
                viewer={viewer}
                t={current}
                onBack={() => go('')}
                onMove={(to) => move(current, to)}
                onDispute={() => setPopup({ kind: 'dispute', id: current.id })}
                onResolve={() => go('?step=resolve')}
              />
            )}
            {view === 'resolve' && (
              <ResolvePage
                state={state}
                viewer={viewer}
                onTx={(id) => go(`?step=transaction&id=${id}`)}
                onConfirm={confirm}
                onDispute={(t) => setPopup({ kind: 'dispute', id: t.id })}
                onClose={(t) => act({ txs: edit(t.id, { dispute: undefined }) }, `closed the dispute on ${label(t)}`, 'Dispute closed.')}
                onRemove={(t) => setPopup({ kind: 'remove', id: t.id })}
                onNote={(t, text) => t.dispute && act(
                  { txs: edit(t.id, { dispute: { ...t.dispute, notes: [...t.dispute.notes, { who: viewer, text }] } }) },
                  `added a note on ${label(t)}`,
                  'Note added.',
                )}
                onDone={() => go('?step=updated')}
              />
            )}

            <Typography variant="caption" component="p" sx={{ mt: 3, color: 'text.secondary' }}>
              Prototype: shop names, dates, single transactions, the winter coat and the cinema dispute are invented.
              The expense table is read as not yet including James’s new €90. No real money or accounts. Reloading starts over.
            </Typography>
          </Box>
        </Box>
      </Box>

      {popup?.kind === 'add' && (
        <AddDialog
          state={state}
          viewer={viewer}
          onClose={() => setPopup(null)}
          onSave={(title, amount, category) => {
            const added: Tx = { id: `added-${state.log.length}`, title, amount, category, date: TODAY, addedBy: viewer, confirmedBy: amount > LIMIT ? [viewer] : [] };
            act(
              { txs: [added, ...state.txs] },
              `added ${label(added)} to ${nameOf(state, category)}`,
              isWaiting(added) ? `Added. Waiting for ${notConfirmed(added).join(' and ')} to confirm.` : 'Added and counted.',
            );
          }}
        />
      )}
      {popup?.kind === 'budgets' && viewer === 'Olivia' && (
        <BudgetDialog state={state} onClose={() => setPopup(null)} onSave={(categories) => act({ categories }, 'changed the monthly category budgets', 'Budgets saved.')} />
      )}
      {popup?.kind === 'rename' && (
        <RenameDialog
          state={state}
          id={popup.category}
          onClose={() => setPopup(null)}
          onSave={(name) => act(
            { categories: state.categories.map((c) => (c.id === popup.category ? { ...c, name } : c)) },
            `renamed ${nameOf(state, popup.category)} to ${name}`,
            'Category renamed.',
          )}
        />
      )}
      {popup?.kind === 'dispute' && popupTx && (
        <DisputeDialog
          t={popupTx}
          viewer={viewer}
          onClose={() => setPopup(null)}
          onSave={(reason, note) => act(
            { txs: edit(popupTx.id, { dispute: { by: viewer, reason, notes: note ? [{ who: viewer, text: note }] : [] } }) },
            `disputed ${label(popupTx)} (${reason.toLowerCase()})`,
            'Marked as disputed.',
          )}
        />
      )}
      {popup?.kind === 'remove' && popupTx && (
        <RemoveDialog
          state={state}
          t={popupTx}
          onClose={() => setPopup(null)}
          onSave={() => act(
            { txs: state.txs.filter((t) => t.id !== popupTx.id) },
            `agreed and removed ${label(popupTx)} from ${nameOf(state, popupTx.category)}`,
            'Removed.',
          )}
        />
      )}

      <Snackbar open={!!message} autoHideDuration={4000} onClose={() => setMessage('')} message={message} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Box>
  );
}

export default App;
