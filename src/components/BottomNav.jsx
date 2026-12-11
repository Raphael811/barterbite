import React from 'react';

const items = [
  { id: 'feed', label: 'Home', icon: '🏠' },
  { id: 'orders', label: 'Orders', icon: '🧾' },
  { id: 'seller', label: 'Sell', icon: '🏪' },
  { id: 'account', label: 'Account', icon: '👤' },
];

const BottomNav = ({ active, onNavigate }) => (
  <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
    <div className="mx-auto grid max-w-md grid-cols-4">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onNavigate({ name: item.id })}
          className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
            active === item.id ? 'text-brand-600' : 'text-gray-500'
          }`}
        >
          <span className="text-lg" aria-hidden="true">
            {item.icon}
          </span>
          {item.label}
        </button>
      ))}
    </div>
  </nav>
);

export default BottomNav;
