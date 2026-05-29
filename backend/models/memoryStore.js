// In-memory data store for preview when MongoDB is not available
export const dbMemory = {
  users: [
    { _id: 'u1', username: 'admin', password: 'adminPassword123', recoveryQuestion: 'Your first car model?', recoveryAnswer: 'Toyota' }
  ],
  spareParts: [
    { _id: 'p1', name: 'Brake Pad', category: 'Braking', quantity: 50, unitprice: 15000, totalprice: 750000 },
    { _id: 'p2', name: 'Oil Filter', category: 'Engine', quantity: 100, unitprice: 5000, totalprice: 500000 },
    { _id: 'p3', name: 'Spark Plug', category: 'Ignition', quantity: 200, unitprice: 2500, totalprice: 500000 }
  ],
  stockIn: [],
  stockOut: []
};
