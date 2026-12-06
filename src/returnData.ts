// Invented practice data.
export type ItemId = 'jacket' | 'sneakers';

export const items: { id: ItemId; name: string; size: string; price: string }[] = [
  { id: 'jacket', name: 'Jacket', size: 'L', price: '$80.00' },
  { id: 'sneakers', name: 'Sneakers', size: '9', price: '$65.00' },
];

export const reasons = ['Too large', 'Too small', 'Not as described', 'Damaged', 'Changed my mind'];

// For example "Jacket, size L".
export function itemLabel(item: (typeof items)[number]) {
  return `${item.name}, size ${item.size}`;
}
