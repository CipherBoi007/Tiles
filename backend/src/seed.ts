/**
 * Replaces ALL categories, subcategories and tiles with the starter range below.
 * Enquiries are never touched; settings, catalogues and the admin user are only created when missing.
 *
 *   npm run seed                      local database, needs seed-images/01.png ... 20.png
 *   npm run seed -- --allow-missing   local only: placeholder for images not generated yet
 *   npm run seed -- --prod            production dry run: shows what would be deleted
 *   npm run seed -- --prod --yes      production, for real (uses PROD_DATABASE_URL)
 */
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

dotenv.config();

const args = process.argv.slice(2);
const isProd = args.includes('--prod');
const confirmed = args.includes('--yes');
const allowMissing = args.includes('--allow-missing');

// SEED_IMAGE_DIR can point at smaller copies when the upload connection is slow.
const IMAGE_DIR = path.resolve(process.env.SEED_IMAGE_DIR || 'seed-images');
const UPLOADS_AT_ONCE = 4;
const CATALOGUE_DIR = path.join(process.cwd(), '../SL-Tiles-Showroom/public/catalogues');
const PLACEHOLDER = '/tiles_BG.jpg'; // served by the frontend
const LOCAL_HOSTS = ['localhost', '127.0.0.1', 'db'];

// Each tile is [image number, name]. A category or subcategory uses its first tile's image as cover.
type Tile = [number, string];
const range: { name: string; subs: { name: string; tiles: Tile[] }[] }[] = [
  {
    name: 'Floor Tiles',
    subs: [
      { name: 'Polished Marble Look', tiles: [
        [1, 'Statuario Gold Vein 600x1200 mm'],
        [2, 'Botticino Beige 600x1200 mm'],
        [3, 'Pietra Grey 600x1200 mm'],
      ] },
      { name: 'Matt Cement & Terrazzo', tiles: [
        [4, 'Urban Cement Grey 600x600 mm'],
        [5, 'Terrazzo Multi 600x600 mm'],
      ] },
      { name: 'Large Slabs', tiles: [[6, 'Black Marquina 1200x1800 mm']] },
    ],
  },
  {
    name: 'Bathroom Tiles',
    subs: [
      { name: 'Glossy Wall', tiles: [
        [7, 'Aqua Wave Blue 300x450 mm'],
        [8, 'Ivory Marble 300x600 mm'],
      ] },
      { name: 'Highlighters', tiles: [[9, 'Sage Leaf 300x600 mm']] },
    ],
  },
  {
    name: 'Kitchen Tiles',
    subs: [
      { name: 'Subway & Backsplash', tiles: [
        [10, 'White Bevelled Subway 100x300 mm'],
        [11, 'Terracotta Highlighter 300x450 mm'],
      ] },
      { name: 'Moroccan & Patterned', tiles: [[12, 'Moroccan Blue 300x300 mm']] },
    ],
  },
  {
    name: 'Elevation Tiles',
    subs: [
      { name: 'Stone Cladding', tiles: [
        [13, 'Grey Ledge Stone 300x600 mm'],
        [14, 'Sandstone Linear 3D 300x600 mm'],
      ] },
      { name: 'Brick Look', tiles: [[15, 'Rustic Red Brick 300x600 mm']] },
    ],
  },
  {
    name: 'Parking & Outdoor Tiles',
    subs: [
      { name: 'Parking', tiles: [
        [16, 'Grey Cobble 400x400 mm'],
        [17, 'Terracotta Chequered 400x400 mm'],
      ] },
      { name: 'Terrace & Balcony', tiles: [[18, 'Anti-Skid White 300x300 mm']] },
    ],
  },
  {
    name: 'Wooden Planks',
    subs: [
      { name: 'Wood Look', tiles: [
        [19, 'Natural Teak 200x1200 mm'],
        [20, 'Dark Walnut 200x1200 mm'],
      ] },
    ],
  },
];

const allTiles = range.flatMap((c) => c.subs.flatMap((s) => s.tiles));
const pad = (n: number) => String(n).padStart(2, '0');
const slugify = (s: string) => s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const reversed = <T>(items: T[]): T[] => [...items].reverse();

const findImage = (n: number) =>
  ['png', 'jpg', 'jpeg', 'webp'].map((ext) => path.join(IMAGE_DIR, `${pad(n)}.${ext}`)).find((f) => fs.existsSync(f));

const selectDatabase = (): string => {
  if (isProd) {
    if (!process.env.PROD_DATABASE_URL) throw new Error('PROD_DATABASE_URL is not set in .env');
    process.env.DATABASE_URL = process.env.PROD_DATABASE_URL;
  }
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  const { hostname } = new URL(process.env.DATABASE_URL);
  if (!isProd && !LOCAL_HOSTS.includes(hostname)) {
    throw new Error(`DATABASE_URL points at ${hostname}, not a local database. Use --prod if that is intended.`);
  }
  return hostname;
};

const uploadImages = async (): Promise<Map<number, string>> => {
  const missing = allTiles.filter(([n]) => !findImage(n)).map(([n]) => pad(n));
  if (missing.length && (isProd || !allowMissing)) {
    throw new Error(`Missing images in ${IMAGE_DIR}: ${missing.join(', ')}`);
  }
  const { default: cloudinary } = await import('./utils/cloudinary');
  const upload = async ([n, name]: Tile): Promise<[number, string]> => {
    const file = findImage(n);
    if (!file) return [n, PLACEHOLDER];
    const result = await cloudinary.uploader.upload(file, {
      folder: 'tiles-showroom/products',
      public_id: `${pad(n)}-${slugify(name)}`,
      overwrite: true,
      invalidate: true,
      format: 'webp',
      transformation: [{ width: 1200, height: 1800, crop: 'limit', quality: 'auto:good' }],
      timeout: 180_000,
    });
    return [n, result.secure_url];
  };
  const entries: [number, string][] = [];
  for (let i = 0; i < allTiles.length; i += UPLOADS_AT_ONCE) {
    entries.push(...(await Promise.all(allTiles.slice(i, i + UPLOADS_AT_ONCE).map(upload))));
    console.log(`Images ready: ${entries.length}/${allTiles.length}`);
  }
  console.log(`Images: ${allTiles.length - missing.length} uploaded, ${missing.length} placeholders`);
  return new Map(entries);
};

async function main() {
  const host = selectDatabase();
  console.log(`Target: ${isProd ? 'PRODUCTION' : 'local'} (${host})`);
  // Imported only now, because the client reads DATABASE_URL when it is loaded.
  const { default: prisma } = await import('./lib/prisma');

  try {
    const [categories, subCategories, tiles] = await Promise.all([
      prisma.category.findMany({ select: { name: true } }),
      prisma.subCategory.count(),
      prisma.tile.count(),
    ]);
    console.log(`Will delete ${categories.length} categories, ${subCategories} subcategories, ${tiles} tiles`);
    if (categories.length) console.log(`  ${categories.map((c) => c.name).join(', ')}`);
    if (isProd && !confirmed) {
      console.log('Dry run, nothing changed. Add --yes to apply.');
      return;
    }

    // Images go first, so a failed upload leaves the database as it was.
    const images = await uploadImages();
    const cover = (tile: Tile) => images.get(tile[0])!;

    await prisma.$transaction(
      async (tx) => {
        await tx.category.deleteMany(); // cascades to subcategories and tiles
        // The site lists newest first, so insert in reverse to display in the order above.
        for (const cat of reversed(range)) {
          const category = await tx.category.create({
            data: { name: cat.name, slug: slugify(cat.name), division: 'tiles', image: cover(cat.subs[0].tiles[0]) },
          });
          for (const sub of reversed(cat.subs)) {
            const subCategory = await tx.subCategory.create({
              data: { name: sub.name, slug: slugify(sub.name), image: cover(sub.tiles[0]), categoryId: category.id },
            });
            for (const tile of reversed(sub.tiles)) {
              await tx.tile.create({ data: { name: tile[1], image: cover(tile), subCategoryId: subCategory.id } });
            }
          }
        }
        await tx.activity.create({
          data: { type: 'tile_added', title: 'Starter range loaded', desc: `${allTiles.length} tiles were added.` },
        });
      },
      { timeout: 60_000, maxWait: 15_000 },
    );
    console.log(`Seeded ${range.length} categories, ${range.flatMap((c) => c.subs).length} subcategories, ${allTiles.length} tiles`);

    // First-time setup of an empty database
    if ((await prisma.setting.count()) === 0) {
      await prisma.setting.create({
        data: {
          showroomName: 'SRI LAKSHMI TILES AND GRANITES',
          logoUrl: '/SL_LOGO_TRANS.png',
          whatsappNumber: '+91 86086 66441',
          emailAddress: 'srilakshimitilesandgranite@gmail.com',
          address:
            'SRI LAKSHMI TILES AND GRANITES, Madurai - Rameswaram Hwy, near mugavai car Care Mandapam, Muniyasamy nagar, Pattinamkathan, Ramanathapuram, Pattinamkathan, Tamil Nadu 623536',
        },
      });
      console.log('Created default settings');
    }
    if ((await prisma.catalogue.count()) === 0 && fs.existsSync(CATALOGUE_DIR)) {
      const files = fs.readdirSync(CATALOGUE_DIR).filter((f) => f.toLowerCase().endsWith('.pdf'));
      await prisma.catalogue.createMany({
        data: files.map((file) => ({
          title: file.replace(/^\d+[-_]/, '').replace(/\.pdf$/i, '').replace(/[-_]+/g, ' ').trim() || file,
          fileUrl: `/catalogues/${file}`,
        })),
      });
      console.log(`Created ${files.length} catalogues`);
    }
    if ((await prisma.adminUser.count()) === 0) {
      const { SEED_ADMIN_EMAIL: email, SEED_ADMIN_PASSWORD: password } = process.env;
      if (email && password) {
        await prisma.adminUser.create({ data: { email, password: await bcrypt.hash(password, 10) } });
        console.log('Created admin user');
      } else {
        console.warn('No admin user exists. Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD, then run the seed again.');
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('Seed failed:', e?.message || e);
    process.exit(1);
  });
