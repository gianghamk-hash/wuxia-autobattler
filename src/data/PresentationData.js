const asset = (path) =>
  new URL('../../assets/images/' + path, import.meta.url).href;
export function sceneFor(quest = {}) {
  if(quest.canon==='dai-viet')return asset('chapters7/'+(quest.scene==='modern'?(quest.chapter===1?'modern_set':'modern_home'):'chapter'+String(quest.chapter??1).padStart(2,'0'))+'.webp');
  if (quest.location?.includes('Quán Rồng Lửa'))
    return asset('jianghu-village.webp');
  const chapter = quest.chapter ?? 1;
  const scene =
    chapter <= 1
      ? null
      : chapter <= 3
        ? 'willow_ferry'
        : chapter === 4
          ? 'u_minh'
          : chapter === 5
            ? 'binh_dinh'
            : chapter <= 8
              ? 'hoa_lu'
              : 'yen_tu';
  return asset(scene ? 'scenes/' + scene + '.webp' : 'jianghu-village.webp');
}
export function chapterArena(chapter = 1) {
  const ch = Math.min(20, Math.max(1, Number(chapter) || 1));
  return asset('arenas/arena_ch' + String(ch).padStart(2, '0') + '.webp');
}
export function battleScene(pending, quest, dungeonId) {
  if (pending?.kind === 'main') {
    if (quest?.canon === 'dai-viet') return chapterArena(quest.chapter ?? 1);
    return sceneFor(quest);
  }
  if (pending?.kind === 'chapterBoss') {
    return chapterArena(pending.questId ?? quest?.chapter ?? 1);
  }
  if (pending?.kind === 'arena') return asset('scenes/binh_dinh.webp');
  if (pending?.kind === 'escort') return asset('scenes/willow_ferry.webp');
  if (
    pending?.kind === 'dungeon' &&
    ['u_minh', 'hoa_lu', 'yen_tu', 'phong_nha', 'son_doong'].includes(dungeonId)
  )
    return asset('scenes/' + dungeonId + '.webp');
  return asset('jianghu-village.webp');
}
export function expressionFor(id, quest = {}) {
  if(quest.canon==='dai-viet'){
    const c=quest.chapter,e=quest.episode;
    const emotion=({be_na:c>=19?'happy':'worried',ba_tu:c>=19?'relieved':'angry',vu_binh:c>=12?'resolved':'worried',tho_bay:c>=15?'resolved':'ashamed',kha_van:c>=6?'resolved':'worried',cam_tu:c>=19?'resolved':'worried',quan_chu:c>=19?'relieved':'serious',doc_le:c>=19?'defeated':'angry',trinh_nghiem:c>=12?'angry':'smirk',do_mau:c>=12?'resigned':'worried',companion_01:c===14?'ashamed':'serious'})[id];
    return emotion?asset(`expressions/${id}-${emotion}.webp`):null;
  }
  const c = quest.chapter ?? 1,
    e = quest.episode ?? 1;
  let emotion;
  if (id === 'be_na') emotion = c === 12 ? 'happy' : 'worried';
  if (id === 'ba_tu') emotion = c === 12 ? 'relieved' : 'angry';
  if (id === 'trinh_nghiem') emotion = c >= 11 && e >= 6 ? 'angry' : 'smirk';
  if (id === 'do_mau')
    emotion = c >= 12 || (c === 8 && e >= 15) ? 'resigned' : 'worried';
  if (id === 'companion_01')
    emotion = [2, 3, 12].includes(c) ? 'ashamed' : 'serious';
  if (id === 'companion_03')
    emotion = c >= 5 || (c === 4 && e >= 7) ? 'relieved' : 'worried';
  if(id==='vu_binh')emotion=c<=3&&e<12?'worried':'resolved';
  if(id==='tho_bay')emotion=c===7&&e<15?'ashamed':'resolved';
  if(id==='kha_van')emotion=c===5&&e<14?'worried':'resolved';
  if(id==='cam_tu')emotion=c<10||(c===10&&e<15)?'worried':'resolved';
  if(id==='quan_chu')emotion=c===1?'serious':c===12?'relieved':undefined;
  if(id==='doc_le')emotion=c<=4?'angry':'defeated';
  return emotion ? asset('expressions/' + id + '-' + emotion + '.webp') : null;
}
const CAST_FIGHTERS7=Array.from({length:60},(_,i)=>'companion_'+String(i+1).padStart(2,'0'));
const NPC_FIGHTERS7=['kha_van','quan_chu','be_na','ba_tu','vu_binh','tay_sai','dao_tinh','tho_bay','son_quan','bach_son','van_khach','lien_su','nguoi_danh_xe','nguoi_lai_do','do_mau','trinh_nghiem','nguoi_phu','cam_tu','cao_le','luc_thu'];
// 12-pose (4x3) high-fluidity battle atlases in assets/images/fighters8/
export const FIGHTERS_12 = Object.freeze([...CAST_FIGHTERS7,'huyen_co_tu','nguyet_linh','huyet_sat','thiet_dien_quy','hero_commander','trinh_nghiem','cao_le']);
// These older-story identities share the exact portrait used to author the 7.0 atlas.
// Resolve their model only; never change a character's story name or combat kit.
const LEGACY_FIGHTERS = Object.freeze({truong_xom:'dao_tinh',doi_truong:'son_quan',cha_tieu_muoi:'van_khach',ba_cu_giu_kho:'bach_son',thu_lai:'luc_thu',co_gai:'lien_su'});
export const FIGHTERS = Object.freeze([...new Set([...CAST_FIGHTERS7,...NPC_FIGHTERS7,...FIGHTERS_12,...Object.keys(LEGACY_FIGHTERS),'tho_giay',
  'troop_spear','troop_saber','troop_archer','troop_medic','troop_raider','troop_duelist','troop_heavy','troop_shadow','boss_captain','boss_river','boss_marshal','boss_examiner',
  ...['modern','traveler','ThieuLam','VoDang','CaiBang','NgaMi','DuongMon','grief','commander','peace'].map(id=>'hero_'+id),
  'ThieuLam',
  'VoDang',
  'CaiBang',
  'NgaMi',
  'DuongMon',
  'companion_01',
  'companion_03',
  'trinh_nghiem',
  'tay_sai','kha_van','do_mau','doc_le','quan_chu','companion_02','companion_04','companion_08','nguoi_phu'
])]);
export function fighterGrid(id) {
  return FIGHTERS_12.includes(id) ? { cols: 4, rows: 3, frames: 12 } : { cols: 3, rows: 2, frames: 6 };
}
export function fighterKey(unit) {
  if(unit.canon==='dai-viet'&&(NPC_FIGHTERS7.includes(unit.storyActorId)||FIGHTERS_12.includes(unit.storyActorId))&&!unit.characterId?.startsWith('boss_')&&!unit.characterId?.startsWith('troop_'))return unit.storyActorId;
  const id =
    (unit.characterId==='mission_captive'?'nguoi_phu':unit.characterId) ??
    (unit.id === 'hero' || unit.profile ? (unit.sect??'hero_traveler') : unit.templateId??unit.id);
  return FIGHTERS.includes(id) ? id : null;
}
export const fighterURL = (id) => {
  const modelId=LEGACY_FIGHTERS[id]??id;
  if (FIGHTERS_12.includes(modelId)) return asset('fighters8/' + modelId + '.webp');
  return asset((CAST_FIGHTERS7.includes(modelId)?'fighters7/':NPC_FIGHTERS7.includes(modelId)||modelId==='tho_giay'?'fighters7/npc_':'fighters/') + modelId + '.webp');
};
// All registered characters now resolve multi-pose atlases (6-pose or 12-pose).
export const fighterUsesPortrait = () => false;
