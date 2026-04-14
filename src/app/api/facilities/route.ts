import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper function to generate auto controlId
async function generateControlId(prefix: string): Promise<string> {
  const existing = await db.facility.findMany({
    where: { controlId: { startsWith: prefix } },
    select: { controlId: true },
  });

  if (existing.length === 0) return `${prefix}001`;

  const maxNum = existing.reduce((max, item) => {
    const match = item.controlId.match(/\d+/);
    const num = match ? parseInt(match[0]) : 0;
    return num > max ? num : max;
  }, 0);

  return `${prefix}${String(maxNum + 1).padStart(3, '0')}`;
}

// GET all facilities
export async function GET() {
  try {
    const facilities = await db.facility.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(facilities);
  } catch (error) {
    console.error('Error fetching facilities:', error);
    return NextResponse.json({ error: 'Failed to fetch facilities' }, { status: 500 });
  }
}

// POST new facility
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { controlId, name, type, capacity, location, status = 'Available' } = body;

    if (!name || !type || !capacity || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate controlId if not provided
    const finalControlId = controlId || await generateControlId('F');

    const facility = await db.facility.create({
      data: {
        controlId: finalControlId,
        name,
        type,
        capacity: Number(capacity),
        location,
        status,
      },
    });

    return NextResponse.json(facility, { status: 201 });
  } catch (error) {
    console.error('Error creating facility:', error);
    return NextResponse.json({ error: 'Failed to create facility' }, { status: 500 });
  }
}
