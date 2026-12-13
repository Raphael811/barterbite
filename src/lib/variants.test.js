import {
  defaultVariant,
  hasVariants,
  lowestPrice,
  parseVariants,
  priceLabel,
  variantsOf,
  variantsToText,
} from './variants';

describe('variantsOf', () => {
  it('keeps only usable labelled options', () => {
    expect(
      variantsOf({
        variants: [
          { id: 'small', label: 'Small', price: 1200 },
          { label: 'Free', price: 0 },
          { label: '', price: 500 },
          null,
        ],
      })
    ).toEqual([{ id: 'small', label: 'Small', price: 1200 }]);
  });

  it('treats a product without options as a single price', () => {
    expect(variantsOf({ price: 2500 })).toEqual([]);
    expect(hasVariants({ price: 2500 })).toBe(false);
    expect(lowestPrice({ price: 2500 })).toBe(2500);
    expect(priceLabel({ price: 2500 })).toBe('₦2,500');
    expect(defaultVariant({ price: 2500 })).toBeNull();
  });

  it('prices a portioned product from its cheapest option', () => {
    const product = {
      variants: [
        { id: 'small', label: 'Small', price: 1200 },
        { id: 'medium', label: 'Medium', price: 1800 },
        { id: 'large', label: 'Large', price: 2400 },
      ],
    };
    expect(hasVariants(product)).toBe(true);
    expect(defaultVariant(product)).toEqual({ id: 'small', label: 'Small', price: 1200 });
    expect(lowestPrice(product)).toBe(1200);
    expect(priceLabel(product)).toBe('from ₦1,200');
  });
});

describe('parseVariants', () => {
  it('parses common seller formats', () => {
    expect(parseVariants('Small: 1200\nMedium: ₦1,800\nLarge - 2,400')).toEqual([
      { id: 'small', label: 'Small', price: 1200 },
      { id: 'medium', label: 'Medium', price: 1800 },
      { id: 'large', label: 'Large', price: 2400 },
    ]);
  });

  it('accepts a space before the price and ignores bad lines', () => {
    expect(parseVariants('Regular 1500\n\nBroken line\nSmall: free')).toEqual([
      { id: 'regular', label: 'Regular', price: 1500 },
    ]);
  });

  it('deduplicates ids when labels collide', () => {
    const parsed = parseVariants('Small: 1000\nSmall: 1200');
    expect(parsed).toHaveLength(2);
    expect(parsed[0].id).not.toBe(parsed[1].id);
  });

  it('round-trips through text', () => {
    const variants = [{ id: 'small', label: 'Small', price: 1200 }];
    expect(parseVariants(variantsToText(variants))).toEqual(variants);
  });
});
