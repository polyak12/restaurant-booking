import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));

  const [tables, setTables] = useState([]);
  const [selectedTables, setSelectedTables] = useState([]);
  const [formData, setFormData] = useState({
    booking_date: '',
    booking_time: '',
    guests_count: 1,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    api.get(`/restaurants/${id}/tables`)
      .then(res => setTables(res.data))
      .catch(err => console.error(err));
  }, [id]);

  const handleTableToggle = (tableId) => {
    if (selectedTables.includes(tableId)) {
      setSelectedTables(selectedTables.filter(id => id !== tableId));
    } else {
      setSelectedTables([...selectedTables, tableId]);
    }
  };

  const totalCapacity = selectedTables.reduce((sum, tableId) => {
    const table = tables.find(t => t.id === tableId);
    return sum + (table ? table.capacity : 0);
  }, 0);

  const isTimeInPast = () => {
    if (formData.booking_date !== today || !formData.booking_time) return false;
    const now = new Date();
    const [selectedHour, selectedMinute] = formData.booking_time.split(':').map(Number);
    if (selectedHour < now.getHours()) return true;
    if (selectedHour === now.getHours() && selectedMinute < now.getMinutes()) return true;
    return false;
  };

  const timeError = isTimeInPast();
  const capacityError = totalCapacity > 0 && totalCapacity < formData.guests_count;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!user) return setError('Пожалуйста, войдите в аккаунт.');
    if (selectedTables.length === 0) return setError('Выберите хотя бы один столик.');
    
    if (capacityError) {
      return setError(`Выбранные столики вмещают только ${totalCapacity} чел. Выберите дополнительные столики.`);
    }

    try {
      await api.post('/bookings', {
        table_ids: selectedTables,
        user_id: user.id,
        booking_date: formData.booking_date,
        booking_time: formData.booking_time,
        guests_count: formData.guests_count
      });
      setSuccess('Столики успешно забронированы!');
      setTimeout(() => navigate('/profile'), 2000); 
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.response?.data || 'Ошибка при бронировании';
      setError(errorMessage);
    }
  };

  return (
    // Темный, контрастный фон для всей страницы
    <div style={{ backgroundColor: '#E2E8F0', minHeight: '100vh', padding: '40px 20px', fontFamily: 'Manrope, sans-serif' }}>
      
      <div style={{ maxWidth: '700px', margin: '0 auto' }}>
        <Link to={`/restaurant/${id}`} style={{ textDecoration: 'none', color: '#475569', fontWeight: '700', display: 'inline-flex', alignItems: 'center', marginBottom: '20px', fontSize: '15px' }}>
          &larr; Назад к ресторану
        </Link>

        {/* Белая карточка формы */}
        <div style={{ backgroundColor: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
          <h2 style={{ marginTop: 0, marginBottom: '10px', color: '#0F172A', fontSize: '28px', fontWeight: '800' }}>Бронирование</h2>
          <p style={{ color: '#64748B', marginBottom: '30px', fontSize: '15px' }}>Заполните детали вашего визита</p>
          
          {error && <div style={{ backgroundColor: '#FEF2F2', borderLeft: '4px solid #EF4444', color: '#991B1B', padding: '15px', borderRadius: '8px', marginBottom: '20px', fontWeight: '600' }}>{error}</div>}
          {success && <div style={{ backgroundColor: '#F0FDF4', borderLeft: '4px solid #22C55E', color: '#166534', padding: '15px', borderRadius: '8px', marginBottom: '20px', fontWeight: '600' }}>{success}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            
            {/* Поля даты и времени */}
            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', color: '#334155', fontSize: '14px' }}>Дата визита</label>
                <input 
                  type="date" 
                  required 
                  min={today} 
                  value={formData.booking_date}
                  onChange={e => setFormData({ ...formData, booking_date: e.target.value })} 
                  style={{ padding: '14px', fontSize: '16px', border: '2px solid #E2E8F0', borderRadius: '10px' }}
                />
              </div>
              <div style={{ flex: 1, minWidth: '200px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', color: '#334155', fontSize: '14px' }}>Время</label>
                <input 
                  type="time" 
                  required 
                  value={formData.booking_time}
                  onChange={e => setFormData({ ...formData, booking_time: e.target.value })} 
                  style={{ padding: '14px', fontSize: '16px', border: timeError ? '2px solid #EF4444' : '2px solid #E2E8F0', borderRadius: '10px' }}
                />
                {timeError && <span style={{ color: '#EF4444', fontSize: '13px', marginTop: '5px', display: 'block', fontWeight: '600' }}>Это время уже прошло</span>}
              </div>
            </div>

            {/* Количество гостей */}
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '700', color: '#334155', fontSize: '14px' }}>Количество гостей</label>
              <input 
                type="number" 
                min="1" 
                max="20" 
                value={formData.guests_count} 
                required 
                onChange={e => setFormData({ ...formData, guests_count: Number(e.target.value) })} 
                style={{ padding: '14px', fontSize: '16px', border: '2px solid #E2E8F0', borderRadius: '10px', maxWidth: '150px' }}
              />
            </div>

            {/* Выбор столиков */}
            <div style={{ marginTop: '10px' }}>
              <label style={{ display: 'block', marginBottom: '15px', fontWeight: '800', color: '#0F172A', fontSize: '18px' }}>
                Доступные столики
              </label>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                {tables.map(t => {
                  const isTooSmall = t.capacity < formData.guests_count;
                  const isSelected = selectedTables.includes(t.id);
                  
                  return (
                    <div 
                      key={t.id} 
                      onClick={() => !isTooSmall && handleTableToggle(t.id)}
                      style={{
                        padding: '20px',
                        border: isSelected ? '2px solid #2563EB' : '2px solid #E2E8F0',
                        borderRadius: '12px',
                        cursor: isTooSmall ? 'not-allowed' : 'pointer',
                        backgroundColor: isTooSmall ? '#F8FAFC' : isSelected ? '#EFF6FF' : 'white',
                        opacity: isTooSmall ? 0.5 : 1,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '15px',
                        transition: 'all 0.2s',
                        boxShadow: isSelected ? '0 4px 12px rgba(37, 99, 235, 0.15)' : 'none'
                      }}
                    >
                      {/* Кастомный чекбокс */}
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '6px',
                        border: isSelected ? 'none' : '2px solid #CBD5E1',
                        backgroundColor: isSelected ? '#2563EB' : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        flexShrink: 0
                      }}>
                        {isSelected && '✓'}
                      </div>
                      
                      <div>
                        <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '16px' }}>{t.table_number}</div>
                        <div style={{ fontSize: '14px', color: isTooSmall ? '#EF4444' : '#64748B', fontWeight: '500' }}>
                          до {t.capacity} чел.
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Плашка с вместимостью */}
            {selectedTables.length > 0 && (
              <div style={{ 
                padding: '15px 20px', 
                backgroundColor: capacityError ? '#FEF2F2' : '#EFF6FF', 
                borderRadius: '10px',
                color: capacityError ? '#991B1B' : '#1E40AF',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                border: capacityError ? '1px solid #FECACA' : '1px solid #BFDBFE'
              }}>
                <span style={{ fontSize: '20px' }}>{capacityError ? '⚠️' : '👥'}</span>
                <span>Общая вместимость выбранных столиков: {totalCapacity} чел.</span>
                {capacityError && <span style={{ display: 'block', fontWeight: '500', fontSize: '14px' }}>(Этого недостаточно для {formData.guests_count} гостей)</span>}
              </div>
            )}

            {/* Кнопка отправки */}
            <button 
              type="submit" 
              disabled={timeError || capacityError || selectedTables.length === 0} 
              style={{ 
                padding: '18px', 
                backgroundColor: (timeError || capacityError || selectedTables.length === 0) ? '#CBD5E1' : '#2563EB', 
                color: 'white', 
                border: 'none', 
                borderRadius: '12px', 
                fontWeight: '800', 
                fontSize: '18px',
                cursor: (timeError || capacityError || selectedTables.length === 0) ? 'not-allowed' : 'pointer',
                marginTop: '10px',
                transition: 'background-color 0.2s',
                boxShadow: (timeError || capacityError || selectedTables.length === 0) ? 'none' : '0 4px 15px rgba(37, 99, 235, 0.3)'
              }}
            >
              Подтвердить бронирование
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Booking;