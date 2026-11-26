import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';

function Restaurant() {
  const { id } = useParams();
  const user = JSON.parse(localStorage.getItem('user'));

  const [restaurant, setRestaurant] = useState(null);
  const [reviews, setReviews] = useState([]);
  
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const loadData = () => {
    api.get('/restaurants')
      .then(res => {
        const found = res.data.find(r => r.id === parseInt(id));
        setRestaurant(found);
      })
      .catch(err => console.error(err));

    api.get(`/restaurants/${id}/reviews`)
      .then(res => setReviews(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, rev) => sum + rev.rating, 0) / reviews.length).toFixed(1) 
    : 'Нет оценок';

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewError('');

    if (!user) {
      setReviewError('Пожалуйста, войдите в аккаунт, чтобы оставить отзыв.');
      return;
    }

    try {
      await api.post(`/restaurants/${id}/reviews`, {
        user_id: user.id,
        rating: newRating,
        comment: newComment
      });
      setNewComment('');
      setNewRating(5);
      loadData();
    } catch (err) {
      setReviewError('Ошибка при отправке отзыва');
    }
  };

  if (!restaurant) return <h2 style={{ textAlign: 'center', marginTop: '50px' }}>Загрузка...</h2>;

  return (
    <div style={{ maxWidth: '900px', margin: '40px auto', padding: '0 20px', fontFamily: 'Manrope, sans-serif' }}>
      
      <Link to="/" style={{ textDecoration: 'none', color: '#2563EB', fontWeight: '600', display: 'inline-block', marginBottom: '20px' }}>
        &larr; Назад к списку
      </Link>
      
      {/* Карточка ресторана */}
      <div style={{ 
        display: 'flex', 
        gap: '30px', 
        backgroundColor: 'white', 
        padding: '30px', 
        borderRadius: '20px', 
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)', 
        marginBottom: '30px',
        flexWrap: 'wrap'
      }}>
        <img 
          src={restaurant.image_url} 
          alt={restaurant.name} 
          style={{ width: '400px', height: '300px', objectFit: 'cover', borderRadius: '16px', flexShrink: 0 }} 
        />
        
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: '300px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
            <h1 style={{ margin: 0, color: '#0F172A', fontSize: '32px', fontWeight: '800' }}>{restaurant.name}</h1>
            
            {/* Рейтинг */}
            <div style={{ 
              backgroundColor: Number(averageRating) > 0 ? '#FEF3C7' : '#F1F5F9', 
              color: Number(averageRating) > 0 ? '#92400E' : '#64748B', 
              padding: '6px 14px', 
              borderRadius: '10px', 
              fontWeight: '800', 
              fontSize: '18px' 
            }}>
              ★ {averageRating}
            </div>
          </div>
          
          <span style={{ 
            alignSelf: 'flex-start',
            backgroundColor: '#DBEAFE', 
            color: '#1E40AF', 
            padding: '6px 12px', 
            borderRadius: '8px', 
            fontSize: '14px', 
            fontWeight: '700',
            marginBottom: '20px'
          }}>
            {restaurant.cuisine}
          </span>

          <p style={{ fontSize: '16px', color: '#475569', lineHeight: '1.6', marginBottom: '20px' }}>
            {restaurant.description}
          </p>
          
          <div style={{ marginTop: 'auto' }}>
            <p style={{ margin: '0 0 10px 0', color: '#334155', fontSize: '15px' }}>
              <span style={{ marginRight: '10px' }}>📍</span> <strong>Адрес:</strong> {restaurant.address}
            </p>
            
            <Link to={`/booking/${restaurant.id}`}>
              <button style={{ 
                marginTop: '20px', 
                padding: '16px 30px', 
                backgroundColor: '#2563EB', // Синяя кнопка в едином стиле
                color: 'white', 
                border: 'none', 
                borderRadius: '12px', 
                fontSize: '18px', 
                fontWeight: '700', 
                cursor: 'pointer', 
                width: '100%',
                boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)'
              }}>
                Забронировать столик
              </button>
            </Link>
          </div>
        </div>
      </div>

      {/* Секция отзывов */}
      <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
        <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#0F172A', fontSize: '24px' }}>
          Отзывы гостей ({reviews.length})
        </h2>
        
        {/* Форма добавления отзыва */}
        <div style={{ backgroundColor: '#F8FAFC', padding: '25px', borderRadius: '16px', marginBottom: '30px', border: '1px solid #E2E8F0' }}>
          <h4 style={{ margin: '0 0 15px 0', color: '#334155', fontSize: '18px' }}>Оставить отзыв</h4>
          
          {reviewError && <div style={{ backgroundColor: '#FEE2E2', color: '#991B1B', padding: '10px', borderRadius: '8px', marginBottom: '15px', fontSize: '14px' }}>{reviewError}</div>}
          
          <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <label style={{ fontWeight: '600', color: '#475569' }}>Ваша оценка:</label>
              <select 
                value={newRating} 
                onChange={e => setNewRating(Number(e.target.value))} 
                style={{ padding: '10px', fontSize: '16px', width: 'auto', borderRadius: '8px', border: '1px solid #CBD5E1' }}
              >
                <option value="5">5 ★ (Отлично)</option>
                <option value="4">4 ★ (Хорошо)</option>
                <option value="3">3 ★ (Нормально)</option>
                <option value="2">2 ★ (Плохо)</option>
                <option value="1">1 ★ (Ужасно)</option>
              </select>
            </div>
            
            <textarea 
              placeholder="Поделитесь впечатлениями о заведении..." 
              value={newComment} 
              onChange={e => setNewComment(e.target.value)} 
              required 
              rows="3"
              style={{ padding: '15px', borderRadius: '10px', border: '1px solid #CBD5E1', resize: 'vertical', fontSize: '15px' }}
            />
            
            <button type="submit" style={{ 
              alignSelf: 'flex-start', 
              padding: '12px 24px', 
              backgroundColor: '#0F172A', // Темная кнопка для контраста
              color: 'white', 
              border: 'none', 
              borderRadius: '8px', 
              fontWeight: '700',
              fontSize: '15px'
            }}>
              Отправить отзыв
            </button>
          </form>
        </div>

        {/* Список отзывов */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {reviews.length === 0 ? (
            <p style={{ color: '#64748B', textAlign: 'center', padding: '20px' }}>Пока нет отзывов. Будьте первым!</p>
          ) : (
            reviews.map(rev => (
              <div key={rev.id} style={{ 
                backgroundColor: 'white',
                border: '1px solid #E2E8F0', 
                padding: '20px', 
                borderRadius: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {/* Аватарка-заглушка */}
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#DBEAFE', color: '#1E40AF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '18px' }}>
                      {rev.user_name.charAt(0).toUpperCase()}
                    </div>
                    <strong style={{ color: '#0F172A', fontSize: '16px' }}>{rev.user_name}</strong>
                  </div>
                  <span style={{ color: '#F59E0B', fontWeight: 'bold', fontSize: '18px' }}>
                    {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
                  </span>
                </div>
                <p style={{ margin: '10px 0', color: '#475569', lineHeight: '1.5', fontSize: '15px' }}>{rev.comment}</p>
                <small style={{ color: '#94A3B8', fontWeight: '500' }}>{new Date(rev.created_at).toLocaleDateString()}</small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Restaurant;