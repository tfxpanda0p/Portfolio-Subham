import React, { useState, useContext, useEffect } from 'react';
import { ThemeProvider, ThemeContext } from './context/ThemeContext';
import Background from './components/Background';
import Sidebar from './components/Sidebar';
import { Sun, Moon, User, FileText, Briefcase, Mail } from 'lucide-react';
import { PortfolioSkeleton, TabSkeleton } from './components/SkeletonLoader';

// Tabs
import AboutTab from './components/AboutTab';
import ResumeTab from './components/ResumeTab';
import WorksTab from './components/WorksTab';
import ContactTab from './components/ContactTab';
import DownloadCvModal from './components/DownloadCvModal';
import RequestCvModal from './components/RequestCvModal';

function MainLayout() {
  const [activeTab, setActiveTab] = useState('about');
  const [displayTab, setDisplayTab] = useState('about');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showCvModal, setShowCvModal] = useState(false);
  const [showReqCvModal, setShowReqCvModal] = useState(false);
  const { primaryColor, darkMode, toggleDarkMode } = useContext(ThemeContext);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 520);
    return () => clearTimeout(timer);
  }, []);

  const handleTabChange = (tabId) => {
    if (tabId === activeTab || isTransitioning) return;
    setActiveTab(tabId);
    setIsTransitioning(true);
    setTimeout(() => {
      setDisplayTab(tabId);
      setIsTransitioning(false);
      
      // Auto-scroll to tab content area on mobile/tablets
      if (window.innerWidth < 1024) {
        const element = document.getElementById("content-pane-anchor");
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }, 220);
  };

  const tabs = [
    { id: 'about', label: 'ABOUT', shortLabel: 'ABOUT', Icon: User },
    { id: 'resume', label: 'RESUME', shortLabel: 'RESUME', Icon: FileText },
    { id: 'works', label: 'WORKS', shortLabel: 'WORKS', Icon: Briefcase },
    { id: 'contact', label: 'CONTACT (MUST TRY)', shortLabel: 'CONTACT', Icon: Mail }
  ];

  const renderContent = () => {
    switch (displayTab) {
      case 'about':
        return <AboutTab />;
      case 'resume':
        return (
          <ResumeTab
            onOpenDownloadCv={() => setShowCvModal(true)}
            onOpenRequestCv={() => setShowReqCvModal(true)}
          />
        );
      case 'works':
        return <WorksTab />;
      case 'contact':
        return <ContactTab />;
      default:
        return <AboutTab />;
    }
  };

  return (
    <div className="min-h-screen lg:h-screen w-full flex items-start lg:items-center justify-center p-4 md:p-6 lg:p-8 relative font-sans overflow-y-auto lg:overflow-hidden">
      
      {/* Dynamic Background layer */}
      <Background />

      {/* Floating Theme Toggler */}
      <button
        onClick={toggleDarkMode}
        aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        className="fixed right-4 top-4 sm:right-6 sm:top-6 z-50 p-2.5 sm:p-3 rounded-xl transition-transform duration-150 hover:scale-110 active:scale-95 shadow-lg cursor-pointer flex items-center justify-center border"
        style={{
          color: primaryColor,
          borderColor: darkMode ? 'rgba(51, 65, 85, 0.9)' : '#e2e8f0',
          backgroundColor: darkMode ? 'rgba(30, 41, 59, 0.85)' : 'rgba(255, 255, 255, 0.92)',
          boxShadow: darkMode
            ? `0 6px 24px -4px rgba(0,0,0,0.6), 0 0 18px -6px ${primaryColor}55`
            : `0 6px 20px -4px rgba(0,0,0,0.12), 0 0 16px -6px ${primaryColor}44`,
        }}
        title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
      >
        <div className="transition-transform duration-200 hover:rotate-45">
          {darkMode ? <Sun size={20} className="sm:w-6 sm:h-6" /> : <Moon size={20} className="sm:w-6 sm:h-6" />}
        </div>
      </button>

      {/* Main Portfolio Card Container (with initial skeleton state) */}
      {!isLoaded ? (
        <PortfolioSkeleton darkMode={darkMode} />
      ) : (
      <main className={`w-full lg:max-w-7xl lg:h-[700px] rounded-2xl overflow-hidden flex flex-col lg:flex-row border animate-fade-in ${
        darkMode 
          ? 'bg-slate-900/95 border-slate-800/80 shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)]' 
          : 'shadow-2xl'
      }`}
      style={{
        boxShadow: darkMode
          ? `0 25px 70px -12px rgba(0,0,0,0.85), 0 0 40px -18px ${primaryColor}40`
          : `0 24px 60px -16px rgba(0,0,0,0.22), 0 0 36px -18px ${primaryColor}35`,
        ...(!darkMode ? { backgroundColor: 'rgba(255, 255, 255, 0.97)', borderColor: '#e2e8f0' } : {})
      }}>
        
        {/* Left Column (Sidebar) - occupying full height with a clean padding gap */}
        <div className={`w-full lg:w-[390px] flex-shrink-0 flex flex-col lg:h-full p-4 lg:p-5 transition-colors duration-150 ${
          darkMode 
            ? 'bg-slate-950/20' 
            : ''
        }`}
        style={!darkMode ? { backgroundColor: 'rgba(241, 245, 249, 0.75)' } : {}}>
          <Sidebar
            setActiveTab={handleTabChange}
            onOpenDownloadCv={() => setShowCvModal(true)}
            onOpenRequestCv={() => setShowReqCvModal(true)}
          />
        </div>

        {/* Right Column (Navbar + Content Area) */}
        <div className="flex-grow flex flex-col lg:h-full overflow-hidden">
          
          {/* Navigation Tabs Bar inside Right Column */}
          <nav className={`grid grid-cols-2 sm:grid-cols-4 border-b divide-x text-center font-bold text-[11px] md:text-xs tracking-wider select-none transition-colors duration-150 ${
            darkMode 
              ? 'bg-slate-900 border-slate-800 divide-slate-800' 
              : 'divide-[#e2e8f0] border-[#e2e8f0]'
          }`}
          style={!darkMode ? { backgroundColor: 'rgba(248, 250, 252, 0.9)' } : {}}>
            {tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const TabIcon = tab.Icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`py-3.5 sm:py-4 md:py-5 uppercase transition-all duration-300 relative cursor-pointer outline-none flex items-center justify-center gap-1.5 group ${
                    darkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-200/55'
                  }`}
                  style={{
                    color: isActive ? primaryColor : (darkMode ? '#94a3b8' : '#475569'),
                    backgroundColor: isActive
                      ? darkMode
                        ? `${primaryColor}12`
                        : `${primaryColor}14`
                      : undefined,
                  }}
                >
                  <TabIcon
                    size={13}
                    className={`transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110 opacity-75'}`}
                  />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  {isActive && (
                    <div
                      className="absolute bottom-0 left-0 right-0 h-[3px] transition-all duration-500"
                      style={{
                        backgroundColor: primaryColor,
                        boxShadow: `0 -2px 12px ${primaryColor}aa`,
                      }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Column Content Pane */}
          <div className={`flex-grow pt-8 pb-6 px-6 md:pt-10 md:pb-8 md:px-8 lg:pt-12 lg:pb-8 lg:px-8 lg:h-[calc(700px-57px)] overflow-y-auto scroll-smooth scrollbar-thin transition-colors duration-150 ${
            darkMode 
              ? 'scrollbar-thumb-slate-800 text-slate-100 bg-slate-900/40' 
              : 'scrollbar-thumb-[#d6cfc8] text-slate-700'
          }`}
          style={!darkMode ? { backgroundColor: 'transparent' } : {}}>
            <div id="content-pane-anchor">
              {isTransitioning ? <TabSkeleton tab={activeTab} /> : renderContent()}
            </div>
          </div>

        </div>

      </main>
      )}

      <DownloadCvModal
        isOpen={showCvModal}
        onClose={() => setShowCvModal(false)}
        onSwitchToEmail={() => {
          setShowCvModal(false);
          setShowReqCvModal(true);
        }}
      />
      <RequestCvModal
        isOpen={showReqCvModal}
        onClose={() => setShowReqCvModal(false)}
        onSwitchToContact={() => {
          setShowReqCvModal(false);
          setShowCvModal(true);
        }}
      />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MainLayout />
    </ThemeProvider>
  );
}
