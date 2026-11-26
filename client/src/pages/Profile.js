import React, { useEffect, useState } from 'react';
import api from '../api';

function Profile() {
  const [activeTab, setActiveTab] = useState('bookings');
  const [bookings, setBookings] = useState([]);
  
  const [currentUser, setCurrentUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [message, setMessage] = useState({ type: '', text: '' });

  // Состояния для редактирования конкретных полей
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [isEditingBirthDate, setIsEditingBirthDate] = useState(false);
  const [isEditingPassword, setIsEditingPassword] = useState(false);

  // Временные значения для инпутов
  const [tempName, setTempName] = useState('');
  const [tempPhone, setTempPhone] = useState('');
  const [tempBirthDate, setTempBirthDate] = useState('');
  const [tempPassword, setTempPassword] = useState('');

  const fetchBookings = () => {
    if (currentUser) {
      api.get(`/bookings/user/${currentUser.id}`)
        .then(res => setBookings(res.data))
        .catch(err => console.error(err));
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchBookings();
      setTempName(currentUser.name || '');
      setTempPhone(currentUser.phone || '');
      setTempBirthDate(currentUser.birth_date ? currentUser.birth_date.split('T')[0] : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async (id) => {
    if (window.confirm('Вы уверены, что хотите отменить бронь?')) {
      try {
        await api.delete(`/bookings/${id}`);
        fetchBookings();
      } catch (err) {
        alert('Ошибка при отмене');
      }
    }
  };

    const handleUpdate = async (updateData) => {
    setMessage({ type: '', text: '' });
    try {
      // Берем текущего пользователя прямо из localStorage на момент сохранения
      // Это защитит от того, что стейт currentUser мог устареть
      const storedUser = JSON.parse(localStorage.getItem('user'));
      
      const payload = {
        name: updateData.name !== undefined ? updateData.name : storedUser.name,
        // Если email потерялся, берем его из сохраненного юзера
        email: storedUser.email, 
        phone: updateData.phone !== undefined ? (updateData.phone || null) : (storedUser.phone || null),
        birth_date: updateData.birth_date !== undefined ? (updateData.birth_date || null) : (storedUser.birth_date || null),
        password: updateData.password !== undefined ? updateData.password : ''
      };
      
      const res = await api.put(`/users/${storedUser.id}`, payload);
      
      // Обновляем localStorage и состояние
      const updatedUser = { ...storedUser, ...res.data };
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setCurrentUser(updatedUser);
      
      setMessage({ type: 'success', text: 'Данные успешно обновлены!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      return true;
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Ошибка при обновлении' });
      return false;
    }
  };

  const handleSave = async (field) => {
    let success = false;
    if (field === 'name') {
      success = await handleUpdate({ name: tempName });
      if (success) setIsEditingName(false);
    } else if (field === 'phone') {
      success = await handleUpdate({ phone: tempPhone });
      if (success) setIsEditingPhone(false);
    } else if (field === 'birth_date') {
      success = await handleUpdate({ birth_date: tempBirthDate });
      if (success) setIsEditingBirthDate(false);
    } else if (field === 'password') {
      if (!tempPassword || tempPassword.length < 6) {
        setMessage({ type: 'error', text: 'Пароль должен быть не менее 6 символов' });
        return;
      }
      success = await handleUpdate({ password: tempPassword });
      if (success) {
        setIsEditingPassword(false);
        setTempPassword('');
      }
    }
  };

  if (!currentUser) return <h2 style={{ textAlign: 'center', marginTop: '50px' }}>Пожалуйста, войдите в систему</h2>;

  const tabStyle = (tabName) => ({
    padding: '15px 20px', cursor: 'pointer', borderRadius: '10px', marginBottom: '10px', fontWeight: '700', fontSize: '15px', transition: 'all 0.2s',
    backgroundColor: activeTab === tabName ? '#DBEAFE' : 'transparent',
    color: activeTab === tabName ? '#1D4ED8' : '#475569',
    border: activeTab === tabName ? '1px solid #BFDBFE' : '1px solid transparent'
  });

  const cardStyle = { backgroundColor: '#F8FAFC', padding: '20px', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '15px' };
  const labelStyle = { fontSize: '13px', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', marginBottom: '5px', display: 'block' };
  const valueStyle = { fontSize: '18px', fontWeight: '600', color: '#0F172A' };
  const btnStyle = { backgroundColor: 'transparent', color: '#2563EB', border: '1px solid #2563EB', padding: '8px 16px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' };

  return (
    <div style={{ maxWidth: '1100px', margin: '40px auto', fontFamily: 'Manrope, sans-serif', display: 'flex', gap: '30px', padding: '0 20px', alignItems: 'flex-start' }}>
      
      <div style={{ width: '240px', backgroundColor: 'white', padding: '25px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <h3 style={{ margin: '0 0 20px 0', fontSize: '20px', color: '#0F172A' }}>Личный кабинет</h3>
        <div onClick={() => setActiveTab('bookings')} style={tabStyle('bookings')}>Мои брони</div>
        <div onClick={() => setActiveTab('settings')} style={tabStyle('settings')}>Личные данные</div>
      </div>

      <div style={{ flex: 1, backgroundColor: 'white', padding: '35px', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        
        {activeTab === 'bookings' && (
          <div>
            <h2 style={{ marginTop: 0, marginBottom: '25px', color: '#0F172A' }}>История бронирований</h2>
            {bookings.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#64748B' }}>
                <p style={{ fontSize: '18px' }}>У вас пока нет броней.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#EFF6FF', textAlign: 'left' }}>
                      <th style={{ padding: '15px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Ресторан</th>
                      <th style={{ padding: '15px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Дата</th>
                      <th style={{ padding: '15px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Время</th>
                      <th style={{ padding: '15px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Столик</th>
                      <th style={{ padding: '15px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Статус</th>
                      <th style={{ padding: '15px', color: '#1E3A8A', fontWeight: '700', borderBottom: '2px solid #BFDBFE' }}>Действие</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b, index) => (
                      <tr key={b.id} style={{ backgroundColor: index % 2 === 0 ? '#FFFFFF' : '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                        <td style={{ padding: '15px', fontWeight: '600', color: '#0F172A' }}>{b.restaurant_name}</td>
                        <td style={{ padding: '15px', color: '#475569' }}>{new Date(b.booking_date).toLocaleDateString()}</td>
                        <td style={{ padding: '15px', color: '#475569' }}>{b.booking_time.slice(0, 5)}</td>
                        <td style={{ padding: '15px', color: '#475569', minWidth: '120px' }}>{b.table_numbers}</td>
                        <td style={{ padding: '15px' }}>
                          <span style={{ padding: '6px 12px', borderRadius: '20px', fontSize: '13px', fontWeight: '700', backgroundColor: b.status === 'confirmed' ? '#D1FAE5' : b.status === 'cancelled' ? '#FEE2E2' : '#FEF3C7', color: b.status === 'confirmed' ? '#065F46' : b.status === 'cancelled' ? '#991B1B' : '#92400E', display: 'inline-block' }}>
                            {b.status === 'pending' ? 'Ожидает' : b.status === 'confirmed' ? 'Подтверждено' : 'Отменено'}
                          </span>
                        </td>
                        <td style={{ padding: '15px' }}>
                          {b.status !== 'cancelled' && (
                            <button onClick={() => handleCancel(b.id)} style={{ backgroundColor: '#FCA5A5', color: '#7F1D1D', border: 'none', padding: '8px 16px', borderRadius: '8px', fontWeight: '700', cursor: 'pointer', fontSize: '13px' }}>Отменить</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div>
            <h2 style={{ marginTop: 0, marginBottom: '25px', color: '#0F172A' }}>Настройки профиля</h2>
            
            {message.text && (
              <div style={{ padding: '15px', borderRadius: '8px', marginBottom: '20px', backgroundColor: message.type === 'success' ? '#D1FAE5' : '#FEE2E2', color: message.type === 'success' ? '#065F46' : '#991B1B', fontWeight: '600' }}>
                {message.text}
              </div>
            )}

            {/* ИМЯ */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Имя</label>
                  {isEditingName ? (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input type="text" value={tempName} onChange={e => setTempName(e.target.value)} style={{ padding: '10px', fontSize: '16px', borderRadius: '8px', border: '1px solid #CBD5E1', flex: 1 }} />
                      <button onClick={() => handleSave('name')} style={{ backgroundColor: '#10B981', color: 'white', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Сохранить</button>
                      <button onClick={() => { setIsEditingName(false); setTempName(currentUser.name); }} style={{ backgroundColor: '#E2E8F0', color: '#475569', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Отмена</button>
                    </div>
                  ) : (
                    <div style={valueStyle}>{currentUser.name}</div>
                  )}
                </div>
                {!isEditingName && <button onClick={() => setIsEditingName(true)} style={btnStyle}>Редактировать</button>}
              </div>
            </div>

            {/* ТЕЛЕФОН */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Номер телефона</label>
                  {isEditingPhone ? (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input type="tel" value={tempPhone} onChange={e => setTempPhone(e.target.value)} placeholder="+375 (XX) XXX-XX-XX" style={{ padding: '10px', fontSize: '16px', borderRadius: '8px', border: '1px solid #CBD5E1', flex: 1 }} />
                      <button onClick={() => handleSave('phone')} style={{ backgroundColor: '#10B981', color: 'white', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Сохранить</button>
                      <button onClick={() => { setIsEditingPhone(false); setTempPhone(currentUser.phone || ''); }} style={{ backgroundColor: '#E2E8F0', color: '#475569', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Отмена</button>
                    </div>
                  ) : (
                    <div style={valueStyle}>{currentUser.phone || 'Не указан'}</div>
                  )}
                </div>
                {!isEditingPhone && <button onClick={() => setIsEditingPhone(true)} style={btnStyle}>Редактировать</button>}
              </div>
            </div>

            {/* ДАТА РОЖДЕНИЯ */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Дата рождения</label>
                  {isEditingBirthDate ? (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input type="date" value={tempBirthDate} onChange={e => setTempBirthDate(e.target.value)} style={{ padding: '10px', fontSize: '16px', borderRadius: '8px', border: '1px solid #CBD5E1', flex: 1 }} />
                      <button onClick={() => handleSave('birth_date')} style={{ backgroundColor: '#10B981', color: 'white', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Сохранить</button>
                      <button onClick={() => { setIsEditingBirthDate(false); setTempBirthDate(currentUser.birth_date ? currentUser.birth_date.split('T')[0] : ''); }} style={{ backgroundColor: '#E2E8F0', color: '#475569', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Отмена</button>
                    </div>
                  ) : (
                    <div style={valueStyle}>{currentUser.birth_date ? new Date(currentUser.birth_date).toLocaleDateString() : 'Не указана'}</div>
                  )}
                </div>
                {!isEditingBirthDate && <button onClick={() => setIsEditingBirthDate(true)} style={btnStyle}>Редактировать</button>}
              </div>
            </div>

            {/* ПАРОЛЬ */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>Пароль</label>
                  {isEditingPassword ? (
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input type="password" value={tempPassword} onChange={e => setTempPassword(e.target.value)} placeholder="Новый пароль (мин. 6 символов)" style={{ padding: '10px', fontSize: '16px', borderRadius: '8px', border: '1px solid #CBD5E1', flex: 1 }} />
                      <button onClick={() => handleSave('password')} style={{ backgroundColor: '#10B981', color: 'white', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Сохранить</button>
                      <button onClick={() => { setIsEditingPassword(false); setTempPassword(''); }} style={{ backgroundColor: '#E2E8F0', color: '#475569', border: 'none', padding: '0 15px', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}>Отмена</button>
                    </div>
                  ) : (
                    <div style={valueStyle}>••••••••</div>
                  )}
                </div>
                {!isEditingPassword && <button onClick={() => setIsEditingPassword(true)} style={btnStyle}>Изменить</button>}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;