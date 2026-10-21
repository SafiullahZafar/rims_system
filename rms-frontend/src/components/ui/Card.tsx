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
            'bg-white/82 backdrop-blur-xl border border-white/65 rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.06)] transition-all duration-200',
            { 'hover:-translate-y-0.5 hover:bg-white/92 hover:border-[#FF7A10]/40 hover:shadow-[0_14px_36px_rgba(0,0,0,0.12)]': hoverable }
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
