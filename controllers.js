const { db, migrate } = require('./db');
const { v4: uuidv4 } = require('uuid');

function initDb(){
  migrate();
}

function seedProducts(){
  const count = db.prepare('SELECT count(*) as c FROM products').get().c;
  if(count>0) return;
  const products = [
    { id: 'p-001', title:'Minimalist Leather Wallet', description:'Hand-stitched vegetable-tanned leather wallet.', price:49.0, category:'Accessories', stock:23, rating:4.7, images: JSON.stringify(['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&q=80']) },
    { id: 'p-002', title:'Noise-Cancelling Headphones', description:'Studio-grade noise cancellation.', price:199.99, category:'Electronics', stock:12, rating:4.5, images: JSON.stringify(['https://images.unsplash.com/photo-1511376777868-611b54f68947?w=1200&q=80']) },
    { id: 'p-003', title:'Ceramic Coffee Set', description:'Hand-glazed ceramic set: 2 cups + saucers.', price:34.5, category:'Home', stock:40, rating:4.8, images: JSON.stringify(['https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=1200&q=80']) },
    { id: 'p-004', title:'Organic Cotton T-Shirt', description:'Soft organic cotton tee — modern fit.', price:25.0, category:'Clothing', stock:150, rating:4.3, images: JSON.stringify(['https://images.unsplash.com/photo-1530845642239-1b1a0a8d1e59?w=1200&q=80']) },
    { id: 'p-005', title:'Smart LED Desk Lamp', description:'Adjustable color temperature, touch dimmer.', price:59.99, category:'Electronics', stock:34, rating:4.4, images: JSON.stringify(['https://images.unsplash.com/photo-1503602642458-232111445657?w=1200&q=80']) }
  ];
  const insert = db.prepare('INSERT INTO products (id,title,description,price,category,stock,rating,images) VALUES (@id,@title,@description,@price,@category,@stock,@rating,@images)');
  const tx = db.transaction((arr)=>{ for(const p of arr) insert.run(p); });
  tx(products);
}

function getProducts(){
  const rows = db.prepare('SELECT * FROM products').all();
  return rows.map(r=>({ ...r, images: JSON.parse(r.images) }));
}

function createOrder(cart, customer){
  const id = 'ORD-' + uuidv4().slice(0,8);
  const payload = { cart, customer, total: cart.reduce((s,i)=>s+(i.price*i.qty),0) };
  db.prepare('INSERT INTO orders (id, created_at, payload) VALUES (?, ?, ?)').run(id, Date.now(), JSON.stringify(payload));
  return { id, ...payload };
}

module.exports = { initDb, seedProducts, getProducts, createOrder };
