import Chip from '@mui/material/Chip';

// The small availability label. "warning" is the orange one for classes that are nearly full.
function SpotsChip({ label, warning = false }: { label: string; warning?: boolean }) {
  return (
    <Chip
      size="small"
      label={label}
      sx={{
        fontWeight: 500,
        width: 'fit-content',
        justifySelf: 'start',
        ...(warning && { bgcolor: '#fff3e0', color: '#8a4b00' }),
      }}
    />
  );
}

export default SpotsChip;
