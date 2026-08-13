import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { session, profile, subscriber, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const onLoginPage = location.pathname === '/login';

  async function handleSignOut() {
    await signOut();
    navigate('/login');
  }

  const displayName = profile?.full_name ?? subscriber?.full_name ?? null;

  return (
    <nav className="navbar">
      <NavLink to="/" className="navbar-brand">
        <img src="/favicon.svg" alt="" aria-hidden="true" className="navbar-logo" />
        <span>जुन्नर वधू-वर सूचक मंडळ</span>
      </NavLink>
      <div className="navbar-links">
        {!session && (
          <>
            <a href="/#home">मुख्यपृष्ठ</a>
            <a href="/#about">आमच्याबद्दल</a>
            <a href="/#contact">संपर्क</a>
          </>
        )}
        {profile && (
          <>
            <NavLink to="/profiles">Browse Profiles</NavLink>
            <NavLink to="/success-stories">Success Stories</NavLink>
            <NavLink to="/my-account">My Account</NavLink>
          </>
        )}
        {isAdmin && <NavLink to="/admin">Dashboard</NavLink>}
        {displayName && <span className="login-name">{displayName}</span>}
        {isAdmin && !displayName && <span className="login-name">👤 Admin</span>}
        {session ? (
          <button className="btn-logout" onClick={handleSignOut}>Sign Out</button>
        ) : (
          !onLoginPage && <NavLink to="/login" className="navbar-login-btn">लॉगिन करा</NavLink>
        )}
      </div>
    </nav>
  );
}
