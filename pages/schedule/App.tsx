import AppBar from '@mui/material/AppBar';
import Container from '@mui/material/Container';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { memberName, studioName, thursdayClasses, type StudioClass } from './classData';

function availabilityText({ spotsLeft, waitlistAvailable }: StudioClass) {
  if (spotsLeft > 0) return `${spotsLeft} spots left`;
  return waitlistAvailable ? 'Full, waitlist available' : 'Full';
}

function App() {
  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {studioName}
          </Typography>
          <Typography>Signed in as {memberName}</Typography>
        </Toolbar>
      </AppBar>
      <Container component="main" sx={{ mt: 3 }}>
        <Typography variant="h5" component="h1">
          Thursday schedule
        </Typography>
        <List>
          {thursdayClasses.map((studioClass) => (
            <ListItem key={studioClass.id} disableGutters>
              <ListItemText
                primary={studioClass.name}
                secondary={`${studioClass.time} · ${availabilityText(studioClass)}`}
              />
            </ListItem>
          ))}
        </List>
      </Container>
    </>
  );
}

export default App;
