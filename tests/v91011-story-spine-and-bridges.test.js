import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_DAI_VIET_CHAPTERS, DAI_VIET_BY_ID } from '../src/data/DaiVietStoryData.js';

test('v9.10.11: Ch 21 & Ch 22 goals are consistent on Thiet Dien Quy and Huyet Sat', () => {
  const ch21 = ALL_DAI_VIET_CHAPTERS.find((c) => c.number === 21);
  const ch22 = ALL_DAI_VIET_CHAPTERS.find((c) => c.number === 22);
  assert.ok(ch21.goal.includes('hạ gục Thiết Diện Quỷ'), 'Ch 21 goal must state Thiet Dien Quy is defeated in Ch 21');
  assert.ok(ch21.goal.includes('trọng thương Huyết Sát'), 'Ch 21 goal must state Huyet Sat retreats wounded to Chi Lang');
  assert.equal(ch22.goal.includes('hạ gục Thiết Diện Quỷ'), false, 'Ch 22 goal must not re-defeat Thiet Dien Quy');
  assert.ok(ch22.goal.includes('dứt điểm Huyết Sát Tôn Giả'), 'Ch 22 goal must finish Huyet Sat at Chi Lang');
});

test('v9.10.11: D22H16 Cao Le 1v1 is Ch 22 Boss, D23H14 title matches ambush, and Ch 26-28 climaxes are Boss battles', () => {
  assert.equal(DAI_VIET_BY_ID.D22H16.boss, true, 'D22H16 Cao Le 1v1 duel must be boss=true');
  assert.equal(DAI_VIET_BY_ID.D22H19.boss, false, 'D22H19 cleanup battle must not steal Ch 22 boss flag');
  assert.ok(DAI_VIET_BY_ID.D23H14.title.includes('phục kích'), 'D23H14 title must reflect the ambush battle');
  assert.equal(DAI_VIET_BY_ID.D26H08.boss, true, 'D26H08 Hai Van core climax must be boss=true');
  assert.equal(DAI_VIET_BY_ID.D27H08.boss, true, 'D27H08 Van Don pirate climax must be boss=true');
  assert.equal(DAI_VIET_BY_ID.D28H08.boss, true, 'D28H08 Five Legends climax must be boss=true');
});

test('v9.10.11: Ch 9->10, Ch 21->21B, and Ch 24->25 chapter bridges align cleanly', () => {
  assert.ok(DAI_VIET_BY_ID.D09H20.objectiveText.includes('Mộc An'), 'D09H20 must bridge into Ch 10 Moc An letter');
  assert.ok(DAI_VIET_BY_ID.D21H20.objectiveText.includes('21B'), 'D21H20 must bridge into Ch 21B Thinh Vo');
  assert.ok(DAI_VIET_BY_ID.D24H20.objectiveText.includes('25–28'), 'D24H20 must bridge into Ch 25-28 post-war arc');
});
