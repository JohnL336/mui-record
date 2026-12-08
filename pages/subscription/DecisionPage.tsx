import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import FormControlLabel from '@mui/material/FormControlLabel';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { FREE_LIMIT, OVER, PRICE, RENEWAL, TODAY, assumptions, changes, confirmLabel, effectiveDate, monthsLabel, resumeDate } from './data';
import type { Choice, Months } from './data';
import AppShell from './AppShell';
import type { Shell } from './AppShell';
import SideCard from './SideCard';
import DownloadFiles from './DownloadFiles';
import StorageMeter from './StorageMeter';

type Option = { value: string; title: string; text: string };
type OptionsProps = { id: string; label: string; value: string; options: Option[]; onChange: (value: string) => void };

// A pair of large radio buttons. Both options always look the same, so neither is pushed.
function Options({ id, label, value, options, onChange }: OptionsProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <Typography variant="h3" component="h2" id={id} sx={{ mb: 1 }}>
        {label}
      </Typography>
      <RadioGroup aria-labelledby={id} value={value} onChange={(_, next) => onChange(next)} sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        {options.map((option) => (
          <Card key={option.value} sx={{ border: 2, borderColor: value === option.value ? 'primary.main' : 'transparent', bgcolor: value === option.value ? 'grey.100' : 'background.paper' }}>
            <FormControlLabel
              value={option.value}
              control={<Radio />}
              sx={{ m: 0, p: 1.5, pl: 0.5, width: '100%', height: '100%', alignItems: 'flex-start' }}
              label={
                <Box sx={{ pt: 0.75, pl: 0.5 }}>
                  <Typography variant="h3" component="span" sx={{ display: 'block' }}>
                    {option.title}
                  </Typography>
                  <Typography variant="body2" component="span" sx={{ display: 'block', color: 'text.secondary' }}>
                    {option.text}
                  </Typography>
                </Box>
              }
            />
          </Card>
        ))}
      </RadioGroup>
    </Box>
  );
}

type Props = {
  shell: Shell;
  choice: Choice;
  onChange: (choice: Choice) => void;
  downloadRequested: boolean;
  onDownload: () => void;
  onConfirm: () => void;
};

// Frame 2: the decision. Everything needed to decide is on this one page.
function DecisionPage({ shell, choice, onChange, downloadRequested, onDownload, onConfirm }: Props) {
  const onBack = shell.onHome;
  const pause = choice.action === 'pause';
  const now = !pause && choice.timing === 'now';

  const aside = (
    // On wide screens the summary and its button stay in view while scrolling.
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 16 } }}>
      <SideCard>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {pause ? 'Pause starts' : 'Cancellation takes effect'}
        </Typography>
        <Typography variant="h2" component="p">
          {now ? `Today, ${TODAY}` : RENEWAL}
        </Typography>
        <Typography variant="body2" sx={{ mt: 0.5 }}>
          {pause ? `No charge until ${resumeDate(choice.months)}.` : `You will not be charged ${PRICE} again.`}
        </Typography>

        {now && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Uploading and syncing stop today. Choosing {RENEWAL} keeps them for the time you have paid for.
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 2 }}>
          <Button variant="contained" size="large" onClick={onConfirm}>
            {confirmLabel(choice)}
          </Button>
          <Button size="large" onClick={onBack}>
            Keep Professional
          </Button>
        </Box>
      </SideCard>

      <SideCard title="Assumed for this prototype">
        <Box component="ul" sx={{ m: 0, pl: 2, color: 'text.secondary' }}>
          {assumptions(choice).map((line) => (
            <Typography key={line} component="li" variant="caption">
              {line}
            </Typography>
          ))}
        </Box>
      </SideCard>
    </Box>
  );

  return (
    <AppShell shell={shell} title={pause ? 'Pause plan' : 'Cancel plan'} subtitle="Check what changes before you confirm." aside={aside}>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 2, ml: -1 }}>
        Back to subscription
      </Button>

      <Box>
          <Options
            id="action-label"
            label="What would you like to do?"
            value={choice.action}
            onChange={(value) => onChange({ ...choice, action: value as Choice['action'] })}
            options={[
              { value: 'cancel', title: 'Cancel', text: 'Stop paying and move to the Free plan.' },
              { value: 'pause', title: 'Pause', text: 'A break of up to 3 months. Payments restart by themselves.' },
            ]}
          />

          {pause ? (
            <Box sx={{ mb: 3 }}>
              <Typography variant="h3" component="h2" id="pause-length" sx={{ mb: 1 }}>
                How long?
              </Typography>
              <ToggleButtonGroup exclusive color="primary" aria-labelledby="pause-length" value={choice.months} onChange={(_, months: Months | null) => months && onChange({ ...choice, months })}>
                {([1, 2, 3] as const).map((months) => (
                  <ToggleButton key={months} value={months}>
                    {monthsLabel(months)}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              <Typography variant="body2" sx={{ mt: 1 }}>
                Starts {RENEWAL}.{' '}
                <b>
                  {PRICE} a month restarts on {resumeDate(choice.months)}.
                </b>
              </Typography>
            </Box>
          ) : (
            <Options
              id="timing-label"
              label="When should it end?"
              value={choice.timing}
              onChange={(value) => onChange({ ...choice, timing: value as Choice['timing'] })}
              options={[
                { value: 'end', title: `On ${RENEWAL}`, text: 'End of the period you have paid for. You keep Professional until then.' },
                { value: 'now', title: `Now (${TODAY})`, text: 'Professional stops today. No refund for the days left (assumed).' },
              ]}
            />
          )}

          <Typography variant="h3" component="h2" sx={{ mb: 1 }}>
            What changes on {effectiveDate(choice)}
          </Typography>
            <Table aria-label="Your plan now and afterwards" sx={{ '& .MuiTableCell-root': { px: { xs: 1, sm: 2 } } }}>
              <TableHead>
                <TableRow>
                  <TableCell />
                  <TableCell>Now</TableCell>
                  <TableCell>{pause ? 'While paused' : 'Afterwards'}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {changes(choice).map((row) => (
                  <TableRow key={row.what}>
                    <TableCell component="th" scope="row">
                      {row.what}
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{row.now}</TableCell>
                    <TableCell sx={{ fontWeight: 600, color: row.worse ? 'error.main' : 'text.primary' }}>{row.after}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

          <Card sx={{ p: 2, mt: 2 }}>
            <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
              Your files are bigger than the {pause ? 'paused' : 'Free'} storage limit
            </Typography>
            <StorageMeter plan="free" />
            <Typography variant="body2" sx={{ my: 1.5 }}>
              Nothing is deleted straight away, but you cannot upload or sync new files while you use more than {FREE_LIMIT} GB. To get under the limit, save a copy of your files, then remove at least {OVER} GB.
            </Typography>
            <DownloadFiles requested={downloadRequested} onRequest={onDownload} />
          </Card>
      </Box>
    </AppShell>
  );
}

export default DecisionPage;
