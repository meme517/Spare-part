import mongoose from 'mongoose';

const stockInSchema = new mongoose.Schema({
  stockInDate: { type: Date, default: Date.now },
  sparePartsId: { type: mongoose.Schema.Types.ObjectId, ref: 'SparePart', required: true },
  stockInQuantity: { type: Number, required: true }
}, { timestamps: true });

export const StockIn = mongoose.model('StockIn', stockInSchema);
