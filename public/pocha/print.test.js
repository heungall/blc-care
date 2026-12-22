import {describe, expect, it} from 'vitest';
import {planPrint, printDimensions} from './print.js';

const context = () => ({font:'', measureText(text) { return {width:[...text].length * Number.parseFloat(this.font.split(' ')[1])}; }});
const {width, height} = printDimensions(984, 1599);

describe('print PNG layout', () => {
 it('keeps the source ratio with a 3600px long edge', () => {
  expect({width, height}).toEqual({width:2215, height:3600});
  expect(printDimensions(1968, 3198)).toEqual({width, height});
  expect(() => printDimensions(0, 100)).toThrow();
 });
 it('uses larger type for short text and keeps rows inside the blank plaque', () => {
  const ctx = context();
  const short = planPrint(ctx, {verse:'짧은 예시 문장', reference:'출력 확인용 예시'}, width, height);
  const long = planPrint(ctx, {verse:'긴 예시 문장입니다. '.repeat(20), reference:'출력 확인용 예시'}, width, height);
  expect(short.size).toBeGreaterThan(long.size);
  for (const plan of [short, long]) {
   for (const page of plan.pages) {
    expect(page.reduce((sum, row) => sum + row.height, 0)).toBeLessThanOrEqual(plan.box.height);
    for (const row of page.filter(row => row.size)) {
     ctx.font = `${row.weight} ${row.size}px PochaPrint`;
     expect(ctx.measureText(row.text).width).toBeLessThanOrEqual(plan.box.width);
    }
   }
  }
 });
 it('preserves explicit line breaks, including blank lines', () => {
  const plan = planPrint(context(), {verse:'첫째 줄\n\n마지막 줄', reference:'예시 장절'}, width, height);
  expect(plan.pages.flat().filter(row => row.kind === 'body').map(row => row.text)).toEqual(['첫째 줄', '', '마지막 줄']);
 });
 it('splits overflow without losing body or reference characters', () => {
  const verse = '길이가 매우 긴 예시 문장입니다. '.repeat(400);
  const reference = '긴 장절 예시 '.repeat(60);
  const plan = planPrint(context(), {verse, reference}, width, height);
  expect(plan.pages.length).toBeGreaterThan(1);
  const rows = plan.pages.flat();
  expect(rows.filter(row => row.kind === 'body').map(row => row.text).join('')).toBe(verse);
  expect(rows.filter(row => row.kind === 'reference').map(row => row.text).join('')).toBe(reference);
  expect(plan.pages.every(page => page.reduce((sum, row) => sum + row.height, 0) <= plan.box.height)).toBe(true);
 });
 it('reduces type size to keep intentional clauses together when they fit', () => {
  const lines = ['우리는 서로를 격려하며', '함께 기쁘게 걸어가는 예시 문장'];
  const plan = planPrint(context(), {verse:lines.join('\n'), reference:'출력 확인용 예시'}, width, height);
  expect(plan.size).toBeLessThan(Math.round(width * .056));
  expect(plan.pages.flat().filter(row => row.kind === 'body').map(row => row.text)).toEqual(lines);
 });
 it('still wraps an oversized intentional line without losing text', () => {
  const verse = '공간보다 긴 구절을 확인합니다. '.repeat(25) + '\n마지막 구절';
  const plan = planPrint(context(), {verse, reference:'출력 확인용 예시'}, width, height);
  expect(plan.pages.flat().filter(row => row.kind === 'body').map(row => row.text).join('')).toBe(verse.replaceAll('\n', ''));
  expect(plan.pages.every(page => page.reduce((sum, row) => sum + row.height, 0) <= plan.box.height)).toBe(true);
 });
});
