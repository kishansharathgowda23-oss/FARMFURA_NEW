import { Router } from 'express';
import { categories, products } from '../../constants/products.js';
import { getDb } from '../../config/db.js';

const router = Router();

// Helper to merge static and custom vegetables
function getAllProducts(db) {
  const customVegetables = db.customVegetables || [];
  return [...products, ...customVegetables];
}

router.get('/categories', (_req, res) => {
  res.json(categories);
});

router.get('/', (req, res) => {
  const category = req.query.category || 'all';
  const search = (req.query.search || '').toLowerCase().trim();
  const db = getDb();
  const overrides = db.productOverrides || {};
  const allProducts = getAllProducts(db);

  let list = allProducts
    .map((product) => ({
      ...product,
      price: overrides[product.id],
    }))
    .filter((product) => product.price != null);
  if (category !== 'all') {
    list = list.filter((p) => p.category === category);
  }
  if (search) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        (p.names?.kn && p.names.kn.toLowerCase().includes(search)) ||
        (p.names?.hi && p.names.hi.toLowerCase().includes(search))
    );
  }
  res.json(list);
});

router.get('/:id', (req, res) => {
  const productId = Number(req.params.id);
  const db = getDb();
  const allProducts = getAllProducts(db);
  const product = allProducts.find((p) => p.id === productId);
  
  if (!product) return res.status(404).json({ error: 'Product not found' });
  
  const overrides = db.productOverrides || {};
  const price = overrides[productId];
  
  if (price == null) {
    return res.status(404).json({ error: 'Product price not set by admin' });
  }
  
  res.json({ ...product, price });
});

export default router;
