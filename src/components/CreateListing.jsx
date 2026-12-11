import React, { useState } from 'react';
import { getDownloadURL, ref as storageRef, uploadBytes } from 'firebase/storage';
import { storage } from '../firebase';
import { categories } from '../data/categories';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../hooks/useAuth';
import ErrorBanner from './ErrorBanner';
import LocationSelector from './LocationSelector';

const emptyForm = {
  title: '',
  description: '',
  category: '',
  type: 'trade',
  price: '',
  state: '',
  city: '',
};

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const CreateListing = ({ onCreate }) => {
  const { t } = useLanguage();
  const { user, signInGuest, isSignedIn } = useAuth();
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const update = (patch) => {
    setSuccess(null);
    setForm((current) => ({ ...current, ...patch }));
  };

  const validate = () => {
    if (form.title.trim().length < 3) return 'Give the item a name (at least 3 characters).';
    if (form.description.trim().length < 10) return 'Add a short description (at least 10 characters).';
    if (!form.category) return 'Pick a category.';
    if (!form.state || !form.city) return 'Choose your state and city.';
    if (form.type === 'sale' && !(Number(form.price) > 0)) return 'Set a price for a sale listing.';
    if (imageFile && imageFile.size > MAX_IMAGE_BYTES) return 'That image is larger than 5 MB.';
    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    setError(null);

    try {
      let owner = user;
      if (!owner) {
        const credential = await signInGuest();
        owner = credential?.user ?? null;
      }
      if (!owner) {
        setError('Could not start a guest session. Sign in and try again.');
        return;
      }

      let imageUrl = null;
      if (imageFile) {
        const path = `listings/${owner.uid}/${Date.now()}-${imageFile.name}`;
        const snapshot = await uploadBytes(storageRef(storage, path), imageFile);
        imageUrl = await getDownloadURL(snapshot.ref);
      }

      await onCreate({ ...form, imageUrl }, owner);
      setForm(emptyForm);
      setImageFile(null);
      event.target.reset();
      setSuccess(t('listingCreated'));
    } catch (submitError) {
      setError(submitError?.message ?? 'Could not publish the listing.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      id="list-item"
      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
      aria-labelledby="create-listing-heading"
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 id="create-listing-heading" className="text-lg font-bold text-gray-900">
          {t('listItem')}
        </h2>
        {isSignedIn && (
          <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700">
            {user?.displayName || t('demoMode')}
          </span>
        )}
      </div>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />
      {success && (
        <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800">
          ✅ {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="listing-title" className="mb-1 block text-sm font-medium text-gray-700">
            {t('itemName')}
          </label>
          <input
            id="listing-title"
            value={form.title}
            onChange={(event) => update({ title: event.target.value })}
            placeholder={t('itemNamePlaceholder')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div>
          <label htmlFor="listing-description" className="mb-1 block text-sm font-medium text-gray-700">
            {t('description')}
          </label>
          <textarea
            id="listing-description"
            rows={3}
            value={form.description}
            onChange={(event) => update({ description: event.target.value })}
            placeholder={t('descriptionPlaceholder')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="listing-category" className="mb-1 block text-sm font-medium text-gray-700">
              {t('category')}
            </label>
            <select
              id="listing-category"
              value={form.category}
              onChange={(event) => update({ category: event.target.value })}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="">{t('allCategories')}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.emoji} {t(category.labelKey)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="mb-1 block text-sm font-medium text-gray-700">{t('listingType')}</span>
            <div className="flex rounded-lg border border-gray-300 p-1">
              {['trade', 'sale'].map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => update({ type })}
                  className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                    form.type === type ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {type === 'trade' ? t('forTrade') : t('forSale')}
                </button>
              ))}
            </div>
          </div>
        </div>

        {form.type === 'sale' && (
          <div>
            <label htmlFor="listing-price" className="mb-1 block text-sm font-medium text-gray-700">
              {t('price')}
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                {t('currency')}
              </span>
              <input
                id="listing-price"
                type="number"
                min="0"
                step="50"
                inputMode="numeric"
                value={form.price}
                onChange={(event) => update({ price: event.target.value })}
                placeholder={t('pricePlaceholder')}
                className="w-full rounded-lg border border-gray-300 py-2 pl-8 pr-3 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              />
            </div>
          </div>
        )}

        <LocationSelector
          idPrefix="listing"
          state={form.state}
          city={form.city}
          onChange={({ state, city }) => update({ state, city })}
        />

        <div>
          <label htmlFor="listing-image" className="mb-1 block text-sm font-medium text-gray-700">
            {t('uploadImage')} <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input
            id="listing-image"
            type="file"
            accept="image/*"
            onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-emerald-700"
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {busy ? t('connecting') : t('submitListing')}
        </button>

        {!isSignedIn && (
          <p className="text-center text-xs text-gray-500">
            Posting will sign you in as a guest — add an account later to keep your listings.
          </p>
        )}
      </form>
    </section>
  );
};

export default CreateListing;
