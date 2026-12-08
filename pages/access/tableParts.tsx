import TableCell from '@mui/material/TableCell';
import TableRow from '@mui/material/TableRow';

// A grey heading line inside a permission table.
function GroupRow({ title, columns }: { title: string; columns: number }) {
  return (
    <TableRow sx={{ bgcolor: '#f1f5fa' }}>
      <TableCell colSpan={columns} component="th" sx={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase', color: 'text.secondary' }}>
        {title}
      </TableCell>
    </TableRow>
  );
}

export default GroupRow;
