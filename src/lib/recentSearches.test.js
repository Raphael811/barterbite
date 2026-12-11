import { clearRecentSearches, readRecentSearches, rememberSearch } from './recentSearches';

describe('recent searches', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('starts empty', () => {
    expect(readRecentSearches()).toEqual([]);
  });

  it('puts the newest search first', () => {
    rememberSearch('jollof');
    rememberSearch('charger');
    expect(readRecentSearches()).toEqual(['charger', 'jollof']);
  });

  it('moves a repeat search to the top without duplicating it', () => {
    rememberSearch('jollof');
    rememberSearch('charger');
    rememberSearch(' JOLLOF ');
    expect(readRecentSearches()).toEqual(['JOLLOF', 'charger']);
  });

  it('keeps at most five searches', () => {
    ['a', 'b', 'c', 'd', 'e', 'f'].forEach(rememberSearch);
    expect(readRecentSearches()).toEqual(['f', 'e', 'd', 'c', 'b']);
  });

  it('clears everything', () => {
    rememberSearch('jollof');
    expect(clearRecentSearches()).toEqual([]);
    expect(readRecentSearches()).toEqual([]);
  });

  it('ignores blank searches', () => {
    expect(rememberSearch('   ')).toEqual([]);
  });
});
