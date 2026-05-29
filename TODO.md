# Implementation Plan

## Steps

- [x] 1. Update `backend/models/SparePart.js` — remove quantity input requirement, default to 0
- [x] 2. Update `backend/controllers/inventoryController.js` — add StockIn CRUD (get, update, delete), update addSparePart
- [x] 3. Update `backend/routes/apiRoutes.js` — wire new StockIn endpoints
- [x] 4. Update `frontend/src/pages/SparePartPage.jsx` — remove quantity field from form
- [x] 5. Update `frontend/src/pages/StockInPage.jsx` — add CRUD table, totals, edit/delete
- [x] 6. Test the application
