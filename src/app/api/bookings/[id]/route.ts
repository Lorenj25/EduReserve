import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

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

// GET single booking
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const booking = await db.booking.findUnique({
      where: { id: params.id },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json({ error: 'Failed to fetch booking' }, { status: 500 });
  }
}

// PUT update booking
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const {
      resourceType,
      resourceId,
      resourceName,
      bookedBy,
      purpose,
      date,
      startTime,
      endTime,
      status,
    } = body;

    // Get the original booking
    const originalBooking = await db.booking.findUnique({
      where: { id: params.id },
    });

    if (!originalBooking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    const newResourceId = resourceId || originalBooking.resourceId;
    const newDate = date || originalBooking.date;
    const newStartTime = startTime || originalBooking.startTime;
    const newEndTime = endTime || originalBooking.endTime;
    const newStatus = status || originalBooking.status;
    const newResourceType = resourceType || originalBooking.resourceType;

    // Conflict detection for facilities
    if (newResourceType === 'facility' && newResourceId && newDate && newStartTime && newEndTime) {
      const existingBookings = await db.booking.findMany({
        where: {
          resourceType: 'facility',
          resourceId: newResourceId,
          date: newDate,
          status: 'Confirmed',
          id: { not: params.id }, // Exclude current booking
        },
      });

      const hasConflict = existingBookings.some((booking) =>
        hasTimeOverlap(newStartTime, newEndTime, booking.startTime, booking.endTime)
      );

      if (hasConflict) {
        return NextResponse.json(
          { error: 'This facility is already booked for the selected date and time' },
          { status: 409 }
        );
      }
    }

    // Update booking
    const booking = await db.booking.update({
      where: { id: params.id },
      data: {
        ...(resourceType && { resourceType }),
        ...(resourceId && { resourceId }),
        ...(resourceName && { resourceName }),
        ...(bookedBy && { bookedBy }),
        ...(purpose && { purpose }),
        ...(date && { date }),
        ...(startTime && { startTime }),
        ...(endTime && { endTime }),
        ...(status && { status }),
      },
    });

    // Handle equipment quantity changes
    if (originalBooking.resourceType === 'equipment' && originalBooking.resourceId !== newResourceId) {
      // Return quantity to original equipment
      const originalEquipment = await db.equipment.findUnique({
        where: { id: originalBooking.resourceId },
      });
      if (originalEquipment) {
        await db.equipment.update({
          where: { id: originalBooking.resourceId },
          data: {
            availableQuantity: originalEquipment.availableQuantity + 1,
          },
        });
      }
    }

    // Deduct from new equipment if changed or if it's the same
    if (newResourceType === 'equipment' && newResourceId && (originalBooking.resourceId !== newResourceId || originalBooking.status !== 'Confirmed')) {
      const newEquipment = await db.equipment.findUnique({
        where: { id: newResourceId },
      });
      if (newEquipment && newEquipment.availableQuantity > 0) {
        await db.equipment.update({
          where: { id: newResourceId },
          data: {
            availableQuantity: newEquipment.availableQuantity - 1,
          },
        });
      }
    }

    // Update facility status
    if (originalBooking.resourceType === 'facility') {
      const oldFacility = await db.facility.findUnique({
        where: { id: originalBooking.resourceId },
      });
      if (oldFacility) {
        await db.facility.update({
          where: { id: originalBooking.resourceId },
          data: { status: 'Available' },
        });
      }
    }

    if (newResourceType === 'facility' && newResourceId && newStatus === 'Confirmed') {
      await db.facility.update({
        where: { id: newResourceId },
        data: { status: 'Booked' },
      });
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 });
  }
}

// DELETE booking
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const booking = await db.booking.findUnique({
      where: { id: params.id },
    });

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
    }

    // Return equipment quantity if equipment booking
    if (booking.resourceType === 'equipment') {
      const equipment = await db.equipment.findUnique({
        where: { id: booking.resourceId },
      });
      if (equipment) {
        await db.equipment.update({
          where: { id: booking.resourceId },
          data: {
            availableQuantity: equipment.availableQuantity + 1,
          },
        });
      }
    }

    // Update facility status to Available if facility booking
    if (booking.resourceType === 'facility') {
      await db.facility.update({
        where: { id: booking.resourceId },
        data: { status: 'Available' },
      });
    }

    // Delete booking
    await db.booking.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    console.error('Error deleting booking:', error);
    return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 });
  }
}
