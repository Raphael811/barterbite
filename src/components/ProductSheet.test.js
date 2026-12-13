import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ProductSheet from './ProductSheet';

const jollof = {
  id: 'p1',
  name: 'Jollof Rice & Chicken',
  description: 'Smoky party jollof.',
  price: 2500,
  kind: 'sale',
  category: 'food',
  shopId: 's1',
  shopName: "Tola's Kitchen",
  available: true,
};

describe('ProductSheet', () => {
  it('renders the product, vendor and price', () => {
    const html = renderToStaticMarkup(
      <ProductSheet product={jollof} onClose={() => {}} onAdd={() => {}} onTrade={() => {}} onOpenShop={() => {}} />
    );

    expect(html).toContain('Jollof Rice &amp; Chicken');
    expect(html).toContain('Tola&#x27;s Kitchen');
    expect(html).toContain('₦2,500');
    expect(html).toContain('Add 1 to cart');
  });

  it('renders portion choices and starts on the first portion', () => {
    const html = renderToStaticMarkup(
      <ProductSheet
        product={{
          ...jollof,
          name: 'Jollof Rice',
          price: 1200,
          variants: [
            { id: 'small', label: 'Small', price: 1200 },
            { id: 'medium', label: 'Medium', price: 1800 },
          ],
        }}
        onClose={() => {}}
        onAdd={() => {}}
        onTrade={() => {}}
        onOpenShop={() => {}}
      />
    );

    expect(html).toContain('Choose a portion');
    expect(html).toContain('Small');
    expect(html).toContain('Medium');
    expect(html).toContain('₦1,200');
    expect(html).toContain('Add 1 to cart');
  });

  it('renders a trade action for swap items', () => {    const html = renderToStaticMarkup(
      <ProductSheet
        product={{ ...jollof, kind: 'trade', price: 0 }}
        onClose={() => {}}
        onAdd={() => {}}
        onTrade={() => {}}
        onOpenShop={() => {}}
      />
    );

    expect(html).toContain('Open to trade');
    expect(html).toContain('Ask');
  });

  it('renders nothing without a product', () => {
    expect(renderToStaticMarkup(<ProductSheet product={null} onClose={() => {}} onAdd={() => {}} onTrade={() => {}} onOpenShop={() => {}} />)).toBe('');
  });
});
