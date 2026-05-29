import express from 'express';
import * as authController from '../controllers/authController.js';
import * as inventoryController from '../controllers/inventoryController.js';
import { isAuthenticated } from '../middleware/authMiddleware.js';

const router = express.Router();

// Auth
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.getMe);
router.get('/auth/recovery-question/:username', authController.getRecoveryQuestion);
router.post('/auth/reset-password', authController.resetPassword);

// Spare Parts
router.get('/spare-parts', isAuthenticated, inventoryController.getSpareParts);
router.post('/spare-parts', isAuthenticated, inventoryController.addSparePart);

// Stock In
router.get('/stock-in', isAuthenticated, inventoryController.getStockIns);
router.post('/stock-in', isAuthenticated, inventoryController.addStockIn);
router.put('/stock-in/:id', isAuthenticated, inventoryController.updateStockIn);
router.delete('/stock-in/:id', isAuthenticated, inventoryController.deleteStockIn);

// Stock Out
router.get('/stock-out', isAuthenticated, inventoryController.getAllStockOut);
router.post('/stock-out', isAuthenticated, inventoryController.addStockOut);
router.put('/stock-out/:id', isAuthenticated, inventoryController.updateStockOut);
router.delete('/stock-out/:id', isAuthenticated, inventoryController.deleteStockOut);

// Reports
router.get('/reports/stock-status', isAuthenticated, inventoryController.getDailyStockStatus);
router.get('/reports/daily-stockout', isAuthenticated, inventoryController.getDailyStockOutReport);
router.get('/reports/financial-summary', isAuthenticated, inventoryController.getFinancialSummary);

export default router;
