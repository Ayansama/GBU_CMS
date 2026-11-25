import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const GBU_BUILDINGS = [
  { name: "School of Management", category: "Academic Buildings" },
  { name: "School of Biotechnology", category: "Academic Buildings" },
  { name: "School of Information & Communication Technology", category: "Academic Buildings" },
  { name: "School of Engineering", category: "Academic Buildings" },
  { name: "School of Humanities & Social Sciences", category: "Academic Buildings" },
  { name: "School of Vocational Studies & Applied Sciences", category: "Academic Buildings" },
  { name: "School of Law, Justice & Governance", category: "Academic Buildings" },
  { name: "School of Buddhist Studies & Civilization", category: "Academic Buildings" },
  { name: "Sant Ravidas Boys Hostel", category: "Boys' Hostels" },
  { name: "Sant Kabir Das Boys Hostel", category: "Boys' Hostels" },
  { name: "Birsa Munda Boys Hostel", category: "Boys' Hostels" },
  { name: "Ram Sharan Das Boys Hostel", category: "Boys' Hostels" },
  { name: "Shri Narayan Guru Boys Hostel", category: "Boys' Hostels" },
  { name: "Tulsidas Boys Hostel", category: "Boys' Hostels" },
  { name: "Guru Ghasi Das Boys Hostel", category: "Boys' Hostels" },
  { name: "Malik Mohammad Jaysi Boys Hostel", category: "Boys' Hostels" },
  { name: "Munshi Premchand Boys Hostel", category: "Boys' Hostels" },
  { name: "Raheem Boys Hostel", category: "Boys' Hostels" },
  { name: "Maharshi Valmiki Boys Hostel", category: "Boys' Hostels" },
  { name: "Shri Chhatrapati Shahu Ji Maharaj Boys Hostel", category: "Boys' Hostels" },
  { name: "Savitri Bai Phule Girls Hostel", category: "Girls' Hostels" },
  { name: "Rani Laxmi Bai Girls Hostel", category: "Girls' Hostels" },
  { name: "Ramabai Ambedkar Girls Hostel", category: "Girls' Hostels" },
  { name: "Mahamaya Girls Hostel", category: "Girls' Hostels" },
  { name: "Mahadevi Verma Girls Hostel", category: "Girls' Hostels" },
  { name: "Ismat Chughtai Girls Hostel", category: "Girls' Hostels" },
  { name: "Married Research Scholars Hostel", category: "Research Scholar Accommodation" },
  { name: "Panchsheel Avasiya Parisar", category: "Faculty & Staff Housing" },
  { name: "Faculty and Staff Club", category: "Faculty & Staff Housing" },
  { name: "University Guest House & International Centre", category: "Faculty & Staff Housing" },
  { name: "Administrative Building", category: "Administration & Central Landmarks" },
  { name: "Bodhisattva Dr. Bhim Rao Ambedkar Library (Pustakalaya)", category: "Administration & Central Landmarks" },
  { name: "Manyawar Kanshi Ram Auditorium", category: "Administration & Central Landmarks" },
  { name: "Mahatma Jyotiba Phule Vipassana Dhyaan Kendra", category: "Administration & Central Landmarks" },
  { name: "International Convention Centre", category: "Administration & Central Landmarks" },
  { name: "Central Computer Centre & Corporate Relations Cell", category: "Administration & Central Landmarks" },
  { name: "Eklavya Sports Complex", category: "Sports, Utilities & Campus Amenities" },
  { name: "University Dispensary", category: "Sports, Utilities & Campus Amenities" },
  { name: "Shopping Complex & Utility Centres", category: "Sports, Utilities & Campus Amenities" },
  { name: "Punjab National Bank (PNB) Branch", category: "Sports, Utilities & Campus Amenities" },
  { name: "India Post Office", category: "Sports, Utilities & Campus Amenities" },
]

async function main() {
  // wipe
  await prisma.feedback.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.auditLog.deleteMany()
  await prisma.workOrder.deleteMany()
  await prisma.complaint.deleteMany()
  await prisma.room.deleteMany()
  await prisma.building.deleteMany()
  await prisma.department.deleteMany()
  await prisma.user.deleteMany()

  const civil = await prisma.department.create({ data: { name: 'Civil Maintenance' } })
  const electrical = await prisma.department.create({ data: { name: 'Electrical Maintenance' } })
  const horti = await prisma.department.create({ data: { name: 'Horticulture' } })

  // seed all GBU buildings (locations where complaints can be lodged)
  const buildings = await Promise.all(
    GBU_BUILDINGS.map(b => prisma.building.create({ data: { name: b.name, category: b.category } }))
  )
  const byName = (n: string) => buildings.find(b => b.name === n)!

  const hostelA = byName('Sant Ravidas Boys Hostel')
  const academic1 = byName('School of Engineering')
  const library = byName('Bodhisattva Dr. Bhim Rao Ambedkar Library (Pustakalaya)')
  const sports = byName('Eklavya Sports Complex')

  const r204 = await prisma.room.create({ data: { name: 'Room 204', buildingId: hostelA.id } })
  const r102 = await prisma.room.create({ data: { name: 'Room 102', buildingId: academic1.id } })
  const reading = await prisma.room.create({ data: { name: 'Reading Room', buildingId: library.id } })

  const PW = 'Password@123'
  const hash = (p: string) => bcrypt.hash(p, 10)
  const admin = await prisma.user.create({ data: { name: 'Administrator', email: 'admin@gbu.ac.in', password: await hash(PW), role: 'ADMIN', userGroup: 'STAFF' } })
  const officer = await prisma.user.create({ data: { name: 'Civil Officer', email: 'officer.civil@gbu.ac.in', password: await hash(PW), role: 'OFFICER', departmentId: civil.id } })
  const tech = await prisma.user.create({ data: { name: 'Civil Technician', email: 'tech.ramesh@gbu.ac.in', password: await hash(PW), role: 'TECHNICIAN', departmentId: civil.id } })
  const storeOfficer = await prisma.user.create({ data: { name: 'Store Officer', email: 'store@gbu.ac.in', password: await hash(PW), role: 'OFFICER', departmentId: civil.id } })
  const student = await prisma.user.create({ data: { name: 'Aditi', email: 'student.aditi@gbu.ac.in', password: await hash(PW), role: 'USER', userGroup: 'STUDENT' } })

  // sample complaints
  const c1 = await prisma.complaint.create({
    data: {
      complaintNo: 'C-1001',
      reporterId: student.id,
      departmentId: electrical.id,
      buildingId: hostelA.id,
      roomId: r204.id,
      category: 'Electrical',
      description: 'Ceiling fan stopped working and light flickers.',
      priority: 'HIGH',
      status: 'VERIFIED',
      slaTargetAt: new Date(Date.now() + 24 * 3600 * 1000),
    },
  })
  const c2 = await prisma.complaint.create({
    data: {
      complaintNo: 'C-1002',
      reporterId: student.id,
      departmentId: civil.id,
      buildingId: academic1.id,
      roomId: r102.id,
      category: 'Plumbing',
      description: 'Leaking pipe near washroom.',
      priority: 'MEDIUM',
      status: 'REGISTERED',
      slaTargetAt: new Date(Date.now() + 48 * 3600 * 1000),
    },
  })
  await prisma.complaint.create({
    data: {
      complaintNo: 'C-1003',
      reporterId: student.id,
      departmentId: civil.id,
      buildingId: library.id,
      roomId: reading.id,
      category: 'Civil',
      description: 'Broken window pane.',
      priority: 'LOW',
      status: 'REGISTERED',
      slaTargetAt: new Date(Date.now() + 72 * 3600 * 1000),
    },
  })

  await prisma.auditLog.create({ data: { userId: admin.id, action: 'SEED', entity: 'System', detail: 'Initial seed data (GBU buildings)' } })

  // reset complaint counter to match seeded max
  await prisma.complaintCounter.upsert({
    where: { id: 'singleton' },
    update: { seq: 1003 },
    create: { id: 'singleton', seq: 1003 },
  })

  console.log('Seeded. Buildings:', buildings.length, 'Complaints:', c1.complaintNo, c2.complaintNo)
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())