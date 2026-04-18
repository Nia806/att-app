import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await argon2.hash('Admin@123', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@uams.edu' },
    update: {},
    create: {
      fullName: 'System Administrator',
      email: 'admin@uams.edu',
      enrollmentNumber: 'ADMIN001',
      passwordHash: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log(`  ✅ Admin: ${admin.email}`);

  // Create a teacher
  const teacherPassword = await argon2.hash('Teacher@123', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@uams.edu' },
    update: {},
    create: {
      fullName: 'Dr. Jane Smith',
      email: 'teacher@uams.edu',
      enrollmentNumber: 'TCH001',
      passwordHash: teacherPassword,
      role: 'TEACHER',
    },
  });
  console.log(`  ✅ Teacher: ${teacher.email}`);

  // Create sample students
  const studentPassword = await argon2.hash('Student@123', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const students = [];
  for (let i = 1; i <= 5; i++) {
    const student = await prisma.user.upsert({
      where: { email: `student${i}@uams.edu` },
      update: {},
      create: {
        fullName: `Student ${i}`,
        email: `student${i}@uams.edu`,
        enrollmentNumber: `STU00${i}`,
        passwordHash: studentPassword,
        role: 'STUDENT',
      },
    });
    students.push(student);
    console.log(`  ✅ Student: ${student.email}`);
  }

  // Create a batch
  const batch = await prisma.batch.upsert({
    where: {
      name_year_semester: {
        name: 'Computer Science',
        year: 2026,
        semester: 1,
      },
    },
    update: {},
    create: {
      name: 'Computer Science',
      year: 2026,
      semester: 1,
      createdById: teacher.id,
    },
  });
  console.log(`  ✅ Batch: ${batch.name}`);

  // Enroll students
  for (const student of students) {
    await prisma.batchEnrollment.upsert({
      where: {
        userId_batchId: {
          userId: student.id,
          batchId: batch.id,
        },
      },
      update: {},
      create: {
        userId: student.id,
        batchId: batch.id,
      },
    });
  }
  console.log(`  ✅ Enrolled ${students.length} students in batch`);

  console.log('\n🎉 Seed complete!');
  console.log('\nDefault credentials:');
  console.log('  Admin:   admin@uams.edu / Admin@123');
  console.log('  Teacher: teacher@uams.edu / Teacher@123');
  console.log('  Student: student1@uams.edu / Student@123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
