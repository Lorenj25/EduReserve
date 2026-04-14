import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper function to generate auto controlId
async function generateControlId(prefix: string): Promise<string> {
  const existing = await db.booking.findMany({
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

// Check for time overlap between two time ranges
function hasTimeOverlap(
  start1: string,
  end1: string,
  start2: string,
  end2: string
): boolean {
  const toMinutes = (time: string) => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const s1 = toMinutes(start1);
  const e1 = toMinutes(end1);
  const s2 = toMinutes(start2);
  const e2 = toMinutes(end2);

  return s1 < e2 && e1 > s2;
}

// GET all bookings
export async function GET() {
  try {
    const bookings = await db.booking.findMany({
      orderBy: { date: 'desc' },
    });
    return NextResponse.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 });
  }
}

// POST new booking
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      controlId,
      resourceType,
      resourceId,
      resourceName,
      bookedBy,
      purpose,
      date,
      startTime,
      endTime,
      status = 'Confirmed',
    } = body;

    if (
      !resourceType ||
      !resourceId ||
      !resourceName ||
      !bookedBy ||
      !purpose ||
      !date ||
      !startTime ||
      !endTime
    ) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate controlId if not provided
    const finalControlId = controlId || await generateControlId('B');

    // Conflict detection for facilities
    if (resourceType === 'facility') {
      const existingBookings = await db.booking.findMany({
        where: {
          resourceType: 'facility',
          resourceId,
          date,
          status: 'Confirmed',
        },
      });

      const hasConflict = existingBookings.some((booking) =>
        hasTimeOverlap(startTime, endTime, booking.startTime, booking.endTime)
      );

      if (hasConflict) {
        return NextResponse.json(
          { error: 'This facility is already booked for the selected date and time' },
          { status: 409 }
        );
      }
    }

    // Check equipment availability
    let equipment = null;
    if (resourceType === 'equipment') {
      equipment = await db.equipment.findUnique({
        where: { id: resourceId },
      });

      if (!equipment) {
        return NextResponse.json({ error: 'Equipment not found' }, { status: 404 });
      }

      if (equipment.availableQuantity < 1) {
        return NextResponse.json(
          { error: 'This equipment is not available' },
          { status: 409 }
        );
      }
    }

    // Create booking
    const booking = await db.booking.create({
      data: {
        controlId: finalControlId,
        resourceType,
        resourceId,
        resourceName,
        bookedBy,
        purpose,
        date,
        startTime,
        endTime,
        status,
      },
    });

    // Update equipment available quantity
    if (resourceType === 'equipment' && equipment) {
      await db.equipment.update({
        where: { id: resourceId },
        data: {
          availableQuantity: equipment.availableQuantity - 1,
        },
      });
    }

    // Update facility status if booking is confirmed
    if (resourceType === 'facility' && status === 'Confirmed') {
      await db.facility.update({
        where: { id: resourceId },
        data: { status: 'Booked' },
      });
    }

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error('Error creating booking:', error);
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 });
  }
}
