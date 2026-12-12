import { NextRequest, NextResponse } from 'next/server';
import { ensureSeeded } from '@/lib/seedData';
import { CertificateModel } from '@/models/Certificate';
import { SiteModel } from '@/models/Site';

const VALID_RATINGS = ['A+', 'A', 'B+', 'B', 'C'] as const;
const VALID_STATUSES = ['active', 'expired', 'revoked'] as const;

type Rating = (typeof VALID_RATINGS)[number];
type CertStatus = (typeof VALID_STATUSES)[number];

function computeRating(score: number): Rating {
  if (score >= 90) return 'A+';
  if (score >= 80) return 'A';
  if (score >= 75) return 'B+';
  if (score >= 60) return 'B';
  return 'C';
}

async function generateNextCertId(): Promise<string> {
  const existing = await CertificateModel.find({}, { certId: 1 }).lean();
  let maxNum = 0;
  for (const item of existing) {
    const match = /^cert-(\d+)$/i.exec(item.certId || '');
    if (match) {
      const n = Number.parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  return `cert-${String(maxNum + 1).padStart(3, '0')}`;
}

export async function GET() {
  try {
    await ensureSeeded();
    const docs = await CertificateModel.find().sort({ createdAt: -1, issuedDate: -1 }).lean();

    return NextResponse.json({
      success: true,
      data: docs.map((c) => ({ ...c, id: c.certId, _id: String(c._id) })),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch certificates';
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await ensureSeeded();
    const body = await req.json();

    const rawSiteId = typeof body.siteId === 'string' ? body.siteId.trim() : '';
    const rawSiteName = typeof body.siteName === 'string' ? body.siteName.trim() : '';

    const site = rawSiteId ? await SiteModel.findOne({ siteId: rawSiteId }) : null;

    if (!site && !rawSiteName) {
      return NextResponse.json(
        { success: false, message: 'Please select a site or provide a site name.' },
        { status: 400 }
      );
    }

    const complianceScoreRaw =
      typeof body.complianceScore === 'number'
        ? body.complianceScore
        : Number(body.complianceScore);
    const complianceScore = Number.isFinite(complianceScoreRaw)
      ? Math.max(0, Math.min(100, Math.round(complianceScoreRaw)))
      : site?.complianceScore ?? 85;

    const rating: Rating = VALID_RATINGS.includes(body.rating)
      ? body.rating
      : computeRating(complianceScore);

    const status: CertStatus = VALID_STATUSES.includes(body.status) ? body.status : 'active';

    const issuedDate =
      typeof body.issuedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.issuedDate)
        ? body.issuedDate
        : new Date().toISOString().slice(0, 10);

    const expiryDate =
      typeof body.expiryDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.expiryDate)
        ? body.expiryDate
        : new Date(new Date(issuedDate).getTime() + 180 * 24 * 60 * 60 * 1000)
            .toISOString()
            .slice(0, 10);

    const certId = await generateNextCertId();
    const resolvedSiteId = site ? site.siteId : rawSiteId || `custom-${Date.now().toString(36)}`;
    const resolvedSiteName = rawSiteName || site?.name || 'Registered Construction Site';

    const cert = await CertificateModel.create({
      certId,
      siteId: resolvedSiteId,
      siteName: resolvedSiteName,
      issuedDate,
      expiryDate,
      complianceScore,
      rating,
      status,
    });

    if (site) {
      if (status === 'active') {
        site.isCertified = true;
        site.certificationDate = issuedDate;
      } else {
        const activeCount = await CertificateModel.countDocuments({
          siteId: site.siteId,
          status: 'active',
        });
        site.isCertified = activeCount > 0;
      }
      await site.save();
    }

    return NextResponse.json(
      {
        success: true,
        data: { ...cert.toObject(), id: cert.certId, _id: String(cert._id) },
      },
      { status: 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to issue certificate';
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
