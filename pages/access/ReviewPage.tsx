import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { tint } from './accessTheme';
import { ENDS, PERMISSIONS, PROJECT, UNKNOWN, can } from './data';
import type { Change, InviteStatus, Member, Permission } from './data';

type Props = {
  change: Change;
  members: Member[]; // as they were before this change
  status: InviteStatus;
  done: boolean;
  onConfirm: () => void;
  onBack: () => void;
  onMembers: () => void;
};

function Points({ title, items, color, fill }: { title: string; items: string[]; color?: string; fill?: string }) {
  return (
    <Card sx={{ p: 2, ...(fill && { bgcolor: fill, borderColor: fill }) }}>
      <Typography variant="h3" component="h2" sx={{ color }}>{title}</Typography>
      {items.length === 0 && <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>Nothing</Typography>}
      <Box component="ul" sx={{ pl: 2.25, mb: 0, mt: 1 }}>
        {items.map((i) => (
          <Typography key={i} component="li" variant="body2" sx={{ display: 'list-item', mb: 0.25 }}>{i}</Typography>
        ))}
      </Box>
    </Card>
  );
}

const labels = (list: Permission[]) => list.map((p) => p.label);
const aRole = (role: string) => (role === 'Viewer' ? `a ${role}` : `an ${role}`);

// Everything the page says about one change.
function describe(change: Change, members: Member[], status: InviteStatus) {
  if (change.kind === 'invite') {
    const m = change.member;
    const end = ENDS.find((e) => e.when === m.expires)!;
    return {
      person: m,
      title: `Invite ${m.name} to ${PROJECT}`,
      doneTitle: `Invitation sent to ${m.name}`,
      button: 'Send invitation',
      lists: [
        { title: `${m.name} can`, color: 'success.main', fill: tint.green, items: labels(PERMISSIONS.filter((p) => can(m, p))) },
        { title: `${m.name} cannot`, color: 'error.main', fill: tint.pink, items: labels(PERMISSIONS.filter((p) => !can(m, p))) },
      ],
      facts: [
        `${m.email}, external, ${m.role} role. This project only.`,
        `Access ends automatically on ${end.when}, even if ${m.name} is signed in then.`,
        `The date counts from today, not from when ${m.name} accepts.`,
        `You get a reminder on ${end.reminder}. Access never renews by itself.`,
        `Work and comments stay. Open tasks go to: ${m.handover}.`,
      ],
      typed: false,
    };
  }

  const m = members.find((x) => x.id === change.id)!;
  const otherAdmins = members.filter((x) => x.id !== m.id && x.role === 'Admin').map((x) => x.name);
  const next = change.kind === 'role' ? { ...m, role: change.role } : null;
  const gains = labels(PERMISSIONS.filter((p) => next && !can(m, p) && can(next, p)));
  const loses = labels(PERMISSIONS.filter((p) => can(m, p) && !(next && can(next, p))));
  const touchesAdmin = m.role === 'Admin' || next?.role === 'Admin';
  const facts: string[] = [];

  if (touchesAdmin) {
    const after = next?.role === 'Admin' ? [...otherAdmins, m.name] : otherAdmins;
    facts.push(`Admins after this change: ${after.join(', ')}.`);
    if (after.length === 1) facts.push('There will be only one admin. Consider naming a second one so the project is covered.');
  }
  // Easy to miss: sensitive things the person can still do after losing admin.
  const keeps = PERMISSIONS.filter((p) => (p.id === 'invite' || p.id === 'seeMoney') && next && can(m, p) && can(next, p));
  if (m.role === 'Admin' && keeps.length) facts.push(`${m.name} keeps: ${labels(keeps).join(' and ').toLowerCase()}.`);
  if (next?.role === 'Admin') facts.push(`${m.name} will be able to invite, change and remove people, including other admins.`);
  if (next && m.removed?.length) facts.push(`Permissions switched off for ${m.name} stay off. A role change never turns them back on.`);
  if (next && m.expires) facts.push(`The end date does not change: ${m.expires}.`);
  if (!next) facts.push(m.pending ? 'The invitation link stops working.' : `${m.name} loses access immediately. Work and comments stay. Open tasks become unassigned.`);
  if (m.name === UNKNOWN.invitedBy && status !== 'revoked')
    facts.push(`This does not cancel the pending invitation ${m.name} sent to ${UNKNOWN.email}. Revoke it separately.`);
  facts.push(`${m.name} is told about the change, and it is recorded in the activity log.`);
  facts.push(
    next
      ? `Applies to ${PROJECT} only, straight away. The role can be changed back.`
      : `Applies to ${PROJECT} only. To undo it you must invite ${m.name} again.`,
  );

  return {
    person: m,
    title: next ? `Change ${m.name} from ${m.role} to ${next.role}` : `Remove ${m.name} from ${PROJECT}`,
    doneTitle: next ? `${m.name} is now ${aRole(next.role)}` : `${m.name} was removed`,
    button: next ? 'Change role' : `Remove ${m.name}`,
    lists: [
      { title: `${m.name} gains`, color: 'success.main', fill: tint.green, items: gains },
      { title: `${m.name} loses`, color: 'error.main', fill: tint.pink, items: loses },
    ],
    facts,
    // Changes to who is in charge ask for the name to be typed.
    typed: touchesAdmin,
  };
}

// Frame 3: check the consequences, then confirm. The same page then shows the result.
function ReviewPage({ change, members, status, done, onConfirm, onBack, onMembers }: Props) {
  const [typedName, setTypedName] = useState('');
  const d = describe(change, members, status);
  const blocked = d.typed && typedName.trim().toLowerCase() !== d.person.name.toLowerCase();

  return (
    <Box sx={{ maxWidth: 820 }}>
      <Typography variant="h2" sx={{ mb: 2 }}>{done ? d.doneTitle : d.title}</Typography>

      {done && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {change.kind === 'invite'
            ? `${d.person.name} shows as “Not accepted yet” until the invitation is opened.`
            : 'Saved and recorded in the activity log.'}
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
        {d.lists.map((l) => (
          <Points key={l.title} {...l} />
        ))}
      </Box>
      <Points title="What this means" items={d.facts} />

      {done && status === 'pending' && (
        <Alert severity="warning" sx={{ mt: 2 }}>The workspace invitation to {UNKNOWN.email} is still waiting for you to check it.</Alert>
      )}

      {!done && d.typed && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>This affects who is in charge. Type <b>{d.person.name}</b> to confirm.</Typography>
          <TextField label="Name" value={typedName} onChange={(e) => setTypedName(e.target.value)} />
        </Box>
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 3 }}>
        {done ? (
          <Button variant="contained" onClick={onMembers}>Back to members</Button>
        ) : (
          <>
            <Button variant="contained" color={change.kind === 'remove' ? 'error' : 'primary'} disabled={blocked} onClick={onConfirm}>{d.button}</Button>
            <Button onClick={onBack}>{change.kind === 'invite' ? 'Back to edit' : 'Cancel'}</Button>
          </>
        )}
      </Box>
    </Box>
  );
}

export default ReviewPage;
