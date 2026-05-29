import { SparePart } from '../models/SparePart.js';
import { StockIn } from '../models/StockIn.js';
import { StockOut } from '../models/StockOut.js';
import { dbMemory } from '../models/memoryStore.js';
import mongoose from 'mongoose';

const isDBConnected = () => mongoose.connection.readyState === 1;

// --- SparePart Operations ---
export const addSparePart = async (req, res) => {
  try {
    const { name, category, unitprice } = req.body;

    if (!/^[a-zA-Z0-9 ]+$/.test(name)) {
      return res.status(400).json({ error: 'Part Designation can only contain letters and digits.' });
    }

    const quantity = 0;
    const totalprice = quantity * unitprice;
    
    if (isDBConnected()) {
      const newPart = new SparePart({ name, category, quantity, unitprice, totalprice });
      await newPart.save();
      res.status(201).json(newPart);
    } else {
      const newPart = { _id: Date.now().toString(), name, category, quantity, unitprice, totalprice };
      dbMemory.spareParts.push(newPart);
      res.status(201).json(newPart);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getSpareParts = async (req, res) => {
  try {
    if (isDBConnected()) {
      const parts = await SparePart.find();
      res.json(parts);
    } else {
      res.json(dbMemory.spareParts);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- StockIn Operations (CRUD) ---
export const getStockIns = async (req, res) => {
  try {
    if (isDBConnected()) {
      const stockIns = await StockIn.find().populate('sparePartsId');
      res.json(stockIns);
    } else {
      const stockIns = dbMemory.stockIn.map(si => {
        const part = dbMemory.spareParts.find(p => p._id === si.sparePartsId);
        return { ...si, sparePartsId: part || si.sparePartsId };
      });
      res.json(stockIns);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const addStockIn = async (req, res) => {
  try {
    const { sparePartsId, stockInQuantity, stockInDate } = req.body;

    if (Number(stockInQuantity) <= 0) {
      return res.status(400).json({ error: 'Stock-in quantity must be greater than zero.' });
    }

    // Always use today's date regardless of what was sent
    const today = new Date().toISOString().split('T')[0];
    
    if (isDBConnected()) {
      const stockIn = new StockIn({ sparePartsId, stockInQuantity, stockInDate: today });
      await stockIn.save();
      const part = await SparePart.findById(sparePartsId);
      if (part) {
        part.quantity += Number(stockInQuantity);
        part.totalprice = part.quantity * part.unitprice;
        await part.save();
      }
      res.status(201).json(stockIn);
    } else {
      const stockIn = { _id: Date.now().toString(), sparePartsId, stockInQuantity, stockInDate: today };
      dbMemory.stockIn.push(stockIn);
      const part = dbMemory.spareParts.find(p => p._id === sparePartsId);
      if (part) {
        part.quantity += Number(stockInQuantity);
        part.totalprice = part.quantity * part.unitprice;
      }
      res.status(201).json(stockIn);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateStockIn = async (req, res) => {
  try {
    const { id } = req.params;
    const { stockInQuantity, stockInDate } = req.body;

    if (isDBConnected()) {
      const oldStockIn = await StockIn.findById(id);
      if (!oldStockIn) return res.status(404).json({ error: 'Stock in not found' });

      const diff = Number(stockInQuantity) - oldStockIn.stockInQuantity;
      const updated = await StockIn.findByIdAndUpdate(id, { stockInQuantity, stockInDate }, { new: true });

      const part = await SparePart.findById(oldStockIn.sparePartsId);
      if (part) {
        part.quantity += diff;
        part.totalprice = part.quantity * part.unitprice;
        await part.save();
      }
      res.json(updated);
    } else {
      const index = dbMemory.stockIn.findIndex(si => si._id === id);
      if (index === -1) return res.status(404).json({ error: 'Stock in not found' });

      const oldStockIn = dbMemory.stockIn[index];
      const diff = Number(stockInQuantity) - oldStockIn.stockInQuantity;
      dbMemory.stockIn[index] = { ...oldStockIn, stockInQuantity, stockInDate };

      const part = dbMemory.spareParts.find(p => p._id === oldStockIn.sparePartsId);
      if (part) {
        part.quantity += diff;
        part.totalprice = part.quantity * part.unitprice;
      }
      res.json(dbMemory.stockIn[index]);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteStockIn = async (req, res) => {
  try {
    const { id } = req.params;

    if (isDBConnected()) {
      const stockIn = await StockIn.findById(id);
      if (!stockIn) return res.status(404).json({ error: 'Stock in not found' });

      const part = await SparePart.findById(stockIn.sparePartsId);
      if (part) {
        part.quantity -= stockIn.stockInQuantity;
        part.totalprice = part.quantity * part.unitprice;
        await part.save();
      }

      await StockIn.findByIdAndDelete(id);
      res.json({ message: 'Stock in entry deleted' });
    } else {
      const index = dbMemory.stockIn.findIndex(si => si._id === id);
      if (index === -1) return res.status(404).json({ error: 'Stock in not found' });

      const stockIn = dbMemory.stockIn[index];
      const part = dbMemory.spareParts.find(p => p._id === stockIn.sparePartsId);
      if (part) {
        part.quantity -= stockIn.stockInQuantity;
        part.totalprice = part.quantity * part.unitprice;
      }

      dbMemory.stockIn.splice(index, 1);
      res.json({ message: 'Stock in entry deleted' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- StockOut Operations (Insert, Update, Delete, Retrieve) ---
export const addStockOut = async (req, res) => {
  try {
    const { sparePartsId, stockOutQuantity, stockOutUnitPrice, stockOutDate } = req.body;
    const userId = req.session.userId;

    if (!userId) return res.status(401).json({ error: 'Session required' });

    if (Number(stockOutQuantity) <= 0) {
      return res.status(400).json({ error: 'Stock-out quantity must be greater than zero.' });
    }

    // Always use today's date
    const today = new Date().toISOString().split('T')[0];
    const stockOutTotalPrice = stockOutQuantity * stockOutUnitPrice;

    if (isDBConnected()) {
      const part = await SparePart.findById(sparePartsId);
      if (!part) return res.status(404).json({ error: 'Spare part not found.' });
      if (Number(stockOutQuantity) > part.quantity) {
        return res.status(400).json({ error: `Insufficient stock. Only ${part.quantity} unit(s) available.` });
      }

      const stockOut = new StockOut({ sparePartsId, stockOutQuantity, stockOutUnitPrice, stockOutTotalPrice, stockOutDate: today, userId });
      await stockOut.save();
      part.quantity -= Number(stockOutQuantity);
      part.totalprice = part.quantity * part.unitprice;
      await part.save();
      res.status(201).json(stockOut);
    } else {
      const part = dbMemory.spareParts.find(p => p._id === sparePartsId);
      if (!part) return res.status(404).json({ error: 'Spare part not found.' });
      if (Number(stockOutQuantity) > part.quantity) {
        return res.status(400).json({ error: `Insufficient stock. Only ${part.quantity} unit(s) available.` });
      }

      const stockOut = { 
        _id: Date.now().toString(), 
        sparePartsId, 
        stockOutQuantity, 
        stockOutUnitPrice, 
        stockOutTotalPrice, 
        stockOutDate: today, 
        userId: { username: req.session.username },
        sparePartsId: dbMemory.spareParts.find(p => p._id === sparePartsId)
      };
      dbMemory.stockOut.push(stockOut);
      part.quantity -= Number(stockOutQuantity);
      part.totalprice = part.quantity * part.unitprice;
      res.status(201).json(stockOut);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getAllStockOut = async (req, res) => {
  try {
    if (isDBConnected()) {
      const stockOuts = await StockOut.find().populate('sparePartsId').populate('userId', 'username');
      res.json(stockOuts);
    } else {
      res.json(dbMemory.stockOut);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateStockOut = async (req, res) => {
  try {
    const { id } = req.params;
    const { stockOutQuantity, stockOutUnitPrice } = req.body;
    
    // Get existing stockout to adjust spare part quantity
    const oldStockOut = await StockOut.findById(id);
    if (!oldStockOut) return res.status(404).json({ error: 'Stock out not found' });

    const diff = Number(stockOutQuantity) - oldStockOut.stockOutQuantity;
    const stockOutTotalPrice = stockOutQuantity * stockOutUnitPrice;

    const updated = await StockOut.findByIdAndUpdate(id, {
      stockOutQuantity,
      stockOutUnitPrice,
      stockOutTotalPrice
    }, { new: true });

    // Adjust spare part quantity
    const part = await SparePart.findById(oldStockOut.sparePartsId);
    if (part) {
      part.quantity -= diff;
      part.totalprice = part.quantity * part.unitprice;
      await part.save();
    }

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteStockOut = async (req, res) => {
  try {
    const { id } = req.params;
    const stockOut = await StockOut.findById(id);
    if (!stockOut) return res.status(404).json({ error: 'Stock out not found' });

    // Restore spare part quantity
    const part = await SparePart.findById(stockOut.sparePartsId);
    if (part) {
      part.quantity += stockOut.stockOutQuantity;
      part.totalprice = part.quantity * part.unitprice;
      await part.save();
    }

    await StockOut.findByIdAndDelete(id);
    res.json({ message: 'Stock out entry deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- Reports ---
export const getDailyStockStatus = async (req, res) => {
  try {
    if (isDBConnected()) {
      const parts = await SparePart.find();
      const stockOuts = await StockOut.find();
      const stockIns = await StockIn.find();
      
      const report = parts.map(part => {
        const partStockOuts = stockOuts.filter(so => so.sparePartsId.toString() === part._id.toString());
        const totalOutQty = partStockOuts.reduce((sum, so) => sum + so.stockOutQuantity, 0);
        const totalOutValue = partStockOuts.reduce((sum, so) => sum + (so.stockOutTotalPrice || 0), 0);
        const partStockIns = stockIns.filter(si => si.sparePartsId.toString() === part._id.toString());
        const totalInQty = partStockIns.reduce((sum, si) => sum + si.stockInQuantity, 0);
        const remainingValue = (part.quantity || 0) * (part.unitprice || 0);
        const grandTotalValue = remainingValue + totalOutValue;
        
        return {
          spareName: part.name,
          category: part.category,
          unitPrice: part.unitprice,
          storedQuantity: totalInQty,
          stockOutQuantity: totalOutQty,
          remainingQuantity: part.quantity,
          remainingValue,
          stockOutValue: totalOutValue,
          grandTotalValue
        };
      });
      
      res.json(report);
    } else {
      const report = dbMemory.spareParts.map(part => {
        const partStockOuts = dbMemory.stockOut.filter(so => so.sparePartsId === part._id);
        const totalOutQty = partStockOuts.reduce((sum, so) => sum + so.stockOutQuantity, 0);
        const totalOutValue = partStockOuts.reduce((sum, so) => sum + (so.stockOutTotalPrice || 0), 0);
        const partStockIns = dbMemory.stockIn.filter(si => si.sparePartsId === part._id);
        const totalInQty = partStockIns.reduce((sum, si) => sum + si.stockInQuantity, 0);
        const remainingValue = (part.quantity || 0) * (part.unitprice || 0);
        const grandTotalValue = remainingValue + totalOutValue;
        
        return {
          spareName: part.name,
          category: part.category,
          unitPrice: part.unitprice,
          storedQuantity: totalInQty,
          stockOutQuantity: totalOutQty,
          remainingQuantity: part.quantity,
          remainingValue,
          stockOutValue: totalOutValue,
          grandTotalValue
        };
      });
      res.json(report);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getDailyStockOutReport = async (req, res) => {
  try {
    if (isDBConnected()) {
      const stockOuts = await StockOut.find()
        .populate('sparePartsId')
        .populate('userId', 'username')
        .sort({ stockOutDate: -1 });
      res.json(stockOuts);
    } else {
      res.json(dbMemory.stockOut);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// --- Financial Summary ---
export const getFinancialSummary = async (req, res) => {
  try {
    if (isDBConnected()) {
      const stockOuts = await StockOut.find();
      const parts = await SparePart.find();

      const totalStockOutRevenue = stockOuts.reduce((sum, so) => sum + (so.stockOutTotalPrice || 0), 0);
      const totalRemainingStockValue = parts.reduce((sum, p) => sum + (p.totalprice || 0), 0);

      res.json({
        totalStockOutRevenue,
        totalRemainingStockValue,
        grandTotalInventoryValue: totalStockOutRevenue + totalRemainingStockValue
      });
    } else {
      const totalStockOutRevenue = dbMemory.stockOut.reduce((sum, so) => sum + (so.stockOutTotalPrice || 0), 0);
      const totalRemainingStockValue = dbMemory.spareParts.reduce((sum, p) => sum + (p.totalprice || 0), 0);

      res.json({
        totalStockOutRevenue,
        totalRemainingStockValue,
        grandTotalInventoryValue: totalStockOutRevenue + totalRemainingStockValue
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

