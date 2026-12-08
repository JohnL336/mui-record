import { useState } from 'react';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import CropSquareIcon from '@mui/icons-material/CropSquare';
import FileDownloadOutlinedIcon from '@mui/icons-material/FileDownloadOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import NearMeOutlinedIcon from '@mui/icons-material/NearMeOutlined';
import TextFieldsIcon from '@mui/icons-material/TextFields';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ZoomInIcon from '@mui/icons-material/ZoomIn';
import ZoomOutIcon from '@mui/icons-material/ZoomOut';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { DEADLINE, DEADLINE_SHORT, OWNER_BACK, PEOPLE, TIME_LEFT, type Moment } from './data';

const FILE = 'Harbor-Festival-posters';

const CONTACTS = [
  { person: PEOPLE.finance, note: 'Can update the card and pay' },
  { person: PEOPLE.admin, note: 'Can update the card and pay' },
  { person: PEOPLE.owner, note: `On vacation until ${OWNER_BACK}. Not needed to pay` },
];

function Poster({ colour, title, sub }: { colour: string; title: string; sub: string }) {
  return (
    <Box sx={{ width: 150, height: 212, bgcolor: colour, color: '#fff', borderRadius: 3, p: 1.5, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <Typography sx={{ fontSize: 20, fontWeight: 700, lineHeight: 1.15 }}>{title}</Typography>
      <Typography variant="caption">{sub}</Typography>
    </Box>
  );
}

function ProjectPage({ moment, paid, notified, onNotify }: {
  moment: Moment;
  paid: boolean;
  notified: boolean;
  onNotify: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState('pdf');
  const [exported, setExported] = useState('');
  const [zoom, setZoom] = useState(100);

  const suspended = !paid && moment === 'after';
  const warning = !paid && moment === 'grace';

  const contacts = (
    <Box sx={{ mt: 1 }}>
      {CONTACTS.map((c) => (
        <Typography key={c.person.name} variant="body2">
          <strong>{c.person.name}</strong> ({c.person.title.toLowerCase()}): {c.note}.
        </Typography>
      ))}
    </Box>
  );

  const notify = notified ? (
    <Typography variant="body2" role="status" sx={{ fontWeight: 600 }}>
      Message sent to {PEOPLE.finance.first} and {PEOPLE.admin.first} (prototype: nothing is really sent).
    </Typography>
  ) : (
    <Button variant="outlined" color="inherit" size="small" onClick={onNotify}>
      Tell {PEOPLE.finance.first} and {PEOPLE.admin.first} it’s urgent
    </Button>
  );

  return (
    <>
      {warning && (
        <Alert severity="warning" sx={{ mb: 2, bgcolor: 'background.paper', border: 1, borderColor: 'warning.light' }}>
          <AlertTitle>Your company’s payment failed. You can keep working for now.</AlertTitle>
          <Typography variant="body2" sx={{ mb: 1 }}>
            If it isn’t resolved by {DEADLINE} ({TIME_LEFT} left), editing and exporting stop. Export anything urgent before then.
            You don’t need to pay anything yourself.
          </Typography>
          {notify}
        </Alert>
      )}
      {suspended && (
        <Alert severity="error" icon={<LockOutlinedIcon />} sx={{ mb: 2, bgcolor: 'background.paper', border: 1, borderColor: 'error.main' }}>
          <AlertTitle>Editing and exporting are suspended</AlertTitle>
          <Typography variant="body2">
            Your company’s payment was not resolved by {DEADLINE}. Your projects are safe and you can still open and view them.
            Access returns as soon as someone pays:
          </Typography>
          {contacts}
          <Box sx={{ mt: 1 }}>{notify}</Box>
        </Alert>
      )}
      {paid && (
        <Alert severity="success" sx={{ mb: 2, bgcolor: 'background.paper' }}>
          The payment problem is resolved. Editing and exporting work as usual.
        </Alert>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1.5 }}>
        <Box>
          <Typography variant="h1">Harbor Festival posters</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 0.5, flexWrap: 'wrap' }}>
            <Chip size="small" color="error" variant="outlined" label="Urgent: due to client today" />
            {suspended && <Chip size="small" icon={<VisibilityOutlinedIcon />} label="Read-only" />}
          </Box>
        </Box>
        <Button
          variant={suspended ? 'outlined' : 'contained'}
          size="large"
          color={suspended ? 'inherit' : 'primary'}
          startIcon={suspended ? <LockOutlinedIcon /> : <FileDownloadOutlinedIcon />}
          onClick={() => {
            setExported('');
            setOpen(true);
          }}
        >
          {suspended ? 'Export unavailable' : 'Export'}
        </Button>
      </Box>

      {exported && (
        <Alert severity="success" onClose={() => setExported('')} sx={{ mb: 1.5 }}>
          {exported} is ready. (Prototype: no file is downloaded.)
        </Alert>
      )}

      <Card sx={{ overflow: 'hidden', p: 1.25 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, px: 1, pb: 1, flexWrap: 'wrap' }}>
          <IconButton aria-label="Select tool" disabled={suspended} sx={{ bgcolor: suspended ? undefined : 'secondary.main', color: 'primary.main' }}><NearMeOutlinedIcon /></IconButton>
          <IconButton aria-label="Shape tool" disabled={suspended}><CropSquareIcon /></IconButton>
          <IconButton aria-label="Text tool" disabled={suspended}><TextFieldsIcon /></IconButton>
          <IconButton aria-label="Comment tool" disabled={suspended}><ChatBubbleOutlineIcon /></IconButton>
          {suspended && <Typography variant="caption" sx={{ color: 'text.secondary' }}>Editing tools are off</Typography>}
          <Box sx={{ flex: 1 }} />
          <IconButton aria-label="Zoom out" disabled={zoom <= 60} onClick={() => setZoom(zoom - 20)}><ZoomOutIcon /></IconButton>
          <Typography variant="caption">{zoom}%</Typography>
          <IconButton aria-label="Zoom in" disabled={zoom >= 140} onClick={() => setZoom(zoom + 20)}><ZoomInIcon /></IconButton>
        </Box>
        <Box sx={{ bgcolor: 'background.default', borderRadius: 4, p: 3, minHeight: 320, overflow: 'auto' }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', zoom: zoom / 100 }}>
            <Poster colour="#17451d" title="Harbor Festival" sub="12–14 June · Old Docks" />
            <Poster colour="#c2531a" title="Night Market" sub="Saturday from 18:00" />
            <Poster colour="#1f3a5f" title="Boats & Music" sub="Free entry" />
          </Box>
        </Box>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{suspended ? 'Export is suspended' : 'Export project'}</DialogTitle>
        <DialogContent>
          {suspended ? (
            <>
              <Typography variant="body2">
                This project can’t be exported until the company’s payment goes through. It is still here, read-only. Contact:
              </Typography>
              {contacts}
              <Box sx={{ mt: 1.5 }}>{notify}</Box>
            </>
          ) : (
            <>
              <TextField select fullWidth label="Format" value={format} onChange={(e) => setFormat(e.target.value)} sx={{ mt: 1 }}>
                <MenuItem value="pdf">PDF for print</MenuItem>
                <MenuItem value="png">PNG images</MenuItem>
              </TextField>
              {warning && (
                <Box id="export-warning" sx={{ mt: 2, p: 2, borderRadius: 5, border: 2, borderColor: 'warning.light', bgcolor: '#fff3ec' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'warning.main' }}>
                    <WarningAmberIcon />
                    <Typography variant="h3" component="p">Payment unpaid: exporting stops soon</Typography>
                  </Box>
                  <Typography component="p" sx={{ mt: 1, fontSize: 28, fontWeight: 600, lineHeight: 1.25 }}>
                    {DEADLINE_SHORT}
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>{TIME_LEFT} left</Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    This project is due to the client today. <strong>You can export it now.</strong> After the deadline you
                    can’t edit or export it again until someone pays.
                  </Typography>
                </Box>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)}>{suspended ? 'Close' : 'Cancel'}</Button>
          {!suspended && (
            <Button
              variant="contained"
              aria-describedby={warning ? 'export-warning' : undefined}
              onClick={() => {
                setExported(format === 'pdf' ? `${FILE}.pdf` : `${FILE}-images.zip`);
                setOpen(false);
              }}
            >
              Export now
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ProjectPage;
