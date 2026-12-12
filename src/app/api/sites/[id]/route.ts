import { NextRequest, NextResponse } from 'next/server';
import { ensureSeeded } from '@/lib/seedData';
import { SiteModel } from '@/models/Site';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const site = await SiteModel.findOne({ siteId: id }).lean();
    if (!site) {
      return NextResponse.json({ success: false, message: 'Site not found.' }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: { ...site, id: site.siteId, _id: String(site._id) },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch site';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const body = await req.json();

    const site = await SiteModel.findOne({ siteId: id });
    if (!site) {
      return NextResponse.json({ success: false, message: 'Site not found.' }, { status: 404 });
    }

    if (body.suggestionId && body.suggestionStatus) {
      const target = site.suggestions.find((s) => s.id === body.suggestionId);
      if (!target) {
        return NextResponse.json(
          { success: false, message: 'Suggestion not found.' },
          { status: 404 }
        );
      }
      target.status = body.suggestionStatus;
    }

    if (typeof body.currentAQI === 'number') site.currentAQI = body.currentAQI;
    if (typeof body.pm25 === 'number') site.pm25 = body.pm25;
    if (typeof body.pm10 === 'number') site.pm10 = body.pm10;
    if (typeof body.complianceScore === 'number') site.complianceScore = body.complianceScore;
    if (typeof body.isCertified === 'boolean') site.isCertified = body.isCertified;
    if (typeof body.violations === 'number') site.violations = body.violations;

    await site.save();

    return NextResponse.json({
      success: true,
      data: { ...site.toObject(), id: site.siteId, _id: String(site._id) },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update site';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
