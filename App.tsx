
import React, { useState } from 'react';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import ReportManagementPage from './pages/ReportManagementPage';
import BroadcastPage from './pages/BroadcastPage';
import AudioSummaryGenerator from './pages/AudioSummaryGenerator';
import ComplaintPage from './pages/ComplaintPage'; // New import

type Page = 'dashboard' | 'reports' | 'broadcast' | 'audio' | 'complaint'; // Updated type

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'reports':
        return <ReportManagementPage />;
      case 'broadcast':
        return <BroadcastPage />;
      case 'audio':
        return <AudioSummaryGenerator />;
      case 'complaint': // New case
        return <ComplaintPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="flex-grow container mx-auto p-4 md:p-8 max-w-7xl"> {/* Added max-w-7xl for better content width */}
        {renderPage()}
      </main>
      <footer className="bg-gray-800 text-white p-4 text-center text-sm">
        <p>&copy; 2024 MiyahMap. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
