import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { items } from './returnData';

// The photo placeholder, name, size and price of one item.
function ItemSummary({ item }: { item: (typeof items)[number] }) {
  return (
    <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
      <Box
        sx={{
          width: 72,
          height: 72,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#eeeeee',
          borderRadius: '4px',
          color: 'text.secondary',
          fontSize: 13,
        }}
      >
        Photo
      </Box>
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h3" component="span">
          {item.name}
        </Typography>
        <Typography component="span" sx={{ color: 'text.secondary' }}>
          {item.color} · Size {item.size}
        </Typography>
      </Box>
      <Typography component="span" sx={{ fontWeight: 700 }}>
        {item.price}
      </Typography>
    </Box>
  );
}

export default ItemSummary;
