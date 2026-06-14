import { useCartStore } from '../store/cartStore'
import { useAuthStore } from '../store/authStore'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../store/authStore'
import { useState } from 'react'


export default function CartPage() {
  const { items, removeItem, updateQty, clear, total } = useCartStore()
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const [placing, setPlacing] = useState(false)
  const [done, setDone] = useState(false)
  const [paymentType, setPaymentType] = useState('card')
  const [phone, setPhone] = useState('')
    const addItem = useCartStore(state => state.addItem)

  const handleOrder = async () => {
    if (!user) { navigate('/login'); return }
    setPlacing(true)
    try {
      await api.post('/orders/', {
        payment_type: paymentType,
        items: items.map(i => ({
          product: i.id,
          quantity: i.qty,
          price: i.sale_price,
        }))
      })
      clear()
      setDone(true)
    } catch (e) {
      alert('Ошибка при оформлении заказа')
    } finally {
      setPlacing(false)
    }
  }

  if (done) return (
    <div style={{padding:'80px 32px', textAlign:'center'}}>
      <div style={{fontSize:'48px', marginBottom:'16px'}}>🎉</div>
      <div style={{fontSize:'18px', fontWeight:'500', marginBottom:'8px'}}>
        Заказ оформлен!
      </div>
      <div style={{fontSize:'14px', color:'#888', marginBottom:'24px'}}>
        Менеджер свяжется с вами для подтверждения
      </div>
      <Link to="/" style={{background:'#0c1a2e', color:'#fff', borderRadius:'8px',
        padding:'10px 24px', textDecoration:'none', fontSize:'14px'}}>
        Вернуться в каталог
      </Link>
    </div>
  )

  if (items.length === 0) return (
    <div style={{padding:'80px 32px', textAlign:'center'}}>
      <div style={{fontSize:'48px', marginBottom:'16px'}}>🛒</div>
      <div style={{fontSize:'16px', fontWeight:'500', marginBottom:'8px'}}>
        Корзина пуста
      </div>
      <div style={{fontSize:'14px', color:'#888', marginBottom:'24px'}}>
        Добавьте товары из каталога
      </div>
      <Link to="/" style={{background:'#0c1a2e', color:'#fff', borderRadius:'8px',
        padding:'10px 24px', textDecoration:'none', fontSize:'14px'}}>
        Перейти в каталог
      </Link>
    </div>
  )

  return (
    <div style={{padding:'24px 32px'}}>
      <h2 style={{fontSize:'16px', fontWeight:'500', marginBottom:'20px'}}>Корзина</h2>

      <div style={{display:'grid', gridTemplateColumns:'1fr 340px', gap:'20px',
        alignItems:'start'}}>

        {/* Список товаров */}
        <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
          {items.map(item => (
            <div key={item.id} style={{background:'#fff', borderRadius:'12px',
              border:'0.5px solid #e5e5e5', padding:'16px',
              display:'flex', alignItems:'center', gap:'16px'}}>

              <div style={{width:'72px', height:'72px', background:'#f5f5f7',
                borderRadius:'8px', display:'flex', alignItems:'center',
                justifyContent:'center', flexShrink:0}}>
                {item.image
                  ? <img src={item.image} alt={item.name}
                      style={{maxWidth:'64px', maxHeight:'64px', objectFit:'contain'}} />
                  : <div style={{width:'36px', height:'60px', background:'#e0e0e0',
                      borderRadius:'6px'}} />
                }
              </div>

              <div style={{flex:1}}>
                <div style={{fontSize:'13px', color:'#888', marginBottom:'2px'}}>
                  {item.manufacturer?.name}
                </div>
                <div style={{fontSize:'14px', fontWeight:'500', marginBottom:'8px'}}>
                  {item.name}
                </div>
                <div style={{fontSize:'16px', fontWeight:'500', color:'#0c1a2e'}}>
                  {Number(item.sale_price).toLocaleString('ru-RU')} ₸
                </div>
              </div>

              {/* Количество */}
              <div style={{display:'flex', alignItems:'center', gap:'8px'}}>
                <button onClick={() => updateQty(item.id, item.qty - 1)}
                  style={{width:'28px', height:'28px', borderRadius:'50%',
                    border:'0.5px solid #ddd', background:'#fff', fontSize:'16px',
                    cursor:'pointer', display:'flex', alignItems:'center',
                    justifyContent:'center', color:'#333'}}>
                  −
                </button>
                <span style={{fontSize:'14px', fontWeight:'500', minWidth:'20px',
                  textAlign:'center'}}>
                  {item.qty}
                </span>
                <button onClick={() => updateQty(item.id, item.qty + 1)}
                  style={{width:'28px', height:'28px', borderRadius:'50%',
                    border:'0.5px solid #ddd', background:'#fff', fontSize:'16px',
                    cursor:'pointer', display:'flex', alignItems:'center',
                    justifyContent:'center', color:'#333'}}>
                  +
                </button>
              </div>

              <div style={{fontSize:'16px', fontWeight:'500', minWidth:'100px',
                textAlign:'right'}}>
                {(Number(item.sale_price) * item.qty).toLocaleString('ru-RU')} ₸
              </div>

              <button onClick={() => removeItem(item.id)}
                style={{background:'none', border:'none', cursor:'pointer',
                  color:'#ccc', fontSize:'18px', padding:'4px'}}>
                ✕
              </button>
            </div>
          ))}
        </div>

        {/* Итого */}
        <div style={{background:'#fff', borderRadius:'12px',
          border:'0.5px solid #e5e5e5', padding:'24px'}}>
          <div style={{fontSize:'15px', fontWeight:'500', marginBottom:'20px'}}>
            Итого
          </div>

          <div style={{display:'flex', justifyContent:'space-between',
            fontSize:'13px', color:'#888', marginBottom:'8px'}}>
            <span>Товаров</span>
            <span>{items.reduce((s,i) => s + i.qty, 0)} шт.</span>
          </div>

          <div style={{display:'flex', justifyContent:'space-between',
            fontSize:'18px', fontWeight:'500', color:'#0c1a2e',
            paddingTop:'12px', borderTop:'0.5px solid #f0f0f0', marginBottom:'20px'}}>
            <span>Сумма</span>
            <span>{total().toLocaleString('ru-RU')} ₸</span>
          </div>

          {/* Тип оплаты */}
          <div style={{marginBottom:'20px'}}>
            <div style={{fontSize:'13px', color:'#666', marginBottom:'10px'}}>
              Способ оплаты
            </div>
            {[{key:'card', label:'Картой'}, {key:'cash', label:'Наличными'}].map(p => (
              <label key={p.key} style={{display:'flex', alignItems:'center',
                gap:'8px', marginBottom:'8px', cursor:'pointer', fontSize:'14px'}}>
                <input type="radio" name="payment" value={p.key}
                  checked={paymentType === p.key}
                  onChange={() => setPaymentType(p.key)} />
                {p.label}
              </label>
            ))}
          </div>

          {/* Телефон */}
          <div style={{marginBottom:'16px'}}>
            <label style={{display:'block', fontSize:'13px', color:'#666', marginBottom:'6px'}}>
              Телефон для связи
            </label>
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+7 777 000 00 00"
              required
              style={{width:'100%', padding:'10px 14px', borderRadius:'8px',
                border:'0.5px solid #ddd', fontSize:'14px', outline:'none',
                boxSizing:'border-box'}}
            />
          </div>

          <button onClick={handleOrder} disabled={placing}
            style={{width:'100%', background:'#0c1a2e', color:'#fff', border:'none',
              borderRadius:'8px', padding:'12px', fontSize:'14px', cursor:'pointer',
              fontWeight:'500', opacity: placing ? 0.7 : 1}}>
            {placing ? 'Оформляем...' : 'Оформить заказ'}
          </button>

          {!user && (
            <div style={{textAlign:'center', marginTop:'12px', fontSize:'12px', color:'#888'}}>
              Нужно <Link to="/login" style={{color:'#378ADD'}}>войти</Link> для оформления
            </div>
          )}
        </div>
      </div>
    </div>
  )
}