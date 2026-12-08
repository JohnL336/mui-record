import { Fragment } from 'react';
import Checkbox from '@mui/material/Checkbox';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { GROUPS, PERMISSIONS, ROLES } from './data';
import GroupRow from './tableParts';

// What each role can do. Read only: these ticks are locked.
function RoleTable() {
  return (
    <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: '16px', bgcolor: 'background.paper' }}>
      <Table size="small" aria-label="What each role can do" sx={{ '& td, & th': { px: { xs: 0.75, sm: 2 } } }}>
        <TableHead>
          <TableRow>
            <TableCell>Permission</TableCell>
            {ROLES.map((r) => (
              <TableCell key={r} align="center">{r}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {GROUPS.map((group) => (
            <Fragment key={group}>
              <GroupRow title={group} columns={4} />
              {PERMISSIONS.filter((p) => p.group === group).map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{p.label}</Typography>
                    <Typography variant="caption" component="p" sx={{ color: 'text.secondary' }}>
                      {p.description}
                      {p.neverExternal && ' Never for external people.'}
                    </Typography>
                  </TableCell>
                  {ROLES.map((r) => (
                    <TableCell key={r} align="center">
                      <Checkbox
                        disabled
                        size="small"
                        checked={p.roles.includes(r)}
                        slotProps={{ input: { 'aria-label': `${r}: ${p.label}` } }}
                        sx={{ p: 0.25, '&.Mui-checked.Mui-disabled': { color: 'primary.main', opacity: 0.5 } }}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </Fragment>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default RoleTable;
