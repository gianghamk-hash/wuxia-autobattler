import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  EXPRESSION_EMOTIONS,
  EXPRESSION_ROSTER,
  EMOTION_META,
  detectDialogueEmotion,
  expressionFor
} from '../src/data/PresentationData.js';

const EXPR_DIR = path.resolve('assets/images/expressions');

test('all 72 (12x6) 6-emotion portraits exist and are non-empty WebP files', () => {
  for (const id of EXPRESSION_ROSTER) {
    for (const emo of EXPRESSION_EMOTIONS) {
      const filePath = path.join(EXPR_DIR, `${id}-${emo}.webp`);
      assert.ok(fs.existsSync(filePath), `Missing expression asset: ${id}-${emo}.webp`);
      const stat = fs.statSync(filePath);
      assert.ok(stat.size > 5000, `Expression asset unexpectedly small: ${id}-${emo}.webp (${stat.size}B)`);
    }
  }
  assert.equal(Object.keys(EMOTION_META).length, 6);
});

test('detectDialogueEmotion accurately classifies 6 core Vietnamese dialogue emotions', () => {
  assert.equal(detectDialogueEmotion('Trời ơi! Cẩn thận, có phục kích phía trước!', 'Trần Phong'), 'shocked');
  assert.equal(detectDialogueEmotion('Ngươi là ai? Có gì đó đáng ngờ trong bức thư này.', 'Kha Vân'), 'suspicious');
  assert.equal(detectDialogueEmotion('Xin lỗi mọi người... lỗi tại ta nên đã muộn mất rồi.', 'Lôi Nam'), 'devastated');
  assert.equal(detectDialogueEmotion('May quá, cuối cùng chúng ta cũng thắng rồi, đa tạ huynh!', 'Mai Tước'), 'happy');
  assert.equal(detectDialogueEmotion('Đủ rồi! Lũ khốn nạn, hôm nay ta sẽ tính sổ với các ngươi!', 'Trần Phong'), 'angry');
  assert.equal(detectDialogueEmotion('Đi thôi, chúng ta nhất định phải giữ vững tuyến phòng thủ.', 'Huyền Cơ Tử'), 'determined');
});

test('expressionFor resolves dynamic line-aware portraits for hero and major cast while keeping legacy defaults', () => {
  const heroShocked = expressionFor('hero', { canon: 'dai-viet', chapter: 1 }, 'Trời ơi! Sao lại thế này?!', 'Trần Phong');
  assert.ok(heroShocked.endsWith('expressions/hero-shocked.webp'), heroShocked);

  const maiHappy = expressionFor('companion_08', { canon: 'dai-viet', chapter: 5 }, 'Cảm ơn huynh, may quá!', 'Mai Tước');
  assert.ok(maiHappy.endsWith('expressions/companion_08-happy.webp'), maiHappy);

  const daoDevastated = expressionFor('dao_tinh', { canon: 'dai-viet', chapter: 1 }, 'Đau lòng quá, cả xóm tan nát rồi...', 'Đạo Tĩnh');
  assert.ok(daoDevastated.endsWith('expressions/truong_xom-devastated.webp'), daoDevastated);

  // Backwards compatibility when called without a line
  const khaLegacy = expressionFor('kha_van', { canon: 'dai-viet', chapter: 2 });
  assert.ok(khaLegacy.endsWith('expressions/kha_van-worried.webp'), khaLegacy);
});
