import mongoose from 'mongoose';

const sparePartSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  quantity: { type: Number, default: 0 },
  unitprice: { type: Number, required: true },
  totalprice: { type: Number, default: 0 }
}, { timestamps: true });

// Pre-save middleware to calculate totalprice if not provided
sparePartSchema.pre('save', async function() {
  this.totalprice = this.quantity * this.unitprice;
});

export const SparePart = mongoose.model('SparePart', sparePartSchema);
