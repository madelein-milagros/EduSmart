// src/components/Sidebar.jsx
import { NavLink } from 'react-router-dom';

const Sidebar = ({ user, onLogout, isAdmin = false }) => {
  const studentNavItems = [
    { path: '/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/eventos', icon: '📅', label: 'Eventos' },
    { path: '/chatbot', icon: '💬', label: 'Chatbot IA' },
    { path: '/perfil', icon: '⚙️', label: 'Configuración' }
  ];

  const adminNavItems = [
    { path: '/admin/dashboard', icon: '📊', label: 'Dashboard' },
    { path: '/admin/eventos', icon: '📅', label: 'Gestión Eventos' },
    { path: '/admin/perfil', icon: '⚙️', label: 'Configuración' }
  ];

  const navItems = isAdmin ? adminNavItems : studentNavItems;

  return (
    <aside className="sidebar">
      {/* Header */}
      <div className="sidebar-header">
        <div className="sidebar-logo">🎓</div>
        <div>
          <div className="sidebar-title">
            {isAdmin ? 'Panel Admin' : 'Academia Plus'}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => 
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <span className="nav-item-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer con logout */}
      <div className="sidebar-footer">
        <button className="logout-btn" onClick={onLogout}>
          <span>🚪</span>
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;