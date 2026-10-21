import React, { useEffect, useRef } from 'react';
import { pageEnter } from '../../utils/animations';

export interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({ children, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      pageEnter(containerRef.current);
    }
  }, []);

  // Ensure root page containers are transparent so the ambient glassy wallpaper shows through
  const sanitizedClassName = className
    .replace(/\bbg-white\b/g, 'bg-transparent')
    .replace(/\bbg-\[#F4F2F0\]\b/g, 'bg-transparent')
    .replace(/\bbg-\[#F7F5F2\]\b/g, 'bg-transparent');

  return (
    <div ref={containerRef} className={`w-full h-full ${sanitizedClassName}`}>
      {children}
    </div>
  );
};

export default PageWrapper;
