
import React, { useState, useEffect } from 'react';

// Components
import Loader from './components/Loader';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import ServicesSection from './components/ServicesSection';
import BeatsSection from './components/BeatsSection';
import ArtistSection from './components/ArtistSection';
import LicensingSection from './components/LicensingSection';
import NewArtistSection from './components/NewArtistSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import CatalogPage from './components/CatalogPage';
import AlbumDetailPage from './components/AlbumDetailPage';
import ServicesListPage from './components/ServicesListPage';
import MikUniversePage from './components/MikUniversePage';
import DiscountModal from './components/DiscountModal';

// Services and Types
import { initClient, fetchAllData } from './services/contentfulService';
import type { Album, Service, Release, Testimonial, MikUniverseService, MikaiRelease } from './types';

// --- Contentful API Keys ---
// These are the keys provided by the user to establish a permanent connection.
const CONTENTFUL_SPACE_ID = 'x89oyftevv1f';
const CONTENTFUL_ACCESS_TOKEN = 'glb0_eY7fy2_YFoKaDhxb7v3j08WTvuopy6Wy5ybm1M';

// Define a type for all the data fetched from the CMS
interface AppData {
  albums: Album[];
  services: Service[];
  latestRelease: Release | null;
  testimonials: Testimonial[];
  mikUniverseServices: MikUniverseService[];
  mikaiRelease: MikaiRelease | null;
}

type View = 'home' | 'catalog' | 'albumDetail' | 'services' | 'universe';

const HomePage: React.FC<{
    appData: AppData;
    onNavigateToCatalog: () => void;
    onNavigateToServices: () => void;
    onNavigateToUniverse: () => void;
}> = ({ appData, onNavigateToCatalog, onNavigateToServices, onNavigateToUniverse }) => (
    <>
        <HeroSection onNavigateToCatalog={onNavigateToCatalog} onNavigateToUniverse={onNavigateToUniverse} />
        <ServicesSection onNavigateToServices={onNavigateToServices} />
        <BeatsSection onNavigateToCatalog={onNavigateToCatalog} />
        {appData.latestRelease && <ArtistSection release={appData.latestRelease} />}
        <LicensingSection onNavigateToCatalog={onNavigateToCatalog} />
        <NewArtistSection release={appData.latestRelease} />
        <ContactSection />
    </>
);

const App: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [appData, setAppData] = useState<AppData | null>(null);
    const [currentView, setCurrentView] = useState<View>('home');
    const [selectedAlbumId, setSelectedAlbumId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        // Initialize the Contentful client with the provided keys
        initClient(CONTENTFUL_SPACE_ID, CONTENTFUL_ACCESS_TOKEN);

        const loadData = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await fetchAllData();
                // Check if essential data is missing, which likely means content isn't published.
                if (data.albums.length === 0 && data.services.length === 0 && !data.latestRelease) {
                    setError('Connection successful, but no content was found. Please ensure you have created and **published** at least one entry for each content type (e.g., Album, Servicio, Artista Principal) in your Contentful space.');
                } else {
                    setAppData(data);
                }
            } catch (err) {
                console.error(err);
                // This catch is a fallback in case the service throws an unexpected error.
                setError('A critical error occurred while fetching data. Please check the browser console for details.');
            } finally {
                setLoading(false);
            }
        };

        loadData();
        
        // For review: Modal will now appear every time the home page loads.
        // The sessionStorage check has been removed.
        const timer = setTimeout(() => {
            if (currentView === 'home') {
                setIsModalOpen(true);
            }
        }, 500); // Shortened delay to 500ms

        return () => clearTimeout(timer);

    }, [currentView]);
    
    // Navigation handlers
    const navigateTo = (view: View) => {
        setCurrentView(view);
        window.scrollTo(0, 0);
    };

    const handleSelectAlbum = (albumId: string) => {
        setSelectedAlbumId(albumId);
        navigateTo('albumDetail');
    };
    
    const handleBackToCatalog = () => navigateTo('catalog');
    const handleBackToHome = () => navigateTo('home');

    // Modal handlers
    const closeModal = () => setIsModalOpen(false);
    const handleModalCtaClick = () => {
      closeModal();
      navigateTo('catalog');
    };

    if (loading) {
        return <Loader />;
    }

    if (error) {
        // A simplified error screen without the option to reset keys.
        return (
            <div className="bg-black text-white min-h-screen flex flex-col items-center justify-center text-center p-6">
                <h1 className="text-2xl font-bold text-red-500 mb-4">Connection Notice</h1>
                <p 
                    className="text-gray-300 max-w-2xl leading-relaxed" 
                    dangerouslySetInnerHTML={{ __html: error.replace(/\*\*(.*?)\*\*/g, '<strong class="text-yellow-400">$1</strong>') }} 
                />
                <p className="text-gray-500 mt-6 text-sm">
                    If you've just published content, please wait a minute and then refresh the page.
                </p>
            </div>
        );
    }

    if (!appData) {
        // This case should ideally not be hit if error handling is correct, but serves as a fallback.
        return <div className="bg-black text-white min-h-screen flex items-center justify-center">No data was loaded. Please check your Contentful setup and refresh.</div>;
    }
    
    const selectedAlbum = appData.albums.find(album => album.id === selectedAlbumId);

    return (
        <div className="bg-black text-white font-sans">
            <Header
                onNavigateToHome={() => navigateTo('home')}
                onNavigateToCatalog={() => navigateTo('catalog')}
                onNavigateToServices={() => navigateTo('services')}
                onNavigateToUniverse={() => navigateTo('universe')}
            />
            <main>
                {currentView === 'home' && (
                    <HomePage
                        appData={appData}
                        onNavigateToCatalog={() => navigateTo('catalog')}
                        onNavigateToServices={() => navigateTo('services')}
                        onNavigateToUniverse={() => navigateTo('universe')}
                    />
                )}
                {currentView === 'catalog' && (
                    <CatalogPage
                        albums={appData.albums}
                        onSelectAlbum={handleSelectAlbum}
                        onBack={handleBackToHome}
                    />
                )}
                {currentView === 'albumDetail' && selectedAlbum && (
                    <AlbumDetailPage
                        album={selectedAlbum}
                        testimonials={appData.testimonials}
                        onBack={handleBackToCatalog}
                    />
                )}
                 {currentView === 'services' && (
                    <ServicesListPage
                        services={appData.services}
                        onBack={handleBackToHome}
                    />
                )}
                 {currentView === 'universe' && (
                    <MikUniversePage
                        mikaiRelease={appData.mikaiRelease}
                        mikUniverseServices={appData.mikUniverseServices}
                        onBack={handleBackToHome}
                    />
                )}
            </main>
            {currentView === 'home' && <Footer />}

            {currentView === 'home' && (
              <DiscountModal
                isOpen={isModalOpen}
                onClose={closeModal}
                onCtaClick={handleModalCtaClick}
              />
            )}
        </div>
    );
};

export default App;
