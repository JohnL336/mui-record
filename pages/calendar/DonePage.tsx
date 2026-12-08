import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { INVITES, KIND_LABEL, clashes, clock, heldSlot, outcome, range } from './data';
import type { Choices, Kind } from './data';
import { Gantt } from './Gantt';
import { ColumnTitle, Letter } from './parts';
import { calendarRow, columns } from './rows';
import type { GanttRow } from './rows';

const STATUS: Record<Kind, string> = {
  accept: 'Accepted',
  tentative: 'Tentative',
  propose: 'Waiting for organiser',
  delegate: 'Waiting for agreement',
  decline: 'Declined',
};

const GROUPS: { title: string; kinds: Kind[] }[] = [
  { title: 'ACCEPTED', kinds: ['accept'] },
  { title: 'TENTATIVE', kinds: ['tentative'] },
  { title: 'WAITING', kinds: ['propose', 'delegate'] },
  { title: 'DECLINED', kinds: ['decline'] },
];

// Frame 3: the updated day and where each reply stands.
type Props = { sent: Choices; example: boolean; onChange: () => void; onRestart: () => void };

function DonePage({ sent, example, onChange, onRestart }: Props) {
  const rows: GanttRow[] = [calendarRow];
  let last = 13 * 60;

  for (const i of INVITES) {
    const c = sent[i.id]!;
    // A delegation keeps its original slot visible until it is agreed.
    const slot = c.kind === 'delegate' ? i : heldSlot(i, c);
    if (!slot) continue;
    const doubled = c.kind !== 'delegate' ? clashes(i.id, slot, sent) : [];
    last = Math.max(last, slot.end);
    rows.push({
      key: i.id,
      letter: i.letter,
      color: i.color,
      title: i.title,
      sub: doubled.length ? 'Double-booked' : c.kind === 'propose' ? 'New time · waiting' : c.kind === 'delegate' ? `${c.colleague} · waiting` : STATUS[c.kind],
      bars: [{
        key: i.id,
        start: slot.start,
        end: slot.end,
        color: i.color,
        text: range(slot.start, slot.end),
        short: clock(slot.start),
        look: c.kind === 'accept' ? 'solid' : c.kind === 'tentative' ? 'tentative' : 'waiting',
      }],
      marks: doubled,
    });
  }

  return (
    <>
      <Alert severity={example ? 'info' : 'success'} sx={{ mb: 2 }}>
        {example ? 'Example only: you have not sent anything. This shows how the day could look after replying.' : '3 responses sent (a demonstration: nothing really leaves this page).'}
        {' '}Anything marked “Waiting” is not agreed yet.
      </Alert>
      <Gantt rows={rows} last={last} />

      <Box sx={{ ...columns(4), mt: 2 }}>
        {GROUPS.map((group) => {
          const items = INVITES.filter((i) => group.kinds.includes(sent[i.id]!.kind));
          return (
            <Box key={group.title}>
              <ColumnTitle>{group.title}</ColumnTitle>
              {items.length === 0 && (
                <Typography variant="caption" component="p" sx={{ textAlign: 'center', color: 'text.secondary', border: 1, borderStyle: 'dashed', borderColor: 'divider', borderRadius: 3, py: 2 }}>
                  None
                </Typography>
              )}
              {items.map((i) => {
                const c = sent[i.id]!;
                const held = heldSlot(i, c);
                const doubled = held ? clashes(i.id, held, sent) : [];
                return (
                  <Card key={i.id} sx={{ p: 1.5, mb: 1.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Letter letter={i.letter} color={i.color} />
                      <Typography variant="h3" component="h3">{i.title}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{STATUS[c.kind]}</Typography>
                    <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mb: 0.75 }}>
                      {KIND_LABEL[c.kind]} · invited for {range(i.start, i.end)}
                    </Typography>
                    <Typography variant="body2">{outcome(i, c)}</Typography>
                    {c.note && <Typography variant="body2" sx={{ color: 'text.secondary' }}>Your note: “{c.note}”</Typography>}
                    {doubled.length > 0 && (
                      <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 700, mt: 0.5 }}>
                        Double-booked with {doubled.map((o) => o.title).join(' and ')}
                      </Typography>
                    )}
                  </Card>
                );
              })}
            </Box>
          );
        })}
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mt: 1 }}>
        {!example && <Button variant="outlined" onClick={onChange}>Change responses</Button>}
        <Button variant={example ? 'contained' : 'text'} onClick={onRestart}>
          {example ? 'Try it yourself' : 'Start over'}
        </Button>
      </Box>
    </>
  );
}

export default DonePage;
