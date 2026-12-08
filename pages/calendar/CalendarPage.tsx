import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { INVITES, allOverlaps, attendeesText, range } from './data';
import { Gantt } from './Gantt';
import { Attendance, ColumnTitle, Letter, Row } from './parts';
import { arrivalRows, columns } from './rows';

const meta = { display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary', mt: 0.75 };

// Frame 1: the calendar with the unanswered invitations next to it.
function CalendarPage({ onResolve }: { onResolve: () => void }) {
  return (
    <>
      <Gantt
        rows={arrivalRows}
        header={
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1 }}>
            <Box>
              <Typography variant="h2" component="h2">3 invitations need a reply</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Nothing is accepted or sent. Red lines show overlapping minutes.
              </Typography>
            </Box>
            <Button variant="contained" onClick={onResolve}>Resolve conflicts</Button>
          </Box>
        }
      />

      <Box sx={{ ...columns(3), mt: 2 }}>
        {INVITES.map((i) => (
          <Box key={i.id}>
            <ColumnTitle>{i.required ? 'REQUIRED' : 'OPTIONAL'}</ColumnTitle>
            <Card sx={{ p: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Letter letter={i.letter} color={i.color} />
                <Typography variant="h3" component="h3" sx={{ flex: 1 }}>{i.title}</Typography>
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>{range(i.start, i.end)}</Typography>
                <Attendance invite={i} />
              </Box>
              <Box sx={{ minHeight: { md: 150 } }}>
                {allOverlaps(i).map((o) => (
                  <Row key={o.title} edge={o.note === 'invitation' ? '#f2b02c' : '#c0262d'}>
                    <Typography variant="caption">
                      <Box component="strong" sx={{ color: o.note === 'invitation' ? 'warning.main' : 'error.main' }}>{o.title}</Box>
                      <br />
                      {o.note === 'invitation' ? 'Invitation' : 'In your calendar'}, {range(o.start, o.end)}
                    </Typography>
                  </Row>
                ))}
              </Box>
              <Box sx={meta}>
                <PeopleAltOutlinedIcon sx={{ fontSize: 15 }} />
                <Typography variant="caption">{attendeesText(i)}</Typography>
              </Box>
              <Box sx={meta}>
                <PersonOutlineIcon sx={{ fontSize: 15 }} />
                <Typography variant="caption">From {i.organiser}</Typography>
              </Box>
            </Card>
          </Box>
        ))}
      </Box>
    </>
  );
}

export default CalendarPage;
