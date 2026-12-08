// Frame 3: who may see which record. Everything starts switched off.
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { hasResult, INFO, shareKey, type Appts, type HealthRecord, type Provider, type Stage } from './data';
import { Heading } from './parts';
import { tint } from './appointmentsTheme';

const TABS: { value: Provider; label: string }[] = [
  { value: 'specialist', label: 'Dr. Marsh' },
  { value: 'blood', label: 'Northgate Lab' },
  { value: 'ultrasound', label: 'Riverside' },
];

type Props = {
  records: HealthRecord[];
  shared: string[];
  provider: Provider;
  appts: Appts;
  stage: Stage;
  onProvider: (p: Provider) => void;
  onShare: (keys: string[], on: boolean) => void;
  onUpload: () => void;
};

export default function SharingPage({ records, shared, provider, appts, stage, onProvider, onShare, onUpload }: Props) {
  const exists = (r: HealthRecord) => r.uploaded || !r.kind || hasResult(r.kind, appts, stage);
  const on = (r: HealthRecord) => shared.includes(shareKey(provider, r.id));
  const needed = [shareKey('specialist', 'blood'), shareKey('specialist', 'ultrasound')];
  const neededOn = needed.filter((k) => shared.includes(k)).length;
  const visible = records.filter((r) => on(r) && exists(r));
  const waiting = records.filter((r) => on(r) && !exists(r));
  const hidden = records.filter((r) => !on(r));
  const name = INFO[provider].provider;

  return (
    <>
      <Heading title="Record sharing">
        You decide per provider and per record. Everything is off until you turn it on.
      </Heading>

      <Alert severity={neededOn === 2 ? 'success' : 'warning'} sx={{ mb: 2 }}>
        {neededOn === 2
          ? 'Dr. Marsh has your permission for both results the consultation needs.'
          : `Dr. Marsh needs the blood result and the ultrasound report. You allow ${neededOn} of 2.`}
        {neededOn < 2 && (
          <Box sx={{ mt: 1 }}><Button color="inherit" variant="outlined" onClick={() => onShare(needed, true)}>Share both results</Button></Box>
        )}
      </Alert>

      <Tabs value={provider} onChange={(_, value: Provider) => onProvider(value)} variant="scrollable" scrollButtons={false} aria-label="Provider"
        sx={{ mb: 2, minHeight: 0, width: 'fit-content', maxWidth: '100%', p: 0.5, borderRadius: 999, bgcolor: 'background.paper', border: 1, borderColor: 'divider', '& .MuiTabs-indicator': { display: 'none' } }}
      >
        {TABS.map((t) => <Tab key={t.value} value={t.value} label={t.label} sx={{ minWidth: 0, minHeight: 36, py: 0.5, borderRadius: 999, px: { xs: 1.5, sm: 2.5 }, whiteSpace: 'nowrap', '&.Mui-selected': { bgcolor: 'primary.main', color: 'primary.contrastText' } }} />)}
      </Tabs>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1fr) 320px' }, alignItems: 'start' }}>
        <Card>
          <Typography variant="h2" sx={{ p: 2, pb: 1 }}>What {name} may see</Typography>
          {records.map((r) => (
            <Box key={r.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }}>{r.name}</Typography>
                <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{r.from}</Typography>
                {r.uploaded && <Chip size="small" variant="outlined" color="warning" label="Uploaded by you · not checked" sx={{ mt: 0.5 }} />}
                {!exists(r) && <Chip size="small" variant="outlined" label="Not available yet" sx={{ mt: 0.5, borderStyle: 'dashed' }} />}
              </Box>
              <Typography variant="body2" sx={{ width: 28, fontWeight: 700 }}>{on(r) ? 'On' : 'Off'}</Typography>
              <Switch
                checked={on(r)}
                onChange={(e) => onShare([shareKey(provider, r.id)], e.target.checked)}
                slotProps={{ input: { 'aria-label': `Share ${r.name} with ${name}` } }}
              />
            </Box>
          ))}
          <Typography variant="caption" component="p" sx={{ p: 2, borderTop: 1, borderColor: 'divider', color: 'text.secondary' }}>
            Switching on a record that does not exist yet shares it when it arrives. Sharing lasts until you switch it off.
            Switching off stops new viewing, but cannot undo what was already read.
          </Typography>
        </Card>

        <Box sx={{ display: 'grid', gap: 2 }}>
          <Card sx={{ p: 2, bgcolor: tint.mist }}>
            <Box sx={{ display: 'flex', gap: 1, mb: 0.5 }}><VisibilityOutlinedIcon fontSize="small" color="success" /><Typography variant="h3">Can see now</Typography></Box>
            <Typography variant="body2">{visible.map((r) => r.name).join(', ') || 'Nothing.'}</Typography>
            {waiting.length > 0 && (
              <Typography variant="body2" sx={{ mt: 1 }}><b>Will see when it arrives:</b> {waiting.map((r) => r.name).join(', ')}</Typography>
            )}
            <Box sx={{ display: 'flex', gap: 1, mt: 2, mb: 0.5 }}><LockOutlinedIcon fontSize="small" color="action" /><Typography variant="h3">Cannot see</Typography></Box>
            <Typography variant="body2">{hidden.map((r) => r.name).join(', ') || 'Nothing is hidden.'}</Typography>
          </Card>
          <Card sx={{ p: 2, bgcolor: tint.lavender, borderColor: 'transparent' }}>
            <Typography variant="h3" sx={{ mb: 0.5 }}>Have a result from elsewhere?</Typography>
            <Typography variant="body2" sx={{ mb: 1.5 }}>
              Upload it here. It stays private until you share it. The specialist decides whether it can be used.
            </Typography>
            <Button variant="outlined" startIcon={<UploadFileOutlinedIcon />} onClick={onUpload}>Upload a result</Button>
          </Card>
        </Box>
      </Box>
    </>
  );
}
