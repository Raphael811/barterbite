import React from 'react';
import { nigerianLocations } from '../data/locations';
import { useLanguage } from '../contexts/LanguageContext';

const LocationSelector = ({ state, city, onChange, idPrefix = 'location' }) => {
  const { t } = useLanguage();
  const cities = nigerianLocations.states.find((entry) => entry.name === state)?.cities ?? [];

  const handleState = (event) => onChange({ state: event.target.value, city: '' });

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor={`${idPrefix}-state`} className="mb-1 block text-sm font-medium text-gray-700">
          {t('selectState')}
        </label>
        <select
          id={`${idPrefix}-state`}
          required
          value={state}
          onChange={handleState}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          <option value="">{t('selectState')}</option>
          {nigerianLocations.states.map((entry) => (
            <option key={entry.name} value={entry.name}>
              {entry.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`${idPrefix}-city`} className="mb-1 block text-sm font-medium text-gray-700">
          {t('selectCity')}
        </label>
        <select
          id={`${idPrefix}-city`}
          required
          value={city}
          onChange={(event) => onChange({ state, city: event.target.value })}
          disabled={!state}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none disabled:bg-gray-100"
        >
          <option value="">{t('selectCity')}</option>
          {cities.map((entry) => (
            <option key={entry} value={entry}>
              {entry}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default LocationSelector;
