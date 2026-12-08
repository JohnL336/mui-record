import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import HotelOutlinedIcon from '@mui/icons-material/HotelOutlined';
import LunchDiningOutlinedIcon from '@mui/icons-material/LunchDiningOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import TrainOutlinedIcon from '@mui/icons-material/TrainOutlined';
import Avatar from '@mui/material/Avatar';
import type { Expense } from './data';

const icons = {
  Hotel: HotelOutlinedIcon,
  Train: TrainOutlinedIcon,
  Taxi: DirectionsCarOutlinedIcon,
  Dinner: RestaurantOutlinedIcon,
  Lunch: LunchDiningOutlinedIcon,
};

// The small round picture of the kind of expense.
function TypeIcon({ type }: { type: Expense['type'] }) {
  const Icon = icons[type];
  return (
    <Avatar sx={{ width: 32, height: 32, bgcolor: 'grey.100', color: 'secondary.main' }} aria-hidden>
      <Icon sx={{ fontSize: 18 }} />
    </Avatar>
  );
}

export default TypeIcon;
