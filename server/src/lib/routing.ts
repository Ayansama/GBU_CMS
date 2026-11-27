export const DEPARTMENT_SUBCATEGORIES: Record<string, string[]> = {
  'Civil Maintenance': ['Plumbing','Carpentry','Masonry','Painting','Flooring','Doors/windows','Furniture repair','Sanitary work','Roof/building repair','Drainage','General civil maintenance'],
  'Electrical Maintenance': ['Fans','Lights','Switches/sockets','Wiring','MCB/DB','Street lighting','Power supply','Generator-related maintenance','Electrical panels','Other electrical equipment'],
  'Horticulture': ['Tree maintenance','Plantation','Grass cutting','Garden maintenance','Irrigation','Pruning','Landscaping'],
}

export const DEPARTMENT_NAMES = Object.keys(DEPARTMENT_SUBCATEGORIES)

export function isValidRouting(category: string, subcategory?: string | null) {
  if (!DEPARTMENT_SUBCATEGORIES[category]) return false
  if (subcategory && !DEPARTMENT_SUBCATEGORIES[category].includes(subcategory)) return false
  return true
}
