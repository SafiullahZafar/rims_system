import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  glow?: 'yellow' | 'green' | 'blue' | 'none';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, hoverable = false, glow = 'none', children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={twMerge(
          clsx(
            'bg-white/30 backdrop-blur-xl border border-white/50 rounded-2xl p-6 shadow-[0_12px_32px_rgba(0,0,0,0.12)] transition-all duration-200',
            { 'hover:-translate-y-0.5 hover:bg-white/45 hover:border-white/70 hover:shadow-[0_16px_40px_rgba(0,0,0,0.16)]': hoverable }
          ),
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
export default Card;
