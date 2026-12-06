import { useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import BookCard from './BookCard';
import { readyBooks } from './books';
import PickupDialog from './PickupDialog';

function App() {
  // The book is remembered while the popup fades out, so its text does not vanish early.
  const [selected, setSelected] = useState(readyBooks[0]);
  const [open, setOpen] = useState(false);

  return (
    <>
      <AppBar
        position="static"
        color="transparent"
        elevation={0}
        sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}
      >
        <Toolbar disableGutters sx={{ minHeight: { xs: 62 }, px: 4, py: 2, alignItems: 'flex-start' }}>
          <Typography variant="h3" component="div" sx={{ flexGrow: 1 }}>
            City Library
          </Typography>
          <Typography>
            Signed in as <strong>Alex</strong>
          </Typography>
        </Toolbar>
      </AppBar>

      <Container
        component="main"
        maxWidth={false}
        sx={{ maxWidth: 1164, p: { xs: 4 }, display: 'flex', flexDirection: 'column', gap: 2 }}
      >
        <Typography variant="h1">My reservations</Typography>

        <Paper elevation={0} sx={{ bgcolor: 'library.bannerBg', color: 'library.bannerText', borderRadius: '8px', px: 3, py: 2 }}>
          <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
            Next deadline: The Hobbit, tomorrow (Friday) at 6 p.m., Central Library.
          </Typography>
          <Typography variant="body2">Bring your library card to collect any book.</Typography>
        </Paper>

        <Typography variant="h2" sx={{ mt: 2 }}>
          Ready for pickup (2)
        </Typography>
        <Typography color="text.secondary">Earliest deadline first. The books are at two different libraries.</Typography>

        {readyBooks.map((book) => (
          <BookCard
            key={book.title}
            title={book.title}
            status={book.status}
            library={book.library.name}
            dateLabel="Collect by"
            date={book.deadline}
            action={
              <Button
                fullWidth
                variant={book.status === 'due' ? 'contained' : 'outlined'}
                onClick={() => {
                  setSelected(book);
                  setOpen(true);
                }}
              >
                Pickup instructions
              </Button>
            }
          />
        ))}

        <Typography variant="h2" sx={{ mt: 2 }}>
          Waiting (1)
        </Typography>
        <BookCard
          title="A Wrinkle in Time"
          status="hold"
          library="Not confirmed yet"
          dateLabel="Pickup date"
          date="No pickup date yet"
          action={
            <Box>
              <Typography variant="caption" color="text.secondary">
                Nothing to do yet.
              </Typography>
            </Box>
          }
        />
      </Container>

      <PickupDialog book={selected} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

export default App;
