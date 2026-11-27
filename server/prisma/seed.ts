import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { CAMPUS_BUILDINGS } from '../src/lib/campus.js'

const prisma = new PrismaClient()

const PW = 'Password@123'

async function upsertDept(name: string) {
  return prisma.department.upsert({ where: { name }, update: {}, create: { name } })
}

async function upsertUser(data: { name: string; email: string; role: string; userGroup?: string | null; departmentId?: string | null }) {
  const hashed = await bcrypt.hash(PW, 10)
  return prisma.user.upsert({
    where: { email: data.email },
    update: { name: data.name, role: data.role, userGroup: data.userGroup ?? null, departmentId: data.departmentId ?? null, active: true },
    create: { name: data.name, email: data.email, password: hashed, role: data.role, userGroup: data.userGroup ?? null, departmentId: data.departmentId ?? null, active: true },
  })
}

async function main() {
  // Departments
  const civil = await upsertDept('Civil Maintenance')
  const electrical = await upsertDept('Electrical Maintenance')
  const horti = await upsertDept('Horticulture')

  // Buildings
  await Promise.all(CAMPUS_BUILDINGS.map(b => prisma.building.upsert({
    where: { name: b.name },
    update: { category: b.category, region: b.region },
    create: { name: b.name, category: b.category, region: b.region },
  })))

  // Admin
  const admin = await upsertUser({ name: 'Administrator', email: 'admin@gbu.ac.in', role: 'ADMIN', userGroup: 'STAFF' })
  // Officers
  const civilOfficer = await upsertUser({ name: 'Civil Officer', email: 'officer.civil@gbu.ac.in', role: 'OFFICER', departmentId: civil.id })
  const electricalOfficer = await upsertUser({ name: 'Electrical Officer', email: 'officer.electrical@gbu.ac.in', role: 'OFFICER', departmentId: electrical.id })
  const hortiOfficer = await upsertUser({ name: 'Horticulture Officer', email: 'officer.horticulture@gbu.ac.in', role: 'OFFICER', departmentId: horti.id })
  // Deactivate store officer if exists
  await prisma.user.updateMany({ where: { email: 'store@gbu.ac.in' }, data: { active: false } })

  // Civil technicians
  await upsertUser({ name: 'Ramesh Kumar', email: 'tech.ramesh@gbu.ac.in', role: 'TECHNICIAN', departmentId: civil.id })
  await upsertUser({ name: 'Suresh Kumar', email: 'tech.suresh@gbu.ac.in', role: 'TECHNICIAN', departmentId: civil.id })
  await upsertUser({ name: 'Ajay Kumar', email: 'tech.ajay@gbu.ac.in', role: 'TECHNICIAN', departmentId: civil.id })
  // Electrical technicians
  await upsertUser({ name: 'Rajesh Kumar', email: 'tech.rajesh@gbu.ac.in', role: 'TECHNICIAN', departmentId: electrical.id })
  await upsertUser({ name: 'Mahesh Kumar', email: 'tech.mahesh@gbu.ac.in', role: 'TECHNICIAN', departmentId: electrical.id })
  await upsertUser({ name: 'Naresh Kumar', email: 'tech.naresh@gbu.ac.in', role: 'TECHNICIAN', departmentId: electrical.id })
  // Horticulture technicians
  await upsertUser({ name: 'Rakesh Kumar', email: 'tech.rakesh@gbu.ac.in', role: 'TECHNICIAN', departmentId: horti.id })
  await upsertUser({ name: 'Dinesh Kumar', email: 'tech.dinesh@gbu.ac.in', role: 'TECHNICIAN', departmentId: horti.id })
  await upsertUser({ name: 'Ganesh Kumar', email: 'tech.ganesh@gbu.ac.in', role: 'TECHNICIAN', departmentId: horti.id })
  // Deactivate legacy technician emails
  await prisma.user.updateMany({ where: { email: { in: ['tech.civil.2@gbu.ac.in', 'tech.civil.3@gbu.ac.in', 'tech.electrical.1@gbu.ac.in', 'tech.electrical.2@gbu.ac.in', 'tech.electrical.3@gbu.ac.in', 'tech.horticulture.1@gbu.ac.in', 'tech.horticulture.2@gbu.ac.in', 'tech.horticulture.3@gbu.ac.in'] } }, data: { active: false } })
  // Student
  await upsertUser({ name: 'Aditi', email: 'student.aditi@gbu.ac.in', role: 'USER', userGroup: 'STUDENT' })

  // Complaint counter
  await prisma.complaintCounter.upsert({ where: { id: 'singleton' }, update: {}, create: { id: 'singleton', seq: 1000 } })

  console.log('Seeded departments, buildings, users. Demo password:', PW)
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
