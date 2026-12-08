import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import { clock, range } from './data';
import { Letter } from './parts';
import type { Bar, GanttRow } from './rows';

const FIRST = 9 * 60;

function pill({ color, look = 'solid' }: Bar) {
  if (look === 'waiting') return { bgcolor: '#fff', border: `2px dashed ${color}`, color: 'text.primary' };
  if (look === 'tentative')
    return { border: `2px solid ${color}`, color: 'text.primary', background: `repeating-linear-gradient(45deg, #fff 0 8px, ${color}33 8px 16px)` };
  return { bgcolor: color, color: color === '#f2b02c' ? '#14161c' : '#fff', boxShadow: `0 6px 14px ${color}55` };
}

// The day drawn left to right: one row per item, time along the top.
export function Gantt({ rows, last = 13 * 60, header }: { rows: GanttRow[]; last?: number; header?: ReactNode }) {
  const hours = Array.from({ length: (last - FIRST) / 60 + 1 }, (_, i) => FIRST + i * 60);
  const place = (start: number, end: number) => ({
    position: 'absolute' as const,
    left: `${((start - FIRST) / (last - FIRST)) * 100}%`,
    width: `${((end - start) / (last - FIRST)) * 100}%`,
  });
  // On a long day the pills are narrow, so they carry a shorter label.
  const long = last - FIRST > 5 * 60;
  const template = { display: 'grid', gridTemplateColumns: { xs: '36px minmax(0, 1fr)', sm: '196px minmax(0, 1fr)' }, columnGap: { xs: 1.5, sm: 2 } };

  return (
    <Box sx={{ bgcolor: '#f3f7fe', borderRadius: 3, p: { xs: 1, sm: 2 } }}>
      {header}
      <Box sx={{ overflowX: 'auto' }}>
        <Box sx={{ minWidth: { xs: long ? 440 : 0, sm: 540 }, pl: { xs: 0, sm: 2.5 }, pr: 2.5, pb: 1 }}>
          <Box sx={template}>
            <span />
            <Box sx={{ position: 'relative', height: 28 }}>
              {hours.map((h) => (
                <Typography key={h} variant="caption" sx={{ position: 'absolute', left: place(h, h).left, transform: 'translateX(-50%)', fontWeight: 700 }}>
                  {clock(h)}
                </Typography>
              ))}
            </Box>
          </Box>
          {rows.map((row) => (
            <Box key={row.key} sx={{ ...template, alignItems: 'stretch' }}>
              <Card sx={{ my: 0.75, display: 'flex', alignItems: 'center', gap: 1, p: { xs: 0, sm: 0.75 }, borderRadius: 999, minWidth: 0, bgcolor: { xs: 'transparent', sm: 'background.paper' }, boxShadow: { xs: 'none', sm: undefined } }} title={row.title}>
                <Letter letter={row.letter} color={row.color} size={34} />
                <Box sx={{ minWidth: 0, position: { xs: 'absolute', sm: 'static' }, clipPath: { xs: 'inset(50%)', sm: 'none' }, width: { xs: '1px', sm: 'auto' }, overflow: 'hidden', whiteSpace: { xs: 'nowrap', sm: 'normal' } }}>
                  <Typography variant="caption" component="p" sx={{ fontWeight: 700, lineHeight: 1.3 }}>{row.title}</Typography>
                  <Typography component="p" sx={{ fontSize: 10, color: 'text.secondary', lineHeight: 1.3 }}>{row.sub}</Typography>
                </Box>
              </Card>
              <Box sx={{ position: 'relative', minHeight: 56 }}>
                {hours.map((h) => (
                  <Box key={h} sx={{ position: 'absolute', top: 0, bottom: 0, left: place(h, h).left, borderLeft: 1, borderColor: '#dde3f0' }} />
                ))}
                {row.bars.map((bar) => (
                  <Box
                    key={bar.key}
                    title={bar.text === range(bar.start, bar.end) ? bar.text : `${bar.text} ${range(bar.start, bar.end)}`}
                    sx={{ ...place(bar.start, bar.end), top: 'calc(50% - 18px)', height: 36, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center', px: 0.25, overflow: 'hidden', ...pill(bar) }}
                  >
                    <Typography noWrap sx={{ fontSize: 11, fontWeight: 700 }}>
                      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>{long ? (bar.short ?? bar.text) : bar.text}</Box>
                      <Box component="span" sx={{ display: { sm: 'none' } }}>{bar.short ?? bar.text}</Box>
                    </Typography>
                  </Box>
                ))}
                {row.marks?.map((m, n) => (
                  <Box key={n} sx={{ ...place(m.start, m.end), bottom: 2, height: 5, borderRadius: 999, bgcolor: 'error.main' }} />
                ))}
              </Box>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
