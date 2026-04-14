import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.booking.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.facility.deleteMany();

  // Create facilities
  const facilities = await Promise.all([
    prisma.facility.create({
      data: {
        controlId: 'F001',
        name: 'Computer Lab A',
        type: 'Lab',
        capacity: 30,
        location: 'Building 2, Floor 1',
        status: 'Available',
      },
    }),
    prisma.facility.create({
      data: {
        controlId: 'F002',
        name: 'Computer Lab B',
        type: 'Lab',
        capacity: 25,
        location: 'Building 2, Floor 2',
        status: 'Available',
      },
    }),
    prisma.facility.create({
      data: {
        controlId: 'F003',
        name: 'Lecture Room 101',
        type: 'Lecture Room',
        capacity: 50,
        location: 'Building 1, Ground Floor',
        status: 'Available',
      },
    }),
    prisma.facility.create({
      data: {
        controlId: 'F004',
        name: 'Lecture Room 102',
        type: 'Lecture Room',
        capacity: 40,
        location: 'Building 1, First Floor',
        status: 'Available',
      },
    }),
    prisma.facility.create({
      data: {
        controlId: 'F005',
        name: 'Masawa Hall',
        type: 'Hall',
        capacity: 200,
        location: 'Main Building, Central Wing',
        status: 'Available',
      },
    }),
  ]);

  console.log(`✅ Created ${facilities.length} facilities`);

  // Create equipment
  const equipment = await Promise.all([
    prisma.equipment.create({
      data: {
        controlId: 'E001',
        name: 'Epson Projector X200',
        category: 'Audio-Visual',
        quantity: 5,
        availableQuantity: 5,
        condition: 'Good',
      },
    }),
    prisma.equipment.create({
      data: {
        controlId: 'E002',
        name: 'Sony Sound System Pro',
        category: 'Audio-Visual',
        quantity: 3,
        availableQuantity: 3,
        condition: 'Good',
      },
    },
    ),
    prisma.equipment.create({
      data: {
        controlId: 'E003',
        name: 'Ergonomic Chair',
        category: 'Furniture',
        quantity: 100,
        availableQuantity: 100,
        condition: 'Good',
      },
    }),
    prisma.equipment.create({
      data: {
        controlId: 'E004',
        name: 'Dell Laptop Latitude 5520',
        category: 'Computing',
        quantity: 20,
        availableQuantity: 20,
        condition: 'Good',
      },
    }),
    prisma.equipment.create({
      data: {
        controlId: 'E005',
        name: 'HP Laptop ProBook 450',
        category: 'Computing',
        quantity: 15,
        availableQuantity: 15,
        condition: 'Good',
      },
    }),
  ]);

  console.log(`✅ Created ${equipment.length} equipment items`);

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
