import Box from '@mui/material/Box';

// A repeating pattern copied from the design. It holds no information and cannot be scanned.
const size = 21;
const squares = Array.from({ length: size * size }, (_, i) => {
  const x = i % size;
  const row = Math.floor(i / size) % 5;
  if (row === 0 || row === 1) return x % 5 === 0 || x % 5 === 3;
  if (row === 2 || row === 4) return x % 5 === 1 || x % 5 === 2;
  return false;
});

function SampleCode() {
  return (
    <Box sx={{ width: 220, height: 220, mb: '7px' }}>
      <svg width="220" height="220" viewBox="0 0 220 220" role="img" aria-label="Sample placeholder, not a real code">
        {squares.map((filled, i) =>
          filled ? (
            <rect key={i} x={((i % size) * 220) / size} y={(Math.floor(i / size) * 220) / size} width={220 / size} height={220 / size} fill="#212121" />
          ) : null,
        )}
        <rect x="58" y="95" width="104" height="36" fill="#ffffff" />
        <text x="110" y="117" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="21" fontWeight="700" fill="#212121">
          SAMPLE
        </text>
      </svg>
    </Box>
  );
}

export default SampleCode;
