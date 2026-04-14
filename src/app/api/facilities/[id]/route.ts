import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET single facility
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const facility = await db.facility.findUnique({
      where: { id: params.id },
    });

    if (!facility) {
      return NextResponse.json({ error: 'Facility not found' }, { status: 404 });
    }

    return NextResponse.json(facility);
  } catch (error) {
    console.error('Error fetching facility:', error);
    return NextResponse.json({ error: 'Failed to fetch facility' }, { status: 500 });
  }
}

// PUT update facility
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { name, type, capacity, location, status } = body;

    const facility = await db.facility.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(capacity && { capacity: Number(capacity) }),
        ...(location && { location }),
        ...(status && { status }),
      },
    });

    return NextResponse.json(facility);
  } catch (error) {
    console.error('Error updating facility:', error);
    return NextResponse.json({ error: 'Failed to update facility' }, { status: 500 });
  }
}

// DELETE facility
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.facility.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: 'Facility deleted successfully' });
  } catch (error) {
    console.error('Error deleting facility:', error);
    return NextResponse.json({ error: 'Failed to delete facility' }, { status: 500 });
  }
}
