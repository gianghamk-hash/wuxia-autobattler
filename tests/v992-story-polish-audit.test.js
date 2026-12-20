import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_BY_ID, ALL_DAI_VIET_CHAPTERS } from '../src/data/DaiVietStoryData.js';
import { storyCatalog } from '../src/data/StoryCatalog.js';

test('v9.9.2: D01H12 flows chronologically (Chú Tễu on bridge -> Thợ Bảy forge -> Kha Vân ambush) with consistent pronoun', () => {
  const q = DAI_VIET_BY_ID.D01H12;
  assert.ok(q);
  const idxTeu = q.lines.findIndex(([sp]) => sp === 'Chú Tễu Giữ Cầu');
  const idxThoBay = q.lines.findIndex(([sp]) => sp === 'Thợ Bảy');
  const idxKhaVan = q.lines.findIndex(([sp]) => sp === 'Kha Vân');
  assert.ok(idxTeu >= 0 && idxThoBay > idxTeu && idxKhaVan > idxThoBay, 'Order must be Chú Tễu -> Thợ Bảy -> Kha Vân');
  const phongTeu = q.lines[idxTeu + 1];
  assert.equal(phongTeu[0], 'Trần Phong');
  assert.match(phongTeu[1], /cháu nhất định quay lại/);
});

test('v9.9.2: D22H16 1v1 climax, D15H06/D15H18 POV transitions, D23H17 age (26), D23H19 no anachronistic phở', () => {
  const d2216Text = DAI_VIET_BY_ID.D22H16.lines.map(([, t]) => t).join('\n');
  assert.equal((d2216Text.match(/Thỉnh Võ/g) || []).length, 1, 'D22H16 should not repeat Thỉnh Võ reveal twice');

  assert.match(DAI_VIET_BY_ID.D15H06.lines.map(([, t]) => t).join('\n'), /Cùng lúc đó, ở bên kia chiến tuyến/);
  assert.match(DAI_VIET_BY_ID.D15H18.lines.map(([, t]) => t).join('\n'), /Cùng lúc đó, ở bên kia tuyến phòng thủ/);

  const d2317Text = DAI_VIET_BY_ID.D23H17.lines.map(([, t]) => t).join('\n');
  assert.match(d2317Text, /hai mươi sáu năm/);
  assert.doesNotMatch(d2317Text, /hai mươi lăm năm/);

  const d2319Text = DAI_VIET_BY_ID.D23H19.lines.map(([, t]) => t).join('\n');
  assert.doesNotMatch(d2319Text, /món phở/i);
});

test('v9.9.2: D24H17 respects Huyền Cơ Tử farewell, D24H19-20 bridge to Ch25+, D28H10 removes 4th wall & catalog has 29 chapters', () => {
  assert.ok(!DAI_VIET_BY_ID.D24H17.lines.some(([sp]) => sp === 'Huyền Cơ Tử'));
  assert.doesNotMatch(DAI_VIET_BY_ID.D24H19.lines.map(([, t]) => t).join('\n'), /viết chương cuối/);
  assert.doesNotMatch(DAI_VIET_BY_ID.D24H20.lines.map(([, t]) => t).join('\n'), /kết cục cuối cùng/);
  assert.doesNotMatch(DAI_VIET_BY_ID.D28H10.lines.map(([, t]) => t).join('\n'), /hai mươi tám chương/);

  assert.equal(ALL_DAI_VIET_CHAPTERS.length, 29);
  assert.equal(storyCatalog('dai-viet').chapters.length, 29);

  const html = fs.readFileSync('index.html', 'utf8');
  const sw = fs.readFileSync('sw.js', 'utf8');
  assert.match(html, /src\/main\.js\?v=9\.(?:9|1\d)\.[0-9]+/);
  assert.match(sw, /const CACHE_NAME = 'dvkh-cache-v9\.(?:9|1\d)\.[0-9]+'/);
});
