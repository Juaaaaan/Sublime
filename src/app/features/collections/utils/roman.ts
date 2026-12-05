const NUMERALS: readonly (readonly [number, string])[] = [
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** Numero romano de un entero positivo, para numerar capitulos (vale hasta 399). */
export function toRoman(value: number): string {
  let rest = value;
  let result = '';
  for (const [amount, symbol] of NUMERALS) {
    while (rest >= amount) {
      result += symbol;
      rest -= amount;
    }
  }
  return result;
}
