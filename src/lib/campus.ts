// Canonical campus regions shown in the complaint and admin forms.
// The server owns the region -> building mapping; this list only controls
// which region options are available in the UI.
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
