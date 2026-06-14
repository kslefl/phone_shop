import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const { login, loading, error } = useAuthStore()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    const ok = await login(form.username, form.password)
    if (ok) navigate('/')
  }

  return (
    <div style={{minHeight:'100vh', background:'#f5f5f7', display:'flex'}}>

      {/* Левая часть — баннер */}
      <div style={{width:'40%', background:'linear-gradient(135deg, #0c1a2e 0%, #1a3a5c 100%)',
        padding:'48px', display:'flex', flexDirection:'column',
        justifyContent:'space-between'}}>
        <Link to="/" style={{color:'#fff', fontSize:'20px', fontWeight:'500'}}>
          <span style={{color:'#378ADD'}}>Phone</span>Shop
        </Link>
        <div>
          <div style={{fontSize:'28px', fontWeight:'500', color:'#fff',
            lineHeight:'1.4', marginBottom:'16px'}}>
            Рады видеть<br/>вас снова!
          </div>
          <div style={{fontSize:'14px', color:'rgba(255,255,255,.5)', lineHeight:'1.7'}}>
            Войдите чтобы отслеживать заказы,<br/>
            управлять заявками на ремонт<br/>
            и получать персональные скидки.
          </div>
        </div>
        <div style={{fontSize:'12px', color:'rgba(255,255,255,.25)'}}>
          © 2025 PhoneShop
        </div>
      </div>

      {/* Правая часть — форма */}
      <div style={{flex:1, display:'flex', alignItems:'center',
        justifyContent:'center', padding:'48px'}}>
        <div style={{width:'100%', maxWidth:'380px'}}>

          <h2 style={{fontSize:'22px', fontWeight:'500', color:'#0c1a2e',
            marginBottom:'8px'}}>
            Вход в аккаунт
          </h2>
          <p style={{fontSize:'14px', color:'#888', marginBottom:'32px'}}>
            Введите логин и пароль
          </p>

          {error && (
            <div style={{background:'#FCEBEB', color:'#A32D2D', padding:'12px 16px',
              borderRadius:'10px', fontSize:'13px', marginBottom:'20px',
              border:'0.5px solid #F7C1C1'}}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {[
              {key:'username', label:'Логин', type:'text', placeholder:'Ваш логин'},
              {key:'password', label:'Пароль', type:'password', placeholder:'••••••••'},
            ].map(f => (
              <div key={f.key} style={{marginBottom:'18px'}}>
                <label style={{display:'block', fontSize:'13px', fontWeight:'500',
                  color:'#555', marginBottom:'7px'}}>
                  {f.label}
                </label>
                <input type={f.type} value={form[f.key]}
                  onChange={e => setForm({...form, [f.key]: e.target.value})}
                  placeholder={f.placeholder} required
                  style={{width:'100%', padding:'11px 14px', borderRadius:'9px',
                    border:'0.5px solid #ddd', fontSize:'14px', outline:'none',
                    boxSizing:'border-box', background:'#fafafa',
                    transition:'border-color 0.15s'}}
                  onFocus={e => e.target.style.borderColor='#378ADD'}
                  onBlur={e => e.target.style.borderColor='#ddd'}
                />
              </div>
            ))}

            <button type="submit" disabled={loading}
              style={{width:'100%', background:'#0c1a2e', color:'#fff',
                border:'none', borderRadius:'9px', padding:'13px',
                fontSize:'14px', fontWeight:'500', marginTop:'8px',
                opacity: loading ? 0.7 : 1, transition:'opacity 0.2s'}}>
              {loading ? 'Входим...' : 'Войти'}
            </button>
          </form>

          <div style={{textAlign:'center', marginTop:'24px', fontSize:'13px', color:'#888'}}>
            Нет аккаунта?{' '}
            <Link to="/register" style={{color:'#378ADD', fontWeight:'500'}}>
              Зарегистрироваться
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}