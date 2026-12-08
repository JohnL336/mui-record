import { useEffect, useState } from 'react';
import AppShell from './AppShell';
import type { Section } from './AppShell';
import { ENDS, PROJECT, START_MEMBERS, UNKNOWN } from './data';
import type { Change, InviteStatus, Member, Role } from './data';
import { START_FORM } from './form';
import InvitePage from './InvitePage';
import OverviewPage from './OverviewPage';
import Panel from './Panel';
import ReviewPage from './ReviewPage';
import RoleTable from './RoleTable';
import Typography from '@mui/material/Typography';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/access/';
const here = () => window.location.search;

// key makes each new review start with an empty name box.
type Pending = { key: number; change: Change; before: Member[]; done: boolean };

function App() {
  const [address, setAddress] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [members, setMembers] = useState(START_MEMBERS);
  const [status, setStatus] = useState<InviteStatus>('pending');
  const [asked, setAsked] = useState(false);
  const [search, setSearchText] = useState('');
  const [form, setForm] = useState(START_FORM);
  const [pending, setPending] = useState<Pending | null>(null);
  const [log, setLog] = useState([`${UNKNOWN.invitedBy} invited ${UNKNOWN.email} to the workspace · 6 December, 23:14`]);

  const step = new URLSearchParams(address).get('step');
  // The review page needs a change to show; without one, show the members.
  const screen = step === 'invite' ? 'invite' : step === 'roles' ? 'roles' : step === 'review' && pending ? 'review' : 'overview';

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setAddress(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, pending?.done]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setAddress(query);
  }

  const record = (line: string) => setLog((old) => [`${line} · today`, ...old]);

  function review(change: Change) {
    setPending({ key: (pending?.key ?? 0) + 1, change, before: members, done: false });
    go('?step=review');
  }

  function confirm() {
    if (!pending || pending.done) return;
    const { change } = pending;
    if (change.kind === 'invite') {
      setMembers([...members, change.member]);
      record(`Chris invited ${change.member.name} to this project until ${change.member.expires}`);
      setForm({ ...START_FORM, name: '', email: '' });
    } else {
      const name = members.find((m) => m.id === change.id)!.name;
      if (change.kind === 'role') {
        setMembers(members.map((m) => (m.id === change.id ? { ...m, role: change.role } : m)));
        record(`Chris changed ${name}’s role to ${change.role}`);
      } else {
        setMembers(members.filter((m) => m.id !== change.id));
        record(`Chris removed ${name} from this project`);
      }
    }
    setPending({ ...pending, done: true });
  }

  function reviewInvite() {
    const email = form.email.trim().toLowerCase();
    review({
      kind: 'invite',
      member: {
        id: email,
        name: form.name.trim(),
        email,
        role: form.role,
        removed: form.removed,
        external: true,
        pending: true,
        expires: ENDS.find((e) => e.id === form.ends)!.when,
        handover: form.handover,
      },
    });
  }

  const heading = {
    overview: ['Manage who can do what', 'Members and access'],
    roles: ['What people inherit from their role', 'Role permissions'],
    invite: ['Temporary access for someone outside the agency', 'Invite contractor'],
    review: [pending?.done ? 'Done' : 'Nothing has changed yet', pending?.done ? 'Confirmation' : 'Review changes'],
  }[screen];
  const section: Section | null = screen === 'overview' ? 'members' : screen === 'review' ? null : screen;

  return (
    <AppShell
      section={section}
      subtitle={`${heading[0]} · ${PROJECT}`}
      title={heading[1]}
      search={screen === 'overview' ? search : undefined}
      onSearch={setSearchText}
      onGo={(next) => go(next === 'members' ? '' : `?step=${next}`)}
    >
      {screen === 'overview' && (
        <OverviewPage
          members={members}
          search={search}
          status={status}
          asked={asked}
          log={log}
          onStatus={(next) => {
            setStatus(next);
            record(next === 'revoked' ? `Chris revoked the invitation to ${UNKNOWN.email}` : `Chris marked the invitation to ${UNKNOWN.email} as recognised`);
          }}
          onAsk={() => {
            setAsked(true);
            record(`Chris asked Morgan about the invitation to ${UNKNOWN.email}`);
          }}
          onInvite={() => go('?step=invite')}
          onRole={(id: string, role: Role) => {
            if (members.find((m) => m.id === id)!.role !== role) review({ kind: 'role', id, role });
          }}
          onRemove={(id) => review({ kind: 'remove', id })}
        />
      )}
      {screen === 'roles' && (
        <Panel title="What each role can do">
          <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1.5 }}>
            People inherit these permissions from their role. The ticks are locked: to give someone more or less, change their role.
            External people can also have single permissions switched off.
          </Typography>
          <RoleTable />
        </Panel>
      )}
      {screen === 'invite' && (
        <InvitePage form={form} taken={members.map((m) => m.email)} onForm={setForm} onReview={reviewInvite} />
      )}
      {screen === 'review' && pending && (
        <ReviewPage
          key={pending.key}
          change={pending.change}
          members={pending.before}
          status={status}
          done={pending.done}
          onConfirm={confirm}
          onBack={() => go(pending.change.kind === 'invite' ? '?step=invite' : '')}
          onMembers={() => go('')}
        />
      )}
    </AppShell>
  );
}

export default App;
