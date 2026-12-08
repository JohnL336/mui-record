import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { FREE_LIMIT, OVER, PRICE, RENEWAL, TODAY, resumeDate } from './data';
import type { Choice } from './data';
import AppShell from './AppShell';
import type { Shell } from './AppShell';
import SideCard from './SideCard';
import DownloadFiles from './DownloadFiles';
import StorageMeter from './StorageMeter';

const SUSPENDED = `Free plan limits apply. Uploading and syncing are suspended while you use more than ${FREE_LIMIT} GB.`;
const KEPT = 'Your files are not deleted immediately.';

function describe(choice: Choice) {
  if (choice.action === 'pause') {
    const resume = resumeDate(choice.months);
    return {
      headline: `Your pause starts on ${RENEWAL}`,
      summary: `No charge during the pause. ${PRICE} a month restarts on ${resume}.`,
      timeline: [
        { when: `Until ${RENEWAL}`, what: 'Professional works as usual. You can still call off the pause.' },
        { when: `${RENEWAL}: pause starts`, what: `${SUSPENDED} ${KEPT}` },
        { when: `${resume}: Professional returns`, what: `You are charged ${PRICE}, and uploading and syncing start again.` },
      ],
    };
  }
  if (choice.timing === 'now')
    return {
      headline: 'Your subscription is cancelled',
      summary: `Professional ended today, ${TODAY}. You will not be charged again.`,
      timeline: [
        { when: `Today, ${TODAY}`, what: SUSPENDED },
        { when: 'From now on', what: `${KEPT} You stay on the Free plan.` },
      ],
    };
  return {
    headline: `Your subscription ends on ${RENEWAL}`,
    summary: 'You keep Professional until then. You will not be charged again.',
    timeline: [
      { when: `Until ${RENEWAL}`, what: 'Professional works as usual. You can still change your mind.' },
      { when: `${RENEWAL}: Free plan starts`, what: SUSPENDED },
      { when: 'After that', what: `${KEPT} You stay on the Free plan.` },
    ],
  };
}

type Props = {
  shell: Shell;
  choice: Choice;
  downloadRequested: boolean;
  onDownload: () => void;
  onUndo: () => void;
};

// Frame 3: what happened, when it takes effect and what to do next.
function ConfirmationPage({ shell, choice, downloadRequested, onDownload, onUndo }: Props) {
  const { onHome, onPrototype } = shell;
  const pause = choice.action === 'pause';
  const now = !pause && choice.timing === 'now';
  const { headline, summary, timeline } = describe(choice);

  const aside = (
    <>
      <SideCard title={`Next: look after your files${now ? '' : ` before ${RENEWAL}`}`}>
        <StorageMeter plan="free" />
        <Typography variant="body2" sx={{ my: 1.5 }}>
          Download a copy first. To upload and sync under the {FREE_LIMIT} GB limit, remove at least {OVER} GB.
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
          <DownloadFiles variant="contained" requested={downloadRequested} onRequest={onDownload} />
          <Button onClick={() => onPrototype('Reviewing large files')}>Review large files</Button>
        </Box>
      </SideCard>
      <Alert severity="info">The exercise does not say how long files over the limit are kept, so keep your own copy.</Alert>
    </>
  );

  return (
    <AppShell shell={shell} title="All set" subtitle="Here is what happens next." aside={aside}>
      <Card sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', p: { xs: 2, md: 3 }, mb: 3 }}>
        <CheckCircleIcon sx={{ color: 'success.main', fontSize: 32 }} />
        <Box role="status">
          <Typography variant="h2">{headline}</Typography>
          <Typography sx={{ mt: 0.5 }}>{summary}</Typography>
        </Box>
      </Card>

      <Typography variant="h2" sx={{ mb: 0.5 }}>
        Timeline
      </Typography>
      <Table aria-label="What happens when" sx={{ mb: 2 }}>
        <TableHead>
          <TableRow>
            <TableCell>When</TableCell>
            <TableCell>What happens</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {timeline.map((entry) => (
            <TableRow key={entry.when}>
              <TableCell component="th" scope="row" sx={{ width: { xs: '40%', sm: '32%' }, color: 'primary.main', fontWeight: 500 }}>
                {entry.when}
              </TableCell>
              <TableCell>{entry.what}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1.5 }}>
        <Button variant="contained" onClick={onHome}>
          Back to subscription
        </Button>
        {now ? (
          <Button onClick={() => onPrototype('Subscribing again')}>Subscribe again</Button>
        ) : (
          <Button onClick={onUndo}>{pause ? 'Call off the pause' : 'Undo cancellation'}</Button>
        )}
      </Box>
    </AppShell>
  );
}

export default ConfirmationPage;
