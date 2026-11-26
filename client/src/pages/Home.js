import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

function Home() {
  const [restaurants, setRestaurants] = useState([]);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('Все');
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    api.get('/restaurants')
      .then(res => setRestaurants(res.data))
      .catch(err => console.error(err));
  }, []);

  const cuisines = ['Все', ...new Set(restaurants.map(r => r.cuisine))];

  const filteredAndSortedRestaurants = restaurants
    .filter(r => {
      const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCuisine = selectedCuisine === 'Все' || r.cuisine === selectedCuisine;
      const currentRating = Number(r.average_rating) || 0;
      const matchesRating = currentRating >= minRating;
      return matchesSearch && matchesCuisine && matchesRating;
    })
    .sort((a, b) => {
      if (sortBy === 'rating') {
        return (Number(b.average_rating) || 0) - (Number(a.average_rating) || 0);
      }
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

  return (
    <div style={{ maxWidth: '1200px', margin: '40px auto', padding: '0 20px' }}>
      
      <h1 style={{ 
        textAlign: 'center', 
        marginBottom: '30px', 
        fontSize: '38px', 
        fontWeight: '800', 
        color: '#0F172A',
        textShadow: '0 2px 4px rgba(0,0,0,0.05)'
      }}>
        Найдите идеальное место
      </h1>

      {/* Блок поиска и фильтров */}
      <div style={{ 
        backgroundColor: 'white',
        padding: '25px',
        borderRadius: '16px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
        border: '1px solid #E2E8F0',
        marginBottom: '30px'
      }}>
        <div style={{ position: 'relative', marginBottom: '20px' }}>
          <span style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', color: '#94A3B8', fontSize: '20px' }}>🔍</span>
          <input 
            type="text" 
            placeholder="Поиск ресторана по названию..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ 
              width: '100%', 
              padding: '15px 15px 15px 50px', 
              fontSize: '16px', 
              borderRadius: '10px', 
              border: '2px solid #E2E8F0',
              outline: 'none',
              boxSizing: 'border-box',
              transition: 'border-color 0.2s'
            }}
            onFocus={e => e.target.style.borderColor = '#2563EB'}
            onBlur={e => e.target.style.borderColor = '#E2E8F0'}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyContent: 'space-between' }}>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <span style={{ fontWeight: '700', color: '#475569', fontSize: '14px' }}>Кухня:</span>
            {cuisines.map(cuisine => (
              <button
                key={cuisine}
                onClick={() => setSelectedCuisine(cuisine)}
                style={{
                  padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', cursor: 'pointer',
                  transition: 'all 0.2s',
                  border: selectedCuisine === cuisine ? 'none' : '1px solid #CBD5E1',
                  backgroundColor: selectedCuisine === cuisine ? '#2563EB' : 'transparent',
                  color: selectedCuisine === cuisine ? 'white' : '#475569',
                }}
              >
                {cuisine}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: '700', color: '#475569', fontSize: '14px' }}>Рейтинг:</span>
              <select 
                value={minRating} 
                onChange={e => setMinRating(Number(e.target.value))}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', fontWeight: '600', color: '#334155', outline: 'none', cursor: 'pointer' }}
              >
                <option value={0}>Любой</option>
                <option value={3}>от 3 ★</option>
                <option value={4}>от 4 ★</option>
                <option value={5}>только 5 ★</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontWeight: '700', color: '#475569', fontSize: '14px' }}>Сортировка:</span>
              <select 
                value={sortBy} 
                onChange={e => setSortBy(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '14px', fontWeight: '600', color: '#334155', outline: 'none', cursor: 'pointer' }}
              >
                <option value="default">По умолчанию</option>
                <option value="rating">По рейтингу</option>
                <option value="name">По алфавиту</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Визуальный блок для карточек (вернули) */}
      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.6)', // Полупрозрачный белый, чтобы градиент просвечивал
        backdropFilter: 'blur(10px)', // Эффект размытия (стекло)
        padding: '40px 30px',
        borderRadius: '24px',
        border: '1px solid rgba(255, 255, 255, 0.8)',
        boxShadow: '0 10px 30px rgba(0,0,0,0.05)',
        minHeight: '400px'
      }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '30px', justifyContent: 'center' }}>
          {filteredAndSortedRestaurants.length === 0 ? (
            <div style={{ textAlign: 'center', width: '100%', padding: '40px', color: '#64748B' }}>
              <h3>По вашему запросу ничего не найдено</h3>
              <p>Попробуйте изменить название или выбрать другую кухню.</p>
            </div>
          ) : (
            filteredAndSortedRestaurants.map(r => {
              const ratingDisplay = Number(r.average_rating) > 0 ? `★ ${r.average_rating}` : 'Нет оценок';
              const shortAddress = r.address ? (r.address.length > 15 ? r.address.substring(0, 15) + '...' : r.address) : 'Адрес не указан';

              return (
                <Link to={`/restaurant/${r.id}`} key={r.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <div style={{ 
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px', 
                    overflow: 'hidden', 
                    width: '320px', 
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid #E2E8F0',
                    height: '100%'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-8px)';
                    e.currentTarget.style.boxShadow = '0 15px 30px rgba(37, 99, 235, 0.15)';
                    e.currentTarget.style.borderColor = '#BFDBFE';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.05)';
                    e.currentTarget.style.borderColor = '#E2E8F0';
                  }}
                  >
                    <div style={{ position: 'relative' }}>
                      <img 
                        src={r.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4'} 
                        alt={r.name} 
                        style={{ width: '100%', height: '200px', objectFit: 'cover' }} 
                      />
                      <div style={{ 
                        position: 'absolute', top: '15px', right: '15px',
                        backgroundColor: Number(r.average_rating) > 0 ? '#FBBF24' : '#E2E8F0',
                        color: Number(r.average_rating) > 0 ? '#78350F' : '#475569',
                        padding: '4px 10px', borderRadius: '20px', fontSize: '14px', fontWeight: '800', boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                      }}>
                        {ratingDisplay}
                      </div>
                    </div>
                    
                    <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <h3 style={{ margin: '0 0 5px 0', fontSize: '22px', fontWeight: '700', color: '#0F172A' }}>{r.name}</h3>
                      <span style={{ display: 'inline-block', backgroundColor: '#DBEAFE', color: '#1E40AF', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '700', marginBottom: '15px', alignSelf: 'flex-start' }}>
                        {r.cuisine}
                      </span>
                      <p style={{ color: '#64748B', fontSize: '14px', margin: '0 0 20px 0', flex: 1, lineHeight: '1.6' }}>
                        {r.description && r.description.length > 50 ? r.description.substring(0, 50) + '...' : r.description}
                      </p>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #F1F5F9', paddingTop: '15px' }}>
                        <span style={{ color: '#94A3B8', fontSize: '13px', fontWeight: '500' }}>📍 {shortAddress}</span>
                        <span style={{ color: '#2563EB', fontWeight: '700', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          Выбрать <span style={{ fontSize: '16px' }}>&rarr;</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export default Home;