import mongoose from 'mongoose';

const stockOutSchema = new mongoose.Schema({
  stockOutDate: { type: Date, default: Date.now },
  stockOutUnitPrice: { type: Number, required: true },
  stockOutTotalPrice: { type: Number, required: true },
  stockOutQuantity: { type: Number, required: true },
  sparePartsId: { type: mongoose.Schema.Types.ObjectId, ref: 'SparePart', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const StockOut = mongoose.model('StockOut', stockOutSchema);
