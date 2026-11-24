import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
    // wipe
    await prisma.feedback.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.workOrder.deleteMany();
    await prisma.complaint.deleteMany();
    await prisma.room.deleteMany();
    await prisma.building.deleteMany();
    await prisma.department.deleteMany();
    await prisma.user.deleteMany();
    const civil = await prisma.department.create({ data: { name: 'Civil Maintenance' } });
    const electrical = await prisma.department.create({ data: { name: 'Electrical Maintenance' } });
    const horti = await prisma.department.create({ data: { name: 'Horticulture' } });
    const hostelA = await prisma.building.create({ data: { name: 'Hostel A', departmentId: civil.id } });
    const academic1 = await prisma.building.create({ data: { name: 'Academic Block 1', departmentId: electrical.id } });
    const library = await prisma.building.create({ data: { name: 'Library Building', departmentId: civil.id } });
    const sports = await prisma.building.create({ data: { name: 'Sports Complex', departmentId: horti.id } });
    const r204 = await prisma.room.create({ data: { name: 'Room 204', buildingId: hostelA.id } });
    const r102 = await prisma.room.create({ data: { name: 'Room 102', buildingId: academic1.id } });
    const reading = await prisma.room.create({ data: { name: 'Reading Room', buildingId: library.id } });
    const hash = (p) => bcrypt.hash(p, 10);
    const admin = await prisma.user.create({ data: { name: 'System Admin', email: 'superadmin', password: await hash('superadmin'), role: 'ADMIN', userGroup: 'STAFF' } });
    const officer = await prisma.user.create({ data: { name: 'Admin Officer', email: 'officer', password: await hash('officer'), role: 'OFFICER', departmentId: electrical.id } });
    const tech = await prisma.user.create({ data: { name: 'Ramesh Kumar', email: 'technician', password: await hash('technician'), role: 'TECHNICIAN', departmentId: electrical.id } });
    const student = await prisma.user.create({ data: { name: 'John Doe', email: 'student', password: await hash('student'), role: 'USER', userGroup: 'STUDENT' } });
    const staff = await prisma.user.create({ data: { name: 'Campus Staff', email: 'staff', password: await hash('staff'), role: 'USER', userGroup: 'STAFF' } });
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
    });
    const c2 = await prisma.complaint.create({
        data: {
            complaintNo: 'C-1002',
            reporterId: staff.id,
            departmentId: civil.id,
            buildingId: academic1.id,
            roomId: r102.id,
            category: 'Plumbing',
            description: 'Leaking pipe near washroom.',
            priority: 'MEDIUM',
            status: 'REGISTERED',
            slaTargetAt: new Date(Date.now() + 48 * 3600 * 1000),
        },
    });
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
    });
    await prisma.auditLog.create({ data: { userId: admin.id, action: 'SEED', entity: 'System', detail: 'Initial seed data' } });
    console.log('Seeded. Complaints:', c1.complaintNo, c2.complaintNo);
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
