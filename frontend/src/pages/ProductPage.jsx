import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getProduct } from '../api/products'
import { useCartStore } from '../store/cartStore'

export default function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const addItem = useCartStore(state => state.addItem)
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    getProduct(id)
      .then(res => setProduct(res.data))
      .catch(() => navigate('/'))
      .finally(() => setLoading(false))
  }, [id])

  const handleBuy = () => {
    addItem(product)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) return (
    <div style={{padding:'80px', textAlign:'center', color:'#888', fontSize:'14px'}}>
      <div style={{fontSize:'32px', marginBottom:'12px'}}>⏳</div>
      Загружаем товар...
    </div>
  )

  if (!product) return null

  return (
    <div style={{padding:'24px 32px', background:'#f5f5f7', minHeight:'100vh'}}>

      {/* Хлебные крошки */}
      <div style={{fontSize:'13px', color:'#888', marginBottom:'20px',
        display:'flex', alignItems:'center', gap:'6px'}}>
        <Link to="/" style={{color:'#378ADD'}}>Каталог</Link>
        <span>→</span>
        <span style={{color:'#1a1a1a'}}>{product.name}</span>
      </div>

      <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'24px',
        maxWidth:'900px'}}>

        {/* Фото */}
        <div style={{background:'#fff', borderRadius:'16px',
          border:'0.5px solid #e5e5e5', padding:'32px',
          display:'flex', alignItems:'center', justifyContent:'center',
          minHeight:'360px'}}>
          {product.image ? (
            <img src={product.image} alt={product.name}
              style={{maxWidth:'100%', maxHeight:'300px', objectFit:'contain'}} />
          ) : (
            <div style={{width:'120px', height:'200px', background:'#f0f0f0',
              borderRadius:'16px', display:'flex', alignItems:'center',
              justifyContent:'center', fontSize:'48px'}}>
              📱
            </div>
          )}
        </div>

        {/* Инфо */}
        <div style={{display:'flex', flexDirection:'column', gap:'0'}}>
          <div style={{background:'#fff', borderRadius:'16px',
            border:'0.5px solid #e5e5e5', padding:'24px', marginBottom:'12px'}}>

            <div style={{fontSize:'11px', color:'#aaa', textTransform:'uppercase',
              letterSpacing:'1px', marginBottom:'8px'}}>
              {product.manufacturer?.name}
            </div>
            <h1 style={{fontSize:'20px', fontWeight:'500', color:'#0c1a2e',
              lineHeight:'1.3', marginBottom:'16px'}}>
              {product.name}
            </h1>

            <div style={{fontSize:'30px', fontWeight:'500', color:'#0c1a2e',
              marginBottom:'20px'}}>
              {Number(product.sale_price).toLocaleString('ru-RU')} ₽
            </div>

            <button onClick={handleBuy}
              style={{width:'100%', background: added ? '#0F6E56' : '#378ADD',
                color:'#fff', border:'none', borderRadius:'10px', padding:'14px',
                fontSize:'15px', cursor:'pointer', fontWeight:'500',
                marginBottom:'10px', transition:'background 0.2s'}}>
              {added ? '✓ Добавлено в корзину' : 'Добавить в корзину'}
            </button>

            <Link to="/cart"
              style={{display:'block', textAlign:'center', background:'#0c1a2e',
                color:'#fff', borderRadius:'10px', padding:'14px', fontSize:'15px',
                fontWeight:'500'}}>
              Перейти в корзину
            </Link>
          </div>

          {/* Характеристики */}
          <div style={{background:'#fff', borderRadius:'16px',
            border:'0.5px solid #e5e5e5', padding:'20px'}}>
            <div style={{fontSize:'14px', fontWeight:'500', marginBottom:'14px',
              color:'#1a1a1a'}}>
              Характеристики
            </div>
            {[
              {label:'Тип', value: product.product_type === 'phone' ? 'Телефон' : 'Аксессуар'},
              {label:'Производитель', value: product.manufacturer?.name || '—'},
              {label:'Артикул', value: product.article},
              {label:'Гарантия', value: `${product.warranty_months} месяцев`},
            ].map(row => (
              <div key={row.label} style={{display:'flex', justifyContent:'space-between',
                padding:'10px 0', borderBottom:'0.5px solid #f5f5f5', fontSize:'13px'}}>
                <span style={{color:'#888'}}>{row.label}</span>
                <span style={{fontWeight:'500', color:'#1a1a1a'}}>{row.value}</span>
              </div>
            ))}

            {product.description && (
              <div style={{marginTop:'14px', fontSize:'13px', color:'#666',
                lineHeight:'1.7'}}>
                {product.description}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Блок гарантии */}
      <div style={{maxWidth:'900px', marginTop:'16px', display:'grid',
        gridTemplateColumns:'repeat(3, 1fr)', gap:'12px'}}>
        {[
          {icon:'🛡️', title:'Официальная гарантия', desc:`${product.warranty_months} месяцев`},
          {icon:'🚚', title:'Быстрая доставка', desc:'По всему городу'},
          {icon:'🔄', title:'Возврат', desc:'14 дней без вопросов'},
        ].map(item => (
          <div key={item.title} style={{background:'#fff', borderRadius:'12px',
            border:'0.5px solid #e5e5e5', padding:'16px',
            display:'flex', gap:'12px', alignItems:'center'}}>
            <div style={{fontSize:'24px'}}>{item.icon}</div>
            <div>
              <div style={{fontSize:'13px', fontWeight:'500', color:'#1a1a1a',
                marginBottom:'2px'}}>
                {item.title}
              </div>
              <div style={{fontSize:'12px', color:'#888'}}>{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}