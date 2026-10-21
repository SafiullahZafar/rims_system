import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { gsap } from 'gsap';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.25 });
      gsap.fromTo(containerRef.current, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'power2.out' });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        ref={overlayRef}
        onClick={onClose}
        className="absolute inset-0 bg-black/45 backdrop-blur-md cursor-pointer transition-all"
      />

      {/* Modal Container */}
      <div
        ref={containerRef}
        className="relative bg-white/88 backdrop-blur-2xl border border-white/70 rounded-3xl w-full max-w-lg shadow-[0_20px_50px_rgba(0,0,0,0.2)] p-6 z-10 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between border-b border-white/40 pb-3">
          <h3 className="text-lg font-black text-[#1F221D] tracking-tight">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#4D524A] hover:text-[#C62828] hover:bg-white/70 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
};

export default Modal;
