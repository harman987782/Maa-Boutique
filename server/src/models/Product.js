import mongoose from 'mongoose';

const colorVariantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    hex: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    sku: { type: String, trim: true, sparse: true, unique: true },
    description: { type: String, required: true },
    fabric: { type: String, default: 'Pure Natural Blend' },
    fabricCare: { type: String, default: 'Dry clean recommended. Steam press on low heat.' },
    careInstructions: { type: String, default: 'Dry clean only. Store away from direct sunlight.' },
    deliveryInfo: {
      type: String,
      default: 'Complimentary express delivery across India on orders above ₹2,999 (3–5 business days).',
    },
    returnInfo: {
      type: String,
      default: 'Easy 14-day return or size exchange on unworn garments with tags intact.',
    },
    category: { type: String, required: true, trim: true, index: true },
    subCategory: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0, default: null },
    discountPercent: { type: Number, min: 0, max: 95, default: 0 },
    images: [{ type: String, required: true }],
    sizes: [{ type: String }],
    colors: [colorVariantSchema],
    tags: [{ type: String, lowercase: true, trim: true }],
    stock: { type: Number, required: true, min: 0, default: 25 },
    soldCount: { type: Number, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 0 },
    numReviews: { type: Number, default: 0 },
    isNewArrival: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

productSchema.index({
  name: 'text',
  category: 'text',
  fabric: 'text',
  description: 'text',
  tags: 'text',
});
productSchema.index({ price: 1, discountPrice: 1 });

export default mongoose.model('Product', productSchema);
