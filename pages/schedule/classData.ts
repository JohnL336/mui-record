// All the data for the Thursday schedule page lives in this file.

export const studioName = 'Northside Fitness Studio'; // INVENTED name

export const memberName = 'Jamie';

export type StudioClass = {
  id: string;
  name: string;
  time: string;
  spotsLeft: number;
  waitlistAvailable: boolean;

  // Saved for later. These are not shown on the page yet.
  duration: string;
  instructor: string;
  studioLocation: string;
  level: string;
  cancellationPolicy: string;
};

export const thursdayClasses: StudioClass[] = [
  {
    id: 'pilates-1800',
    name: 'Pilates',
    time: '6:00 p.m.',
    spotsLeft: 0,
    waitlistAvailable: true,

    // INVENTED values, for use later in the exercise:
    duration: '50 minutes',
    instructor: 'Priya Raman',
    studioLocation: 'Studio 2, first floor',
    level: 'All levels',
    cancellationPolicy: 'Free cancellation up to 12 hours before class.',
  },
  {
    id: 'yoga-1830',
    name: 'Yoga',
    time: '6:30 p.m.',
    spotsLeft: 2,
    waitlistAvailable: false,

    // INVENTED values, for use later in the exercise:
    duration: '60 minutes',
    instructor: 'Marcus Lee',
    studioLocation: 'Studio 1, ground floor',
    level: 'Beginner',
    cancellationPolicy: 'Free cancellation up to 12 hours before class.',
  },
];
