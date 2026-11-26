import React, { useEffect, useState } from 'react';
import api from '../api';

function Admin() {
  const [bookings, setBookings] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));

  const fetchAllBookings = () => {
    if (!user || !user.restaurant_id) return;
    api.get(`/bookings?restaurant_id=${user.restaurant_id}`)
      .then(res => setBookings(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchAllBookings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: newStatus });
      fetchAllBookings();
    } catch (err) {
      alert('Ошибка при изменении статуса');
    }
  };

  if (!user || user.role !== 'admin') return <h2>Нет доступа</h2>;
  if (!user.restaurant_id) return <h2 style={{ textAlign: 'center', marginTop: '50px', color: '#64748B' }}>Вы не привязаны к ресторану.</h2>;

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', fontFamily: 'Manrope, sans-serif', padding: '0 20px' }}>
      <h2 style={{ color: '#0F172A', marginBottom: '30px' }}>Панель администратора (Все брони)</h2>
      
      <div style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: '#EFF6FF', textAlign: 'left' }}>
              <th style={{ padding: '16px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Гость</th>
              <th style={{ padding: '16px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Email</th>
              <th style={{ padding: '16px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Дата</th>
              <th style={{ padding: '16px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Время</th>
              <th style={{ padding: '16px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Столик</th>
              <th style={{ padding: '16px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Статус</th>
              <th style={{ padding: '16px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Действие</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan="7" style={{ padding: '30px', textAlign: 'center', color: '#64748B' }}>Броней пока нет</td></tr>
            ) : (
              bookings.map((b, index) => {
                // Делаем кнопки доступными для всех подтвержденных броней
                // (в реальной жизни проверка на время нужна, но для теста оставим так)
                const isPast = new Date(`${b.booking_date}T${b.booking_time}`) < new Date();
                
                return (
                  <tr key={b.id} style={{ backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                    <td style={{ padding: '16px', fontWeight: '600', color: '#0F172A' }}>{b.user_name}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{b.email}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{new Date(b.booking_date).toLocaleDateString()}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{b.booking_time.slice(0, 5)}</td>
                    <td style={{ padding: '16px', color: '#475569', minWidth: '120px' }}>{b.table_numbers}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '700',
                        backgroundColor: 
                          b.status === 'confirmed' ? '#D1FAE5' : 
                          b.status === 'cancelled' ? '#FEE2E2' : 
                          b.status === 'no_show' ? '#E5E7EB' : '#FEF3C7',
                        color: 
                          b.status === 'confirmed' ? '#065F46' : 
                          b.status === 'cancelled' ? '#991B1B' : 
                          b.status === 'no_show' ? '#374151' : '#92400E',
                        display: 'inline-block'
                      }}>
                        {b.status === 'pending' ? 'Ожидает' : 
                         b.status === 'confirmed' ? 'Подтверждено' : 
                         b.status === 'cancelled' ? 'Отменено' : 'Не пришел'}
                      </span>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        
                        {/* Действия для ожидающих броней */}
                        {b.status === 'pending' && (
                          <>
                            <button onClick={() => handleStatusChange(b.id, 'confirmed')} style={{ backgroundColor: '#10B981', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Принять</button>
                            <button onClick={() => handleStatusChange(b.id, 'cancelled')} style={{ backgroundColor: '#EF4444', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Отклонить</button>
                          </>
                        )}

                        {/* Действия для подтвержденных броней (появляются всегда для теста) */}
                        {b.status === 'confirmed' && (
                          <>
                            <button onClick={() => handleStatusChange(b.id, 'no_show')} style={{ backgroundColor: '#6B7280', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Не пришел</button>
                            {/* Можно добавить статус "Пришел" если нужно */}
                            <button onClick={() => handleStatusChange(b.id, 'cancelled')} style={{ backgroundColor: '#EF4444', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}>Отменить</button>
                          </>
                        )}

                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Admin;