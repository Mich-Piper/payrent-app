// server/routes/properties.ts
import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import Property from '../models/Property';
import { AuthRequest } from '../src/middleware/auth';

const router  = Router();
const upload  = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// GET /properties/mine
router.get('/mine', async (req: any, res) => {
  const properties = await Property.find({ owner: req.user.id })
    .sort({ createdAt: -1 })
    .lean();
  res.json(properties);
});

// GET /properties  — listings (available only)
router.get('/', async (req, res) => {
  const { state, type, minPrice, maxPrice } = req.query;
  const filter: any = { isAvailable: true };
  if (state)    filter['address.state'] = state;
  if (type)     filter.type = type;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice) * 100;
    if (maxPrice) filter.price.$lte = Number(maxPrice) * 100;
  }

  const properties = await Property.find(filter).sort({ createdAt: -1 }).limit(30).lean();
  res.json(properties);
});

// POST /properties  — add property
router.post('/', upload.array('images', 6), async (req: any, res) => {
  const files = req.files as Express.Multer.File[];

  // Upload images to Cloudinary
  const imageUrls = await Promise.all(
    files.map(file =>
      new Promise<string>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'payrent/properties', transformation: [{ width: 900, height: 600, crop: 'fill' }] },
          (err, result) => err ? reject(err) : resolve(result!.secure_url)
        ).end(file.buffer);
      })
    )
  );

  const property = await Property.create({
    ...req.body,
    price:  Number(req.body.price) * 100,  // convert naira → kobo
    owner:  req.user.id,
    images: imageUrls,
  });

  res.status(201).json(property);
});

// DELETE /properties/:id
router.delete('/:id', async (req: any, res) => {
  const property = await Property.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
  if (!property) return res.status(404).json({ error: 'Property not found' });
  res.json({ message: 'Property deleted' });
});

export default router;
