import { useState, useEffect } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { useCartStore } from './store/cartStore'
import { getProducts } from './api/products'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CartPage from './pages/CartPage'
import ProductPage from './pages/ProductPage'
import './App.css'

function CatalogPage() {
  const addItem = useCartStore(state => state.addItem)
  const [products, setProducts] = useState([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [added, setAdded] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    getProducts().then(res => setProducts(res.data))
  }, [])

  const filtered = products.filter(p => {
    const matchType = filter === 'all' || p.product_type === filter
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    return matchType && matchSearch
  })

  const handleAdd = (product) => {
    addItem(product)
    setAdded(product.id)
    setTimeout(() => setAdded(null), 1500)
  }

  const manufacturers = [...new Set(products.map(p => p.manufacturer?.name).filter(Boolean))]

  return (
    <div className="fade-in">
      {/* Баннер */}
      <div style={{background:'linear-gradient(135deg, #0c1a2e 0%, #1a3a5c 100%)',
        padding:'40px 32px', display:'flex', justifyContent:'space-between',
        alignItems:'center', minHeight:'180px'}}>
        <div>
          <div style={{color:'rgba(255,255,255,.5)', fontSize:'12px',
            letterSpacing:'1px', textTransform:'uppercase', marginBottom:'10px'}}>
            Официальный магазин
          </div>
          <h1 style={{color:'#fff', fontSize:'26px', fontWeight:'500',
            lineHeight:'1.3', marginBottom:'10px'}}>
            Лучшие смартфоны<br/>по честным ценам
          </h1>
          <p style={{color:'rgba(255,255,255,.55)', fontSize:'14px', marginBottom:'20px'}}>
            Гарантия · Рассрочка · Сервисный центр
          </p>
          <div style={{display:'flex', gap:'10px'}}>
            <button
              onClick={() => setFilter('phone')}
              style={{background:'#378ADD', color:'#fff', border:'none',
                borderRadius:'8px', padding:'9px 20px', fontSize:'13px',
                fontWeight:'500'}}>
              Смотреть каталог
            </button>
            <button
              onClick={() => navigate('/repair')}
              style={{background:'rgba(255,255,255,.1)', color:'#fff',
                border:'0.5px solid rgba(255,255,255,.2)', borderRadius:'8px',
                padding:'9px 20px', fontSize:'13px'}}>
              Сдать в ремонт
            </button>
          </div>
        </div>
          <div style={{display:'flex', gap:'12px', alignItems:'flex-end'}}>
              <img src="/phones/iphone.png" alt="iPhone"
                style={{height:'150px', objectFit:'contain',
                  filter:'drop-shadow(0 8px 24px rgba(0,0,0,0.3))'}} />
              <img src="/phones/samsung.png" alt="Samsung"
                style={{height:'175px', objectFit:'contain', marginBottom:'-10px',
                  filter:'drop-shadow(0 8px 24px rgba(0,0,0,0.3))'}} />
              <img src="/phones/xiaomi.png" alt="Xiaomi"
                style={{height:'155px', objectFit:'contain',
                  filter:'drop-shadow(0 8px 24px rgba(0,0,0,0.3))'}} />
            </div>
      </div>

      {/* Фильтры */}
      <div style={{background:'#fff', padding:'12px 32px', display:'flex',
        gap:'6px', borderBottom:'0.5px solid #e5e5e5', overflowX:'auto'}}>
        {[
          {key:'all', label:'Все товары'},
          {key:'phone', label:'Телефоны'},
          {key:'accessory', label:'Аксессуары'},
          ...manufacturers.map(m => ({key:`m_${m}`, label:m, manufacturer:m}))
        ].map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            style={{padding:'6px 16px', borderRadius:'20px', fontSize:'12px',
              whiteSpace:'nowrap', border:'0.5px solid',
              borderColor: filter===f.key ? '#0c1a2e' : '#e0e0e0',
              background: filter===f.key ? '#0c1a2e' : '#fff',
              color: filter===f.key ? '#fff' : '#666',
              fontWeight: filter===f.key ? '500' : '400'}}>
            {f.label}
          </button>
        ))}

        <div style={{marginLeft:'auto', background:'#f5f5f7',
          border:'0.5px solid #e5e5e5', borderRadius:'20px', padding:'6px 14px',
          display:'flex', alignItems:'center', gap:'8px', minWidth:'180px'}}>
          <span style={{fontSize:'13px', color:'#aaa'}}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Поиск..."
            style={{background:'none', border:'none', outline:'none',
              fontSize:'13px', color:'#333', width:'100%'}} />
        </div>
      </div>

      <div style={{padding:'24px 32px', background:'#f5f5f7'}}>
        <div style={{display:'flex', justifyContent:'space-between',
          alignItems:'center', marginBottom:'16px'}}>
          <h2 style={{fontSize:'15px', fontWeight:'500', color:'#1a1a1a'}}>
            {filter === 'all' ? 'Все товары' :
             filter === 'phone' ? 'Телефоны' :
             filter === 'accessory' ? 'Аксессуары' : filter.replace('m_','')}
          </h2>
          <span style={{fontSize:'13px', color:'#888'}}>
            {filtered.length} товаров
          </span>
        </div>

        {filtered.length === 0 ? (
          <div style={{textAlign:'center', padding:'80px', color:'#888', fontSize:'14px'}}>
            <div style={{fontSize:'40px', marginBottom:'12px'}}>🔍</div>
            Товары не найдены
          </div>
        ) : (
          <div style={{display:'grid',
            gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'14px'}}>
            {filtered.map((product, idx) => (
              <div key={product.id} className="card-hover"
                style={{background:'#fff', borderRadius:'12px',
                  border:'0.5px solid #e5e5e5', overflow:'hidden',
                  animation:`fadeIn 0.3s ease ${idx * 0.05}s both`}}>

                {/* Картинка */}
                <div style={{background:'#f8f8f8', height:'160px', display:'flex',
                  alignItems:'center', justifyContent:'center', position:'relative',
                  cursor:'pointer'}}
                  onClick={() => navigate(`/product/${product.id}`)}>
                  {idx === 0 && (
                    <div style={{position:'absolute', top:'10px', left:'10px',
                      background:'#E6F1FB', color:'#0C447C', fontSize:'10px',
                      fontWeight:'500', padding:'2px 8px', borderRadius:'10px'}}>
                      Хит
                    </div>
                  )}
                  {idx === 1 && (
                    <div style={{position:'absolute', top:'10px', left:'10px',
                      background:'#EAF3DE', color:'#27500A', fontSize:'10px',
                      fontWeight:'500', padding:'2px 8px', borderRadius:'10px'}}>
                      Новинка
                    </div>
                  )}
                  {product.image
                    ? <img src={product.image} alt={product.name}
                        style={{maxHeight:'140px', maxWidth:'100%', objectFit:'contain'}} />
                    : <div style={{width:'56px', height:'96px', background:'#e8e8e8',
                        borderRadius:'10px', position:'relative'}}>
                        <div style={{position:'absolute', top:'8px', left:'50%',
                          transform:'translateX(-50%)', width:'16px', height:'2px',
                          background:'#d0d0d0', borderRadius:'2px'}} />
                      </div>
                  }
                </div>

                <div style={{padding:'14px'}}>
                  <div style={{fontSize:'10px', color:'#aaa', marginBottom:'4px',
                    textTransform:'uppercase', letterSpacing:'0.5px'}}>
                    {product.manufacturer?.name}
                  </div>
                  <Link to={`/product/${product.id}`}
                    style={{textDecoration:'none', color:'inherit'}}>
                    <div style={{fontSize:'13px', fontWeight:'500', marginBottom:'8px',
                      lineHeight:'1.4', color:'#1a1a1a'}}>
                      {product.name}
                    </div>
                  </Link>
                  <div style={{fontSize:'17px', fontWeight:'500', color:'#0c1a2e',
                    marginBottom:'12px'}}>
                    {Number(product.sale_price).toLocaleString('ru-RU')} ₸
                  </div>
                  <div style={{display:'flex', justifyContent:'space-between',
                    alignItems:'center'}}>
                    <span style={{fontSize:'10px', color:'#bbb'}}>
                      Гарантия {product.warranty_months} мес.
                    </span>
                    <button onClick={() => handleAdd(product)}
                      style={{background: added===product.id ? '#0F6E56' : '#378ADD',
                        color:'#fff', border:'none', borderRadius:'7px',
                        padding:'6px 14px', fontSize:'12px', fontWeight:'500',
                        transition:'background 0.2s'}}>
                      {added===product.id ? '✓ Добавлено' : 'В корзину'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Блок ремонта */}
        <div style={{marginTop:'24px', background:'#fff', borderRadius:'12px',
          border:'0.5px solid #e5e5e5', padding:'18px 20px',
          display:'flex', gap:'16px', alignItems:'center'}}>
          <div style={{width:'44px', height:'44px', borderRadius:'10px',
            background:'#E6F1FB', display:'flex', alignItems:'center',
            justifyContent:'center', flexShrink:0, fontSize:'20px'}}>
            🔧
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:'14px', fontWeight:'500', color:'#1a1a1a',
              marginBottom:'3px'}}>
              Нужен ремонт телефона?
            </div>
            <div style={{fontSize:'12px', color:'#888'}}>
              Оставьте заявку онлайн — мастер свяжется в течение часа
            </div>
          </div>
          <button onClick={() => navigate('/repair')}
            style={{background:'#0c1a2e', color:'#fff', border:'none',
              borderRadius:'8px', padding:'8px 18px', fontSize:'13px',
              fontWeight:'500', whiteSpace:'nowrap'}}>
            Оставить заявку
          </button>
        </div>
      </div>

      {/* Футер */}
      <footer style={{background:'#0c1a2e', padding:'32px', marginTop:'0'}}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr 1fr',
          gap:'24px', marginBottom:'24px'}}>
          {[
            {title:'PhoneShop', items:[
              {text:'Магазин сотовых телефонов', link:null},
              {text:'с сервисным центром', link:null},
            ]},
            {title:'Покупателям', items:[
              {text:'Каталог товаров', link:'/'},
              {text:'Заявка на ремонт', link:'/repair'},
              {text:'Личный кабинет', link:'/profile'},
            ]},
            {title:'Контакты', items:[
              {text:'+7 800 000 00 00', link:null},
              {text:'info@phoneshop.kz', link:null},
            ]},
          ].map(col => (
            <div key={col.title}>
              <div style={{color:'rgba(255,255,255,.9)', fontSize:'13px',
                fontWeight:'500', marginBottom:'10px'}}>
                {col.title}
              </div>
              {col.items.map(item => (
                <div key={item.text} style={{marginBottom:'4px'}}>
                  {item.link ? (
                    <Link to={item.link}
                      style={{color:'rgba(255,255,255,.4)', fontSize:'12px',
                        lineHeight:'1.6', textDecoration:'none',
                        transition:'color 0.15s'}}
                      onMouseEnter={e => e.target.style.color='rgba(255,255,255,.8)'}
                      onMouseLeave={e => e.target.style.color='rgba(255,255,255,.4)'}>
                      {item.text}
                    </Link>
                  ) : (
                    <span style={{color:'rgba(255,255,255,.4)', fontSize:'12px', lineHeight:'1.6'}}>
                      {item.text}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
        <div style={{borderTop:'0.5px solid rgba(255,255,255,.1)',
          paddingTop:'16px', display:'flex', justifyContent:'space-between',
          alignItems:'center'}}>
          <div style={{color:'rgba(255,255,255,.3)', fontSize:'11px'}}>
            © 2025 PhoneShop. Все права защищены.
          </div>
          <div style={{display:'flex', gap:'8px'}}>
            {['VK', 'TG', 'WA'].map(s => (
              <div key={s} style={{width:'28px', height:'28px', borderRadius:'6px',
                background:'rgba(255,255,255,.08)',
                border:'0.5px solid rgba(255,255,255,.1)',
                display:'flex', alignItems:'center', justifyContent:'center',
                color:'rgba(255,255,255,.4)', fontSize:'10px', fontWeight:'500'}}>
                {s}
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}


function ProfilePage() {
  const { user } = useAuthStore()
  const [orders, setOrders] = useState([])
  const [activeTab, setActiveTab] = useState('profile')

  useEffect(() => {
    if (user) {
      import('./store/authStore').then(({ api }) => {
        api.get('/orders/my/').then(res => setOrders(res.data))
      })
    }
  }, [user])

  const initials = user
    ? (user.first_name?.[0] || user.username[0]).toUpperCase()
    : '?'

  const fullName = user
    ? [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username
    : ''

  const statusLabels = {
    anonymous: 'Аноним',
    regular: 'Обычный',
    loyal: 'Постоянный клиент',
    vip: 'VIP',
  }

  const orderStatusColors = {
    new:       { bg: '#E6F1FB', color: '#0C447C' },
    confirmed: { bg: '#E1F5EE', color: '#085041' },
    delivered: { bg: '#EAF3DE', color: '#27500A' },
    cancelled: { bg: '#FCEBEB', color: '#791F1F' },
  }

  const tabs = [
    { key: 'profile', label: 'Профиль' },
    { key: 'orders',  label: `Заказы (${orders.length})` },
    { key: 'repairs', label: `Ремонт (${user?.repairs?.length || 0})` },
  ]

  return (
    <div style={{padding:'24px 32px'}}>
      <h2 style={{fontSize:'16px', fontWeight:'500', marginBottom:'20px'}}>
        Личный кабинет
      </h2>

      {/* Вкладки */}
      <div style={{display:'flex', gap:'8px', marginBottom:'20px'}}>
        {tabs.map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)}
            style={{padding:'7px 18px', borderRadius:'20px', fontSize:'13px',
              cursor:'pointer', border:'0.5px solid',
              borderColor: activeTab===t.key ? '#0c1a2e' : '#ddd',
              background: activeTab===t.key ? '#0c1a2e' : '#fff',
              color: activeTab===t.key ? '#fff' : '#666',
              fontWeight: activeTab===t.key ? '500' : '400'}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Профиль */}
      {activeTab === 'profile' && (
        <div style={{maxWidth:'400px', background:'#fff', borderRadius:'12px',
          border:'0.5px solid #e5e5e5', padding:'20px'}}>
          <div style={{display:'flex', alignItems:'center', gap:'12px', marginBottom:'16px'}}>
            <div style={{width:'44px', height:'44px', borderRadius:'50%',
              background:'#E6F1FB', display:'flex', alignItems:'center',
              justifyContent:'center', fontSize:'14px', fontWeight:'500', color:'#0C447C'}}>
              {initials}
            </div>
            <div>
              <div style={{fontSize:'15px', fontWeight:'500'}}>{fullName}</div>
              <div style={{fontSize:'11px', background:'#E1F5EE', color:'#0F6E56',
                padding:'2px 8px', borderRadius:'10px', display:'inline-block', marginTop:'4px'}}>
                {statusLabels[user?.profile?.status] || 'Клиент'}
              </div>
            </div>
          </div>
          {[
            {label:'Логин',  value: user?.username},
            {label:'Email',  value: user?.email || '—'},
            {label:'Скидка', value: user?.profile?.discount ? `${user.profile.discount}%` : 'Нет'},
            {label:'Телефон',value: user?.profile?.phone || '—'},
          ].map(row => (
            <div key={row.label} style={{display:'flex', justifyContent:'space-between',
              padding:'10px 0', borderBottom:'0.5px solid #f0f0f0', fontSize:'13px'}}>
              <span style={{color:'#888'}}>{row.label}</span>
              <span style={{fontWeight:'500'}}>{row.value}</span>
            </div>
          ))}
        </div>
      )}

      {/* Заказы */}
      {activeTab === 'orders' && (
        <div style={{maxWidth:'700px'}}>
          {orders.length === 0 ? (
            <div style={{background:'#fff', borderRadius:'12px', border:'0.5px solid #e5e5e5',
              padding:'40px', textAlign:'center', color:'#888', fontSize:'14px'}}>
              Заказов пока нет
            </div>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
              {orders.map(order => (
                <div key={order.id} style={{background:'#fff', borderRadius:'12px',
                  border:'0.5px solid #e5e5e5', padding:'16px'}}>
                  <div style={{display:'flex', justifyContent:'space-between',
                    alignItems:'center', marginBottom:'12px'}}>
                    <div>
                      <span style={{fontSize:'14px', fontWeight:'500'}}>
                        Заказ #{order.id}
                      </span>
                      <span style={{fontSize:'12px', color:'#aaa', marginLeft:'10px'}}>
                        {order.created_at}
                      </span>
                    </div>
                    <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
                      <span style={{fontSize:'12px', color:'#888'}}>
                        {order.payment_type}
                      </span>
                      <span style={{fontSize:'11px', padding:'3px 10px',
                        borderRadius:'10px', fontWeight:'500',
                        background: orderStatusColors[order.status]?.bg || '#f0f0f0',
                        color: orderStatusColors[order.status]?.color || '#666'}}>
                        {order.status_display}
                      </span>
                    </div>
                  </div>

                  {/* Товары */}
                  <div style={{borderTop:'0.5px solid #f5f5f5', paddingTop:'10px'}}>
                    {order.items.map((item, i) => (
                      <div key={i} style={{display:'flex', justifyContent:'space-between',
                        fontSize:'13px', padding:'4px 0', color:'#555'}}>
                        <span>{item.name} × {item.quantity}</span>
                        <span style={{fontWeight:'500'}}>
                          {Number(item.price).toLocaleString('ru-RU')} ₸
                        </span>
                      </div>
                    ))}
                  </div>

                  <div style={{display:'flex', justifyContent:'flex-end',
                    marginTop:'10px', paddingTop:'10px', borderTop:'0.5px solid #f5f5f5'}}>
                    <span style={{fontSize:'15px', fontWeight:'500', color:'#0c1a2e'}}>
                      Итого: {Number(order.total_price).toLocaleString('ru-RU')} ₸
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Ремонт */}
      {activeTab === 'repairs' && (
        <div style={{maxWidth:'700px'}}>
          {(!user?.repairs || user.repairs.length === 0) ? (
            <div style={{background:'#fff', borderRadius:'12px', border:'0.5px solid #e5e5e5',
              padding:'40px', textAlign:'center', color:'#888', fontSize:'14px'}}>
              Заявок на ремонт пока нет
            </div>
          ) : (
            <div style={{display:'flex', flexDirection:'column', gap:'12px'}}>
              {user.repairs.map(r => (
                <div key={r.id} style={{background:'#fff', borderRadius:'12px',
                  border:'0.5px solid #e5e5e5', padding:'16px'}}>
                  <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                    <div>
                      <div style={{fontSize:'14px', fontWeight:'500'}}>
                        {r.device_name || r.product_name || 'Устройство'}
                      </div>
                      <div style={{fontSize:'12px', color:'#aaa', marginTop:'4px'}}>
                        {r.imei && `IMEI: ${r.imei} · `}
                        {new Date(r.created_at).toLocaleDateString('ru-RU')}
                      </div>
                      <div style={{fontSize:'13px', color:'#666', marginTop:'6px'}}>
                        {r.description}
                      </div>
                    </div>
                    <span style={{fontSize:'11px', padding:'3px 10px', borderRadius:'10px',
                      fontWeight:'500', whiteSpace:'nowrap', marginLeft:'16px',
                      background: r.status === 'ready' ? '#E1F5EE' :
                                  r.status === 'issued' ? '#EAF3DE' :
                                  r.status === 'in_repair' ? '#FAEEDA' : '#E6F1FB',
                      color: r.status === 'ready' ? '#0F6E56' :
                             r.status === 'issued' ? '#27500A' :
                             r.status === 'in_repair' ? '#633806' : '#0C447C'}}>
                      {r.status_display}
                    </span>
                  </div>
                  {r.comment && (
                    <div style={{marginTop:'10px', padding:'8px 12px', background:'#f9f9f9',
                      borderRadius:'8px', fontSize:'12px', color:'#666'}}>
                      Комментарий мастера: {r.comment}
                    </div>
                  )}

                  {r.invoice_sent && r.repair_cost && (
                    <div style={{marginTop:'12px', padding:'14px 16px',
                      background: r.is_paid ? '#E1F5EE' : '#E6F1FB',
                      borderRadius:'10px',
                      border: `0.5px solid ${r.is_paid ? '#9FE1CB' : '#B5D4F4'}`}}>
                      <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                        <div>
                          <div style={{fontSize:'13px', fontWeight:'500',
                            color: r.is_paid ? '#085041' : '#0C447C', marginBottom:'2px'}}>
                            {r.is_paid ? '✓ Ремонт оплачен' : 'Счёт на оплату ремонта'}
                          </div>
                          <div style={{fontSize:'12px', color: r.is_paid ? '#0F6E56' : '#185FA5'}}>
                            {r.is_paid
                              ? 'Спасибо за оплату! Заберите устройство в магазине'
                              : 'Для оплаты нажмите кнопку или получите счёт на email'}
                          </div>
                        </div>
                        <div style={{fontSize:'20px', fontWeight:'500', color:'#0c1a2e',
                          marginLeft:'16px', whiteSpace:'nowrap'}}>
                          {Number(r.repair_cost).toLocaleString('ru-RU')} ₸
                        </div>
                      </div>

                      {!r.is_paid && (
                        <div style={{marginTop:'12px', display:'flex', gap:'8px'}}>
                          <button onClick={async () => {
                            try {
                              const { api } = await import('./store/authStore')
                              const res = await api.post('/repair/pay/', { repair_id: r.id })
                              if (res.data.success) {
                                await useAuthStore.getState().fetchProfile()
                                alert('Оплата прошла успешно!')
                              }
                            } catch {
                              alert('Ошибка оплаты, попробуйте снова')
                            }
                          }}
                            style={{flex:1, background:'#0c1a2e', color:'#fff', border:'none',
                              borderRadius:'8px', padding:'8px', fontSize:'13px',
                              cursor:'pointer', fontWeight:'500'}}>
                            Оплатить онлайн
                          </button>

                          <button onClick={async () => {
                            try {
                              const { api } = await import('./store/authStore')
                              await api.post('/repair/send-invoice/', { repair_id: r.id })
                              alert('Счёт отправлен на ваш email!')
                            } catch (e) {
                              alert(e.response?.data?.error || 'Ошибка отправки')
                            }
                          }}
                            style={{flex:1, background:'#fff', color:'#0c1a2e',
                              border:'0.5px solid #B5D4F4', borderRadius:'8px',
                              padding:'8px', fontSize:'13px', cursor:'pointer'}}>
                            Получить на email
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          <Link to="/repair"
            style={{display:'inline-block', marginTop:'16px', fontSize:'13px',
              color:'#378ADD', textDecoration:'none'}}>
            + Новая заявка на ремонт
          </Link>
        </div>
      )}
    </div>
  )
}

function RepairPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [form, setForm] = useState({device_name: '', description: '', imei: ''})
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    setLoading(true)
    try {
      const { api } = await import('./store/authStore')
      await api.post('/repair/', form)
      setSent(true)
      await useAuthStore.getState().fetchProfile()
      setTimeout(() => navigate('/profile'), 2000)
    } catch (e) {
      console.log('Ошибка:', e.response?.data)
      alert('Ошибка при отправке заявки')
    } finally {
      setLoading(false)
    }
  }
  
  if (sent) return (
    <div style={{padding:'60px 32px', textAlign:'center'}}>
      <div style={{fontSize:'48px', marginBottom:'16px'}}>✅</div>
      <div style={{fontSize:'16px', fontWeight:'500', marginBottom:'8px'}}>Заявка принята!</div>
      <div style={{fontSize:'13px', color:'#888'}}>Перенаправляем в личный кабинет...</div>
    </div>
  )

  return (
    <div style={{padding:'24px 32px'}}>
      <h2 style={{fontSize:'16px', fontWeight:'500', marginBottom:'20px'}}>Заявка на ремонт</h2>
      <form onSubmit={handleSubmit}
        style={{background:'#fff', borderRadius:'12px', border:'0.5px solid #e5e5e5',
          padding:'32px', maxWidth:'560px'}}>

        <div style={{marginBottom:'16px'}}>
          <label style={{display:'block', fontSize:'13px', color:'#666', marginBottom:'6px'}}>
            Название устройства
          </label>
          <input value={form.device_name}
            onChange={e => setForm({...form, device_name: e.target.value})}
            placeholder="Например: iPhone 14 Pro, Samsung Galaxy S23"
            required
            style={{width:'100%', padding:'10px 14px', borderRadius:'8px',
              border:'0.5px solid #ddd', fontSize:'14px', outline:'none',
              boxSizing:'border-box'}} />
        </div>

        <div style={{marginBottom:'16px'}}>
          <label style={{display:'block', fontSize:'13px', color:'#666', marginBottom:'6px'}}>
            IMEI (необязательно)
          </label>
          <input value={form.imei}
            onChange={e => setForm({...form, imei: e.target.value})}
            placeholder="15 цифр"
            style={{width:'100%', padding:'10px 14px', borderRadius:'8px',
              border:'0.5px solid #ddd', fontSize:'14px', outline:'none',
              boxSizing:'border-box'}} />
        </div>

        <div style={{marginBottom:'20px'}}>
          <label style={{display:'block', fontSize:'13px', color:'#666', marginBottom:'6px'}}>
            Описание неисправности
          </label>
          <textarea value={form.description} required
            onChange={e => setForm({...form, description: e.target.value})}
            placeholder="Опишите проблему подробно..."
            rows={4}
            style={{width:'100%', padding:'10px 14px', borderRadius:'8px',
              border:'0.5px solid #ddd', fontSize:'14px', outline:'none',
              resize:'vertical', boxSizing:'border-box'}} />
        </div>

        <button type="submit" disabled={loading}
          style={{width:'100%', background:'#0c1a2e', color:'#fff', border:'none',
            borderRadius:'8px', padding:'12px', fontSize:'14px', cursor:'pointer',
            fontWeight:'500', opacity: loading ? 0.7 : 1}}>
          {loading ? 'Отправляем...' : 'Отправить заявку'}
        </button>

        {!user && (
          <div style={{textAlign:'center', marginTop:'12px', fontSize:'12px', color:'#888'}}>
            Нужно <Link to="/login" style={{color:'#378ADD'}}>войти</Link> для отправки заявки
          </div>
        )}
      </form>
    </div>
  )
}

export default function App() {
  const { user, fetchProfile, logout } = useAuthStore()
  const cartCount = useCartStore(state => state.count())

  useEffect(() => {
    fetchProfile()
  }, [])

  const initials = user
    ? (user.first_name?.[0] || user.username[0]).toUpperCase()
    : null

  return (
    <div style={{minHeight:'100vh', background:'#f5f5f7'}}>
      <nav style={{background:'#0c1a2e', padding:'0 32px', height:'56px',
        display:'flex', alignItems:'center', justifyContent:'space-between'}}>
        <Link to="/" style={{color:'#fff', fontSize:'18px', fontWeight:'500', textDecoration:'none'}}>
          <span style={{color:'#378ADD'}}>Phone</span>Shop
        </Link>

        <div style={{display:'flex', alignItems:'center', gap:'16px'}}>
          <Link to="/" style={{color:'rgba(255,255,255,.7)', fontSize:'13px', textDecoration:'none'}}>
            Каталог
          </Link>
          <Link to="/repair" style={{color:'rgba(255,255,255,.7)', fontSize:'13px', textDecoration:'none'}}>
            Ремонт
          </Link>
          <Link to="/cart"
            style={{background:'rgba(255,255,255,.1)', border:'0.5px solid rgba(255,255,255,.2)',
              borderRadius:'8px', padding:'6px 16px', color:'#fff', fontSize:'13px',
              textDecoration:'none', display:'flex', alignItems:'center', gap:'8px'}}>
            Корзина
            {cartCount > 0 && (
              <span style={{background:'#378ADD', color:'#fff', fontSize:'11px',
                borderRadius:'10px', padding:'1px 7px', fontWeight:'500'}}>
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div style={{display:'flex', alignItems:'center', gap:'10px'}}>
              <Link to="/profile"
                style={{width:'34px', height:'34px', borderRadius:'50%', background:'#378ADD',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  color:'#fff', fontSize:'13px', fontWeight:'500', textDecoration:'none'}}>
                {initials}
              </Link>
              <button onClick={logout}
                style={{background:'none', border:'0.5px solid rgba(255,255,255,.3)',
                  borderRadius:'8px', padding:'5px 12px', color:'rgba(255,255,255,.7)',
                  fontSize:'12px', cursor:'pointer'}}>
                Выйти
              </button>
            </div>
          ) : (
            <Link to="/login"
              style={{background:'#378ADD', color:'#fff', borderRadius:'8px',
                padding:'6px 16px', fontSize:'13px', textDecoration:'none', fontWeight:'500'}}>
              Войти
            </Link>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<CatalogPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/repair" element={<RepairPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
      </Routes>
    </div>
  )
}