import React, { useEffect, useState } from 'react';
import axios from 'axios';

function currency(n){ return '₹' + Number(n).toFixed(2); }

export default function App(){
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutMsg, setCheckoutMsg] = useState('');

  useEffect(()=>{
    async function load(){ 
      try{
        const res = await axios.get('/api/products');
        setProducts(res.data);
      }catch(e){ console.error(e); }
      setLoading(false);
    }
    load();
  },[]);

  function add(p){
    setCart(prev=>{
      const found = prev.find(i=>i.id===p.id);
      if(found) return prev.map(i=> i.id===p.id ? {...i, qty: Math.min(i.qty+1, p.stock)} : i);
      return [...prev, {...p, qty:1}];
    });
  }
  function updateQty(id, qty){
    setCart(prev=> prev.map(i=> i.id===id ? {...i, qty: Math.max(0, qty)} : i).filter(i=>i.qty>0));
  }
  async function checkout(){
    const customer = { name: 'Guest', email: 'guest@example.com' };
    try{
      const res = await axios.post('/api/checkout', { cart, customer });
      if(res.data && res.data.order){
        setCheckoutMsg('Order placed: ' + res.data.order.id);
        setCart([]);
      }
    }catch(e){ setCheckoutMsg('Checkout failed'); console.error(e); }
  }

  return (
    <div className="container">
      <header style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
        <h1>ShopEase</h1>
        <div>
          <button className="btn" onClick={()=>{ window.scrollTo({top:0, behavior:'smooth'}) }}>View site</button>
        </div>
      </header>

      <section style={{marginTop:20}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12}}>
          <div className="muted">Products</div>
          <div className="muted">Cart: {cart.reduce((s,i)=>s+i.qty,0)} items</div>
        </div>

        {loading ? <div className="muted">Loading...</div> :
          <div className="grid">
            {products.map(p=>(
              <div className="card" key={p.id}>
                <img src={p.images[0]} alt={p.title} style={{width:'100%', height:160, objectFit:'contain', borderRadius:8}} />
                <h3 style={{marginTop:8}}>{p.title}</h3>
                <div className="muted">{p.category} · {p.rating}★</div>
                <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:8}}>
                  <div style={{fontWeight:700}}>{currency(p.price)}</div>
                  <div style={{display:'flex', gap:8}}>
                    <button className="btn" onClick={()=>add(p)}>Add</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        }
      </section>

      <aside style={{marginTop:24, background:'#fff', padding:12, borderRadius:10}}>
        <h3>Cart</h3>
        {cart.length===0 && <div className="muted">Cart is empty</div>}
        {cart.map(it=>(
          <div key={it.id} style={{display:'flex', justifyContent:'space-between', gap:12, marginTop:8}}>
            <div style={{flex:1}}>{it.title} <div className="muted">{currency(it.price)} × {it.qty}</div></div>
            <div style={{display:'flex', gap:6}}>
              <button onClick={()=>updateQty(it.id, it.qty-1)}>-</button>
              <button onClick={()=>updateQty(it.id, it.qty+1)}>+</button>
            </div>
          </div>
        ))}
        <div style={{marginTop:12, display:'flex', justifyContent:'space-between', alignItems:'center'}}>
          <strong>Total</strong>
          <div>{currency(cart.reduce((s,i)=>s+i.price*i.qty,0))}</div>
        </div>
        <div style={{marginTop:12, display:'flex', gap:8}}>
          <button className="btn" onClick={checkout} disabled={cart.length===0}>Checkout (mock)</button>
          <button onClick={()=>setCart([])}>Clear</button>
        </div>
        {checkoutMsg && <div style={{marginTop:12}} className="muted">{checkoutMsg}</div>}
      </aside>

      <footer style={{marginTop:32, textAlign:'center'}} className="muted">© {new Date().getFullYear()} ShopEase — demo</footer>
    </div>
  );
}
