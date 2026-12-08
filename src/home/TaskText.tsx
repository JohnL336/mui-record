import Box from '@mui/material/Box';
import Table from'@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import type { Part } from './taskList';

const HEADINGS = ['Scenario', 'Your task', 'Deliverable'];

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'bullets' | 'numbers'; items: string[] }
  | { kind: 'table'; rows: string[][] };

// Turns the pasted task wording into headings, lists and tables without changing any words.
function toBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let open = false;

  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) {
      open = false;
      continue;
    }
    const last = open ? blocks[blocks.length - 1] : undefined;
    const bullet = line.match(/^[*•-]\s+(.*)$/);
    const number = line.match(/^\d+\.\s+(.*)$/);

    if (HEADINGS.includes(line)) {
      blocks.push({ kind: 'heading', text: line });
      open = false;
      continue;
    }
    if (raw.includes('\t')) {
      const row = line.split('\t');
      if (last?.kind === 'table') last.rows.push(row);
      else blocks.push({ kind: 'table', rows: [row] });
    } else if (bullet || number) {
      const kind = bullet ? 'bullets' : 'numbers';
      const item = (bullet ?? number)![1];
      const previous = blocks[blocks.length - 1];
      // A blank line between two list items still means one list.
      if (previous?.kind === kind) previous.items.push(item);
      else blocks.push({ kind, items: [item] });
    } else {
      blocks.push({ kind: 'text', text: line });
    }
    open = true;
  }
  return blocks;
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, index) => {
    if (block.kind === 'heading') {
      return (
        <Typography key={index} variant="h6" component="h2" sx={{ mt: index ? 3 : 0, mb: 1 }}>
          {block.text}
        </Typography>
      );
    }
    if (block.kind === 'text') {
      return (
        <Typography key={index} sx={{ mb: 1, overflowWrap: 'anywhere' }}>
          {block.text}
        </Typography>
      );
    }
    if (block.kind === 'table') {
      const [head, ...rows] = block.rows;
      return (
        <TableContainer key={index} sx={{ my: 1.5 }}>
          <Table size="small" sx={{ '& .MuiTableCell-root': { px: { xs: 0.75, sm: 2 } } }}>
            <TableHead>
              <TableRow>
                {head.map((cell) => (
                  <TableCell key={cell} sx={{ fontWeight: 600 }}>{cell}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, r) => (
                <TableRow key={r}>
                  {row.map((cell, c) => (
                    <TableCell key={c}>{cell}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      );
    }
    return (
      <Box key={index} component={block.kind === 'numbers' ? 'ol' : 'ul'} sx={{ my: 1, pl: 3 }}>
        {block.items.map((item, i) => (
          <Typography key={i} component="li" sx={{ mb: 0.75, whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>
            {item}
          </Typography>
        ))}
      </Box>
    );
  });
}

export default function TaskText({ part }: { part: Part }) {
  return (
    <Box>
      <Blocks blocks={toBlocks(part.text)} />
    </Box>
  );
}
