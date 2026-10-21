import React from 'react';
import { useLocation } from 'react-router-dom';

export type BackgroundModule = 'dashboard' | 'pos' | 'management';

export const getBackgroundModule = (pathname: string): BackgroundModule => {
  if (pathname === '/dashboard' || pathname === '/' || pathname === '/demo') {
    return 'dashboard';
  }

  // POS Operations and Catalog/CRM (tables, order, kitchen, payment, reservations, services, customers)
  const isPosOrCatalog = [
    '/tables',
    '/order',
    '/kitchen',
    '/payment',
    '/reservations',
    '/services',
    '/customers',
  ].some((prefix) => pathname.startsWith(prefix));

  if (isPosOrCatalog) {
    return 'pos';
  }

  // Management / Inventory / People / Analytics / Administration / Super Admin
  return 'management';
};

const BACKGROUND_IMAGES: Record<BackgroundModule, string> = {
  dashboard: '/backgrounds/bg-dashboard.jpg',
  pos: '/backgrounds/bg-pos.jpg',
  management: '/backgrounds/bg-mgmt.jpg',
};

export const GlassBackground: React.FC = () => {
  const location = useLocation();
  const activeModule = getBackgroundModule(location.pathname);

  return (
    <div className="fixed inset-0 pointer-events-none select-none overflow-hidden -z-20" aria-hidden="true">
      {/* Background Image Layer 1: Dashboard Sky Lounge */}
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-105 transition-opacity duration-700 ease-in-out ${
          activeModule === 'dashboard' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundImage: `url(${BACKGROUND_IMAGES.dashboard})` }}
      />

      {/* Background Image Layer 2: POS Operations & Fine Dining Hall */}
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-105 transition-opacity duration-700 ease-in-out ${
          activeModule === 'pos' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundImage: `url(${BACKGROUND_IMAGES.pos})` }}
      />

      {/* Background Image Layer 3: Management, Wine Cellar & Administration Lounge */}
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat transform scale-105 transition-opacity duration-700 ease-in-out ${
          activeModule === 'management' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundImage: `url(${BACKGROUND_IMAGES.management})` }}
      />

      {/* Glassmorphism ambient overlays: soft tint and vignette to guarantee perfect contrast and readability */}
      <div className="absolute inset-0 bg-slate-950/25 backdrop-blur-[2px]" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-transparent to-black/15" />
    </div>
  );
};

export default GlassBackground;
