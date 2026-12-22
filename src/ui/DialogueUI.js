import { CHAPTER_BIBLE, CHARACTER_4CO_PROFILES, WORLD_RULES } from '../data/StoryWorldBible.js';
import {continuityFor} from '../data/StoryContinuity.js';
import { COMPANIONS } from '../data/CompanionsData.js';
import { portrait, icon } from './Visuals.js';
import { findNPC } from '../data/NPCData.js';
import { detectDialogueEmotion, EMOTION_META, expressionFor, sceneFor } from '../data/PresentationData.js';
import { renderBattleBrief } from './BattleBriefUI.js';
import { DAI_VIET_CAST_BY_NAME, characterStoryRole } from '../data/DaiVietCast.js';
import {heroAppearance,heroLines,heroStoryTitle,heroText} from '../data/HeroIdentity.js';
const node = (tag, text, className) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (className) e.className = className;
  return e;
};
function attachEmotionBadge(el, emotion) {
  if (!emotion || !EMOTION_META[emotion]) return el;
  el.dataset.emotion = emotion;
  const badge = node('span', EMOTION_META[emotion].label, 'portrait-emotion-badge');
  badge.setAttribute('aria-hidden', 'true');
  el.append(badge);
  return el;
}

const SPRITE8_IDS = new Set([
  'cao_le','huyet_sat','thiet_dien_quy','trinh_nghiem','do_mau',
  'boss_marshal','boss_captain','boss_river','boss_examiner',
  'companion_01','companion_02','companion_03','companion_04','companion_05','companion_06'
]);
export function resolveStageSprite(speaker, hero, quest, actor, identitySession) {
  const isHero = actor === 'hero' || speaker === 'Bạn' || speaker === 'Trần Phong' || (identitySession?.hero?.name && speaker === identitySession.hero.name);
  if (isHero) {
    const sect = identitySession?.hero?.sect || hero?.sect;
    const sectMap = { ThieuLam: 'hero_ThieuLam', VoDang: 'hero_VoDang', NgaMi: 'hero_NgaMi', CaiBang: 'hero_CaiBang', DuongMon: 'hero_DuongMon' };
    const key = sect && sectMap[sect] ? sectMap[sect] : 'hero_traveler';
    return { url: `./assets/images/fighters/${key}.webp`, cols: 3, rows: 2, isHero: true };
  }
  const npc = quest?.canon === 'dai-viet' ? DAI_VIET_CAST_BY_NAME[speaker] : findNPC(speaker);
  const id = npc?.assetId || npc?.id || '';
  if (id === 'doc_le') return { url: './assets/images/fighters8/cao_le.webp', cols: 4, rows: 2, isHero: false };
  if (id === 'tay_sai') return { url: './assets/images/fighters/tay_sai.webp', cols: 3, rows: 2, isHero: false };
  if (SPRITE8_IDS.has(id)) return { url: `./assets/images/fighters8/${id}.webp`, cols: 4, rows: 2, isHero: false };
  if (id && id.startsWith('companion_')) return { url: `./assets/images/fighters8/${id}.webp`, cols: 4, rows: 2, isHero: false };
  if (quest?.faction) return { url: `./assets/images/fighters/faction_${quest.faction}.webp`, cols: 3, rows: 2, isHero: false };
  return null;
}

export function speakerPortrait(speaker, hero, quest, actor, identitySession, line = '') {
  const name = speaker.trim().normalize('NFC');
  if (['Người kể', 'Trước đó'].includes(name))
    return portrait({ id: 'narrator', portrait: 'assets/images/narrator.webp' }, 'classic-portrait');
  const emotion = detectDialogueEmotion(line, name, quest);
  if (actor === 'hero' || name === 'Bạn' || name === 'Trần Phong') {
    const base = portrait(
      identitySession ? heroAppearance(identitySession, quest) : hero?.sect ?? 'VoDang',
      'classic-portrait'
    );
    if (quest?.scene !== 'modern') {
      const url = expressionFor('hero', quest, line, name);
      if (url) {
        base.style.backgroundImage = 'url("' + url + '")';
        base.dataset.expression = url.split('/').at(-1);
      }
    }
    return attachEmotionBadge(base, emotion);
  }
  if (quest?.canon === 'dai-viet' && DAI_VIET_CAST_BY_NAME[name])
    return expressive(DAI_VIET_CAST_BY_NAME[name], quest, line, name, emotion);
  const companion = COMPANIONS.find(
    (c) =>
      c.name === name || c.legacyName === name || c.legacyName?.startsWith(name + ' ') || (name.length >= 3 && c.name.startsWith(name + ' '))
  );
  if (companion) return expressive(companion, quest, line, name, emotion);
  const npc = findNPC(name);
  if (npc) return expressive(npc, quest, line, name, emotion);
  const result = node('span', undefined, 'classic-portrait');
  result.setAttribute('aria-hidden', 'true');
  result.classList.add('portrait-symbol');
  result.append(
    icon(['Người kể', 'Trước đó'].includes(name) ? 'codex' : 'roster')
  );
  return attachEmotionBadge(result, emotion);
}
function expressive(person, quest, line = '', speaker = '', emotion = null) {
  const result = portrait(person, 'classic-portrait'),
    url = expressionFor(person.assetId ?? person.id, quest, line, speaker);
  if (url) {
    result.style.backgroundImage = 'url("' + url + '")';
    result.dataset.expression = url.split('/').at(-1);
  }
  return attachEmotionBadge(result, emotion || detectDialogueEmotion(line, speaker, quest));
}
/** Classic portrait-and-text dialogue. Reading never calls a campaign action. */
export class DialogueUI {
  constructor(root) {
    this.root = root;
  }
  show({
    title,
    lines = [],
    choices = [],
    onChoice,
    onBack,
    note = '',
    quest,
    hero,
    readerKey,
    getReader,
    onRead,
    onFont,
    brief,
    continuous = false,
    identitySession,
    storyboard = null
  }) {
    const pages = heroLines(lines.length
      ? lines
      : [['Người kể', note || 'Chưa có lời thoại.']],identitySession);
    let index = Math.max(
      0,
      Math.min(pages.length - 1, getReader?.().positions[readerKey] ?? 0)
    );
    this.root.replaceChildren();
    this.root.className = 'panel classic-dialogue';
    this.root.parentElement.classList.add('has-classic-dialogue');
    this.root.append(node('h2', title, 'classic-title'));
    const extras=node('section',undefined,'classic-extras');
    extras.setAttribute('aria-label','Thông tin thêm về câu chuyện');
    const returning=(identitySession?.storyProgress.decisions.D23H18??identitySession?.storyProgress.decisions.D19H18)==='home';
    const continuity=continuityFor(quest,{returning});
    const bible=quest?.canon==='dai-viet'?CHAPTER_BIBLE[quest.chapter]:null;
    if(continuity){
      const stampText=quest.id==='D01H01'?'Ngày gặp nạn · Trường quay':(bible?`${bible.surfaceTime} · ${continuity.place}`:`${continuity.time} · ${continuity.place}`);
      const stamp=node('p',stampText,'story-time');this.root.append(stamp);
      const logic=node('details',undefined,'story-logic');logic.append(node('summary','Dòng thời gian 2 tầng & Việc đang theo đuổi'),node('p',continuity.thread));
      if(bible){
        const meta=node('div',undefined,'story-bible-meta');
        meta.append(
          node('p','Dòng thời gian nổi: '+bible.surfaceTime),
          node('p',bible.offscreenAntagonist),
          node('p','Nhịp cảm xúc: '+bible.tonalLabel),
          node('p','Cung phát triển: '+bible.heroArcStage),
          node('p',bible.foreshadowing),
          node('p','Khoảng thở chương: '+bible.breathingScene),
          node('p','Luật thế giới: '+WORLD_RULES[0].rule)
        );
        logic.append(meta);
      }
      const known=readerKey?.startsWith('aftermath:')||identitySession?.storyProgress.completedQuests.includes(quest.id)?quest.episode:quest.episode-1;
      for(const step of continuity.stages.filter(v=>v.at<=known))logic.append(node('p',step.label+': '+heroText(step.text,identitySession)));
      extras.append(logic);
    }
    const full=readerKey?.startsWith('aftermath:')?quest?.fullAftermath:quest?.fullLines;
    if(full?.length>lines.length){const archive=node('details',undefined,'classic-recap');archive.append(node('summary','Bản thoại đầy đủ · tùy chọn'));for(const[speaker,text]of heroLines(full,identitySession))archive.append(node('p',speaker+': '+text));extras.append(archive);}
    renderBattleBrief(this.root, brief);
    if (quest?.chapterGoal) {
      if(!continuous)this.root.append(
        node('p', `Mục tiêu chương: ${quest.chapterGoal}`, 'classic-goal')
      );
      const recap = node('details', undefined, 'classic-recap');
      recap.append(
        node('summary', 'Nhắc lại câu chuyện'),
        node('p', quest.chapterSummary)
      );
      if(continuous)recap.append(node('p',quest.chapterGoal));
      extras.append(recap);
    }
    const scene = node('div', undefined, 'classic-scene');
    scene.style.backgroundImage =
      'linear-gradient(0deg,#091f28aa,transparent),url("' +
      sceneFor(quest) +
      '")';
    if(quest?.scene==='modern'){
      scene.style.backgroundImage='linear-gradient(125deg,#28444f,#102c30)';
      scene.classList.add('modern-scene');
    }
    if(storyboard?.portrait&&storyboard?.background){
      const backdrop=new URL('../../'+storyboard.background,import.meta.url).href;
      scene.style.backgroundImage='linear-gradient(90deg,#091f28dd,#091f2866),url("'+backdrop+'")';
      scene.classList.add('companion-storyboard-scene');
    }
    scene.setAttribute('aria-hidden', 'true');
    scene.append(
      node('span', quest?.location ?? 'Giang hồ ký sự', 'classic-location')
    );
    let storyboardLabel=null;
    if(storyboard?.portrait){
      const actorImage=node('img',undefined,'companion-storyboard-portrait');
      actorImage.src=new URL('../../'+storyboard.portrait,import.meta.url).href;
      actorImage.alt='';actorImage.loading='lazy';
      storyboardLabel=node('span',title,'companion-storyboard-label');
      scene.append(actorImage,storyboardLabel);
    }
    const stageActors = node('div', undefined, 'v911-stage-actors');
    const stageLeft = node('div', undefined, 'v911-stage-actor left');
    const stageRight = node('div', undefined, 'v911-stage-actor right');
    stageActors.append(stageLeft, stageRight);
    scene.append(stageActors);
    this.root.append(scene);
    const frame = node('button', undefined, 'classic-line');
    frame.type = 'button';
    frame.id = 'dialogue-advance';
    const copy = node('span', undefined, 'classic-copy');
    const name = node('strong', undefined, 'classic-speaker');
    name.id = 'dialogue-speaker';
    const role = node('span', undefined, 'classic-role');
    const text = node('span', undefined, 'classic-text');
    text.id = 'dialogue-text';
    text.style.fontSize = (getReader?.().fontSize ?? 18) + 'px';
    copy.setAttribute('aria-live', 'polite');
    copy.setAttribute('aria-atomic', 'true');
    copy.append(name, role, text);
    const indicator = node('span', '▸', 'classic-indicator');
    indicator.setAttribute('aria-hidden', 'true');
    const controls = node('div', undefined, 'classic-controls');
    const previous = node('button', '◂ Trước');
    previous.type = 'button';
    previous.id = 'dialogue-previous';
    const count = node('span', undefined, 'classic-step');
    const next = node('button', 'Tiếp ▸');
    next.type = 'button';
    next.id = 'dialogue-next';
    controls.append(previous, count, next);
    if(storyboard?.skippable){
      const skip=node('button','Bỏ qua hoạt cảnh ▸','companion-storyboard-skip');
      skip.type='button';skip.addEventListener('click',()=>{index=pages.length-1;draw();});
      controls.append(skip);
    }
    const noteNode = node('p', note, 'hint classic-note');
    const buttons = node('div', undefined, 'dialogue-choices');
    for (const choice of choices) {
      const b = node('button', choice.text);
      b.type = 'button';
      b.dataset.choice = String(choice.id);
      if(choice.portrait){b.classList.add('enrollment-choice');b.replaceChildren(portrait(choice.portrait,'enrollment-portrait'),node('span',choice.text,'enrollment-copy'));}
      b.disabled = choice.disabled === true;
      b.addEventListener('click', () => {if(this.root.contains(b))onChoice(choice.id);});
      buttons.append(b);
    }
    this.root.append(frame, controls, noteNode, buttons);
    if (getReader) {
      const tools = node('div', undefined, 'reader-tools');
      const history = node('details', undefined, 'reader-history'),
        content = node('ol');
      history.append(node('summary', 'Lịch sử lời thoại'), content);
      history.addEventListener('toggle', () => {
        if (!history.open) return;
        content.replaceChildren(
          ...getReader().history.map((row) =>
            node('li', (row.speaker==='Trần Phong'?identitySession?.hero?.name??row.speaker:row.speaker) + ': ' + heroText(row.text,identitySession))
          )
        );
      });
      tools.append(history);
      this.root.append(tools);
    }
    if (onBack) {
      const back = node('button', 'Về doanh trại', 'classic-back');
      back.type = 'button';
      back.addEventListener('click', onBack);
      this.root.append(back);
    }
    if(extras.childElementCount)this.root.append(extras);
    const draw = () => {
      const [speaker, line,actor] = pages[index],
        last = index === pages.length - 1;
      if(storyboardLabel){
        const beat=storyboard.beats[index-1];
        scene.dataset.storyBeat=beat?.kind??'opening';
        storyboardLabel.textContent=beat?.kind==='skill'?beat.skillName:(beat?.kind==='climax'?'Lời hẹn đã thành':title);
      }
      frame.replaceChildren(
        speakerPortrait(speaker, hero, quest, actor, identitySession, line),
        copy,
        indicator
      );
      if (readerKey) onRead?.(readerKey, index, speaker, line);
      name.textContent = speaker;
      text.textContent = line;
      const heroSprite = resolveStageSprite('Trần Phong', hero, quest, 'hero', identitySession);
      const speakerSprite = resolveStageSprite(speaker, hero, quest, actor, identitySession);
      if (heroSprite) {
        stageLeft.style.backgroundImage = `url("${heroSprite.url}")`;
        stageLeft.style.backgroundSize = `${heroSprite.cols * 100}% ${heroSprite.rows * 100}%`;
        stageLeft.hidden = false;
      }
      if (speakerSprite && !speakerSprite.isHero) {
        stageRight.style.backgroundImage = `url("${speakerSprite.url}")`;
        stageRight.style.backgroundSize = `${speakerSprite.cols * 100}% ${speakerSprite.rows * 100}%`;
        stageRight.hidden = false;
      } else if (!stageRight.style.backgroundImage) {
        stageRight.hidden = true;
      }
      const isNarrator = ['Người kể', 'Trước đó'].includes(speaker.trim());
      const heroSpeaking = actor === 'hero' || speaker === 'Bạn' || speaker === 'Trần Phong' || (identitySession?.hero?.name && speaker === identitySession.hero.name);
      stageLeft.classList.toggle('speaking', heroSpeaking && !isNarrator);
      stageRight.classList.toggle('speaking', !heroSpeaking && !isNarrator && !stageRight.hidden);
      scene.classList.toggle('v911-battle-ready', last && quest?.type === 'battle');
      const isHeroLine = actor === 'hero' || speaker === 'Bạn' || speaker === 'Trần Phong' || (identitySession?.hero?.name && speaker === identitySession.hero.name);
      const npc = isHeroLine ? null : quest?.canon === 'dai-viet' ? DAI_VIET_CAST_BY_NAME[speaker] : findNPC(speaker);
      const activeChapter = quest?.chapter ?? identitySession?.storyProgress?.currentChapter ?? 1;
      const roleText = isHeroLine
        ? (identitySession ? heroStoryTitle(identitySession, activeChapter) : '')
        : (quest?.canon === 'dai-viet' && npc ? characterStoryRole(npc, activeChapter, identitySession) : heroText(npc?.role ?? '', identitySession));
      role.textContent = roleText;
      role.hidden = !roleText;
      const profile4 = CHARACTER_4CO_PROFILES[speaker];
      frame.title = profile4 ? `${profile4.goal} (${profile4.friction})` : (npc?.bio ?? '');
      frame.setAttribute(
        'aria-label',
        last ? `${speaker}: ${line}` : `${speaker}: ${line}. Bấm để đọc tiếp.`
      );
      indicator.hidden = last;
      count.textContent = `${index + 1} / ${pages.length}`;
      previous.disabled = index === 0;
      next.disabled = last;
      buttons.hidden = !last || !choices.length;
      noteNode.hidden = !last || !note || pages.some(([, t]) => t === note);
    };
    const move = (delta) => {
      index = Math.max(0, Math.min(pages.length - 1, index + delta));
      draw();
    };
    frame.addEventListener('click', () => move(1));
    frame.addEventListener('keydown', (event) => {
      if (['Enter', ' '].includes(event.key)) event.stopPropagation();
      if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        event.stopPropagation();
        move(event.key === 'ArrowLeft' ? -1 : 1);
      }
    });
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    draw();
  }
}
