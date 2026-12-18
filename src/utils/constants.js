export const APP_NAME = 'CampusFind';
export const UNIVERSITY_NAME = 'Campus University';

export const CATEGORIES = [
  'Electronics',
  'Bags & Wallets',
  'ID Cards & Documents',
  'Books & Stationery',
  'Accessories',
  'Keys',
  'Bottles',
  'Clothing',
  'Other',
];

export const LOCATIONS = [
  'Central Library',
  'Main Cafeteria',
  'Academic Block A',
  'Academic Block B',
  'Parking Area',
  'Student Centre',
  'Sports Complex',
  'Auditorium',
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name-az', label: 'Name: A to Z' },
  { value: 'name-za', label: 'Name: Z to A' },
];

export const FOUND_AVAILABILITY_OPTIONS = [
  { value: 'all', label: 'All availability' },
  { value: 'available', label: 'Available to claim' },
  { value: 'pending', label: 'Claim under review' },
  { value: 'returned', label: 'Returned to owner' },
];

export const CLAIM_STATUS_FILTERS = ['all', 'pending', 'approved', 'rejected'];

export const MAX_IMAGE_MB = 2;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
