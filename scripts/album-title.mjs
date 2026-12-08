/* 드라이브 앨범 폴더 이름 → 홈페이지 앨범 제목 자동 정리
   폴더 이름을 제각각 적어도 홈페이지에는 같은 형식으로 보이도록 함 (드라이브 폴더 이름 자체는 바꾸지 않음)
   형식: 학회명 (장소) / 국제 학회는 '약칭 연도 (장소)' / 외부 연사는 '○○ 박사님 특강' */

const SOCIETY = '(대한교통학회|한국ITS학회|한국도로학회|한국자동차모빌리티안전학회|한국자동차안전학회|한국안전학회|대한토목학회)';

/* 실적 엑셀 '장소' 칸 → 지역명 */
const PLACE = [
  [/제주/, '제주'], [/강릉/, '강릉'], [/부산|벡스코|BEXCO|해운대/i, '부산'], [/여수/, '여수'], [/경주|화백/, '경주'],
  [/김대중컨벤션|광주/, '광주'], [/대구|엑스코|EXCO/i, '대구'], [/대전|KAIST|카이스트/i, '대전'], [/송도|인천/, '인천'],
  [/킨텍스|KINTEX|일산|고양/i, '고양'], [/수원/, '수원'], [/창원/, '창원'], [/평창|용평|알펜시아/, '평창'], [/속초/, '속초'],
  [/춘천/, '춘천'], [/공주/, '공주'], [/세종/, '세종'], [/천안/, '천안'], [/청주/, '청주'], [/전주/, '전주'], [/울산/, '울산'],
  [/서울|한국과학기술회관|코엑스|COEX|aT센터|양재|SETEC|LG사이언스파크|마곡|연세대|고려대|서울대|한양대학교 서울/i, '서울'],
];

function toDate(s) { const m = String(s).match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }

/* 같은 학회·가까운 날짜(±7일)의 실적 '장소'에서 지역을 찾음 */
function findPlace(society, posted, achievements) {
  const d0 = toDate(posted); if (!d0 || !achievements) return '';
  for (const i of achievements.items || []) {
    if (i.kind !== '학술대회 참여' || !(i.venue || '').includes(society)) continue;
    const d = toDate(i.date); if (!d || Math.abs(d - d0) > 7 * 864e5) continue;
    const loc = (i.fields || []).find(f => f.label === '장소')?.value || '';
    const hit = PLACE.find(([re]) => re.test(loc)); if (hit) return hit[1];
  }
  return '';
}

export function normalizeAlbumTitle(raw, posted, achievements) {
  const year = String(posted).slice(0, 4), month = +String(posted).slice(5, 7);
  let t = String(raw).normalize('NFC').replace(/[♣♠♥♡★☆◆◇■□●○※]+[^♣♠♥♡★☆◆◇■□●○※]*?[♣♠♥♡★☆◆◇■□●○※]+/g, ' ')
    .replace(/[♣♠♥♡★☆◆◇■□●○※]/g, ' ').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
  /* 괄호 앞 띄어쓰기, 괄호 안 '제주도' → '제주' */
  t = t.replace(/([^\s(])\(/g, '$1 (').replace(/\(\s*([^)]*?)\s*\)/g, '($1)').replace(/\(제주도\)/g, '(제주)');
  /* 졸업식 → 졸업 */
  t = t.replace(/졸업식/g, '졸업');
  /* 외부 연사 호칭: ○○ 박사/교수 + 특강·세미나 등 → 님 */
  t = t.replace(/([가-힣]{2,4}) ?(박사|교수)(?!님)(?=\s*(특강|세미나|강연|생일|생신|방문|고별강의|자문))/g, '$1 $2님');
  /* 표기 통일 */
  t = t.replace(/워크샵/g, '워크숍').replace(/([가-힣A-Za-z0-9])(?<!국제|공동)(세미나|워크숍)/g, '$1 $2')
    .replace(/봄\s*학술(대회|발표회)/g, '춘계학술대회').replace(/가을\s*학술(대회|발표회)/g, '추계학술대회')
    .replace(/(춘계|추계)\s*학술\s*(대회|발표회)/g, '$1학술대회');
  /* 국내 학회 이름 */
  t = t.replace(/(^|[^한국])ITS\s*학회/g, '$1한국ITS학회').replace(/^ITS (춘계|추계)/, '한국ITS학회 $1')
    .replace(/(^|[^대한])교통학회/g, '$1대한교통학회').replace(/(^|[^국])도로학회/g, '$1한국도로학회');
  const soc = t.match(new RegExp(SOCIETY));
  if (soc) {
    /* 연도·회차는 카드에 따로 나오므로 제거, 학술발표회 → 학술대회, 춘계/추계 보충 */
    t = t.replace(/(19|20)\d{2}\s*년?도?\s*/g, '').replace(/제\s*\d+\s*회\s*/g, '').replace(/학술\s*발표회/g, '학술대회').trim();
    t = t.replace(new RegExp('^(춘계|추계)학술대회\\s+' + SOCIETY + '\\s+학술대회$'), '$2 $1학술대회');
    if (/학술대회/.test(t) && !/(춘계|추계|특별|국제|하계|동계)\s*학술대회/.test(t)) t = t.replace(/학술대회/, (month && month <= 6 ? '춘계' : '추계') + '학술대회');
    const m = t.match(new RegExp('^(.*?)' + SOCIETY + '\\s*(.*)$'));
    if (m && m[1].trim()) t = (m[2] + ' ' + m[3] + ' ' + m[1]).replace(/\s+/g, ' ').trim(); /* '추계학술대회 대한교통학회' 순서 정리 */
    t = t.replace(/\s+/g, ' ').trim();
    if (/학술대회$/.test(t)) { const p = findPlace(soc[1], posted, achievements); if (p) t += ` (${p})`; }
  }
  /* 국제 학회: 약칭 + 연도 */
  const yr = (t.match(/\b(19|20)\d{2}\b/) || [year])[0];
  const loc = (t.match(/\(([^)]*)\)\s*$/) || [])[1] || (t.match(/\bin ([A-Z][A-Za-z .-]+)$/) || [])[1];
  const tail = loc ? ` (${loc})` : '';
  if (/Transportation Research Board|^TRB(\s+\d{4})?(\s+Annual Meeting)?(\s*\([^)]*\))?$/i.test(t) && !/ARTS/i.test(t)) t = `TRB ${yr}` + tail;
  else if (/ITS\s*World\s*Congress|ITS\s*세계\s*총회|ITS세계총회/i.test(t)) t = `ITS World Congress ${yr}` + (tail || ((t.match(/^([가-힣]+)\s*ITS/) || [])[1] ? ` (${t.match(/^([가-힣]+)\s*ITS/)[1]})` : ''));
  else if (/Intelligent Vehicles Symposium|IEEE\s*IVS?\b/i.test(t)) t = `IEEE IV ${yr}` + tail;
  else if (/IEEE\s*ITSC|Intelligent Transportation Systems Conference/i.test(t)) t = `IEEE ITSC ${yr}` + tail;
  else if (/^TRB ARTS(\s*\([^)]*\))?$/i.test(t)) t = `TRB ARTS ${yr}` + tail;
  else if (/^(19|20)\d{2}\s+[A-Za-z]/.test(t)) t = t.replace(/^((?:19|20)\d{2})\s+(.+?)(\s*\([^)]*\))?$/, '$2 $1$3');
  return t.replace(/\s+/g, ' ').trim();
}
