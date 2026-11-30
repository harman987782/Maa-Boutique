import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true },
    fabricCare: { type: String, default: 'Dry clean only. Steam press on low heat.' },
    deliveryInfo: {
      type: String,
      default: 'Complimentary express shipping in 3–5 business days. Easy 14-day returns.',
    },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0, default: null },
    discountPercent: { type: Number, min: 0, max: 95, default: 0 },
    images: [{ type: String, required: true }],
    sizes: [{ type: String }],
    colors: [
      {
        name: { type: String, required: true },
        hex: { type: String, required: true },
      },
    ],
    stock: { type: Number, required: true, min: 0, default: 25 },
    rating: { type: Number, min: 0, max: 5, default: 4.8 },
    numReviews: { type: Number, default: 18 },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
