import { Fragment } from 'react';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { tint } from './accessTheme';
import { ENDS, GROUPS, HANDOVER, PERMISSIONS, PROJECT, can } from './data';
import type { Permission, PermId, Role } from './data';
import { emailProblem } from './form';
import type { Form } from './form';
import Panel from './Panel';
import GroupRow from './tableParts';

type Props = {
  form: Form;
  taken: string[]; // email addresses already on the project
  onForm: (form: Form) => void;
  onReview: () => void;
};

// Where the answer for this permission comes from.
function source(p: Permission, form: Form, who: string) {
  if (p.neverExternal) return { text: 'Locked off for external people', locked: true };
  if (!p.roles.includes(form.role)) return { text: `Not part of the ${form.role} role`, locked: true };
  if (form.removed.includes(p.id)) return { text: `Switched off for ${who} only`, locked: false };
  return { text: `Inherited from the ${form.role} role`, locked: false };
}

// Frame 2: invite the contractor and choose exactly what they get.
function InvitePage({ form, taken, onForm, onReview }: Props) {
  const set = (part: Partial<Form>) => onForm({ ...form, ...part });
  const who = form.name.trim() || 'This person';
  const end = ENDS.find((e) => e.id === form.ends)!;
  const problem = emailProblem(form.email, taken);
  const ready = form.name.trim() !== '' && !problem;
  const person = { role: form.role, external: true, removed: form.removed };
  const seesMoney = PERMISSIONS.some((p) => p.id === 'seeMoney' && can(person, p));

  const toggle = (id: PermId) =>
    set({ removed: form.removed.includes(id) ? form.removed.filter((x) => x !== id) : [...form.removed, id] });

  return (
    <>
      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
        Access to {PROJECT} only: no other project, and not the workspace. Nothing is sent until you confirm on the next page.
      </Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 270px' }, gap: 2, alignItems: 'start' }}>
        <Box sx={{ minWidth: 0, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2 }}>
          <Panel title="Who and how long">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: '1fr 1fr' }, gap: 2, pt: 0.5 }}>
            <TextField label="Name" value={form.name} onChange={(e) => set({ name: e.target.value })} error={!form.name.trim()} helperText={form.name.trim() ? ' ' : 'Enter a name.'} />
            <TextField label="Email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} error={!!problem} helperText={problem || 'Outside the agency, so marked External.'} />
            <TextField select label="Role (starting point)" value={form.role} onChange={(e) => set({ role: e.target.value as Role })} helperText="Admin is not available to external people.">
              <MenuItem value="Editor">Editor</MenuItem>
              <MenuItem value="Viewer">Viewer</MenuItem>
            </TextField>
            <TextField select label="Access lasts" value={form.ends} onChange={(e) => set({ ends: e.target.value })} helperText={`Ends ${end.when}`}>
              {ENDS.map((e) => (
                <MenuItem key={e.id} value={e.id}>{e.label}</MenuItem>
              ))}
            </TextField>
          </Box>
          </Panel>

          <Panel title="Permissions">
            <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
              Untick to narrow access below the role. Greyed-out boxes cannot be changed.
            </Typography>
            {form.role === 'Viewer' && <Alert severity="info" sx={{ mb: 1 }}>A Viewer cannot edit tasks. Choose Editor if {who} needs to.</Alert>}
            {seesMoney && <Alert severity="warning" sx={{ mb: 1 }}>{who} will see budgets, day rates and client invoices.</Alert>}
            <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: '16px', bgcolor: 'background.paper' }}>
              <Table size="small" aria-label={`Permissions for ${who}`} sx={{ '& td, & th': { px: { xs: 0.75, sm: 2 } } }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Permission</TableCell>
                    <TableCell align="center">{form.role} role</TableCell>
                    <TableCell align="center">{who}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {GROUPS.map((group) => (
                    <Fragment key={group}>
                      <GroupRow title={group} columns={3} />
                      {PERMISSIONS.filter((p) => p.group === group).map((p) => {
                        const from = source(p, form, who);
                        const off = !from.locked && form.removed.includes(p.id);
                        return (
                          <TableRow key={p.id}>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.label}</Typography>
                              <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>{p.description}</Typography>
                              <Typography variant="caption" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 600, color: off ? 'warning.main' : 'text.secondary' }}>
                                {p.neverExternal && <LockOutlinedIcon sx={{ fontSize: 14 }} />}
                                {from.text}
                              </Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Typography variant="body2">{p.roles.includes(form.role) ? 'Yes' : 'No'}</Typography>
                            </TableCell>
                            <TableCell align="center">
                              <Checkbox checked={can(person, p)} disabled={from.locked} onChange={() => toggle(p.id)} slotProps={{ input: { 'aria-label': `${who}: ${p.label}` } }} />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </Fragment>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Panel>

          <Panel title="After access ends">
          <TextField select fullWidth label="When access ends, open tasks go to" value={form.handover} onChange={(e) => set({ handover: e.target.value })} helperText={`${who}’s finished work, files and comments stay in the project.`} sx={{ maxWidth: 360, mt: 0.5 }}>
            {HANDOVER.map((h) => (
              <MenuItem key={h} value={h}>{h}</MenuItem>
            ))}
          </TextField>
          </Panel>
        </Box>

        <Card sx={{ p: 2, position: { md: 'sticky' }, top: { md: 16 } }}>
          <Typography variant="h2" sx={{ mb: 1 }}>In short</Typography>
          {[true, false].map((allowed) => (
            <Box key={String(allowed)} sx={{ bgcolor: allowed ? tint.green : tint.pink, borderRadius: '16px', p: 1.5, mb: 1.5 }}>
              <Typography variant="h3">{who} {allowed ? 'can' : 'cannot'}</Typography>
              <Typography variant="body2">{PERMISSIONS.filter((p) => can(person, p) === allowed).map((p) => p.label).join(' · ')}</Typography>
            </Box>
          ))}
          <Box sx={{ bgcolor: tint.peach, borderRadius: '16px', p: 1.5, mb: 2 }}>
            <Typography variant="h3">Access ends automatically</Typography>
            <Typography variant="body2" sx={{ color: 'warning.main', fontWeight: 700 }}>{end.when}</Typography>
          </Box>
          <Button variant="contained" fullWidth disabled={!ready} onClick={onReview}>Review access</Button>
        </Card>
      </Box>
    </>
  );
}

export default InvitePage;
