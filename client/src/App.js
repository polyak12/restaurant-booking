import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Booking from './pages/Booking';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Analytics from './pages/Analytics';
import Restaurant from './pages/Restaurant';
import EditRestaurant from './pages/EditRestaurant';

function AppContent() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const navigate = useNavigate();
  const location = useLocation(); // Получаем текущий URL

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  // Стили для навигационных ссылок (вкладок)
  const navLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      textDecoration: 'none',
      fontWeight: '600',
      fontSize: '14px',
      padding: '8px 16px',
      borderRadius: '8px',
      transition: 'all 0.2s ease',
      // Если страница активна — синий фон и белый текст, иначе — серый
      color: isActive ? '#FFFFFF' : '#CBD5E1',
      backgroundColor: isActive ? '#2563EB' : 'transparent',
      boxShadow: isActive ? '0 4px 10px rgba(37, 99, 235, 0.3)' : 'none',
    };
  };

  // Стиль для ссылок админа (светло-голубой, если не активна)
  const adminLinkStyle = (path) => {
    const isActive = location.pathname === path;
    return {
      ...navLinkStyle(path),
      color: isActive ? '#FFFFFF' : '#60A5FA', // Если активна - белый, иначе голубой
      backgroundColor: isActive ? '#2563EB' : 'transparent',
    };
  };

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #E0F2FE 0%, #F8FAFC 50%, #EFF6FF 100%)',
      backgroundAttachment: 'fixed'
    }}>
      
      {/* Шапка сайта */}
      <nav style={{
        backgroundColor: '#0F172A',
        padding: '12px 40px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        
        {/* Логотип */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            backgroundColor: '#2563EB',
            borderRadius: '10px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            boxShadow: '0 4px 10px rgba(37, 99, 235, 0.4)'
          }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 22h8" />
              <path d="M12 11v11" />
              <path d="M7 3h10l-1 9a4 4 0 0 1-4 4 4 4 0 0 1-4-4L7 3z" />
            </svg>
          </div>
          <span style={{ 
            fontSize: '22px', 
            fontWeight: '800', 
            letterSpacing: '-0.5px',
            background: 'linear-gradient(90deg, #FFFFFF 0%, #93C5FD 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            TableMaster
          </span>
        </Link>

        {/* Навигация */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {user ? (
            <>
              {/* Общие вкладки */}
              <Link 
                to="/profile" 
                style={navLinkStyle('/profile')}
                onMouseEnter={(e) => {
                  if (location.pathname !== '/profile') e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                }}
                onMouseLeave={(e) => {
                  if (location.pathname !== '/profile') e.currentTarget.style.backgroundColor = 'transparent';
                }}
              >
                Личный кабинет
              </Link>
              
              {/* Вкладки администратора */}
              {user.role === 'admin' && (
                <>
                  <Link 
                    to="/admin" 
                    style={adminLinkStyle('/admin')}
                    onMouseEnter={(e) => {
                      if (location.pathname !== '/admin') e.currentTarget.style.backgroundColor = 'rgba(96, 165, 250, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      if (location.pathname !== '/admin') e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    Брони
                  </Link>
                  <Link 
                    to="/analytics" 
                    style={adminLinkStyle('/analytics')}
                    onMouseEnter={(e) => {
                      if (location.pathname !== '/analytics') e.currentTarget.style.backgroundColor = 'rgba(96, 165, 250, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      if (location.pathname !== '/analytics') e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    Аналитика
                  </Link>
                  <Link 
                    to="/edit-restaurant" 
                    style={{
                      ...adminLinkStyle('/edit-restaurant'),
                      color: location.pathname === '/edit-restaurant' ? '#FFFFFF' : '#FBBF24'
                    }}
                    onMouseEnter={(e) => {
                      if (location.pathname !== '/edit-restaurant') e.currentTarget.style.backgroundColor = 'rgba(251, 191, 36, 0.1)';
                    }}
                    onMouseLeave={(e) => {
                      if (location.pathname !== '/edit-restaurant') e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    Моё заведение
                  </Link>
                </>
              )}
              
              {/* Блок профиля (Объединен в единую "таблетку") */}
              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                backgroundColor: '#1E293B', // Темно-серый фон для выделения
                borderRadius: '30px', 
                padding: '4px 4px 4px 12px',
                marginLeft: '15px',
                border: '1px solid #334155'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '12px' }}>
                  <div style={{ 
                    width: '28px', 
                    height: '28px', 
                    borderRadius: '50%', 
                    backgroundColor: '#3B82F6', 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    color: 'white'
                  }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ color: '#FFFFFF', fontSize: '14px', fontWeight: '600' }}>{user.name}</span>
                </div>
                <button 
                  onClick={handleLogout} 
                  style={{ 
                    backgroundColor: 'transparent', 
                    color: '#F87171', 
                    border: 'none', 
                    padding: '6px 14px', 
                    borderRadius: '20px', 
                    fontSize: '13px', 
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(248, 113, 113, 0.1)'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                  Выйти
                </button>
              </div>
            </>
          ) : (
            <Link 
              to="/auth" 
              style={{ 
                backgroundColor: '#2563EB', 
                color: 'white', 
                textDecoration: 'none', 
                padding: '10px 24px', 
                borderRadius: '8px', 
                fontWeight: '700',
                fontSize: '14px',
                boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)'
              }}
            >
              Войти
            </Link>
          )}
        </div>
      </nav>

      {/* Контентная часть */}
      <div style={{ padding: '20px', flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth setUser={setUser} />} />
          <Route path="/restaurant/:id" element={<Restaurant />} />
          <Route path="/booking/:id" element={<Booking />} />
          <Route path="/profile" element={<Profile setUser={setUser} />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/edit-restaurant" element={<EditRestaurant />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;