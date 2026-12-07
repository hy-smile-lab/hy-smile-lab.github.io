import seed from '../public/albums.json';
import overrides from '../public/overrides.json';

/* 홈페이지에 표시할 앨범: 드라이브로 옮겨져 중복되는 전 홈페이지(tris) 앨범은 숨김 */
const o = overrides as {hideLegacyAlbums?: boolean; hideLegacyAlbumIds?: string[]};
const hidden = new Set(o.hideLegacyAlbumIds || []);
export const visibleAlbums = seed.items.filter(a => !(a.id.startsWith('legacy-') && (o.hideLegacyAlbums || hidden.has(a.id)))).map(a => ({...a, eventYear: a.postedDate.slice(0, 4)})).sort((a, b) => b.postedDate.localeCompare(a.postedDate));
/* 카드에 보이는 연도 = 정렬 기준 날짜의 연도 (예전 홈페이지 앨범의 학년도 표기와 섞여 순서가 뒤죽박죽처럼 보이던 문제) */
