import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// Helper function to generate auto controlId
async function generateControlId(prefix: string): Promise<string> {
  const existing = await db.equipment.findMany({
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
    const { controlId, name, category, quantity, condition = 'Good' } = body;

    if (!name || !category || !quantity) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Generate controlId if not provided
    const finalControlId = controlId || await generateControlId('E');

    const newEquipment = await db.equipment.create({
      data: {
        controlId: finalControlId,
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
