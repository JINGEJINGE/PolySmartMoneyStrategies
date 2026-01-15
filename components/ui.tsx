'use client';

import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  highlight?: boolean;
}

export function Card({ children, className = '', highlight = false }: CardProps) {
  return (
    <div
      className={`
        rounded-2xl p-6
        ${highlight 
          ? 'bg-primary/5 border border-primary/20' 
          : 'bg-white/[0.03] border border-white/[0.08]'
        }
        ${className}
      `}
    >
      {children}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  trend?: 'up' | 'down' | 'neutral';
  subValue?: string;
}

export function StatCard({ label, value, icon, trend, subValue }: StatCardProps) {
  const trendColors = {
    up: 'text-primary',
    down: 'text-red-400',
    neutral: 'text-white',
  };

  return (
    <Card>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-2xl">
          {icon}
        </div>
        <div>
          <div className={`text-2xl font-bold ${trend ? trendColors[trend] : 'text-white'}`}>
            {value}
          </div>
          <div className="text-xs text-gray-500 uppercase tracking-wide">{label}</div>
          {subValue && (
            <div className="text-xs text-gray-600 mt-1">{subValue}</div>
          )}
        </div>
      </div>
    </Card>
  );
}

interface BadgeProps {
  children: ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'neutral', size = 'sm' }: BadgeProps) {
  const variants = {
    success: 'bg-primary/20 text-primary',
    warning: 'bg-orange-500/20 text-orange-400',
    danger: 'bg-red-500/20 text-red-400',
    info: 'bg-blue-500/20 text-blue-400',
    neutral: 'bg-gray-500/20 text-gray-400',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return (
    <span className={`rounded font-semibold ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}

interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit';
}

export function Button({
  children,
  onClick,
  disabled = false,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
}: ButtonProps) {
  const variants = {
    primary: 'bg-gradient-to-r from-primary to-primary-dark text-black font-semibold hover:opacity-90',
    secondary: 'bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20',
    ghost: 'bg-transparent text-gray-400 hover:text-white hover:bg-white/5',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        rounded-xl transition-all duration-200
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      {children}
    </button>
  );
}

interface InputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function Input({ value, onChange, placeholder, className = '' }: InputProps) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`
        flex-1 min-w-[300px] px-5 py-4
        bg-white/5 border border-primary/30 rounded-xl
        text-white text-base font-mono
        outline-none transition-all duration-200
        focus:border-primary focus:ring-1 focus:ring-primary/50
        placeholder:text-gray-600
        ${className}
      `}
    />
  );
}

interface SectionProps {
  title: string;
  icon?: string;
  badge?: string | number;
  children: ReactNode;
  highlight?: boolean;
}

export function Section({ title, icon, badge, children, highlight = false }: SectionProps) {
  return (
    <Card highlight={highlight}>
      <h3 className={`
        flex items-center gap-2 mb-4
        text-lg font-semibold
        ${highlight ? 'text-primary' : 'text-white'}
      `}>
        {icon && <span>{icon}</span>}
        {title}
        {badge !== undefined && (
          <Badge variant="success">{badge}</Badge>
        )}
      </h3>
      {children}
    </Card>
  );
}

export function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center p-12">
      <div className="relative">
        <div className="w-16 h-16 border-4 border-primary/20 rounded-full" />
        <div className="absolute top-0 left-0 w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );
}

export function EmptyState({ 
  icon = '🔍', 
  title, 
  description 
}: { 
  icon?: string; 
  title: string; 
  description: string;
}) {
  return (
    <div className="text-center py-16 px-8">
      <div className="text-6xl mb-4">{icon}</div>
      <div className="text-xl text-gray-300 mb-2">{title}</div>
      <div className="text-gray-500">{description}</div>
    </div>
  );
}

export function ErrorAlert({ message }: { message: string }) {
  return (
    <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 mb-6">
      ⚠️ {message}
    </div>
  );
}
