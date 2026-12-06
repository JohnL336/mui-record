import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import RateCardDefault from './RateCardDefault';
import RateSessionCard from './RateSessionCard';

function App() {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', gap: 4, p: 2 }}>
      <Stack spacing={1}>
        <Typography variant="overline">Code tab version</Typography>
        <RateSessionCard />
      </Stack>
      <Stack spacing={1}>
        <Typography variant="overline">Chat version</Typography>
        <RateCardDefault />
      </Stack>
    </Box>
  );
}

export default App;
