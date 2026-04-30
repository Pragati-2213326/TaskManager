import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LayoutDashboard, LogOut } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <div className="topbar" style={{ padding: '1rem 2rem', background: 'rgba(30, 41, 59, 0.8)', backdropFilter: 'blur(10px)', position: 'sticky', top: 0, zIndex: 100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <LayoutDashboard className="text-primary" size={24} color="var(--primary)" />
        <h2 style={{ margin: 0, fontSize: '1.25rem' }}>TaskFlow</h2>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 500 }}>{user.name}</span>
          <span className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
        </div>
        <button onClick={logout} className="btn btn-outline" style={{ padding: '0.5rem 1rem' }}>
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;
