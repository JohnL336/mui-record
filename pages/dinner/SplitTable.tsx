import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { billLine, type BillDetails } from './billDetails';
import { money, people, type Split, type TipPayer } from './split';

const owesStyle = { fontSize: 20, fontWeight: 700 };
const totalStyle = { fontSize: 20, fontWeight: 700, py: 2, borderBottom: 0 };

// The table, total and note. Used both on the page and in the review popup.
function SplitTable({ split, payer, details }: { split: Split | null; payer: TipPayer; details: BillDetails }) {
  const tipNote = payer === 'Split equally' ? 'The tip is split equally.' : `${payer} covers the full tip.`;
  // Everyone except the person who paid sends them their share.
  const paybacks = split?.rows.filter((row) => row.name !== details.paidBy && row.owes > 0) ?? [];

  return (
    <Box>
      <Typography sx={{ px: 1, fontWeight: 700 }}>{billLine(details)}</Typography>
      <Typography variant="body2" sx={{ px: 1, mb: 1, color: 'text.secondary' }}>
        {details.paidBy} paid the restaurant.
      </Typography>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Person</TableCell>
            <TableCell align="right">Bill share</TableCell>
            <TableCell align="right">Tip</TableCell>
            <TableCell align="right">Owes</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {people.map((name, index) => (
            <TableRow key={name}>
              <TableCell component="th" scope="row" sx={{ fontWeight: 500 }}>
                {name}
              </TableCell>
              <TableCell align="right">{money(split?.rows[index].bill)}</TableCell>
              <TableCell align="right">{money(split?.rows[index].tip)}</TableCell>
              <TableCell align="right" sx={owesStyle}>
                {money(split?.rows[index].owes)}
              </TableCell>
            </TableRow>
          ))}
          <TableRow>
            <TableCell component="th" scope="row" colSpan={3} sx={totalStyle}>
              Total
            </TableCell>
            <TableCell align="right" sx={totalStyle}>
              {money(split?.total)}
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
      <Typography variant="body2" sx={{ px: 1, color: 'text.secondary' }}>
        Bill {money(split?.bill)} + tip {money(split?.tip)}. {tipNote}
      </Typography>
      {paybacks.length > 0 && (
        <Typography variant="body2" sx={{ px: 1, mt: 1, fontWeight: 700 }}>
          To pay back: {paybacks.map((row) => `${row.name} pays ${details.paidBy} ${money(row.owes)}`).join(' · ')}
        </Typography>
      )}
    </Box>
  );
}

export default SplitTable;
