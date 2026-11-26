import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

function Auth({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isLogin) {
        const res = await api.post('/auth/login', { email: formData.email, password: formData.password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setUser(res.data.user); 
        navigate('/'); 
      } else {
        await api.post('/auth/register', formData);
        alert('Регистрация успешна! Теперь войдите.');
        setIsLogin(true); 
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Произошла ошибка');
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 80px)', padding: '20px' }}>
      <div style={{ 
        backgroundColor: 'white', 
        padding: '50px 40px', 
        borderRadius: '24px', 
        boxShadow: '0 20px 40px rgba(0,0,0,0.08)', 
        width: '100%', 
        maxWidth: '450px' 
      }}>
        
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ fontSize: '40px', marginBottom: '15px' }}></div>
          <h2 style={{ margin: 0, color: '#0F172A', fontSize: '28px', fontWeight: '800' }}>
            {isLogin ? 'Добро пожаловать' : 'Создать аккаунт'}
          </h2>
          <p style={{ margin: '10px 0 0 0', color: '#64748B', fontSize: '15px' }}>
            {isLogin ? 'Войдите, чтобы управлять бронированиями' : 'Присоединяйтесь к TableMaster'}
          </p>
        </div>

        {error && (
          <div style={{ 
            backgroundColor: '#FEF2F2', 
            borderLeft: '4px solid #EF4444',
            color: '#991B1B', 
            padding: '15px', 
            borderRadius: '8px', 
            marginBottom: '25px', 
            fontSize: '14px', 
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span>⚠️</span> {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {!isLogin && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Ваше имя</label>
              <input 
                type="text" 
                placeholder="Иван Иванов" 
                required 
                onChange={e => setFormData({ ...formData, name: e.target.value })} 
                style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '12px', border: '2px solid #E2E8F0', outline: 'none' }}
                onFocus={e => e.target.style.borderColor = '#2563EB'}
                onBlur={e => e.target.style.borderColor = '#E2E8F0'}
              />
            </div>
          )}
          {!isLogin && (
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Телефон</label>
              <input 
                type="tel" 
                placeholder="+375 (XX) XXX-XX-XX" 
                onChange={e => setFormData({ ...formData, phone: e.target.value })} 
                style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '12px', border: '2px solid #E2E8F0', outline: 'none' }}
                onFocus={e => e.target.style.borderColor = '#2563EB'}
                onBlur={e => e.target.style.borderColor = '#E2E8F0'}
              />
            </div>
          )}
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Email</label>
            <input 
              type="email" 
              placeholder="you@example.com" 
              required 
              onChange={e => setFormData({ ...formData, email: e.target.value })} 
              style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '12px', border: '2px solid #E2E8F0', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#E2E8F0'}
            />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '600', color: '#334155' }}>Пароль</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              required 
              onChange={e => setFormData({ ...formData, password: e.target.value })} 
              style={{ width: '100%', padding: '14px', fontSize: '16px', borderRadius: '12px', border: '2px solid #E2E8F0', outline: 'none' }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#E2E8F0'}
            />
          </div>
          
          <button 
            type="submit" 
            style={{ 
              backgroundColor: '#2563EB', 
              color: 'white', 
              border: 'none', 
              padding: '16px', 
              borderRadius: '12px', 
              fontSize: '16px', 
              fontWeight: '700', 
              marginTop: '10px',
              boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)'
            }}
          >
            {isLogin ? 'Войти в систему' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <span style={{ color: '#64748B', fontSize: '15px' }}>
            {isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? '}
          </span>
          <span 
            onClick={() => setIsLogin(!isLogin)} 
            style={{ color: '#2563EB', cursor: 'pointer', fontWeight: '700', fontSize: '15px' }}
          >
            {isLogin ? 'Зарегистрироваться' : 'Войти'}
          </span>
        </div>
      </div>
    </div>
  );
}

export default Auth;