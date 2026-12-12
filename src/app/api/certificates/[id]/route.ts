import { NextRequest, NextResponse } from 'next/server';
import { ensureSeeded } from '@/lib/seedData';
import { CertificateModel } from '@/models/Certificate';
import { SiteModel } from '@/models/Site';

const VALID_RATINGS = ['A+', 'A', 'B+', 'B', 'C'] as const;
const VALID_STATUSES = ['active', 'expired', 'revoked'] as const;

async function syncSiteCertification(siteId: string, latestIssuedDate?: string) {
  const site = await SiteModel.findOne({ siteId });
  if (!site) return;

  const activeCert = await CertificateModel.findOne({
    siteId,
    status: 'active',
  })
    .sort({ issuedDate: -1 })
    .lean();

  if (activeCert) {
    site.isCertified = true;
    site.certificationDate = latestIssuedDate || activeCert.issuedDate;
  } else {
    site.isCertified = false;
    site.certificationDate = undefined;
  }
  await site.save();
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const cert = await CertificateModel.findOne({ certId: id }).lean();
    if (!cert) {
      return NextResponse.json(
        { success: false, message: 'Certificate not found.' },
        { status: 404 }
      );
    }
    return NextResponse.json({
      success: true,
      data: { ...cert, id: cert.certId, _id: String(cert._id) },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch certificate';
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

    const cert = await CertificateModel.findOne({ certId: id });
    if (!cert) {
      return NextResponse.json(
        { success: false, message: 'Certificate not found.' },
        { status: 404 }
      );
    }

    if (typeof body.siteName === 'string' && body.siteName.trim()) {
      cert.siteName = body.siteName.trim();
    }

    if (typeof body.issuedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.issuedDate)) {
      cert.issuedDate = body.issuedDate;
    }

    if (typeof body.expiryDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.expiryDate)) {
      cert.expiryDate = body.expiryDate;
    }

    if (body.complianceScore !== undefined) {
      const score = Number(body.complianceScore);
      if (!Number.isFinite(score) || score < 0 || score > 100) {
        return NextResponse.json(
          { success: false, message: 'Compliance score must be between 0 and 100.' },
          { status: 400 }
        );
      }
      cert.complianceScore = Math.round(score);
    }

    if (body.rating !== undefined) {
      if (!VALID_RATINGS.includes(body.rating)) {
        return NextResponse.json(
          { success: false, message: 'Invalid rating value.' },
          { status: 400 }
        );
      }
      cert.rating = body.rating;
    }

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { success: false, message: 'Invalid certificate status.' },
          { status: 400 }
        );
      }
      cert.status = body.status;
    }

    await cert.save();
    await syncSiteCertification(
      cert.siteId,
      cert.status === 'active' ? cert.issuedDate : undefined
    );

    return NextResponse.json({
      success: true,
      data: { ...cert.toObject(), id: cert.certId, _id: String(cert._id) },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update certificate';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const deleted = await CertificateModel.findOneAndDelete({ certId: id }).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'Certificate not found.' },
        { status: 404 }
      );
    }

    await syncSiteCertification(deleted.siteId);

    return NextResponse.json({
      success: true,
      deletedId: deleted.certId,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete certificate';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
