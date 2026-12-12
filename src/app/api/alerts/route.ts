import { NextRequest, NextResponse } from 'next/server';
import { ensureSeeded } from '@/lib/seedData';
import { AlertModel } from '@/models/Alert';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();
    const { searchParams } = new URL(req.url);
    const siteId = searchParams.get('siteId');

    const filter = siteId ? { siteId } : {};
    const docs = await AlertModel.find(filter).sort({ timestamp: -1 }).lean();

    return NextResponse.json({
      success: true,
      data: docs.map((a) => ({ ...a, id: a.alertId, _id: String(a._id) })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch alerts';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await ensureSeeded();
    const { alertId, read = true } = await req.json();

    const updated = await AlertModel.findOneAndUpdate(
      { alertId },
      { $set: { read: Boolean(read) } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ success: false, message: 'Alert not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: { ...updated, id: updated.alertId, _id: String(updated._id) },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update alert';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
