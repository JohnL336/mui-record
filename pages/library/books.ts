// Invented practice data.
export interface Library {
  name: string;
  address: string;
  hours: string;
}

export interface ReadyBook {
  title: string;
  author: string;
  reservation: string;
  status: 'due' | 'ready';
  library: Library;
  deadline: string;
}

export const today = 'Thursday 10 December 2026';
export const cardNumber = 'Card ending 4821';

export const readyBooks: ReadyBook[] = [
  {
    title: 'The Hobbit',
    author: 'J. R. R. Tolkien',
    reservation: 'R-20418',
    status: 'due',
    library: { name: 'Central Library', address: '1 Market Square', hours: 'Friday 9 a.m. to 6 p.m.' },
    deadline: 'Tomorrow, Friday 11 December, 6 p.m.',
  },
  {
    title: 'The Secret Garden',
    author: 'Frances Hodgson Burnett',
    reservation: 'R-20433',
    status: 'ready',
    library: { name: 'West Branch', address: '48 West Road', hours: 'Monday 10 a.m. to 5 p.m.' },
    deadline: 'Monday 14 December, 5 p.m.',
  },
];

export const waitingBook = {
  title: 'A Wrinkle in Time',
  author: 'Madeleine L’Engle',
  reservation: 'R-20517',
  reserved: '1 December',
  queue: 'You are number 2 in the queue',
};
