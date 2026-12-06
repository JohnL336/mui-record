import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';

export type BookStatus = 'due' | 'ready' | 'hold';

const statusStyles = {
  due: { chip: 'Ready · due first', color: 'dueChip', border: '2px solid', borderColor: 'library.dueBorder' },
  ready: { chip: 'Ready for pickup', color: 'readyChip', border: '1px solid', borderColor: 'divider' },
  hold: { chip: 'On hold: not ready', color: 'holdChip', border: '1px dashed', borderColor: 'library.waitingBorder' },
} as const;

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <Typography variant="caption" component="div" color="text.secondary">
        {label}
      </Typography>
      <Typography sx={{ fontWeight: 700 }}>{value}</Typography>
    </div>
  );
}

interface BookCardProps {
  title: string;
  status: BookStatus;
  library: string;
  dateLabel: string;
  date: string;
  action: ReactNode;
}

function BookCard({ title, status, library, dateLabel, date, action }: BookCardProps) {
  const style = statusStyles[status];

  return (
    <Card
      sx={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr 200px',
        columnGap: 2,
        alignItems: 'center',
        py: '20px',
        px: '24px',
        border: style.border,
        borderColor: style.borderColor,
      }}
    >
      <Box>
        <Typography variant="h3">{title}</Typography>
        <Chip
          label={style.chip}
          sx={{ mt: 1, display: 'inline-flex', bgcolor: `library.${style.color}Bg`, color: `library.${style.color}Text` }}
        />
      </Box>
      <Field label="Pick up from" value={library} />
      <Field label={dateLabel} value={date} />
      <div>{action}</div>
    </Card>
  );
}

export default BookCard;
