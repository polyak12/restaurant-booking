import React, { useEffect, useState } from 'react';
import api from '../api';

function EditRestaurant() {
  const user = JSON.parse(localStorage.getItem('user'));
  const [formData, setFormData] = useState({ name: '', description: '', address: '', cuisine: '', image_url: '' });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user || !user.restaurant_id) return;
    api.get('/restaurants')
      .then(res => {
        const myRest = res.data.find(r => r.id === user.restaurant_id);
        if (myRest) setFormData(myRest);
        setIsLoading(false);
      })
      .catch(err => {
        console.error(err);
        setIsLoading(false);
      });
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      await api.put(`/restaurants/${user.restaurant_id}`, formData);
      setMessage({ type: 'success', text: 'Информация успешно обновлена!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Ошибка при обновлении' });
    }
  };

  if (!user || !user.restaurant_id) {
    return <h2 style={{ textAlign: 'center', marginTop: '50px', color: '#64748B' }}>У вас нет привязанного ресторана.</h2>;
  }

  if (isLoading) return <h2 style={{ textAlign: 'center', marginTop: '50px' }}>Загрузка...</h2>;

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', fontFamily: 'Manrope, sans-serif', padding: '0 20px' }}>
      
      <h1 style={{ textAlign: 'center', color: '#0F172A', marginBottom: '30px', fontSize: '32px', fontWeight: '800' }}>Настройки заведения</h1>

      <div style={{ 
        backgroundColor: 'white', 
        padding: '40px', 
        borderRadius: '24px', 
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        border: '1px solid #E2E8F0'
      }}>
        
        {message.text && (
          <div style={{ 
            backgroundColor: message.type === 'success' ? '#D1FAE5' : '#FEE2E2', 
            color: message.type === 'success' ? '#065F46' : '#991B1B', 
            padding: '15px 20px', 
            borderRadius: '12px', 
            marginBottom: '25px', 
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
          
          {/* Сетка для двух полей в ряд */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', fontWeight: '700', color: '#334155', marginBottom: '8px', fontSize: '15px' }}>Название заведения</label>
              <input 
                type="text" 
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
                style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontSize: '16px', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#2563EB'}
                onBlur={e => e.target.style.borderColor = '#E2E8F0'}
                required 
              />
            </div>

            <div>
              <label style={{ display: 'block', fontWeight: '700', color: '#334155', marginBottom: '8px', fontSize: '15px' }}>Тип кухни</label>
              <input 
                type="text" 
                value={formData.cuisine} 
                onChange={e => setFormData({...formData, cuisine: e.target.value})} 
                style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontSize: '16px', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#2563EB'}
                onBlur={e => e.target.style.borderColor = '#E2E8F0'}
                required 
              />
            </div>
          </div>
          
          <div>
            <label style={{ display: 'block', fontWeight: '700', color: '#334155', marginBottom: '8px', fontSize: '15px' }}>Адрес</label>
            <input 
              type="text" 
              value={formData.address} 
              onChange={e => setFormData({...formData, address: e.target.value})} 
              style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontSize: '16px', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#E2E8F0'}
              required 
            />
          </div>
          
          <div>
            <label style={{ display: 'block', fontWeight: '700', color: '#334155', marginBottom: '8px', fontSize: '15px' }}>Описание</label>
            <textarea 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
              style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontSize: '16px', height: '120px', resize: 'vertical', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#E2E8F0'}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontWeight: '700', color: '#334155', marginBottom: '8px', fontSize: '15px' }}>Ссылка на главное фото (URL)</label>
            <input 
              type="url" 
              value={formData.image_url || ''} 
              onChange={e => setFormData({...formData, image_url: e.target.value})} 
              style={{ width: '100%', padding: '14px', borderRadius: '12px', border: '2px solid #E2E8F0', fontSize: '16px', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#E2E8F0'}
              placeholder="https://images.unsplash.com/..." 
            />
            {formData.image_url && (
              <div style={{ marginTop: '15px' }}>
                <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '5px' }}>Предпросмотр:</p>
                <img 
                  src={formData.image_url} 
                  alt="Предпросмотр" 
                  style={{ width: '100%', maxHeight: '200px', objectFit: 'cover', borderRadius: '12px', border: '1px solid #E2E8F0' }} 
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
            )}
          </div>
          
          <div style={{ marginTop: '10px', paddingTop: '20px', borderTop: '1px solid #E2E8F0' }}>
            <button 
              type="submit" 
              style={{ 
                backgroundColor: '#2563EB', 
                color: 'white', 
                padding: '16px 30px', 
                borderRadius: '12px', 
                border: 'none', 
                fontWeight: '700', 
                fontSize: '16px', 
                cursor: 'pointer',
                width: '100%',
                boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)'
              }}
            >
              Сохранить изменения
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRestaurant;