import bcrypt from 'bcryptjs';
import { connectToMongoDB } from '@/lib/mongodb';
import { constructionSites, alerts, certificates } from '@/lib/data';
import { SiteModel } from '@/models/Site';
import { AlertModel } from '@/models/Alert';
import { CertificateModel } from '@/models/Certificate';
import { UserModel } from '@/models/User';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    await connectToMongoDB();

    const [siteCount, alertCount, certCount, userCount] = await Promise.all([
      SiteModel.countDocuments(),
      AlertModel.countDocuments(),
      CertificateModel.countDocuments(),
      UserModel.countDocuments(),
    ]);

    if (siteCount === 0) {
      await SiteModel.insertMany(
        constructionSites.map(({ id, ...rest }) => ({
          siteId: id,
          ...rest,
        }))
      );
    }

    if (alertCount === 0) {
      await AlertModel.insertMany(
        alerts.map(({ id, ...rest }) => ({
          alertId: id,
          ...rest,
        }))
      );
    }

    if (certCount === 0) {
      await CertificateModel.insertMany(
        certificates.map(({ id, ...rest }) => ({
          certId: id,
          ...rest,
        }))
      );
    }

    if (userCount === 0) {
      const passwordHash = await bcrypt.hash('GreenSite123!', 10);
      await UserModel.insertMany([
        {
          name: 'Arjun Deshpande',
          email: 'contractor@greensite.local',
          passwordHash,
          role: 'contractor',
          company: 'Deshpande Construction Co.',
          sites: ['site-001', 'site-003', 'site-005', 'site-008'],
        },
        {
          name: 'HDMC Environmental Officer',
          email: 'admin@hdmc.gov.in',
          passwordHash,
          role: 'admin',
          company: 'Hubli-Dharwad Municipal Corporation',
          sites: [],
        },
      ]);
    }
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });

  return seedPromise;
}
