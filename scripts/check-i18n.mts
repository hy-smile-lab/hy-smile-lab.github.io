/* 동기화 후 영문 번역이 안 되는 새 문구를 Actions 실행 요약에 표시 (사이트 동작과 무관, 실패해도 배포 계속) */
import fs from 'node:fs';
import {makeTranslator} from '../app/i18n-core.ts';
const R = new URL('../public/', import.meta.url);
const read = (f: string) => JSON.parse(fs.readFileSync(new URL(f, R), 'utf8'));
const miss = new Set<string>();
const t = makeTranslator(read('i18n/en.json'), read('i18n/names.json'), miss);
const left: string[] = [];
const check = (s?: string) => { if (!s || !/[가-힣]/.test(s)) return; const o = t(s); if (o == null || /[가-힣]/.test(o)) left.push(s); };
for (const a of read('albums.json').items) check(a.title);
for (const i of read('achievements.json').items) { check(i.title); check(i.venue); }
const uniq = [...new Set(left)];
console.log(uniq.length ? `### 영문 번역이 없는 문구 ${uniq.length}건\n\n` + uniq.map(s => `- ${s}`).join('\n') : '### 영문 번역 누락 없음');
