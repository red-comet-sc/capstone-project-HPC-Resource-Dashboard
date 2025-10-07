// Navbar.jsx
import { Home, List, BarChart3, Copy, Download, Settings } from 'lucide-react';

const Navbar = ({ currentPage, onNavigate, user }) => {
  const menuItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explorer', label: 'Job Explorer', icon: List },
    { id: 'heatmap', label: 'Resource Heatmaps', icon: BarChart3 },
    { id: 'comparison', label: 'Project Comparison', icon: Copy },
    { id: 'export', label: 'Export Reports', icon: Download },
  ];

  return (
    <div className="w-48 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Brand */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="text-purple-600 text-2xl">⚡</div>
          <div>
            <span className="font-semibold text-lg">PulsePBS</span>
            <span className="text-xs text-gray-500 ml-1">v1.0</span>
          </div>
        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
                isActive ? 'bg-purple-600 text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon size={18} />
              <span className="text-sm">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Settings Shortcut */}
      <div className="p-2 border-t border-gray-200">
        <button
          onClick={() => onNavigate('settings')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gray-100"
        >
          <Settings size={18} />
          <span className="text-sm">Settings</span>
        </button>
      </div>

      {/* User Area */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 text-sm font-semibold">
            {user?.name?.charAt(0) ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{user?.name ?? 'User'}</div>
            <div className="text-xs text-gray-500 truncate">{user?.email ?? 'user@example.com'}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
