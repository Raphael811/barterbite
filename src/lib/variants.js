// Portion/size options for a product. A product without variants keeps its
// single `price`; one with variants prices each portion separately.

const cleanVariants = (variants) =>
  (Array.isArray(variants) ? variants : [])
    .filter((variant) => variant && String(variant.label ?? '').trim())
    .map((variant, index) => ({
      id: variant.id || `option-${index + 1}`,
      label: String(variant.label).trim(),
      price: Number(variant.price) || 0,
    }))
    .filter((variant) => variant.price > 0);

export const variantsOf = (product) => cleanVariants(product?.variants);

export const hasVariants = (product) => variantsOf(product).length > 0;

export const defaultVariant = (product) => variantsOf(product)[0] ?? null;

export const variantPrice = (product, variant) =>
  Number(variant?.price ?? product?.price ?? 0);

export const lowestPrice = (product) => {
  const list = variantsOf(product);
  if (list.length === 0) return Number(product?.price ?? 0);
  return Math.min(...list.map((variant) => variant.price));
};

export const priceLabel = (product) => {
  const list = variantsOf(product);
  if (list.length === 0) return `₦${Number(product?.price ?? 0).toLocaleString()}`;
  return `from ₦${lowestPrice(product).toLocaleString()}`;
};

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const parseLine = (line) => {
  const withColon = line.match(/^(.+?)\s*[:\-–]\s*₦?\s*([\d,]+)\s*$/);
  if (withColon) {
    return { label: withColon[1].trim(), price: Number(withColon[2].replace(/,/g, '')) };
  }
  const trailingPrice = line.match(/^(.+?)\s+₦?\s*([\d,]+)\s*$/);
  if (trailingPrice) {
    return { label: trailingPrice[1].trim(), price: Number(trailingPrice[2].replace(/,/g, '')) };
  }
  return null;
};

// Parses the seller textarea: one portion per line, e.g. "Small: 1200".
export const parseVariants = (text) => {
  const seen = new Set();
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => parseLine(line))
    .filter((entry) => entry && entry.label && entry.price > 0)
    .map((entry, index) => {
      const base = slugify(entry.label) || `option-${index + 1}`;
      const id = seen.has(base) ? `${base}-${index + 1}` : base;
      seen.add(id);
      return { id, label: entry.label, price: entry.price };
    });
};

export const variantsToText = (variants) =>
  cleanVariants(variants)
    .map((variant) => `${variant.label}: ${variant.price}`)
    .join('\n');
