// The colour and icon of each category. The name is always written next to them.
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded';
import DirectionsBusRoundedIcon from '@mui/icons-material/DirectionsBusRounded';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import ShoppingBasketRoundedIcon from '@mui/icons-material/ShoppingBasketRounded';
import TheaterComedyRoundedIcon from '@mui/icons-material/TheaterComedyRounded';
import type { CategoryId } from './data';

export const LOOK: Record<CategoryId, { color: string; Icon: typeof HomeRoundedIcon }> = {
  rent: { color: '#4b5272', Icon: HomeRoundedIcon },
  groceries: { color: '#7861cc', Icon: ShoppingBasketRoundedIcon },
  utilities: { color: '#2fb0d3', Icon: BoltRoundedIcon },
  transport: { color: '#c2a132', Icon: DirectionsBusRoundedIcon },
  entertainment: { color: '#f4836a', Icon: TheaterComedyRoundedIcon },
  other: { color: '#bd3f4c', Icon: CategoryRoundedIcon },
};
