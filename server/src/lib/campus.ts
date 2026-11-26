// Canonical GBU campus regions and building-to-region mapping.
// Single source of truth for the API, seed script, and startup sync.
// Building names are the stable unique identifiers already used in the database.

export const CAMPUS_REGIONS = [
  'Hostels',
  'Faculty Blocks',
  'Academic Buildings',
  'Administrative Buildings',
  'Library',
  'Sports Complex and Sports Grounds',
  'Auditorium',
  'Guest House',
  'Residential Areas',
  'VC/Faculty Residences',
  'Roads and Campus Infrastructure',
  'Gardens and Green Areas',
  'Cafeteria/Mess Areas',
  'Shopping/Commercial Areas',
  'Other University Facilities',
] as const

export type CampusRegion = (typeof CAMPUS_REGIONS)[number]

export interface CampusBuilding {
  name: string
  category: string
  region: CampusRegion
}

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  // Hostels
  { name: 'Sant Ravidas Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Sant Kabir Das Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Birsa Munda Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Ram Sharan Das Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Shri Narayan Guru Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Tulsidas Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Guru Ghasi Das Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Malik Mohammad Jaysi Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Munshi Premchand Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Raheem Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Maharshi Valmiki Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Shri Chhatrapati Shahu Ji Maharaj Boys Hostel', category: "Boys' Hostels", region: 'Hostels' },
  { name: 'Savitri Bai Phule Girls Hostel', category: "Girls' Hostels", region: 'Hostels' },
  { name: 'Rani Laxmi Bai Girls Hostel', category: "Girls' Hostels", region: 'Hostels' },
  { name: 'Ramabai Ambedkar Girls Hostel', category: "Girls' Hostels", region: 'Hostels' },
  { name: 'Mahamaya Girls Hostel', category: "Girls' Hostels", region: 'Hostels' },
  { name: 'Mahadevi Verma Girls Hostel', category: "Girls' Hostels", region: 'Hostels' },
  { name: 'Ismat Chughtai Girls Hostel', category: "Girls' Hostels", region: 'Hostels' },
  { name: 'Married Research Scholars Hostel', category: 'Research Scholar Accommodation', region: 'Hostels' },

  // Academic Buildings
  { name: 'School of Management', category: 'Academic Buildings', region: 'Academic Buildings' },
  { name: 'School of Biotechnology', category: 'Academic Buildings', region: 'Academic Buildings' },
  { name: 'School of Information & Communication Technology', category: 'Academic Buildings', region: 'Academic Buildings' },
  { name: 'School of Engineering', category: 'Academic Buildings', region: 'Academic Buildings' },
  { name: 'School of Humanities & Social Sciences', category: 'Academic Buildings', region: 'Academic Buildings' },
  { name: 'School of Vocational Studies & Applied Sciences', category: 'Academic Buildings', region: 'Academic Buildings' },
  { name: 'School of Law, Justice & Governance', category: 'Academic Buildings', region: 'Academic Buildings' },
  { name: 'School of Buddhist Studies & Civilization', category: 'Academic Buildings', region: 'Academic Buildings' },

  // Administrative Buildings
  { name: 'Administrative Building', category: 'Administration & Central Landmarks', region: 'Administrative Buildings' },
  { name: 'Central Computer Centre & Corporate Relations Cell', category: 'Administration & Central Landmarks', region: 'Administrative Buildings' },

  // Library
  { name: 'Bodhisattva Dr. Bhim Rao Ambedkar Library (Pustakalaya)', category: 'Administration & Central Landmarks', region: 'Library' },

  // Sports Complex and Sports Grounds
  { name: 'Eklavya Sports Complex', category: 'Sports, Utilities & Campus Amenities', region: 'Sports Complex and Sports Grounds' },

  // Auditorium
  { name: 'Manyawar Kanshi Ram Auditorium', category: 'Administration & Central Landmarks', region: 'Auditorium' },

  // Guest House
  { name: 'University Guest House & International Centre', category: 'Faculty & Staff Housing', region: 'Guest House' },

  // Residential Areas
  { name: 'Panchsheel Avasiya Parisar', category: 'Faculty & Staff Housing', region: 'Residential Areas' },

  // Shopping/Commercial Areas
  { name: 'Shopping Complex & Utility Centres', category: 'Sports, Utilities & Campus Amenities', region: 'Shopping/Commercial Areas' },
  { name: 'Punjab National Bank (PNB) Branch', category: 'Sports, Utilities & Campus Amenities', region: 'Shopping/Commercial Areas' },
  { name: 'India Post Office', category: 'Sports, Utilities & Campus Amenities', region: 'Shopping/Commercial Areas' },

  // Other University Facilities
  { name: 'Faculty and Staff Club', category: 'Faculty & Staff Housing', region: 'Other University Facilities' },
  { name: 'University Dispensary', category: 'Sports, Utilities & Campus Amenities', region: 'Other University Facilities' },
  { name: 'Mahatma Jyotiba Phule Vipassana Dhyaan Kendra', category: 'Administration & Central Landmarks', region: 'Other University Facilities' },
  { name: 'International Convention Centre', category: 'Administration & Central Landmarks', region: 'Other University Facilities' },
]

export function isCampusRegion(value: string): value is CampusRegion {
  return (CAMPUS_REGIONS as readonly string[]).includes(value)
}

export function buildingNamesForRegion(region: string): string[] {
  return CAMPUS_BUILDINGS.filter((b) => b.region === region).map((b) => b.name)
}
