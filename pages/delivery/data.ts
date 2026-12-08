// All the facts, rules and assumptions of the delivery page live in this file.

export const STORE = 'Brightcell Electronics'; // invented store name
export const ORDER = '#BC-48217'; // invented order number
export const HOME_ADDRESS = '14 Linden Row'; // invented street

export type ItemId = 'laptop' | 'mouse' | 'sleeve';
export type Item = { id: ItemId; name: string; price: number; delayed: boolean };

export const ITEMS: Item[] = [
  { id: 'laptop', name: 'Laptop', price: 1299, delayed: true },
  { id: 'mouse', name: 'Wireless mouse', price: 59, delayed: false },
  { id: 'sleeve', name: 'Laptop sleeve', price: 39, delayed: false },
];

export const euro = (n: number) => '€' + n.toLocaleString('en-GB');
export const names = (items: Item[]) => items.map((i) => i.name).join(', ');

// The pickup points are invented examples.
export const POINTS = [
  { id: 'lockers', name: 'Linden Row Parcel Lockers', address: '2 Linden Row' },
  { id: 'kiosk', name: 'Market Square Kiosk', address: '8 Market Square' },
  { id: 'desk', name: 'Station Pickup Desk', address: '1 Station Approach' },
];

export type Kind = 'together' | 'split' | 'address';
export type Address = { street: string; postcode: string; city: string };
export type Plan =
  | { kind: 'together' }
  | { kind: 'split'; point: string }
  | { kind: 'address'; address: Address };

// One parcel (or group of parcels) going to one place.
export type Shipment = {
  key: string;
  items: Item[];
  place: 'home' | 'pickup' | 'other';
  where: string;
  when: string;
  // 'bad' = Sophie cannot receive it, 'check' = something is not confirmed, 'ok' = works
  state: 'bad' | 'check' | 'ok';
  note: string;
};

const HOME = `Home, ${HOME_ADDRESS}`;

// Turns a plan into the list of deliveries. A null plan is the store's current plan.
export function shipments(plan: Plan | null, items: Item[]): Shipment[] {
  const laptop = items.filter((i) => i.id === 'laptop');
  const extras = items.filter((i) => i.id !== 'laptop');
  let list: Shipment[];

  if (!plan) {
    list = [
      { key: 'extras', items: extras, place: 'home', where: HOME, when: 'Wed 9 Dec', state: 'bad', note: 'You are away on 9 December.' },
      { key: 'laptop', items: laptop, place: 'home', where: HOME, when: 'Sat 12 Dec', state: 'bad', note: 'Delayed from 9 December. You are away on 12 December too.' },
    ];
  } else if (plan.kind === 'together') {
    list = [{ key: 'all', items, place: 'home', where: HOME, when: 'Mon 14 Dec', state: 'ok', note: 'You are back home.' }];
  } else if (plan.kind === 'split') {
    const point = POINTS.find((p) => p.id === plan.point);
    list = [
      {
        key: 'extras',
        items: extras,
        place: 'pickup',
        where: point ? `${point.name}, ${point.address}` : 'Pickup point (choose one)',
        when: 'From Wed 9 Dec*',
        state: 'check',
        note: 'You are back on 14 December. The store has not said how long the parcel is held.',
      },
      { key: 'laptop', items: laptop, place: 'home', where: HOME, when: 'Mon 14 Dec', state: 'ok', note: 'You are back home.' },
    ];
  } else {
    const { street, postcode, city } = plan.address;
    const typed = [street, postcode, city].map((s) => s.trim()).filter(Boolean).join(', ');
    list = [
      {
        key: 'all',
        items,
        place: 'other',
        where: typed || 'New address (fill it in)',
        when: 'Date not confirmed',
        state: 'check',
        note: 'The store has not said when items reach a new address. Someone must be able to receive them there.',
      },
    ];
  }
  return list.filter((s) => s.items.length > 0);
}

export const ASSUMPTIONS = [
  'Not stated by the store: whether delivering everything together on 14 December costs extra.',
  '* Assumed: accessories sent to a pickup point still arrive on 9 December.',
  'Not stated by the store: how long a pickup point holds parcels.',
  'Not stated by the store: when items arrive at a different address.',
  'Not stated by the store: how and when cancelled items are refunded.',
  'Assumed: a cancellation cannot be undone, and delivery can be changed again until items are sent out.',
  'Store, order number, street and pickup point names are invented examples.',
];

// What Sophie has picked but not yet confirmed.
export type Draft = { kind: Kind | ''; point: string; address: Address };
export const EMPTY_DRAFT: Draft = { kind: '', point: '', address: { street: '', postcode: '', city: '' } };
