export type Role = 'USER' | 'OFFICER' | 'TECHNICIAN' | 'ADMIN'
export type UserGroup = 'STUDENT' | 'STAFF' | 'FACULTY'
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH'
export type ComplaintStatus =
  | 'REGISTERED' | 'VERIFIED' | 'INVALID' | 'ASSIGNED'
  | 'IN_PROGRESS' | 'AWAITING_INSPECTION' | 'CLOSED' | 'REOPENED'
export type WorkOrderStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'APPROVED' | 'REJECTED'

export interface User {
  id: string
  name: string
  role: Role
  userGroup?: UserGroup | null
  departmentId?: string | null
}

export interface Department { id: string; name: string }
export interface Building { id: string; name: string; category?: string | null; region?: string | null; departmentId?: string | null }
export interface Room { id: string; name: string; buildingId: string }

export interface Complaint {
  id: string
  complaintNo: string
  reporterId: string
  departmentId: string
  buildingId?: string | null
  roomId?: string | null
  locationText?: string | null
  category: string
  subcategory?: string | null
  region?: string | null
  description: string
  photoPath?: string | null
  priority: Priority
  status: ComplaintStatus
  invalidReason?: string | null
  slaTargetAt?: string | null
  reopenUntil?: string | null
  createdAt: string
  updatedAt: string
  department?: Department
  building?: Building
  room?: Room
  reporter?: { id: string; name: string }
  workOrder?: WorkOrder | null
  feedback?: Feedback | null
}

export interface WorkOrder {
  id: string
  complaintId: string
  technicianId?: string | null
  status: WorkOrderStatus
  notes?: string | null
  completedAt?: string | null
  createdAt: string
  updatedAt: string
  complaint?: Complaint
  technician?: { id: string; name: string } | null
}

export interface Feedback { id: string; complaintId: string; userId: string; rating: number; comment: string; createdAt: string }
export interface Notification { id: string; userId: string; complaintId?: string | null; type: string; title: string; message: string; read: boolean; createdAt: string }