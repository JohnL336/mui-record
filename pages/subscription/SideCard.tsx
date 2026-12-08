import type { ReactNode } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';

// A tinted card for the right-hand panel. On narrow screens that panel is tinted, so the card turns white.
function SideCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <Card component="section" sx={{ bgcolor: { xs: 'background.paper', lg: 'grey.50' } }}>
      <CardContent>
        {title && (
          <Typography variant="h3" component="h2" sx={{ mb: 1.5 }}>
            {title}
          </Typography>
        )}
        {children}
      </CardContent>
    </Card>
  );
}

export default SideCard;
