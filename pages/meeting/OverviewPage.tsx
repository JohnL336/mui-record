import { useState } from 'react';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import CheckIcon from '@mui/icons-material/Check';
import DoneAllIcon from '@mui/icons-material/DoneAll';
import EditIcon from '@mui/icons-material/EditOutlined';
import LockIcon from '@mui/icons-material/Lock';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import ShareIcon from '@mui/icons-material/Share';
import Alert from '@mui/material/Alert';
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import PersonAvatar from './PersonAvatar';
import StatusChip from './StatusChip';
import SummaryCard from './SummaryCard';
import TranscriptCard from './TranscriptCard';
import { formatDate, ME, meeting, people, personName } from './meetingData';
import type { ActionItem, Question, Status, SummaryPoint } from './meetingData';

type Props = {
  items: ActionItem[];
  summary: SummaryPoint[];
  summaryStatus: Status;
  questions: Question[];
  sharedWith: string | null;
  changedSinceShare: boolean;
  onShare: () => void;
  onViewShared: () => void;
  onEdit: (id: number) => void;
  onConfirmItem: (id: number) => void;
  onConfirmItems: (ids: number[]) => void;
  onConfirmQuestions: () => void;
  onVerifyQuestion: (id: number) => void;
  onVerifySummary: () => void;
  onSaveSummary: (points: SummaryPoint[]) => void;
  onUseSuggestion: () => void;
  onPrototype: (what: string) => void;
};

// The small bordered boxes that hold one action item or one question.
const itemSx = { border: 1, borderColor: 'divider', borderRadius: '14px', p: 1.5 } as const;

const toggleSx = { textTransform: 'none', whiteSpace: 'nowrap', py: 0.5 } as const;

function ActionRow({ item, onEdit, onConfirm }: { item: ActionItem; onEdit: () => void; onConfirm: () => void }) {
  const [showSource, setShowSource] = useState(false);
  const wasReassigned = item.status === 'edited' && item.owner !== item.original.owner;

  return (
    <Box component="li" sx={itemSx}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', flexWrap: { xs: 'wrap', sm: 'nowrap' }, gap: 1.5 }}>
        <PersonAvatar id={item.owner} size={32} />
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h3" component="p">
            {item.task}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            <Box component="span" sx={{ color: item.owner === ME ? 'primary.main' : undefined, fontWeight: item.owner === ME ? 600 : 400 }}>
              {personName(item.owner)}
              {item.owner === ME && ' (you)'}
            </Box>
            {' · Due '}
            {formatDate(item.due)}
          </Typography>
          {wasReassigned && (
            <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
              The AI had assigned this to {personName(item.original.owner)}
            </Typography>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 0.75 }}>
            <StatusChip status={item.status} />
            <Button size="small" aria-expanded={showSource} onClick={() => setShowSource(!showSource)}>
              {showSource ? 'Hide source' : `Source ${item.source.time}`}
            </Button>
          </Box>
        </Box>
        {/* On a phone the buttons drop to their own line, so the task text keeps the full width. */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}>
          {item.status === 'ai' && (
            <Button size="small" startIcon={<CheckIcon />} onClick={onConfirm} aria-label={`Confirm: ${item.task}`}>
              Confirm
            </Button>
          )}
          <Button size="small" variant="outlined" startIcon={<EditIcon />} onClick={onEdit} aria-label={`Edit: ${item.task}`}>
            Edit
          </Button>
        </Box>
      </Box>
      <Collapse in={showSource} unmountOnExit>
        <Box sx={{ ml: 5.5, mt: 1, p: 1.5, bgcolor: '#f7f6fb', borderRadius: 2 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Transcript {item.source.time} · {personName(item.source.speaker)} · internal only
          </Typography>
          <Typography variant="body2">“{item.source.quote}”</Typography>
        </Box>
      </Collapse>
    </Box>
  );
}

function OverviewPage(props: Props) {
  const { items, questions, sharedWith, changedSinceShare } = props;
  const [filter, setFilter] = useState<'all' | 'mine' | 'unchecked'>('all');
  const mine = items.filter((i) => i.owner === ME);
  const unchecked = items.filter((i) => i.status === 'ai');
  const shown = filter === 'mine' ? mine : filter === 'unchecked' ? unchecked : items;

  // "Confirm all" covers the AI drafts in the list you are looking at.
  const toConfirm = shown.filter((i) => i.status === 'ai').map((i) => i.id);
  const openQuestions = questions.filter((q) => q.status === 'ai').length;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h1">{meeting.title}</Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mt: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
              <CalendarTodayOutlinedIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2">{meeting.date}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color: 'text.secondary' }}>
              <AccessTimeIcon sx={{ fontSize: 16 }} />
              <Typography variant="body2">
                {meeting.time} · {meeting.minutes} min
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {people.length} participants
            </Typography>
            <AvatarGroup max={people.length + 1} spacing={2} sx={{ '& .MuiAvatar-root': { width: 26, height: 26, fontSize: 11 } }}>
              {people.map((p) => (
                <PersonAvatar key={p.id} id={p.id} size={26} />
              ))}
            </AvatarGroup>
          </Box>
        </Box>
        <Button variant="contained" size="large" startIcon={<ShareIcon />} onClick={props.onShare}>
          Share externally
        </Button>
      </Box>

      {sharedWith && (
        <Alert
          severity={changedSinceShare ? 'warning' : 'success'}
          action={
            <Button color="inherit" size="small" onClick={changedSinceShare ? props.onShare : props.onViewShared}>
              {changedSinceShare ? 'Review and reshare' : 'View their copy'}
            </Button>
          }
        >
          {changedSinceShare
            ? `You changed something after sharing. ${sharedWith} still sees the older copy.`
            : `Summary shared with ${sharedWith}. (Prototype: nothing was sent.)`}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 320px' }, gap: 2.5, alignItems: 'start' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, minWidth: 0 }}>
          <SummaryCard
            points={props.summary}
            status={props.summaryStatus}
            items={items}
            onVerify={props.onVerifySummary}
            onSave={props.onSaveSummary}
            onUseSuggestion={props.onUseSuggestion}
          />

          <Card component="section" aria-labelledby="actions-title">
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <Box>
                <Typography variant="h2" id="actions-title">
                  Action items ({items.length})
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {items.length - unchecked.length} checked by a person · {unchecked.length} still AI drafts
                </Typography>
              </Box>
              <ToggleButtonGroup size="small" exclusive value={filter} onChange={(_, next) => next && setFilter(next)} aria-label="Filter action items">
                <ToggleButton value="all" sx={toggleSx}>
                  All
                </ToggleButton>
                <ToggleButton value="mine" sx={toggleSx}>
                  Mine ({mine.length})
                </ToggleButton>
                <ToggleButton value="unchecked" sx={toggleSx}>
                  Unchecked ({unchecked.length})
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
              <Button size="small" variant="outlined" startIcon={<DoneAllIcon />} disabled={toConfirm.length === 0} onClick={() => props.onConfirmItems(toConfirm)}>
                Confirm all ({toConfirm.length})
              </Button>
            </Box>
            <Box component="ul" sx={{ listStyle: 'none', m: 0, mt: 1.5, p: 0, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
              {shown.map((item) => (
                <ActionRow key={item.id} item={item} onEdit={() => props.onEdit(item.id)} onConfirm={() => props.onConfirmItem(item.id)} />
              ))}
            </Box>
            {shown.length === 0 && <Typography sx={{ py: 2, color: 'text.secondary' }}>Nothing here.</Typography>}
          </Card>
        </Box>

        <Card sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, minWidth: 0, p: 2 }}>
          <Box>
            <Box sx={{ height: 150, borderRadius: '14px', background: 'linear-gradient(135deg, #2a2142, #45317a)', display: 'grid', placeItems: 'center', position: 'relative' }}>
              <IconButton
                aria-label="Play recording (prototype only)"
                onClick={() => props.onPrototype('Playing the recording')}
                sx={{ bgcolor: 'primary.main', color: '#fff', '&:hover': { bgcolor: 'primary.dark' } }}
              >
                <PlayArrowIcon />
              </IconButton>
              <Chip size="small" label={`${meeting.minutes} min`} sx={{ position: 'absolute', right: 8, bottom: 8, bgcolor: 'rgba(255, 255, 255, 0.18)', color: '#fff' }} />
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, pt: 1.25 }}>
              <Typography variant="h3" component="h2">
                Recording
              </Typography>
              <Chip size="small" icon={<LockIcon />} label="Internal only" />
            </Box>
          </Box>

          <Box component="section" aria-labelledby="questions-title">
            <Typography variant="h2" id="questions-title" sx={{ mb: 1 }}>
              Open questions ({questions.length})
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 0.5 }}>
              <Button
                size="small"
                variant="outlined"
                startIcon={<DoneAllIcon />}
                disabled={openQuestions === 0}
                onClick={props.onConfirmQuestions}
                aria-label="Confirm all open questions"
              >
                Confirm all ({openQuestions})
              </Button>
            </Box>
            {questions.map((q) => (
              <Box key={q.id} sx={{ ...itemSx, mt: 1 }}>
                <Box>
                  <Typography variant="body2" sx={{ mb: 0.75 }}>
                    {q.text}
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 0.5 }}>
                    <StatusChip status={q.status} />
                    {q.status === 'ai' && (
                      <Button size="small" onClick={() => props.onVerifyQuestion(q.id)} aria-label={`Confirm question: ${q.text}`}>
                        Confirm
                      </Button>
                    )}
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>

          <Divider />
          <TranscriptCard />
        </Card>
      </Box>
    </Box>
  );
}

export default OverviewPage;
