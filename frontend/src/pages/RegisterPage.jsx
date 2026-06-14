import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import axios from 'axios'

export default function RegisterPage() {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState({
    username: '', email: '', first_name: '', last_name: '', phone: '', password: ''
  })
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [sendingCode, setSendingCode] = useState(false)
  const { register, login, loading, error } = useAuthStore()
  const navigate = useNavigate()

  const handleSendCode = async (e) => {
    e.preventDefault()
    if (!form.phone) { setCodeError('Укажите телефон'); return }
    setSendingCode(true)
    setCodeError('')
    try {
      const response = await axios.post('/api/sms/send/', { phone: form.phone })
      setStep(2)
      if (response.data.dev_code) {
        setCodeError(`Тестовый код: ${response.data.dev_code}`)
      }
    } catch (e) {
      setCodeError(e.response?.data?.error || 'Ошибка отправки SMS')
    } finally {
      setSendingCode(false)
    }
  }

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault()
    setCodeError('')
    try {
      await axios.post('/api/sms/verify/', { phone: form.phone, code })
      const ok = await register(form)
      if (ok) {
        await login(form.username, form.password)
        navigate('/')
      }
    } catch (e) {
      setCodeError(e.response?.data?.error || 'Неверный код')
    }
  }

  const fields = [
    { key: 'first_name', label: 'Имя', type: 'text', placeholder: 'Иван' },
    { key: 'last_name', label: 'Фамилия', type: 'text', placeholder: 'Иванов' },
    { key: 'username', label: 'Логин', type: 'text', placeholder: 'ivan123' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'ivan@mail.ru' },
    { key: 'phone', label: 'Телефон', type: 'tel', placeholder: '+7 777 000 00 00' },
    { key: 'password', label: 'Пароль', type: 'password', placeholder: '••••••••' },
  ]

  return (
    <div style={{minHeight:'100vh', background:'#f5f5f7', display:'flex'}}>

      {/* Левая часть */}
      <div style={{width:'40%', background:'linear-gradient(135deg, #0c1a2e 0%, #1a3a5c 100%)',
        padding:'48px', display:'flex', flexDirection:'column',
        justifyContent:'space-between'}}>
        <Link to="/" style={{color:'#fff', fontSize:'20px', fontWeight:'500'}}>
          <span style={{color:'#378ADD'}}>Phone</span>Shop
        </Link>
        <div>
          <div style={{fontSize:'28px', fontWeight:'500', color:'#fff',
            lineHeight:'1.4', marginBottom:'16px'}}>
            Создайте<br/>аккаунт
          </div>
          <div style={{fontSize:'14px', color:'rgba(255,255,255,.5)', lineHeight:'1.7'}}>
            Получите доступ к личному кабинету,<br/>
            отслеживайте заказы и заявки<br/>
            на ремонт в реальном времени.
          </div>

          {/* Преимущества */}
          <div style={{marginTop:'32px', display:'flex', flexDirection:'column', gap:'12px'}}>
            {[
              {icon:'🎁', text:'Скидочная карта с первой покупки'},
              {icon:'📦', text:'История всех заказов'},
              {icon:'🔧', text:'Статус ремонта онлайн'},
            ].map(item => (
              <div key={item.text} style={{display:'flex', gap:'10px', alignItems:'center'}}>
                <span style={{fontSize:'16px'}}>{item.icon}</span>
                <span style={{fontSize:'13px', color:'rgba(255,255,255,.5)'}}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div style={{fontSize:'12px', color:'rgba(255,255,255,.25)'}}>
          © 2025 PhoneShop
        </div>
      </div>

      {/* Правая часть */}
      <div style={{flex:1, display:'flex', alignItems:'center',
        justifyContent:'center', padding:'48px', overflowY:'auto'}}>
        <div style={{width:'100%', maxWidth:'400px'}}>

          <h2 style={{fontSize:'22px', fontWeight:'500', color:'#0c1a2e',
            marginBottom:'8px'}}>
            {step === 1 ? 'Регистрация' : 'Подтверждение'}
          </h2>
          <p style={{fontSize:'14px', color:'#888', marginBottom:'24px'}}>
            {step === 1 ? 'Заполните данные для создания аккаунта' : `Код отправлен на ${form.phone}`}
          </p>

          {/* Прогресс */}
          <div style={{display:'flex', gap:'6px', marginBottom:'28px'}}>
            {[1, 2].map(s => (
              <div key={s} style={{flex:1, height:'3px', borderRadius:'2px',
                background: s <= step ? '#378ADD' : '#e5e5e5',
                transition:'background 0.3s'}} />
            ))}
          </div>

          {/* Ошибки */}
          {(error || codeError) && (
            <div style={{
              background: codeError?.startsWith('Тестовый') ? '#E1F5EE' : '#FCEBEB',
              color: codeError?.startsWith('Тестовый') ? '#085041' : '#A32D2D',
              padding:'12px 16px', borderRadius:'10px', fontSize:'13px',
              marginBottom:'20px',
              border: `0.5px solid ${codeError?.startsWith('Тестовый') ? '#9FE1CB' : '#F7C1C1'}`}}>
              {error || codeError}
            </div>
          )}

          {/* Шаг 1 */}
          {step === 1 && (
            <form onSubmit={handleSendCode}>
              <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'14px'}}>
                {fields.slice(0, 2).map(f => (
                  <div key={f.key}>
                    <label style={{display:'block', fontSize:'13px', fontWeight:'500',
                      color:'#555', marginBottom:'7px'}}>
                      {f.label}
                    </label>
                    <input type={f.type} value={form[f.key]} required
                      onChange={e => setForm({...form, [f.key]: e.target.value})}
                      placeholder={f.placeholder}
                      style={{width:'100%', padding:'11px 14px', borderRadius:'9px',
                        border:'0.5px solid #ddd', fontSize:'14px', outline:'none',
                        boxSizing:'border-box', background:'#fafafa'}}
                      onFocus={e => e.target.style.borderColor='#378ADD'}
                      onBlur={e => e.target.style.borderColor='#ddd'}
                    />
                  </div>
                ))}
              </div>

              {fields.slice(2).map(f => (
                <div key={f.key} style={{marginTop:'14px'}}>
                  <label style={{display:'block', fontSize:'13px', fontWeight:'500',
                    color:'#555', marginBottom:'7px'}}>
                    {f.label}
                  </label>
                  <input type={f.type} value={form[f.key]} required
                    onChange={e => setForm({...form, [f.key]: e.target.value})}
                    placeholder={f.placeholder}
                    style={{width:'100%', padding:'11px 14px', borderRadius:'9px',
                      border:'0.5px solid #ddd', fontSize:'14px', outline:'none',
                      boxSizing:'border-box', background:'#fafafa'}}
                    onFocus={e => e.target.style.borderColor='#378ADD'}
                    onBlur={e => e.target.style.borderColor='#ddd'}
                  />
                </div>
              ))}

              <button type="submit" disabled={sendingCode}
                style={{width:'100%', background:'#0c1a2e', color:'#fff',
                  border:'none', borderRadius:'9px', padding:'13px', fontSize:'14px',
                  fontWeight:'500', marginTop:'20px',
                  opacity: sendingCode ? 0.7 : 1}}>
                {sendingCode ? 'Отправляем код...' : 'Получить SMS-код →'}
              </button>
            </form>
          )}

          {/* Шаг 2 */}
          {step === 2 && (
            <form onSubmit={handleVerifyAndRegister}>
              <div style={{marginBottom:'24px'}}>
                <label style={{display:'block', fontSize:'13px', fontWeight:'500',
                  color:'#555', marginBottom:'10px'}}>
                  Введите код из SMS
                </label>
                <input type="text" value={code} maxLength={6} required
                  onChange={e => setCode(e.target.value)}
                  placeholder="000000"
                  style={{width:'100%', padding:'16px', borderRadius:'9px',
                    border:'0.5px solid #ddd', fontSize:'28px', outline:'none',
                    boxSizing:'border-box', textAlign:'center',
                    letterSpacing:'12px', fontWeight:'500', background:'#fafafa'}}
                  onFocus={e => e.target.style.borderColor='#378ADD'}
                  onBlur={e => e.target.style.borderColor='#ddd'}
                />
              </div>

              <button type="submit" disabled={loading || code.length < 6}
                style={{width:'100%', background:'#0c1a2e', color:'#fff',
                  border:'none', borderRadius:'9px', padding:'13px', fontSize:'14px',
                  fontWeight:'500', opacity: (loading || code.length < 6) ? 0.7 : 1}}>
                {loading ? 'Создаём аккаунт...' : 'Подтвердить и войти'}
              </button>

              <button type="button" onClick={() => { setStep(1); setCode(''); setCodeError('') }}
                style={{width:'100%', background:'none', border:'none', marginTop:'12px',
                  fontSize:'13px', color:'#888', cursor:'pointer', padding:'8px'}}>
                ← Изменить данные
              </button>

              <div style={{textAlign:'center', marginTop:'8px', fontSize:'12px', color:'#aaa'}}>
                Не получили код?{' '}
                <button type="button" onClick={handleSendCode}
                  style={{background:'none', border:'none', color:'#378ADD',
                    fontSize:'12px', cursor:'pointer', padding:0}}>
                  Отправить снова
                </button>
              </div>
            </form>
          )}

          <div style={{textAlign:'center', marginTop:'24px', fontSize:'13px', color:'#888'}}>
            Уже есть аккаунт?{' '}
            <Link to="/login" style={{color:'#378ADD', fontWeight:'500'}}>Войти</Link>
          </div>
        </div>
      </div>
    </div>
  )
}