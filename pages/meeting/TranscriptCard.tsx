import { useState } from 'react';
import LockIcon from '@mui/icons-material/Lock';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { personName, transcript } from './meetingData';

// Wraps every match of the search words in a highlight.
function highlight(text: string, query: string) {
  if (!query) return text;
  const safe = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.split(new RegExp(`(${safe})`, 'gi')).map((part, index) =>
    index % 2 === 1 ? (
      <Box component="mark" key={index} sx={{ bgcolor: '#ffe58a' }}>
        {part}
      </Box>
    ) : (
      part
    ),
  );
}

function TranscriptCard() {
  const [query, setQuery] = useState('');
  const words = query.trim();
  const matches = transcript.filter((l) => `${personName(l.speaker)} ${l.text}`.toLowerCase().includes(words.toLowerCase()));

  return (
    <Box component="section" aria-labelledby="transcript-title">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <Typography variant="h2" id="transcript-title">
          Transcript
        </Typography>
        <Chip size="small" icon={<LockIcon />} label="Internal only" />
      </Box>
      <TextField
        fullWidth
        size="small"
        placeholder="Search the transcript"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        slotProps={{
          htmlInput: { 'aria-label': 'Search the transcript' },
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          },
        }}
      />
      <Typography variant="caption" component="p" role="status" sx={{ color: 'text.secondary', my: 1 }}>
        {words ? `Matching lines: ${matches.length}` : 'AI transcription · shortened sample'}
      </Typography>
      <Box tabIndex={0} role="region" aria-label="Transcript lines" sx={{ maxHeight: 320, overflowY: 'auto', pr: 1 }}>
        {matches.map((l) => (
          <Box key={l.time} sx={{ mb: 1.5 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {l.time} · {personName(l.speaker)}
            </Typography>
            <Typography variant="body2">{highlight(l.text, words)}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default TranscriptCard;
