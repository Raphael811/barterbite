import React from 'react';

export const EmptyState = ({ emoji = '🍲', title, body, action }) => (
  <div className="rounded-2xl border border-dashed border-gray-300 bg-white/60 px-6 py-12 text-center">
    <div className="text-4xl" aria-hidden="true">
      {emoji}
    </div>
    <h3 className="mt-3 text-lg font-semibold text-gray-900">{title}</h3>
    {body && <p className="mx-auto mt-1 max-w-md text-sm text-gray-600">{body}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export default EmptyState;
