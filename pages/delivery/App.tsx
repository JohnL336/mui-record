import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import CancelDialog from './CancelDialog';
import ChangeDialog from './ChangeDialog';
import { ASSUMPTIONS, EMPTY_DRAFT, ITEMS, ORDER, STORE, euro, shipments } from './data';
import type { ItemId, Plan } from './data';
import DaysCard from './DaysCard';
import ItemsCard from './ItemsCard';
import MapHero from './MapHero';
import ShipmentCard from './ShipmentCard';
import Sidebar from './Sidebar';
import TruckCard from './TruckCard';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/delivery/';
const here = () => window.location.search;

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [plan, setPlan] = useState<Plan | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [gone, setGone] = useState<string[]>([]);
  const [cancelled, setCancelled] = useState<ItemId[]>([]);
  const [asking, setAsking] = useState<ItemId | null>(null);
  const [message, setMessage] = useState('');

  const step = new URLSearchParams(search).get('step');
  const active = ITEMS.filter((i) => !cancelled.includes(i.id));
  const list = shipments(plan, active);
  const total = active.reduce((sum, i) => sum + i.price, 0);
  const changing = step === 'change' && active.length > 0;
  const confirmed = step === 'confirmed' && !!plan;

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setSearch(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    if (confirmed) window.scrollTo(0, 0);
  }, [confirmed]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
  }

  const change = () => go('?step=change');
  const asked = active.find((i) => i.id === asking);

  return (
    <Box sx={{ display: 'flex', gap: 2.5, p: { xs: 1.5, sm: 2.5 }, maxWidth: 1400, mx: 'auto' }}>
      <Sidebar canChange={active.length > 0} onChange={change} />

      <Box component="main" sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box component="header" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1.5, minHeight: 44 }}>
          <Typography variant="h1">Delivery track</Typography>
          <Chip label={`Order ${ORDER}`} sx={{ bgcolor: 'background.paper' }} />
          {/* The sidebar carries these on wide screens. */}
          <Typography variant="body2" sx={{ display: { lg: 'none' }, ml: 'auto', color: 'text.secondary' }}>Sophie · {STORE}</Typography>
        </Box>

        <MapHero plan={plan} list={list} items={active} total={ITEMS.length} confirmed={confirmed} onChange={change} />

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 2fr) minmax(0, 1fr)' }, gap: 2 }}>
          <Card sx={{ p: 2.5 }}>
            <Typography variant="h2" sx={{ mb: 1.5 }}>{plan ? 'Your delivery plan' : 'Current delivery plan'}</Typography>
            {list.length === 0 && <Typography variant="body2">No deliveries. All items are cancelled.</Typography>}
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: list.length > 1 ? '1fr 1fr' : '1fr' }, gap: 1.5 }}>
              {list.map((s, i) => (
                <ShipmentCard key={s.key} shipment={s} title={list.length > 1 ? `Delivery ${i + 1} of ${list.length}` : 'One delivery'} />
              ))}
            </Box>
          </Card>
          <TruckCard list={list} items={active} />
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(3, minmax(0, 1fr))' }, gap: 2 }}>
          <DaysCard plan={plan} items={active} />
          <Card sx={{ p: 2.5, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 2 }}>
            <Typography variant="h2">{cancelled.length ? 'Total of remaining items' : 'Order total'}</Typography>
            <Box>
              <Typography component="p" sx={{ fontSize: 56, fontWeight: 400, lineHeight: 1.1 }}>{euro(total)}</Typography>
              <Typography variant="body2">{active.length} of {ITEMS.length} items on your order</Typography>
            </Box>
            <Typography variant="body2">Changing the delivery never cancels an item.</Typography>
          </Card>
          <ItemsCard cancelled={cancelled} onCancel={setAsking} />
        </Box>

        <Card component="footer" sx={{ p: 2.5 }}>
          <Typography variant="h3" component="h2">Assumptions in this prototype</Typography>
          <Box component="ul" sx={{ pl: 2.25, mb: 0, color: 'text.secondary' }}>
            {ASSUMPTIONS.map((a) => (
              <Typography key={a} component="li" variant="caption" sx={{ display: 'list-item', mb: 0.5 }}>{a}</Typography>
            ))}
          </Box>
        </Card>
      </Box>

      <ChangeDialog
        open={changing}
        items={active}
        current={plan}
        draft={draft}
        gone={gone}
        onDraft={setDraft}
        onGone={(key) => setGone((old) => [...old, key])}
        onConfirm={(next) => {
          setPlan(next);
          go('?step=confirmed');
        }}
        onClose={() => go(plan ? '?step=confirmed' : '')}
      />
      <CancelDialog
        item={asked}
        others={active.filter((i) => i.id !== asking)}
        onKeep={() => setAsking(null)}
        onCancel={() => {
          if (!asked) return;
          setCancelled([...cancelled, asked.id]);
          // A choice made before the cancellation may no longer fit, so start it again.
          setDraft(EMPTY_DRAFT);
          setMessage(`${asked.name} cancelled.`);
          setAsking(null);
        }}
      />
      <Snackbar open={!!message} message={message} autoHideDuration={4000} onClose={() => setMessage('')} />
    </Box>
  );
}

export default App;
