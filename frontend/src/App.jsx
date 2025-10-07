// App.jsx
import { useState } from 'react';
import Navbar from './components/Navbar';

const App = () => {
  const [currentPage, setCurrentPage] = useState('home');
  const user = { name: 'User123', email: 'user@ad.unsw.edu.au' };

  const renderPage = () => {
    switch (currentPage) {
      case 'home': return <div className="p-8"><h1 className="text-2xl font-bold">Home</h1></div>;
      case 'explorer': return <div className="p-8"><h1 className="text-2xl font-bold">Job Explorer</h1></div>;
      case 'heatmap': return <div className="p-8"><h1 className="text-2xl font-bold">Resource Heatmaps</h1></div>;
      case 'comparison': return <div className="p-8"><h1 className="text-2xl font-bold">Project Comparison</h1></div>;
      case 'export': return <div className="p-8"><h1 className="text-2xl font-bold">Export Reports</h1></div>;
      case 'settings': return <div className="p-8"><h1 className="text-2xl font-bold">Settings</h1></div>;
      default: return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} user={user} />
      <div className="flex-1 overflow-auto">
        {renderPage()}
      </div>
    </div>
  );
};

export default App;
