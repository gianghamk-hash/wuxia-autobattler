import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DAI_VIET_BY_ID } from '../src/data/DaiVietStoryData.js';

function textOf(id) {
  return (DAI_VIET_BY_ID[id]?.lines || []).map(([, t]) => t).join('\n');
}

test('v9.9.4 (Wave 1): Removes stitched seam in D01H12, system logs in D04H20/D05H10/D07H20 & dev note in D16H19', () => {
  const d0112 = textOf('D01H12');
  assert.doesNotMatch(d0112, /Thực hiện phần công sửa mái bạt/, 'D01H12 should not repeat the roof-nail pretext');
  assert.doesNotMatch(textOf('D04H20'), /chính thức đồng hành cùng Trần Phong/);
  assert.doesNotMatch(textOf('D05H10'), /chính thức gia nhập đội hình/);
  assert.doesNotMatch(textOf('D07H20'), /chính thức gia nhập đội hình/);
  assert.doesNotMatch(textOf('D16H19'), /chuyển sang diện mạo Chỉ huy/);
});

test('v9.9.4 (Wave 1): Removes slogan/review tone in D16H17, D16H20, D22H16, D24H18 & weaves Zippo/mother emotional arc', () => {
  assert.doesNotMatch(textOf('D16H17'), /Quá đỉnh luôn|vũ khí bí mật/);
  assert.doesNotMatch(textOf('D16H20'), /Quyết chiến quyết thắng|Phản công thôi mọi người/);
  assert.doesNotMatch(textOf('D24H18'), /trăm năm không còn khói lửa|sống trọn vẹn với con đường/);

  // Zippo / mother emotional thread spans Ch 2 -> Ch 10 -> Ch 16 -> Ch 22 -> Ch 23 -> Ch 24
  assert.match(textOf('D02H20'), /bật lửa.*chủ nhật|chủ nhật.*bật lửa/s);
  assert.match(textOf('D10H10'), /không có dây bảo hộ/);
  assert.match(textOf('D16H18'), /bật lửa đồng.*bữa cơm chủ nhật/s);
  assert.match(textOf('D22H16'), /bật lửa đồng.*Mai Tước/s);
  assert.match(textOf('D23H17'), /hai mươi sáu năm.*bữa cơm chủ nhật/s);
  assert.match(textOf('D24H18'), /bật lửa đồng.*mẹ/s);

  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const swJs = fs.readFileSync('sw.js', 'utf8');
  assert.match(indexHtml, /9\.(?:9\.[4-9]|1\d\.\d+)/);
  assert.match(swJs, /9\.(?:9\.[4-9]|1\d\.\d+)/);
});
