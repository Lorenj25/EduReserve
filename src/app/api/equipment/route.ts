import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET all equipment
export async function GET() {
  try {
    const equipment = await db.equipment.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(equipment);
  } catch (error) {
    console.error('Error fetching equipment:', error);
    return NextResponse.json({ error: 'Failed to fetch equipment' }, { status: 500 });
  }
}

// POST new equipment
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, category, quantity, condition = 'Good' } = body;

    if (!name || !category || !quantity) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const newEquipment = await db.equipment.create({
      data: {
        name,
        category,
        quantity: Number(quantity),
        availableQuantity: Number(quantity),
        condition,
      },
    });

    return NextResponse.json(newEquipment, { status: 201 });
  } catch (error) {
    console.error('Error creating equipment:', error);
    return NextResponse.json({ error: 'Failed to create equipment' }, { status: 500 });
  }
}
