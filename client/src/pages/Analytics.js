import React, { useEffect, useState } from 'react';
import api from '../api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend, AreaChart, Area } from 'recharts';

function Analytics() {
  const [data, setData] = useState(null);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    if (user && user.role === 'admin' && user.restaurant_id) {
      api.get(`/analytics?restaurant_id=${user.restaurant_id}`)
        .then(res => setData(res.data))
        .catch(err => console.error(err));
    }
  }, []);

  if (!user || user.role !== 'admin') return <h2 style={{ textAlign: 'center', marginTop: '50px', color: 'red' }}>Доступ запрещен</h2>;
  if (!data) return <h2 style={{ textAlign: 'center', marginTop: '50px' }}>Загрузка статистики...</h2>;

  const pieData = [
    { name: 'Успешные', value: data.totalBookings - data.cancelledBookings - data.noShowBookings },
    { name: 'Отмены', value: data.cancelledBookings },
    { name: 'Неявки', value: data.noShowBookings },
  ];
  const COLORS = ['#10B981', '#EF4444', '#6B7280'];

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', fontFamily: 'Manrope, sans-serif', padding: '0 20px' }}>
      <h1 style={{ textAlign: 'center', color: '#0F172A', marginBottom: '40px', fontSize: '32px', fontWeight: '800' }}>Аналитика и статистика</h1>
      
      {/* ОБЪЕДИНЕННЫЙ БЛОК МЕТРИК */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '30px', 
        borderRadius: '20px', 
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)', 
        border: '1px solid #E2E8F0',
        marginBottom: '30px' 
      }}>
        <h3 style={{ marginTop: 0, marginBottom: '20px', color: '#0F172A', fontSize: '18px' }}>Ключевые показатели</h3>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px' }}>
          
          <div style={{ backgroundColor: '#EFF6FF', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #3B82F6' }}>
            <h4 style={{ margin: 0, color: '#1E40AF', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Всего броней</h4>
            <p style={{ fontSize: '32px', fontWeight: '800', margin: '5px 0 0 0', color: '#1E3A8A' }}>{data.totalBookings}</p>
          </div>
          
          <div style={{ backgroundColor: '#FEF3C7', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #F59E0B' }}>
            <h4 style={{ margin: 0, color: '#92400E', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Выручка</h4>
            <p style={{ fontSize: '32px', fontWeight: '800', margin: '5px 0 0 0', color: '#78350F' }}>{data.totalRevenue} <span style={{fontSize: '16px'}}>BYN</span></p>
          </div>

          <div style={{ backgroundColor: '#F3E8FF', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #A855F7' }}>
            <h4 style={{ margin: 0, color: '#6B21A8', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Средний чек</h4>
            <p style={{ fontSize: '32px', fontWeight: '800', margin: '5px 0 0 0', color: '#581C87' }}>{data.averageCheck} <span style={{fontSize: '16px'}}>BYN</span></p>
          </div>
          
          <div style={{ backgroundColor: '#FEE2E2', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #EF4444' }}>
            <h4 style={{ margin: 0, color: '#991B1B', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Отмены</h4>
            <p style={{ fontSize: '32px', fontWeight: '800', margin: '5px 0 0 0', color: '#7F1D1D' }}>{data.cancelledRate}%</p>
            <small style={{ color: '#991B1B', fontSize: '11px' }}>{data.cancelledBookings} шт.</small>
          </div>

          <div style={{ backgroundColor: '#F3F4F6', padding: '20px', borderRadius: '12px', borderLeft: '4px solid #6B7280' }}>
            <h4 style={{ margin: 0, color: '#374151', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase' }}>Неявки</h4>
            <p style={{ fontSize: '32px', fontWeight: '800', margin: '5px 0 0 0', color: '#1F2937' }}>{data.noShowRate}%</p>
            <small style={{ color: '#4B5563', fontSize: '11px' }}>{data.noShowBookings} шт.</small>
          </div>
        </div>
      </div>

      {/* НИЖНЯЯ ЧАСТЬ С ГРАФИКАМИ (ОСТАВЛЕНА БЕЗ ИЗМЕНЕНИЙ) */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '30px', marginBottom: '30px' }}>
        
        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '25px', color: '#0F172A', fontSize: '18px' }}>Загруженность по часам</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.bookingsByHour}>
              <defs>
                <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={1}/>
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="hour" tick={{fill: '#64748B', fontSize: 13}} axisLine={false} tickLine={false} dy={10} />
              <YAxis allowDecimals={false} tick={{fill: '#64748B', fontSize: 13}} axisLine={false} tickLine={false} />
              <Tooltip cursor={{fill: '#F1F5F9'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}/>
              <Bar dataKey="count" fill="url(#colorBar)" radius={[8, 8, 0, 0]} name="Брони" maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '25px', color: '#0F172A', fontSize: '18px', textAlign: 'center' }}>Статус броней</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} paddingAngle={3} dataKey="value">
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}/>
              <Legend verticalAlign="bottom" height={36} iconType="circle"/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
        <h3 style={{ marginTop: 0, marginBottom: '25px', color: '#0F172A', fontSize: '18px' }}>Популярные дни недели</h3>
        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={data.bookingsByDay}>
            <defs>
              <linearGradient id="colorArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
            <XAxis dataKey="day" tick={{fill: '#64748B', fontSize: 13}} axisLine={false} tickLine={false} dy={10} />
            <YAxis allowDecimals={false} tick={{fill: '#64748B', fontSize: 13}} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}/>
            <Area type="monotone" dataKey="count" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorArea)" name="Брони" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}

export default Analytics;