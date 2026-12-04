import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface PresetSocialProfile {
  bio: string;
  logoUrl: string;
  bannerUrl: string;
  website: string;
  instagram: string;
  tiktok: string;
  youtube: string;
}

const presetProfilesBySlug: Record<string, PresetSocialProfile> = {
  'taqwa-media-group': {
    bio: 'Promotor kajian akbar, konser religi, dan festival dakwah kreatif di Indonesia. Menghadirkan pengalaman acara yang khidmat, rapi, dan terdigitalisasi penuh bersama TAQtix.',
    logoUrl:
      'https://images.unsplash.com/photo-1519817650390-64a93db51149?q=80&w=400&auto=format&fit=crop',
    bannerUrl:
      'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1400&auto=format&fit=crop',
    website: 'https://taqtix.id/eo/taqwa-media-group',
    instagram: 'taqwamedia.official',
    tiktok: 'taqwamedia.id',
    youtube: 'https://youtube.com/@taqwamediagroup',
  },
};

const defaultBannerPool = [
  'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?q=80&w=1400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1400&auto=format&fit=crop',
];

const defaultLogoPool = [
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?q=80&w=400&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&auto=format&fit=crop',
];

const postImages = [
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?q=80&w=1200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=1200&auto=format&fit=crop',
];

const sampleFollowers = [
  { email: 'nadia.putri@example.com', name: 'Nadia Putri' },
  { email: 'ahmad.fauzan@example.com', name: 'Ahmad Fauzan' },
  { email: 'rizky.pratama@example.com', name: 'Rizky Pratama' },
  { email: 'siti.aisyah@example.com', name: 'Siti Aisyah' },
  { email: 'dimas.wijaya@example.com', name: 'Dimas Wijaya' },
  { email: 'hana.khalila@example.com', name: 'Hana Khalila' },
  { email: 'budi.santoso@example.com', name: 'Budi Santoso' },
  { email: 'fajar.ramadhan@example.com', name: 'Fajar Ramadhan' },
];

async function main() {
  console.log('Memulai seeding profil sosial media, feed, & followers EO...');

  const organizers = await prisma.organizer.findMany({
    where: { status: 'active' },
    include: {
      user: { select: { email: true } },
      events: {
        orderBy: { startDate: 'desc' },
        select: { id: true, title: true, slug: true, bannerUrl: true, location: true },
      },
      posts: { select: { id: true, title: true } },
    },
  });

  if (organizers.length === 0) {
    console.log('Tidak ada organizer dengan status "active" ditemukan. Lewati.');
    return;
  }

  for (let idx = 0; idx < organizers.length; idx++) {
    const org = organizers[idx];
    const preset = presetProfilesBySlug[org.slug];
    const handleBase = org.slug.replace(/[^a-z0-9]/g, '').slice(0, 20) || 'taqtixeo';

    const updateData: Record<string, string> = {};
    if (!org.bio) {
      updateData.bio =
        preset?.bio ||
        `${org.name} adalah penyelenggara event resmi di platform TAQtix. Ikuti profil kami untuk info lineup, jadwal pre-sale tiket, dan pengumuman venue terbaru.`;
    }
    if (!org.logoUrl) {
      updateData.logoUrl = preset?.logoUrl || defaultLogoPool[idx % defaultLogoPool.length];
    }
    if (!org.bannerUrl) {
      updateData.bannerUrl = preset?.bannerUrl || defaultBannerPool[idx % defaultBannerPool.length];
    }
    if (!org.contactEmail && org.user?.email) {
      updateData.contactEmail = org.user.email;
    }
    if (!org.website) {
      updateData.website = preset?.website || `https://taqtix.id/eo/${org.slug}`;
    }
    if (!org.instagram) {
      updateData.instagram = preset?.instagram || `${handleBase}.official`;
    }
    if (!org.tiktok) {
      updateData.tiktok = preset?.tiktok || `${handleBase}.id`;
    }
    if (!org.youtube) {
      updateData.youtube = preset?.youtube || `https://youtube.com/@${handleBase}`;
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.organizer.update({
        where: { id: org.id },
        data: updateData,
      });
      console.log(`Updated profil sosial media untuk "${org.name}" (${Object.keys(updateData).join(', ')})`);
    } else {
      console.log(`Profil sosial media "${org.name}" sudah lengkap.`);
    }

    // Seed OrganizerPost (Kabar & Feed Sosial EO)
    const primaryEvent = org.events[0] || null;
    const secondaryEvent = org.events[1] || primaryEvent;

    const desiredPosts = [
      {
        title: primaryEvent
          ? `Resmi Dibuka! Amankan Tiket ${primaryEvent.title} Sekarang`
          : `Selamat Datang di Kanal Resmi ${org.name}`,
        content: primaryEvent
          ? `Antusiasme luar biasa! Tiket ${primaryEvent.title} di ${primaryEvent.location} sudah tersedia secara resmi melalui TAQtix. Pastikan Anda membeli langsung melalui kanal resmi untuk mendapatkan E-Ticket QR terenkripsi.`
          : `Ikuti terus kabar terbaru, pengumuman lineup, serta promo pre-sale eksklusif langsung dari ${org.name} melalui halaman profil publik dan media sosial resmi kami.`,
        imageUrl: primaryEvent?.bannerUrl || postImages[0],
        eventId: primaryEvent?.id || null,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 jam lalu
      },
      {
        title: secondaryEvent
          ? `Panduan Open Gate & Penukaran E-Ticket — ${secondaryEvent.title}`
          : `Tips Hadir Nyaman di Event ${org.name}`,
        content:
          'Siapkan E-Ticket QR Code Anda dari email atau menu Tiket Saya sebelum tiba di area pintu masuk. Tim gate scanner kami siap memproses check-in kurang dari 1 detik agar antrean tetap lancar dan tertib.',
        imageUrl: postImages[1],
        eventId: secondaryEvent?.id || null,
        createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000), // 1 hari lalu
      },
      {
        title: `Ikuti Instagram & TikTok Resmi ${org.name} untuk Info Behind the Scenes`,
        content:
          'Dapatkan bocoran persiapan panggung, jadwal rundown terbaru, hingga pengumuman doorprize spesial langsung melalui Instagram & TikTok resmi kami. Jangan sampai ketinggalan update terbaru!',
        imageUrl: postImages[2],
        eventId: primaryEvent?.id || null,
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 hari lalu
      },
    ];

    const existingTitles = new Set(org.posts.map((p) => p.title));
    let createdPostsCount = 0;

    for (const post of desiredPosts) {
      if (existingTitles.has(post.title)) continue;
      await prisma.organizerPost.create({
        data: {
          organizerId: org.id,
          eventId: post.eventId,
          title: post.title,
          content: post.content,
          imageUrl: post.imageUrl,
          createdAt: post.createdAt,
        },
      });
      createdPostsCount += 1;
    }

    console.log(
      `Feed "${org.name}": ${createdPostsCount} post baru ditambahkan (total sebelumnya: ${org.posts.length}).`,
    );

    // Seed OrganizerFollower agar counter followers & dashboard followers terlihat hidup
    const followerInsert = await prisma.organizerFollower.createMany({
      data: sampleFollowers.map((f) => ({
        organizerId: org.id,
        email: f.email,
        name: f.name,
      })),
      skipDuplicates: true,
    });

    console.log(`Followers "${org.name}": ${followerInsert.count} follower baru ditambahkan.`);
  }

  console.log('Selesai seeding sosmed, feed, & followers EO!');
}

main()
  .catch((e) => {
    console.error('Gagal menjalankan seed-eo-social:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
