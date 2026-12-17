/* 한→영 번역 엔진: 사전(정확 일치) + 이름 로마자 + 반복 패턴 분해 */
export type Dict = Record<string, string>;
const HANGUL = /[가-힣]/;

/* 성씨 관용 표기 */
const SURNAME: Record<string, string> = {'김': 'Kim', '이': 'Lee', '박': 'Park', '최': 'Choi', '정': 'Jeong', '조': 'Cho', '오': 'Oh', '장': 'Jang', '윤': 'Yoon', '한': 'Han', '강': 'Kang', '임': 'Lim', '신': 'Shin', '송': 'Song', '유': 'Yoo', '류': 'Ryu', '홍': 'Hong', '고': 'Ko', '문': 'Moon', '양': 'Yang', '손': 'Son', '배': 'Bae', '백': 'Baek', '허': 'Heo', '남': 'Nam', '노': 'Noh', '하': 'Ha', '곽': 'Kwak', '성': 'Sung', '차': 'Cha', '주': 'Joo', '우': 'Woo', '구': 'Koo', '나': 'Na', '민': 'Min', '진': 'Jin', '지': 'Jee', '엄': 'Eom', '채': 'Chae', '원': 'Won', '천': 'Cheon', '방': 'Bang', '공': 'Kong', '현': 'Hyun', '함': 'Ham', '변': 'Byun', '염': 'Yeom', '여': 'Yeo', '추': 'Choo', '도': 'Do', '소': 'So', '석': 'Seok', '선': 'Sun', '설': 'Seol', '마': 'Ma', '길': 'Gil', '연': 'Yeon', '위': 'Wi', '표': 'Pyo', '명': 'Myung', '기': 'Ki', '반': 'Ban', '왕': 'Wang', '금': 'Keum', '옥': 'Ok', '육': 'Yook', '인': 'In', '맹': 'Maeng', '제': 'Je', '모': 'Mo', '탁': 'Tak', '국': 'Kook', '어': 'Eo', '은': 'Eun', '편': 'Pyeon', '용': 'Yong', '전': 'Jeon', '안': 'Ahn', '황': 'Hwang', '서': 'Seo', '권': 'Kwon', '심': 'Sim', '남궁': 'Namgung', '선우': 'Sunwoo', '황보': 'Hwangbo', '제갈': 'Jegal'};
const INI = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const MED = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const FIN = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
function rr(word: string) {
  let out = '';
  for (const ch of word) {
    const c = ch.charCodeAt(0) - 0xac00;
    if (c < 0 || c > 11171) { out += ch; continue; }
    out += INI[Math.floor(c / 588)] + MED[Math.floor((c % 588) / 28)] + FIN[c % 28];
  }
  return out.replace(/^r/, 'r');
}
/* 지명: 사전에 없으면 로마자 (예: 부산 → Busan) */
const CITY: Record<string, string> = {'부산': 'Busan', '서울': 'Seoul', '제주': 'Jeju', '대전': 'Daejeon', '대구': 'Daegu', '광주': 'Gwangju', '인천': 'Incheon', '울산': 'Ulsan', '수원': 'Suwon', '강릉': 'Gangneung', '경주': 'Gyeongju', '여수': 'Yeosu', '세종': 'Sejong', '춘천': 'Chuncheon', '전주': 'Jeonju', '창원': 'Changwon', '포항': 'Pohang', '속초': 'Sokcho', '평창': 'Pyeongchang', '안산': 'Ansan', '고양': 'Goyang', '일산': 'Ilsan', '송도': 'Songdo', '원주': 'Wonju', '청주': 'Cheongju', '천안': 'Cheonan', '목포': 'Mokpo', '통영': 'Tongyeong', '거제': 'Geoje', '대구경북': 'Daegu-Gyeongbuk', '서귀포': 'Seogwipo', '군산': 'Gunsan', '익산': 'Iksan', '김해': 'Gimhae', '안동': 'Andong', '진주': 'Jinju', '도쿄': 'Tokyo', '보르도': 'Bordeaux', '멜버른': 'Melbourne', '몬트리올': 'Montreal', '코펜하겐': 'Copenhagen', '싱가포르': 'Singapore', '로스앤젤레스': 'Los Angeles', '두바이': 'Dubai', '타이베이': 'Taipei', '호찌민': 'Ho Chi Minh City', '암스테르담': 'Amsterdam', '빈': 'Vienna', '라스베이거스': 'Las Vegas', '알래스카': 'Alaska', '이스탄불': 'Istanbul', '골드코스트': 'Gold Coast', '시드니': 'Sydney', '루마니아': 'Romania', '샌디에이고': 'San Diego', '나폴리': 'Naples', '워싱턴': 'Washington, D.C.', '공주': 'Gongju', '클루지나포카': 'Cluj-Napoca', '뉴저지': 'New Jersey',
  /* 나라·해외 지역 */
  '중국': 'China', '일본': 'Japan', '미국': 'USA', '영국': 'UK', '독일': 'Germany', '프랑스': 'France', '이탈리아': 'Italy', '스페인': 'Spain', '네덜란드': 'Netherlands', '벨기에': 'Belgium', '스위스': 'Switzerland', '오스트리아': 'Austria', '스웨덴': 'Sweden', '노르웨이': 'Norway', '덴마크': 'Denmark', '핀란드': 'Finland', '포르투갈': 'Portugal', '그리스': 'Greece', '체코': 'Czech Republic', '폴란드': 'Poland', '헝가리': 'Hungary', '튀르키예': 'Türkiye', '터키': 'Türkiye', '캐나다': 'Canada', '멕시코': 'Mexico', '브라질': 'Brazil', '호주': 'Australia', '뉴질랜드': 'New Zealand', '대만': 'Taiwan', '홍콩': 'Hong Kong', '베트남': 'Vietnam', '태국': 'Thailand', '말레이시아': 'Malaysia', '인도네시아': 'Indonesia', '필리핀': 'Philippines', '인도': 'India', '우즈베키스탄': 'Uzbekistan', '카자흐스탄': 'Kazakhstan', '몽골': 'Mongolia', '아랍에미리트': 'UAE', 'UAE': 'UAE', '사우디아라비아': 'Saudi Arabia', '카타르': 'Qatar', '이스라엘': 'Israel', '이집트': 'Egypt', '남아공': 'South Africa', '러시아': 'Russia', '한국': 'Korea',
  '베이징': 'Beijing', '상하이': 'Shanghai', '광저우': 'Guangzhou', '선전': 'Shenzhen', '청두': 'Chengdu', '시안': "Xi'an", '항저우': 'Hangzhou', '난징': 'Nanjing', '우한': 'Wuhan', '충칭': 'Chongqing', '톈진': 'Tianjin', '칭다오': 'Qingdao', '하얼빈': 'Harbin', '오사카': 'Osaka', '교토': 'Kyoto', '요코하마': 'Yokohama', '나고야': 'Nagoya', '후쿠오카': 'Fukuoka', '삿포로': 'Sapporo', '오키나와': 'Okinawa', '뉴욕': 'New York', '보스턴': 'Boston', '시카고': 'Chicago', '샌프란시스코': 'San Francisco', '시애틀': 'Seattle', '디트로이트': 'Detroit', '앤아버': 'Ann Arbor', '하와이': 'Hawaii', '호놀룰루': 'Honolulu', '런던': 'London', '파리': 'Paris', '베를린': 'Berlin', '뮌헨': 'Munich', '로마': 'Rome', '밀라노': 'Milan', '바르셀로나': 'Barcelona', '마드리드': 'Madrid', '리스본': 'Lisbon', '헬싱키': 'Helsinki', '스톡홀름': 'Stockholm', '오슬로': 'Oslo', '브뤼셀': 'Brussels', '제네바': 'Geneva', '취리히': 'Zurich', '프라하': 'Prague', '아테네': 'Athens', '토론토': 'Toronto', '밴쿠버': 'Vancouver', '퀘벡': 'Quebec', '브리즈번': 'Brisbane', '애들레이드': 'Adelaide', '퍼스': 'Perth', '오클랜드': 'Auckland', '하노이': 'Hanoi', '방콕': 'Bangkok', '쿠알라룸푸르': 'Kuala Lumpur', '자카르타': 'Jakarta', '마닐라': 'Manila', '타슈켄트': 'Tashkent', '아부다비': 'Abu Dhabi', '도하': 'Doha', '리야드': 'Riyadh', '하이델베르크': 'Heidelberg'};
export function place(s: string) { const n = s.trim(); if (CITY[n]) return CITY[n]; const r = rr(n); return r.charAt(0).toUpperCase() + r.slice(1); }
export function romanize(name: string, known: Dict) {
  const n = name.replace(/\s+/g, '');
  if (known[n]) return known[n];
  const sur = n.length >= 3 && ['남궁', '선우', '황보', '제갈'].includes(n.slice(0, 2)) ? n.slice(0, 2) : n.slice(0, 1);
  const given = rr(n.slice(sur.length));
  return (given.charAt(0).toUpperCase() + given.slice(1)) + ' ' + (SURNAME[sur] || (rr(sur).charAt(0).toUpperCase() + rr(sur).slice(1)));
}

const NAME = /^[가-힣]{2,4}$/;
const NAME_LIST = /^[가-힣]{2,4}(\s*,\s*([가-힣]{2,4}|[A-Z][A-Za-z.\- ]+))+$/;

/* 사전·규칙에 없는 짧은 제목(앨범 제목 등)을 단어 단위로 영어로 옮김. 모든 단어를 알 때만 사용, 문장은 대상 아님 */
const GLOSS: Record<string, string> = {
  '모빌리티': 'Mobility', '혁신': 'Innovation', '성장': 'Growth', '포럼': 'Forum', '세미나': 'Seminar', '워크숍': 'Workshop', '특강': 'Special Lecture', '강연': 'Talk', '강의': 'Lecture',
  '자문회의': 'Advisory Meeting', '자문': 'Advisory', '회의': 'Meeting', '착수': 'Kickoff', '중간': 'Interim', '최종': 'Final', '성과': 'Results', '공유회': 'Sharing Session', '보고회': 'Report Meeting', '발표회': 'Presentation',
  '공청회': 'Public Hearing', '설명회': 'Briefing Session', '간담회': 'Roundtable', '교류회': 'Exchange Meeting', '토론회': 'Panel Discussion', '심포지엄': 'Symposium', '컨퍼런스': 'Conference', '콘퍼런스': 'Conference', '학술대회': 'Conference',
  '박람회': 'Expo', '전시회': 'Exhibition', '엑스포': 'Expo', '페스티벌': 'Festival', '축제': 'Festival', '행사': 'Event', '대회': 'Competition', '경진대회': 'Competition', '해커톤': 'Hackathon', '방문': 'Visit', '견학': 'Tour', '투어': 'Tour', '답사': 'Field Trip', '출장': 'Business Trip',
  '실험': 'Experiment', '주행': 'Driving', '주행실험': 'Driving Experiment', '시연': 'Demonstration', '시승': 'Test Ride', '탑승': 'Ride', '자율주행': 'Automated Driving', '자율차': 'Automated Vehicle', '자율주행차': 'Automated Vehicle', '교통': 'Transportation', '교통안전': 'Traffic Safety', '안전': 'Safety', '도로': 'Road', '미래': 'Future', '미래도로': 'Future Road',
  '스마트': 'Smart', '스마트시티': 'Smart City', '도시': 'City', '리빙랩': 'Living Lab', '연구실': 'Lab', '연구': 'Research', '연구진': 'Researchers', '과제': 'Project', '국제': 'International', '공동': 'Joint', '기술': 'Technology', '정책': 'Policy', '데이터': 'Data', '인공지능': 'AI', '빅데이터': 'Big Data',
  '개소식': 'Opening Ceremony', '개막식': 'Opening Ceremony', '착공식': 'Groundbreaking Ceremony', '준공식': 'Completion Ceremony', '시상식': 'Award Ceremony', '수상': 'Award', '협약식': 'Agreement Ceremony', '업무협약': 'MOU', '협력': 'Cooperation', '네트워킹': 'Networking',
  '송년회': 'Year-End Party', '신년회': 'New Year Party', '회식': 'Dinner', '엠티': 'Retreat', '야유회': 'Outing', '체육대회': 'Sports Day', '환영회': 'Welcome Party', '환송회': 'Farewell Party', '축하': 'Celebration', '생일': 'Birthday', '졸업': 'Graduation', '입학': 'Admission', '개강총회': 'Semester Opening Gathering', '종강총회': 'Semester Closing Gathering',
  '대학원': 'Graduate School', '학과': 'Department', '전공': 'Major', '교육': 'Training', '연수': 'Training', '위원회': 'Committee', '분과': 'Subcommittee', '분과위원회': 'Subcommittee', '협의회': 'Council', '총회': 'General Assembly', '포럼회': 'Forum', '모임': 'Gathering', '현장': 'Site', '센터': 'Center', '플랫폼': 'Platform', '시스템': 'System',
  '차량': 'Vehicle', '드론': 'Drone', '로봇': 'Robot', '물류': 'Logistics', '생활물류': 'Urban Logistics', '모델': 'Model', '평가': 'Evaluation', '검증': 'Verification', '설계': 'Design', '개발': 'Development', '실증': 'Demonstration', '시범': 'Pilot', '사업': 'Project', '참석': 'Attendance', '참가': 'Participation', '발표': 'Presentation', '논문': 'Paper', '리뷰': 'Review', '스터디': 'Study',
  '한양대학교': 'Hanyang University', '한양대': 'Hanyang University', '경찰청': 'KNPA', '국토교통부': 'MOLIT', '국토부': 'MOLIT', '한국도로공사': 'Korea Expressway Corporation', '한국교통안전공단': 'Korea Transportation Safety Authority', '한국교통연구원': 'KOTI', '서울시': 'Seoul Metropolitan Government',
  '및': 'and', '와': 'and', '과': 'and', '춘계': 'Spring', '추계': 'Fall', '하계': 'Summer', '동계': 'Winter', '상반기': 'First-Half', '하반기': 'Second-Half', '제': '', '차년도': '',
};
const GLOSS_KEYS = Object.keys(GLOSS).sort((a, b) => b.length - a.length);
function glossWord(w: string): string | null {
  if (!/[가-힣]/.test(w)) return w;
  if (CITY[w]) return CITY[w];
  const out: string[] = []; let i = 0;
  while (i < w.length) {
    const k = GLOSS_KEYS.find(k => w.startsWith(k, i));
    if (k) { if (GLOSS[k]) out.push(GLOSS[k]); i += k.length; continue; }
    const d = w.slice(i).match(/^\d+/); if (d) { out.push(d[0]); i += d[0].length; continue; }
    return null;
  }
  return out.join(' ');
}
export function gloss(s: string, nm?: (x: string) => string): string | null {
  if (s.length > 40 || /[.?!]|[다요함음]$|(을|를|에서|으로|에게)\s/.test(s)) return null;
  const words = s.replace(/·/g, ' · ').split(/\s+/).filter(Boolean); const out: string[] = [];
  const TITLE: Record<string, string> = {교수님: 'Prof.', 교수: 'Prof.', 박사님: 'Dr.', 박사: 'Dr.', 'PM님': 'PM'};
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w === '·') { out.push('&'); continue; }
    /* '홍길동 교수님' → 'Prof. Gildong Hong' */
    if (nm && /^[가-힣]{2,4}$/.test(w) && TITLE[words[i + 1]] && glossWord(w) == null) { out.push(TITLE[words[i + 1]] + ' ' + nm(w)); i++; continue; }
    const m = w.match(/^\(([^)]*)\)$/);
    if (m) { const p = /[가-힣]/.test(m[1]) ? (CITY[m[1]] ?? glossWord(m[1])) : m[1]; if (!p) return null; out.push(`(${p})`); continue; }
    const g = glossWord(w); if (g == null) return null; if (g) out.push(g);
  }
  const r = out.join(' ').replace(/\s+/g, ' ').trim();
  return r && !/[가-힣]/.test(r) ? r : null;
}
export function makeTranslator(dict: Dict, names: Dict, miss?: Set<string>) {
  const cache = new Map<string, string>();
  const nm = (s: string) => /[가-힣]/.test(s) ? romanize(s.trim(), names) : s.trim();
  const patterns: [RegExp, (m: RegExpMatchArray) => string][] = [
    [/^(\d+)개의 앨범$/, m => `${m[1]} album${m[1] === '1' ? '' : 's'}`],
    [/^사진 (\d+)장$/, m => `${m[1]} photo${m[1] === '1' ? '' : 's'}`],
    [/^(\d+)개국$/, m => `${m[1]} countries`],
    [/^(\d+)년(?: (\d+)개월)?$/, m => `${m[1]} yr${m[2] ? ' ' + m[2] + ' mo' : ''}`],
    [/^(\d+)개월$/, m => `${m[1]} mo`],
    [/^(\d+)건$/, m => `${m[1]}`],
    [/^(\d+)명$/, m => `${m[1]}`],
    [/^(\d+)편$/, m => `${m[1]}`],
    [/^(.+) 대표 사진$/, m => t(m[1]) + ' cover photo'],
    [/^(.+) · 사진 (\d+)$/, m => t(m[1]) + ' · photo ' + m[2]],
    [/^사진 (\d+) 보기$/, m => 'View photo ' + m[1]],
    [/^(.+) 공식 홈페이지 \(새 창\)$/, m => t(m[1]) + ' official website (new window)'],
    [/^(.+) 로고$/, m => t(m[1]) + ' logo'],
    [/^([가-힣](?: ?[가-힣]){1,4}) 교수 사진$/, m => 'Prof. ' + nm(m[1].replace(/\s/g, '')) + ' photo'],
    [/^(.+) 사진$/, m => t(m[1]) + ' photo'],
    [/^([가-힣](?: ?[가-힣]){1,4}) 교수$/, m => 'Prof. ' + nm(m[1].replace(/\s/g, ''))],
    [/^(.+) 검색$/, m => 'Search ' + t(m[1])],
    [/^♣축졸업♣\s*(.+)$/, m => t(m[1])],
    [/^([가-힣]{2,5}) 박사 졸업식?$/, m => 'Ph.D. Graduation of ' + nm(m[1])],
    [/^([가-힣]{2,5}) 석사 졸업식?$/, m => 'M.S. Graduation of ' + nm(m[1])],
    /* 드라이브에 새로 올라오는 앨범 제목 자동 번역 (사전에 없을 때) */
    [/^([가-힣]{2,5}) ?(박사|교수|PM|프로)?님? (특강|세미나|강연)$/, m => (m[3] === '특강' ? 'Special Lecture' : m[3] === '세미나' ? 'Seminar' : 'Talk') + ' by ' + (m[2] ? ({박사: 'Dr. ', 교수: 'Prof. ', PM: 'PM ', 프로: ''} as Record<string, string>)[m[2]] : '') + nm(m[1])],
    [/^([가-힣]{2,5}) ?(박사|교수)?님? (생일|생신)(?:파티)?$/, m => (m[2] === '박사' ? 'Dr. ' : m[2] === '교수' ? 'Prof. ' : '') + nm(m[1]) + "'s Birthday"],
    [/^(\d{4})년 (\d{1,2})월 (.+)$/, m => t(m[3]) + ` (${['Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.', 'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.'][+m[2] - 1] || m[2]} ${m[1]})`],
    [/^(.+) \(([가-힣]{1,7})\)$/, m => t(m[1]) + ' (' + (dict[m[2]] ?? place(m[2])) + ')'],
    /* APA: 저자. (연도). 제목. 학술지, 권(호), 쪽. */
    [/^(.+?)\. \((\d{4}[a-z]?)\)\. (.+)\. ([^.]+?)((?:, [^.]*)?\.?)$/, m => {
      const authors = m[1].split(/,\s*(?:&\s*)?|\s*&\s*/).filter(Boolean).map(nm);
      const a = authors.length > 1 ? authors.slice(0, -1).join(', ') + ', & ' + authors[authors.length - 1] : authors[0];
      return `${a}. (${m[2]}). ${t(m[3])}. ${t(m[4])}${m[5]}`;
    }],
  ];
  function core(s: string): string {
    if (dict[s] !== undefined) return dict[s];
    if (NAME_LIST.test(s) && s.split(/\s*,\s*/).every(x => !/[가-힣]/.test(x) || names[x.replace(/\s/g, '')])) return s.split(/\s*,\s*/).map(nm).join(', ');
    if (NAME.test(s) && names[s]) return names[s];
    for (const [re, f] of patterns) { const m = s.match(re); if (m) return f(m); }
    if (s.includes(' · ')) return s.split(' · ').map(t).join(' · ');
    let m = s.match(/^([\d.\s~\-]*\d[\d.\s~\-]*?\s)(\S.*)$/);
    if (m) return m[1] + t(m[2]);
    m = s.match(/^(.+?)(\s*\([\d\-]+\))$/);
    if (m) return t(m[1]) + ' ' + m[2].trim();
    m = s.match(/^(.+?)(\s*\(\d+차\))$/);
    if (m) return t(m[1]) + ' ' + m[2].trim().replace(/\((\d+)차\)/, (_, n) => `(Phase ${n})`);
    const g = gloss(s, nm); if (g) return g;
    miss?.add(s);
    return s;
  }
  function t(s: string): string {
    if (!s || !HANGUL.test(s)) return s;
    const lead = s.match(/^\s*/)![0], trail = s.match(/\s*$/)![0], core0 = s.trim();
    let r = cache.get(core0);
    if (r === undefined) { r = core(core0); cache.set(core0, r); }
    return lead + r + trail;
  }
  return t;
}
