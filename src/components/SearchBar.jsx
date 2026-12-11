import React from 'react';
import { categories } from '../data/categories';
import { nigerianLocations } from '../data/locations';
import { useLanguage } from '../contexts/LanguageContext';

const SearchBar = ({ filters, onChange, resultCount }) => {
  const { t } = useLanguage();

  const update = (patch) => onChange({ ...filters, ...patch });

  const hasFilters = Boolean(filters.text || filters.category || filters.type || filters.state);

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">
            🔍
          </span>
          <label className="sr-only" htmlFor="listing-search">
            {t('search')}
          </label>
          <input
            id="listing-search"
            type="search"
            value={filters.text}
            onChange={(event) => update({ text: event.target.value })}
            placeholder={t('searchPlaceholder')}
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <label className="sr-only" htmlFor="filter-category">
          {t('category')}
        </label>
        <select
          id="filter-category"
          value={filters.category}
          onChange={(event) => update({ category: event.target.value })}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-emerald-500 focus:outline-none"
        >
          <option value="">{t('allCategories')}</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.emoji} {t(category.labelKey)}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-type">
          {t('listingType')}
        </label>
        <select
          id="filter-type"
          value={filters.type}
          onChange={(event) => update({ type: event.target.value })}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-emerald-500 focus:outline-none"
        >
          <option value="">{t('allTypes')}</option>
          <option value="trade">{t('forTrade')}</option>
          <option value="sale">{t('forSale')}</option>
        </select>

        <label className="sr-only" htmlFor="filter-state">
          {t('location')}
        </label>
        <select
          id="filter-state"
          value={filters.state}
          onChange={(event) => update({ state: event.target.value })}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 focus:border-emerald-500 focus:outline-none"
        >
          <option value="">{t('allLocations')}</option>
          {nigerianLocations.states.map((state) => (
            <option key={state.name} value={state.name}>
              {state.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
        <span>
          {resultCount} {resultCount === 1 ? 'listing' : 'listings'}
        </span>
        {hasFilters && (
          <button
            type="button"
            onClick={() => onChange({ text: '', category: '', type: '', state: '' })}
            className="font-medium text-emerald-700 hover:underline"
          >
            {t('clearFilters')}
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
