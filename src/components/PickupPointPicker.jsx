import React, { useState } from 'react';
import { campusSpots } from '../data/universities';
import { MAX_PICKUP_POINTS, addPickupPoint, validatePickupPoint } from '../lib/pickupPoints';

// Lets a seller add their own campus meeting spots as well as the suggestions.
const PickupPointPicker = ({ value = [], onChange }) => {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState(null);

  const suggestions = campusSpots.filter(
    (spot) => !value.some((point) => point.toLowerCase() === spot.toLowerCase())
  );

  const add = (point = draft) => {
    const problem = validatePickupPoint(value, point);
    if (problem) {
      setError(problem);
      return;
    }
    onChange(addPickupPoint(value, point));
    setDraft('');
    setError(null);
  };

  const remove = (point) => {
    onChange(value.filter((entry) => entry !== point));
    setError(null);
  };

  return (
    <div>
      <span className="mb-1 block text-sm font-medium text-gray-700">Pickup points and location</span>
      <p className="mb-2 text-xs text-gray-500">
        Add the exact spots students should meet you. A hall, gate or landmark works well.
      </p>

      {value.length > 0 ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {value.map((point) => (
            <span
              key={point}
              className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white"
            >
              {point}
              <button
                type="button"
                onClick={() => remove(point)}
                aria-label={`Remove ${point}`}
                className="rounded-full px-1 text-white/80 hover:bg-white/20 hover:text-white"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="mb-2 text-xs font-medium text-amber-700">
          Add at least one pickup point so buyers know where to collect.
        </p>
      )}

      <div className="flex gap-2">
        <input
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add();
            }
          }}
          placeholder="e.g. Moremi Hall gate"
          aria-label="New pickup point"
          maxLength={60}
          className="min-w-0 flex-1 rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
        />
        <button
          type="button"
          onClick={() => add()}
          disabled={value.length >= MAX_PICKUP_POINTS}
          className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          Add
        </button>
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}

      {suggestions.length > 0 && value.length < MAX_PICKUP_POINTS && (
        <div className="mt-3">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-gray-400">
            Campus suggestions
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((spot) => (
              <button
                key={spot}
                type="button"
                onClick={() => add(spot)}
                className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50"
              >
                + {spot}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PickupPointPicker;
