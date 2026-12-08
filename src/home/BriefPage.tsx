import { useEffect } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowOutwardIcon from '@mui/icons-material/ArrowOutward';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { guides } from './guides';
import { BASE, briefUrl, label, previewUrl, prototypeUrl, topic } from './showcase';
import { allTasks } from './taskList';
import type { Task } from './taskList';
import TaskText from './TaskText';
import { INK, LIME } from './theme';

export default function BriefPage({ task }: { task: Task }) {
  const at = allTasks.indexOf(task);
  const previous = allTasks[at - 1];
  const next = allTasks[at + 1];

  useEffect(() => {
    document.title = `${task.title} · UX Showcase`;
  }, [task]);

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Button href={`${BASE}#work`} color="inherit" startIcon={<ArrowBackIcon />} sx={{ ml: -2, mb: 3 }}>
        All work
      </Button>
      <Stack direction="row" useFlexGap sx={{ alignItems: 'center', gap: 1.5, mb: 1.5 }}>
        <Chip label={label(task)} size="small" sx={{ bgcolor: LIME }} />
        <Chip label={topic(task)} size="small" variant="outlined" />
      </Stack>
      <Typography variant="h2" component="h1" sx={{ mb: 2 }}>{task.title}</Typography>
      <Typography variant="h6" component="p" color="text.secondary" sx={{ fontWeight: 400, mb: 3 }}>
        {task.summary}
      </Typography>
      <Stack direction="row" useFlexGap sx={{ flexWrap: 'wrap', gap: 1.5, mb: 4 }}>
        <Button variant="contained" size="large" href={prototypeUrl(task.solution.page)} endIcon={<ArrowOutwardIcon />}>
          View prototype
        </Button>
        {task.otherVersions?.map((link) => (
          <Button key={link.page} variant="outlined" size="large" href={prototypeUrl(link.page)}>
            {link.label}
          </Button>
        ))}
      </Stack>
      <Card sx={{ mb: 4, border: `2px solid ${INK}`, boxShadow: { xs: `4px 4px 0 ${INK}`, sm: `8px 8px 0 ${INK}` } }}>
        <CardActionArea href={prototypeUrl(task.solution.page)} aria-label={`View prototype: ${task.title}`}>
          <CardMedia component="img" image={previewUrl(task)} alt="" sx={{ aspectRatio: '16 / 10', objectPosition: 'top' }} />
        </CardActionArea>
      </Card>
      <Typography variant="overline" color="secondary" component="p" sx={{ mb: 1 }}>The brief</Typography>
      <Stack spacing={2}>
        {task.parts.map((part, index) => (
          <Card key={index}>
            <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
              {part.heading && (
                <Typography variant="h6" component="h2" sx={{ mb: 2 }}>{part.heading}</Typography>
              )}
              <TaskText part={part} />
            </CardContent>
          </Card>
        ))}
      </Stack>
      {guides[task.id] && (
        <Card sx={{ mt: 2, bgcolor: INK, color: '#fff', borderColor: INK }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Typography variant="h6" component="h2" sx={{ mb: 1 }}>How to use the prototype</Typography>
            <List disablePadding sx={{ mb: 2.5 }}>
              {guides[task.id].map((step, index) => (
                <ListItem key={step} disableGutters sx={{ alignItems: 'flex-start', gap: 2 }}>
                  <Avatar sx={{ width: 28, height: 28, fontSize: 14, fontWeight: 700, bgcolor: LIME, color: INK }}>
                    {index + 1}
                  </Avatar>
                  <Typography sx={{ pt: '2px' }}>{step}</Typography>
                </ListItem>
              ))}
            </List>
            <Button
              variant="contained"
              href={prototypeUrl(task.solution.page)}
              endIcon={<ArrowOutwardIcon />}
              sx={{ bgcolor: LIME, color: INK, '&:hover': { bgcolor: '#c4e834' } }}
            >
              View prototype
            </Button>
          </CardContent>
        </Card>
      )}
      <Box
        component="nav"
        aria-label="Other briefs"
        sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1.5, mt: 4 }}
      >
        {previous ? (
          <Button variant="outlined" href={briefUrl(previous)} startIcon={<ArrowBackIcon />}>Previous brief</Button>
        ) : <span />}
        {next && (
          <Button variant="contained" href={briefUrl(next)} endIcon={<ArrowForwardIcon />}>Next brief</Button>
        )}
      </Box>
    </Container>
  );
}
