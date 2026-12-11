import { averageRating, ratingStars } from './reviews';

describe('averageRating', () => {
  it('returns zero for no reviews', () => {
    expect(averageRating([])).toBe(0);
    expect(averageRating()).toBe(0);
  });

  it('averages whole ratings', () => {
    expect(averageRating([{ rating: 5 }, { rating: 3 }])).toBe(4);
  });

  it('rounds to one decimal place', () => {
    expect(averageRating([{ rating: 5 }, { rating: 4 }, { rating: 4 }])).toBe(4.3);
  });

  it('ignores non-numeric ratings', () => {
    expect(averageRating([{ rating: 4 }, { rating: 'x' }, {}])).toBe(1.3);
  });
});

describe('ratingStars', () => {
  it('renders five stars with the filled portion', () => {
    expect(ratingStars(4.6)).toBe('★★★★★');
    expect(ratingStars(3.2)).toBe('★★★☆☆');
    expect(ratingStars(0)).toBe('☆☆☆☆☆');
  });
});
