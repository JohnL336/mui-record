import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import ItemSummary from './ItemSummary';
import { items, order } from './returnData';

function OrderPage({ onReturn }: { onReturn: () => void }) {
  return (
    <>
      <Box>
        <Typography variant="h1">Order #1042</Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Ordered {order.ordered} · Delivered {order.delivered} · 2 items · Total {order.total}
        </Typography>
        <Typography sx={{ fontWeight: 700 }}>Return by {order.returnBy}.</Typography>
      </Box>

      <Card sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {items.map((item, index) => (
          <Box key={item.id} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {index > 0 && <Divider />}
            <ItemSummary item={item} />
            <Chip label="Eligible for free return" sx={{ alignSelf: 'flex-start' }} />
          </Box>
        ))}
      </Card>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Button variant="contained" onClick={onReturn}>
          Return items
        </Button>
        <Typography sx={{ color: 'text.secondary' }}>You choose which items on the next page.</Typography>
      </Box>
    </>
  );
}

export default OrderPage;
