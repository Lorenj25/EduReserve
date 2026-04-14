import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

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
    const { name, type, capacity, location, status = 'Available' } = body;

    if (!name || !type || !capacity || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const facility = await db.facility.create({
      data: {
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
