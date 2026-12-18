import { fibonacciSturmianBit, thueMorseBit } from '../math/fractalHarmonics';

export const octave = [
  { p: 1, q: 1, name: '纯一度' }, { p: 9, q: 8, name: '大二度' },
  { p: 5, q: 4, name: '大三度' }, { p: 4, q: 3, name: '纯四度' },
  { p: 3, q: 2, name: '纯五度' }, { p: 5, q: 3, name: '大六度' },
  { p: 15, q: 8, name: '大七度' }, { p: 2, q: 1, name: '八度' },
].map((note, index) => ({ ...note, index, label: `${note.p}:${note.q}`, pitch: Math.log2(note.p / note.q) }));

// Sample the Sturmian word two days apart, then take the Thue–Morse bit.
export function publicationNote(date: string) {
  const day = Math.abs(Math.floor(Date.parse(date) / 86400000)) || 0;
  return octave[4 * fibonacciSturmianBit(day) + 2 * fibonacciSturmianBit(day + 2) + thueMorseBit(day)];
}
