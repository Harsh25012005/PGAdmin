export interface PGFormData {
  // Basic Information
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  
  // Building Details
  totalFloors: number;
  totalRooms: number;
  propertyType: 'boys' | 'girls' | 'coed';
  builtUpArea?: number;
  
  // Amenities
  amenities: string[];
  additionalAmenities?: string;
  furnishingStatus: 'fully-furnished' | 'semi-furnished' | 'unfurnished';
  
  // Contact Details
  managerName: string;
  contactPhone: string;
  email: string;
  monthlyRentRange?: string;
}

export const AVAILABLE_AMENITIES = [
  { id: 'wifi', label: 'WiFi' },
  { id: 'ac', label: 'Air Conditioning' },
  { id: 'parking', label: 'Parking' },
  { id: 'laundry', label: 'Laundry' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'security', label: '24/7 Security' },
  { id: 'power-backup', label: 'Power Backup' },
  { id: 'gym', label: 'Gym' },
  { id: 'common-area', label: 'Common Area' }
];

export const PROPERTY_TYPES = [
  { value: 'boys', label: 'Boys PG' },
  { value: 'girls', label: 'Girls PG' },
  { value: 'coed', label: 'Co-ed PG' }
];

export const FURNISHING_STATUS = [
  { value: 'fully-furnished', label: 'Fully Furnished' },
  { value: 'semi-furnished', label: 'Semi Furnished' },
  { value: 'unfurnished', label: 'Unfurnished' }
];