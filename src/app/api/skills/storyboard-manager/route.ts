import storyboard_manager from '@/skills/storyboard-manager';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const result = await storyboard_manager(data);
    return Response.json({ success: true, data: result });
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
