import { PlaceRecord } from '../types';

/**
 * Fictional sample businesses for Place2Sheet Demo Mode.
 * Clearly labeled with isDemo: true and "(Demo Sample)" so fictional data is never
 * misrepresented as real Google Maps listings.
 */
export const DEMO_PLACES: PlaceRecord[] = [
  // Koramangala Cafés
  {
    id: 'demo_kor_cafe_01',
    name: 'Araku Craft Roastery (Demo Sample)',
    category: 'Cafe',
    primaryType: 'cafe',
    address: '80 Feet Road, 4th Block, Koramangala, Bengaluru 560034',
    lat: 12.9344,
    lng: 77.6266,
    rating: 4.8,
    userRatingCount: 642,
    phone: '+91 80 4120 8801',
    website: 'https://demo-arakucraft.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  {
    id: 'demo_kor_cafe_02',
    name: 'Monsoon Bean Atelier (Demo Sample)',
    category: 'Cafe',
    primaryType: 'cafe',
    address: '100 Feet Road, 5th Block, Koramangala, Bengaluru 560095',
    lat: 12.9331,
    lng: 77.6212,
    rating: 4.6,
    userRatingCount: 418,
    phone: '+91 80 4120 8802',
    website: 'https://demo-monsoonbean.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  {
    id: 'demo_kor_cafe_03',
    name: 'Banyan Courtyard Brews (Demo Sample)',
    category: 'Cafe',
    primaryType: 'cafe',
    address: '17th Main, 6th Block, Koramangala, Bengaluru 560095',
    lat: 12.9378,
    lng: 77.6281,
    rating: 4.5,
    userRatingCount: 289,
    phone: '+91 80 4120 8803',
    website: 'https://demo-banyanbrews.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_INEXPENSIVE',
    isDemo: true,
  },
  {
    id: 'demo_kor_cafe_04',
    name: 'Verve Pour-Over Studio (Demo Sample)',
    category: 'Cafe',
    primaryType: 'cafe',
    address: '1st A Cross, 7th Block, Koramangala, Bengaluru 560095',
    lat: 12.9362,
    lng: 77.6158,
    rating: 4.3,
    userRatingCount: 174,
    phone: null,
    website: 'https://demo-vervepourover.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  // Koramangala Vegetarian & Specialty Restaurants
  {
    id: 'demo_kor_rest_01',
    name: 'Sattva Botanical Kitchen (Demo Sample)',
    category: 'Vegetarian Restaurant',
    primaryType: 'restaurant',
    address: '100 Feet Road, 4th Block, Koramangala, Bengaluru 560034',
    lat: 12.9389,
    lng: 77.6261,
    rating: 4.7,
    userRatingCount: 910,
    phone: '+91 80 4120 9101',
    website: 'https://demo-sattvakitchen.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  {
    id: 'demo_kor_rest_02',
    name: 'Dakshin Leaf Heritage Dining (Demo Sample)',
    category: 'Vegetarian Restaurant',
    primaryType: 'restaurant',
    address: '80 Feet Road, 6th Block, Koramangala, Bengaluru 560095',
    lat: 12.9399,
    lng: 77.6228,
    rating: 4.6,
    userRatingCount: 735,
    phone: '+91 80 4120 9102',
    website: 'https://demo-dakshinleaf.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_INEXPENSIVE',
    isDemo: true,
  },
  {
    id: 'demo_kor_rest_03',
    name: 'Millets & Hearth Bistro (Demo Sample)',
    category: 'Vegetarian Restaurant',
    primaryType: 'restaurant',
    address: 'Jyoti Nivas College Road, 5th Block, Koramangala, Bengaluru 560095',
    lat: 12.9325,
    lng: 77.6194,
    rating: 4.4,
    userRatingCount: 382,
    phone: '+91 80 4120 9103',
    website: null,
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  // Koramangala & Whitefield Gyms
  {
    id: 'demo_kor_gym_01',
    name: 'Apex Performance Athletics (Demo Sample)',
    category: 'Gym & Fitness',
    primaryType: 'gym',
    address: '80 Feet Road, 3rd Block, Koramangala, Bengaluru 560034',
    lat: 12.9298,
    lng: 77.6305,
    rating: 4.7,
    userRatingCount: 512,
    phone: '+91 80 4120 7701',
    website: 'https://demo-apexathletics.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_EXPENSIVE',
    isDemo: true,
  },
  {
    id: 'demo_whi_gym_02',
    name: 'IronPulse Strength Lab (Demo Sample)',
    category: 'Gym & Fitness',
    primaryType: 'gym',
    address: 'ITPL Main Road, Whitefield, Bengaluru 560066',
    lat: 12.9845,
    lng: 77.7361,
    rating: 4.8,
    userRatingCount: 620,
    phone: '+91 80 4120 7702',
    website: 'https://demo-ironpulselab.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  {
    id: 'demo_whi_gym_03',
    name: 'Kinetics Conditioning Club (Demo Sample)',
    category: 'Gym & Fitness',
    primaryType: 'gym',
    address: 'Varthur Road, Siddapura, Whitefield, Bengaluru 560066',
    lat: 12.9612,
    lng: 77.7489,
    rating: 4.5,
    userRatingCount: 294,
    phone: '+91 80 4120 7703',
    website: 'https://demo-kineticsclub.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  // Clinics & Hospitals
  {
    id: 'demo_kor_clinic_01',
    name: 'Prana Specialty Polyclinic (Demo Sample)',
    category: 'Medical Clinic',
    primaryType: 'hospital',
    address: '1st Main, 7th Block, Koramangala, Bengaluru 560095',
    lat: 12.9359,
    lng: 77.6139,
    rating: 4.6,
    userRatingCount: 340,
    phone: '+91 80 4120 6601',
    website: 'https://demo-pranaclinic.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  {
    id: 'demo_ec_hosp_02',
    name: 'Horizon Care Medical Center (Demo Sample)',
    category: 'Hospital',
    primaryType: 'hospital',
    address: 'Hosur Road, Phase 1, Electronic City, Bengaluru 560100',
    lat: 12.8484,
    lng: 77.6648,
    rating: 4.5,
    userRatingCount: 815,
    phone: '+91 80 4120 6602',
    website: 'https://demo-horizoncare.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  // Co-working Spaces
  {
    id: 'demo_kor_cowork_01',
    name: 'Gridline Commons Workspace (Demo Sample)',
    category: 'Co-working Space',
    primaryType: 'coworking_space',
    address: '100 Feet Road, 3rd Block, Koramangala, Bengaluru 560034',
    lat: 12.9312,
    lng: 77.6289,
    rating: 4.8,
    userRatingCount: 490,
    phone: '+91 80 4120 5501',
    website: 'https://demo-gridlinecommons.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_EXPENSIVE',
    isDemo: true,
  },
  {
    id: 'demo_ind_cafe_01',
    name: 'Copper & Crema Roasters (Demo Sample)',
    category: 'Cafe',
    primaryType: 'cafe',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    lat: 12.9789,
    lng: 77.6409,
    rating: 4.7,
    userRatingCount: 780,
    phone: '+91 80 4120 4401',
    website: 'https://demo-coppercrema.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
  {
    id: 'demo_ind_cafe_02',
    name: 'Canopy Filter House (Demo Sample)',
    category: 'Cafe',
    primaryType: 'cafe',
    address: '12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru 560038',
    lat: 12.9718,
    lng: 77.6382,
    rating: 4.6,
    userRatingCount: 530,
    phone: '+91 80 4120 4402',
    website: 'https://demo-canopyfilter.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_INEXPENSIVE',
    isDemo: true,
  },
  {
    id: 'demo_ec_auto_01',
    name: 'TorqueCraft Precision Auto Care (Demo Sample)',
    category: 'Automobile Service Center',
    primaryType: 'car_repair',
    address: 'Neeladri Road, Phase 1, Electronic City, Bengaluru 560100',
    lat: 12.8421,
    lng: 77.6579,
    rating: 4.6,
    userRatingCount: 412,
    phone: '+91 80 4120 3301',
    website: 'https://demo-torquecraft.example.com',
    businessStatus: 'OPERATIONAL',
    googleMapsUri: 'https://www.google.com/maps',
    priceLevel: 'PRICE_LEVEL_MODERATE',
    isDemo: true,
  },
];

export function filterDemoPlaces(params: {
  query: string;
  location: string;
  minRating: number;
  category: string;
}): PlaceRecord[] {
  const lowerQuery = (params.query || '').toLowerCase();
  const lowerLoc = (params.location || '').toLowerCase();
  const lowerCat = (params.category || '').toLowerCase();

  let filtered = DEMO_PLACES.filter((place) => {
    if (params.minRating > 0 && (place.rating || 0) < params.minRating) {
      return false;
    }
    const matchesLoc =
      !lowerLoc ||
      lowerLoc.includes('bengaluru') ||
      lowerLoc.includes('bangalore') ||
      place.address.toLowerCase().includes(lowerLoc.split(',')[0].trim());

    const matchesCategoryOrQuery =
      !lowerQuery ||
      place.primaryType.toLowerCase().includes(lowerCat) ||
      place.category.toLowerCase().includes(lowerCat) ||
      place.category.toLowerCase().includes(lowerQuery) ||
      place.name.toLowerCase().includes(lowerQuery) ||
      (lowerQuery.includes('cafe') && place.primaryType === 'cafe') ||
      (lowerQuery.includes('café') && place.primaryType === 'cafe') ||
      (lowerQuery.includes('coffee') && place.primaryType === 'cafe') ||
      (lowerQuery.includes('restaurant') && place.primaryType === 'restaurant') ||
      (lowerQuery.includes('vegetarian') && place.primaryType === 'restaurant') ||
      (lowerQuery.includes('gym') && place.primaryType === 'gym') ||
      (lowerQuery.includes('hospital') && place.primaryType === 'hospital') ||
      (lowerQuery.includes('clinic') && place.primaryType === 'hospital') ||
      (lowerQuery.includes('auto') && place.primaryType === 'car_repair') ||
      (lowerQuery.includes('cowork') && place.primaryType === 'coworking_space');

    return matchesLoc && matchesCategoryOrQuery;
  });

  // If combination is too narrow for demo, return all demo items matching at least rating
  if (filtered.length === 0) {
    filtered = DEMO_PLACES.filter((p) => (params.minRating > 0 ? (p.rating || 0) >= params.minRating : true));
  }

  return filtered;
}
