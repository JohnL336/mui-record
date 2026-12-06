// Invented practice data.
export interface Library {
  name: string;
  address: string;
}

export interface ReadyBook {
  title: string;
  status: 'due' | 'ready';
  library: Library;
  deadline: string;
}

export const readyBooks: ReadyBook[] = [
  {
    title: 'The Hobbit',
    status: 'due',
    library: { name: 'Central Library', address: '1 Market Square' },
    deadline: 'Tomorrow, Friday, 6 p.m.',
  },
  {
    title: 'The Secret Garden',
    status: 'ready',
    library: { name: 'West Branch', address: '48 West Road' },
    deadline: 'Monday, 5 p.m.',
  },
];
