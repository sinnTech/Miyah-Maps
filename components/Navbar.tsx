
import React from 'react';

interface NavbarProps {
  currentPage: 'dashboard' | 'reports' | 'broadcast' | 'audio' | 'complaint'; // Updated type
  onNavigate: (page: 'dashboard' | 'reports' | 'broadcast' | 'audio' | 'complaint') => void; // Updated type
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const navItems = [
    { name: 'Dashboard', page: 'dashboard' },
    { name: 'Reports', page: 'reports' },
    { name: 'Broadcast', page: 'broadcast' },
    { name: 'Audio Summaries', page: 'audio' },
    { name: 'Report Complaint', page: 'complaint' }, // New navigation item
  ];

  return (
    <nav className="bg-gradient-to-r from-blue-700 to-blue-900 p-4 sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center max-w-7xl"> {/* Added max-w-7xl */}
        <h1 className="text-white text-3xl font-bold mb-2 md:mb-0">MiyahMap NGO</h1>
        <ul className="flex flex-wrap justify-center space-x-4 md:space-x-8">
          {navItems.map((item) => (
            <li key={item.page}>
              <button
                onClick={() => onNavigate(item.page as 'dashboard' | 'reports' | 'broadcast' | 'audio' | 'complaint')}
                className={`
                  px-4 py-2 rounded-md text-lg font-medium transition-colors duration-200
                  ${currentPage === item.page
                    ? 'bg-blue-600 text-white shadow-md border-b-4 border-blue-200'
                    : 'text-blue-200 hover:bg-blue-700 hover:text-white'
                  }
                `}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
