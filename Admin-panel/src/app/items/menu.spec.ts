import { changedFields, moved } from './menu';

describe('changedFields', () => {
  it('keeps only what differs, including a field cleared to null', () => {
    expect(
      changedFields({ name: 'Tea', price: 10, unit: 'pc' }, {
        name: 'Tea',
        price: null,
        unit: 'pc',
      } as never),
    ).toEqual({ price: null });
    expect(changedFields({ name: 'Tea' }, { name: 'Tea' })).toEqual({});
  });
});

describe('moved', () => {
  it('swaps an id with its neighbour', () => {
    expect(moved(['a', 'b', 'c'], 'b', -1)).toEqual(['b', 'a', 'c']);
    expect(moved(['a', 'b', 'c'], 'b', 1)).toEqual(['a', 'c', 'b']);
  });
  it('leaves the list alone at either end', () => {
    expect(moved(['a', 'b'], 'a', -1)).toEqual(['a', 'b']);
    expect(moved(['a', 'b'], 'b', 1)).toEqual(['a', 'b']);
  });
});
