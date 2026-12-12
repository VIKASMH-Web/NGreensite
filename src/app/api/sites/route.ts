import { NextRequest, NextResponse } from 'next/server';
import { ensureSeeded } from '@/lib/seedData';
import { SiteModel } from '@/models/Site';

export async function GET(req: NextRequest) {
  try {
    await ensureSeeded();

    const { searchParams } = new URL(req.url);
    const city = searchParams.get('city');
    const search = searchParams.get('search');

    const filter: Record<string, unknown> = {};
    if (city && city !== 'all') {
      filter.city = city;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { address: regex }, { contractor: regex }];
    }

    const docs = await SiteModel.find(filter).sort({ siteId: 1 }).lean();
    const sites = docs.map((d) => ({
      ...d,
      id: d.siteId,
      _id: String(d._id),
    }));

    return NextResponse.json({ success: true, data: sites });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch sites';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    const count = await SiteModel.countDocuments();
    const siteId = body.id || `site-${String(count + 1).padStart(3, '0')}`;

    const created = await SiteModel.create({
      ...body,
      siteId,
    });

    return NextResponse.json(
      {
        success: true,
        data: { ...created.toObject(), id: created.siteId },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create site';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
