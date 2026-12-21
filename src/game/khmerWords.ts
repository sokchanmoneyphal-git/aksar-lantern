import { getKeyHintForChar } from './khmerKeyboard';
import { DifficultyTier, KhmerWordEntry, PracticeLesson, PracticeLessonId } from './types';

function makeWord(
  id: string,
  km: string,
  rom: string,
  en: string,
  tier: DifficultyTier,
  category: string
): KhmerWordEntry {
  return { id, km, rom, en, tier, category };
}

// Helper to verify every code point in a word is directly typeable on our NiDA layout
export function isWordFullyMapped(km: string): boolean {
  for (const ch of km) {
    if (!getKeyHintForChar(ch)) return false;
  }
  return true;
}

const RAW_WORDS: KhmerWordEntry[] = [
  // === TIER 1: BEGINNER (Pure consonants & simple CV/CVC syllables without coeng) ===
  makeWord('b01', 'កា', 'kaa', 'tea / kettle', 'beginner', 'Basics'),
  makeWord('b02', 'តា', 'taa', 'grandfather', 'beginner', 'Family'),
  makeWord('b03', 'មា', 'mia', 'uncle', 'beginner', 'Family'),
  makeWord('b04', 'ទា', 'tia', 'duck', 'beginner', 'Animals'),
  makeWord('b05', 'ឆា', 'chaa', 'stir-fry', 'beginner', 'Food'),
  makeWord('b06', 'ដី', 'dei', 'earth / soil', 'beginner', 'Nature'),
  makeWord('b07', 'បី', 'bei', 'three', 'beginner', 'Numbers'),
  makeWord('b08', 'ពី', 'pii', 'from / two', 'beginner', 'Basics'),
  makeWord('b09', 'ទី', 'tii', 'place', 'beginner', 'Places'),
  makeWord('b10', 'សី', 'sei', 'shuttlecock', 'beginner', 'Culture'),
  makeWord('b11', 'ដៃ', 'dai', 'hand', 'beginner', 'Body'),
  makeWord('b12', 'នៃ', 'nei', 'of', 'beginner', 'Basics'),
  makeWord('b13', 'តេ', 'tee', 'call', 'beginner', 'Actions'),
  makeWord('b14', 'មេ', 'mee', 'leader / sky', 'beginner', 'People'),
  makeWord('b15', 'គោ', 'koo', 'cow / ox', 'beginner', 'Animals'),
  makeWord('b16', 'តោ', 'tao', 'lion', 'beginner', 'Animals'),
  makeWord('b17', 'កៅ', 'kao', 'nine', 'beginner', 'Numbers'),
  makeWord('b18', 'ចៅ', 'chao', 'grandchild', 'beginner', 'Family'),
  makeWord('b19', 'នៅ', 'nov', 'at / stay', 'beginner', 'Actions'),
  makeWord('b20', 'ទៅ', 'tov', 'to go', 'beginner', 'Actions'),
  makeWord('b21', 'ហៅ', 'hao', 'to call', 'beginner', 'Actions'),
  makeWord('b22', 'ទឹក', 'teuk', 'water', 'beginner', 'Nature'),
  makeWord('b23', 'សុខ', 'sok', 'peace / well', 'beginner', 'Values'),
  makeWord('b24', 'មុខ', 'muk', 'face / front', 'beginner', 'Body'),
  makeWord('b25', 'ទុក', 'tuk', 'keep / put', 'beginner', 'Actions'),
  makeWord('b26', 'មក', 'mok', 'come', 'beginner', 'Actions'),
  makeWord('b27', 'យក', 'yok', 'take', 'beginner', 'Actions'),
  makeWord('b28', 'រក', 'rok', 'find / look for', 'beginner', 'Actions'),
  makeWord('b29', 'នឹក', 'neuk', 'miss / recall', 'beginner', 'Feelings'),
  makeWord('b30', 'បាយ', 'baay', 'rice', 'beginner', 'Food'),
  makeWord('b31', 'កាយ', 'kaay', 'body', 'beginner', 'Body'),
  makeWord('b32', 'ដាំ', 'dam', 'plant / boil', 'beginner', 'Actions'),
  makeWord('b33', 'សុំ', 'som', 'please / ask', 'beginner', 'Polite'),
  makeWord('b34', 'កុំ', 'kom', 'do not', 'beginner', 'Basics'),
  makeWord('b35', 'ចុះ', 'choh', 'go down', 'beginner', 'Actions'),
  makeWord('b36', 'ធំ', 'thom', 'big', 'beginner', 'Describing'),
  makeWord('b37', 'តូច', 'tooch', 'small', 'beginner', 'Describing'),
  makeWord('b38', 'ល្អ', 'l-aw', 'good', 'beginner', 'Describing'),
  makeWord('b39', 'កែវ', 'kaeo', 'glass / gem', 'beginner', 'Objects'),
  makeWord('b40', 'កោះ', 'koh', 'island', 'beginner', 'Nature'),
  makeWord('b41', 'សេះ', 'seh', 'horse', 'beginner', 'Animals'),
  makeWord('b42', 'តុ', 'tok', 'table', 'beginner', 'Objects'),
  makeWord('b43', 'កៅអី', 'kao-ei', 'chair', 'beginner', 'Objects'),
  makeWord('b44', 'ឡាន', 'laan', 'car', 'beginner', 'Travel'),
  makeWord('b45', 'បឹង', 'boeng', 'lake', 'beginner', 'Nature'),
  makeWord('b46', 'ទន្លេ', 'ton-lee', 'river', 'beginner', 'Nature'),
  makeWord('b47', 'ដំរី', 'dom-rei', 'elephant', 'beginner', 'Animals'),
  makeWord('b48', 'សាលា', 'saa-laa', 'school', 'beginner', 'Places'),
  makeWord('b49', 'មេឃ', 'meek', 'sky', 'beginner', 'Nature'),
  makeWord('b50', 'ពេល', 'peel', 'time', 'beginner', 'Basics'),
  makeWord('b51', 'ឈើ', 'chheu', 'wood / tree', 'beginner', 'Nature'),
  makeWord('b52', 'ទូក', 'tuuk', 'boat', 'beginner', 'Travel'),
  makeWord('b53', 'កូន', 'koon', 'child', 'beginner', 'Family'),
  makeWord('b54', 'បង', 'baang', 'older sibling', 'beginner', 'Family'),
  makeWord('b55', 'ពុក', 'puk', 'father', 'beginner', 'Family'),
  makeWord('b56', 'យាយ', 'yeay', 'grandmother', 'beginner', 'Family'),
  makeWord('b57', 'កុង', 'kong', 'grandpa', 'beginner', 'Family'),
  makeWord('b58', 'ភូមិ', 'phuum', 'village', 'beginner', 'Places'),
  makeWord('b59', 'ជាតិ', 'cheat', 'nation / taste', 'beginner', 'Culture'),
  makeWord('b60', 'ពន្លឺ', 'pon-leu', 'light / glow', 'beginner', 'Nature'),

  // === TIER 2: INTERMEDIATE (Common Khmer words with coeng subscripts & diacritics) ===
  makeWord('i01', 'ខ្មែរ', 'khmae', 'Khmer', 'intermediate', 'Culture'),
  makeWord('i02', 'ភ្នំ', 'phnom', 'mountain', 'intermediate', 'Nature'),
  makeWord('i03', 'ផ្ទះ', 'phteah', 'house / home', 'intermediate', 'Places'),
  makeWord('i04', 'ស្រី', 'srei', 'woman / girl', 'intermediate', 'People'),
  makeWord('i05', 'ប្រុស', 'proh', 'man / boy', 'intermediate', 'People'),
  makeWord('i06', 'ក្រុង', 'krong', 'city', 'intermediate', 'Places'),
  makeWord('i07', 'ត្រី', 'trei', 'fish', 'intermediate', 'Animals'),
  makeWord('i08', 'សាច់', 'sach', 'meat', 'intermediate', 'Food'),
  makeWord('i09', 'ផ្កា', 'phkaa', 'flower', 'intermediate', 'Nature'),
  makeWord('i10', 'ស្លាប', 'slaap', 'wing', 'intermediate', 'Nature'),
  makeWord('i11', 'ភ្លៀង', 'phlieng', 'rain', 'intermediate', 'Nature'),
  makeWord('i12', 'ព្រះ', 'preah', 'sacred / royal', 'intermediate', 'Culture'),
  makeWord('i13', 'សួស្តី', 'suos-dei', 'hello', 'intermediate', 'Polite'),
  makeWord('i14', 'អរគុណ', 'aw-kun', 'thank you', 'intermediate', 'Polite'),
  makeWord('i15', 'សប្បាយ', 'sap-baay', 'happy / fun', 'intermediate', 'Feelings'),
  makeWord('i16', 'មិត្ត', 'mit', 'friend', 'intermediate', 'People'),
  makeWord('i17', 'សៀវភៅ', 'siev-phov', 'book', 'intermediate', 'Objects'),
  makeWord('i18', 'ផ្សារ', 'phsaa', 'market', 'intermediate', 'Places'),
  makeWord('i19', 'ផ្លូវ', 'phlov', 'road / way', 'intermediate', 'Places'),
  makeWord('i20', 'កង់', 'kong', 'bicycle', 'intermediate', 'Travel'),
  makeWord('i21', 'ខ្យល់', 'khyol', 'wind / breeze', 'intermediate', 'Nature'),
  makeWord('i22', 'ផ្កាយ', 'phkaay', 'star', 'intermediate', 'Nature'),
  makeWord('i23', 'ព្រៃ', 'prei', 'forest', 'intermediate', 'Nature'),
  makeWord('i24', 'សមុទ្រ', 'sa-mot', 'ocean / sea', 'intermediate', 'Nature'),
  makeWord('i25', 'ឆ្មា', 'chhmaa', 'cat', 'intermediate', 'Animals'),
  makeWord('i26', 'ឆ្កែ', 'chhkae', 'dog', 'intermediate', 'Animals'),
  makeWord('i27', 'បក្សី', 'bak-sei', 'bird', 'intermediate', 'Animals'),
  makeWord('i28', 'ក្រពើ', 'kro-peu', 'crocodile', 'intermediate', 'Animals'),
  makeWord('i29', 'កង្កែប', 'kong-kaep', 'frog', 'intermediate', 'Animals'),
  makeWord('i30', 'ស្រឡាញ់', 'sro-lanh', 'to love', 'intermediate', 'Feelings'),
  makeWord('i31', 'ចិត្ត', 'chet', 'heart / mind', 'intermediate', 'Feelings'),
  makeWord('i32', 'ខ្លាំង', 'khlang', 'strong', 'intermediate', 'Describing'),
  makeWord('i33', 'ថ្មី', 'thmei', 'new', 'intermediate', 'Describing'),
  makeWord('i34', 'ចាស់', 'chas', 'old / elder', 'intermediate', 'Describing'),
  makeWord('i35', 'ផ្អែម', 'ph-aem', 'sweet', 'intermediate', 'Food'),
  makeWord('i36', 'ហឹរ', 'hoer', 'spicy', 'intermediate', 'Food'),
  makeWord('i37', 'ភ្លើង', 'phloeung', 'fire / lantern', 'intermediate', 'Nature'),
  makeWord('i38', 'ក្មេង', 'kmeeng', 'young child', 'intermediate', 'People'),
  makeWord('i39', 'គ្រួសារ', 'kruo-saa', 'family', 'intermediate', 'People'),
  makeWord('i40', 'កំណាព្យ', 'kom-naap', 'poem', 'intermediate', 'Culture'),
  makeWord('i41', 'អក្សរ', 'ak-saw', 'letter / script', 'intermediate', 'Culture'),
  makeWord('i42', 'សំឡេង', 'som-leeng', 'sound / voice', 'intermediate', 'Culture'),
  makeWord('i43', 'កាហ្វេ', 'kaa-fee', 'coffee', 'intermediate', 'Food'),
  makeWord('i44', 'ប៊ិច', 'bich', 'pen', 'intermediate', 'Objects'),
  makeWord('i45', 'ខ្សាច់', 'khsach', 'sand', 'intermediate', 'Nature'),
  makeWord('i46', 'ស្នាម', 'snaam', 'smile / trace', 'intermediate', 'Feelings'),
  makeWord('i47', 'ថ្នាក់', 'thnak', 'class / grade', 'intermediate', 'Places'),
  makeWord('i48', 'ជើង', 'choeung', 'foot / subscript', 'intermediate', 'Body'),
  makeWord('i49', 'ភ្នែក', 'phnaek', 'eye', 'intermediate', 'Body'),
  makeWord('i50', 'ត្រចៀក', 'tro-chiek', 'ear', 'intermediate', 'Body'),

  // === TIER 3: MASTER (Longer cultural, poetic, & compound Khmer words) ===
  makeWord('m01', 'អង្គរវត្ត', 'angkor wat', 'Angkor Wat', 'master', 'Heritage'),
  makeWord('m02', 'កម្ពុជា', 'kampuchea', 'Cambodia', 'master', 'Heritage'),
  makeWord('m03', 'ភ្នំពេញ', 'phnom penh', 'Phnom Penh', 'master', 'Places'),
  makeWord('m04', 'សៀមរាប', 'siem reap', 'Siem Reap', 'master', 'Places'),
  makeWord('m05', 'បាត់ដំបង', 'battambang', 'Battambang', 'master', 'Places'),
  makeWord('m06', 'កំពត', 'kampot', 'Kampot', 'master', 'Places'),
  makeWord('m07', 'សន្តិភាព', 'san-te-pheap', 'peace', 'master', 'Values'),
  makeWord('m08', 'សេរីភាព', 'sei-rei-pheap', 'freedom', 'master', 'Values'),
  makeWord('m09', 'វប្បធម៌', 'vop-pa-thoa', 'culture', 'master', 'Heritage'),
  makeWord('m10', 'ប្រពៃណី', 'pro-pei-nii', 'tradition', 'master', 'Heritage'),
  makeWord('m11', 'សាមគ្គីភាព', 'saam-kii-pheap', 'unity', 'master', 'Values'),
  makeWord('m12', 'ក្តីស្រឡាញ់', 'kdei sro-lanh', 'affection / love', 'master', 'Feelings'),
  makeWord('m13', 'អនាគត', 'a-naa-kot', 'future', 'master', 'Values'),
  makeWord('m14', 'ចំណេះដឹង', 'chom-neh-doeng', 'knowledge', 'master', 'Learning'),
  makeWord('m15', 'សាកលវិទ្យាល័យ', 'saa-kal-vit-yealey', 'university', 'master', 'Learning'),
  makeWord('m16', 'បច្ចេកវិទ្យា', 'bach-chek-vit-yea', 'technology', 'master', 'Modern'),
  makeWord('m17', 'ធម្មជាតិ', 'thom-ma-cheat', 'nature', 'master', 'Nature'),
  makeWord('m18', 'បរិស្ថាន', 'ba-ri-sthaan', 'environment', 'master', 'Nature'),
  makeWord('m19', 'ប្រជាជន', 'pro-chea-chon', 'citizens / people', 'master', 'Society'),
  makeWord('m20', 'សិល្បៈ', 'sel-pak', 'art / craft', 'master', 'Culture'),
  makeWord('m21', 'ភ្លេងខ្មែរ', 'phleeng khmae', 'Khmer music', 'master', 'Culture'),
  makeWord('m22', 'ចង្កៀងគោម', 'chong-kieng koom', 'paper lantern', 'master', 'Heritage'),
  makeWord('m23', 'ផ្កាឈូក', 'phkaa chhuuk', 'lotus blossom', 'master', 'Nature'),
  makeWord('m24', 'ព្រះអាទិត្យ', 'preah aa-tit', 'the sun', 'master', 'Nature'),
  makeWord('m25', 'ព្រះច័ន្ទ', 'preah chan', 'the moon', 'master', 'Nature'),
  makeWord('m26', 'ជំនឿចិត្ត', 'chom-nuea chet', 'confidence', 'master', 'Values'),
  makeWord('m27', 'ការព្យាយាម', 'kaa pyea-yeam', 'perseverance', 'master', 'Values'),
  makeWord('m28', 'ជោគជ័យ', 'chook chey', 'success', 'master', 'Values'),
  makeWord('m29', 'សុភមង្គល', 'so-phea-mong-kol', 'happiness', 'master', 'Values'),
  makeWord('m30', 'ទឹកដោះគោ', 'teuk doh koo', 'milk', 'master', 'Food'),
  makeWord('m31', 'ស្នាមញញឹម', 'snaam nho-nhoem', 'warm smile', 'master', 'Feelings'),
  makeWord('m32', 'មរតកជាតិ', 'mo-ro-dok cheat', 'national heritage', 'master', 'Heritage'),
  makeWord('m33', 'អរុណសួស្តី', 'a-run suos-dei', 'good morning', 'master', 'Polite'),
  makeWord('m34', 'រាត្រីសួស្តី', 'rea-trei suos-dei', 'good night', 'master', 'Polite'),
];

// Guarantee 100% of playable words have every single code point mapped on our NiDA keyboard
export const WORD_BANK: KhmerWordEntry[] = RAW_WORDS.filter((w) => isWordFullyMapped(w.km));

export function getWordsForDifficulty(tier: DifficultyTier, wave = 1): KhmerWordEntry[] {
  const b = WORD_BANK.filter((w) => w.tier === 'beginner');
  const i = WORD_BANK.filter((w) => w.tier === 'intermediate');
  const m = WORD_BANK.filter((w) => w.tier === 'master');

  if (tier === 'beginner') {
    if (wave <= 2) return b;
    return [...b, ...i.slice(0, Math.min(i.length, wave * 4))];
  }
  if (tier === 'intermediate') {
    if (wave <= 1) return [...b.slice(0, 20), ...i];
    if (wave <= 3) return i;
    return [...i, ...m.slice(0, Math.min(m.length, (wave - 2) * 5))];
  }
  // master
  if (wave <= 1) return [...i, ...m];
  return m;
}

export function pickRandomWord(pool: KhmerWordEntry[], avoidKm: Set<string>): KhmerWordEntry {
  const candidates = pool.filter((w) => !avoidKm.has(w.km));
  const list = candidates.length > 0 ? candidates : pool;
  return list[Math.floor(Math.random() * list.length)];
}

export function shuffleWords(list: KhmerWordEntry[]): KhmerWordEntry[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Guided lessons for Key Practice mode
export const PRACTICE_LESSONS: PracticeLesson[] = [
  {
    id: 'home_row',
    titleEn: 'Home Row',
    titleKm: 'ជួរកណ្តាល',
    hint: 'A S D F G · H J K L ;',
    items: [
      makeWord('hr1', 'ក', 'ka', 'base consonant K', 'beginner', 'Home Row'),
      makeWord('hr2', 'ស', 'sa', 'base consonant S', 'beginner', 'Home Row'),
      makeWord('hr3', 'ដ', 'da', 'base consonant D', 'beginner', 'Home Row'),
      makeWord('hr4', 'ថ', 'tha', 'base consonant F', 'beginner', 'Home Row'),
      makeWord('hr5', 'ង', 'nga', 'base consonant G', 'beginner', 'Home Row'),
      makeWord('hr6', 'ហ', 'ha', 'base consonant H', 'beginner', 'Home Row'),
      makeWord('hr7', 'ល', 'la', 'base consonant L', 'beginner', 'Home Row'),
      makeWord('hr8', 'កា', 'kaa', 'K + A (sra aa)', 'beginner', 'Home Row'),
      makeWord('hr9', 'សា', 'saa', 'S + A', 'beginner', 'Home Row'),
      makeWord('hr10', 'ដា', 'daa', 'D + A', 'beginner', 'Home Row'),
      makeWord('hr11', 'លា', 'lia', 'L + A (farewell)', 'beginner', 'Home Row'),
      makeWord('hr12', 'ហា', 'haa', 'H + A (open)', 'beginner', 'Home Row'),
      makeWord('hr13', 'សាល', 'saal', 'hall / court', 'beginner', 'Home Row'),
      makeWord('hr14', 'ដក', 'daw', 'pull / subtract', 'beginner', 'Home Row'),
      makeWord('hr15', 'សក', 'saw', 'shed / peel', 'beginner', 'Home Row'),
      makeWord('hr16', 'កាល', 'kaal', 'era / time', 'beginner', 'Home Row'),
    ],
  },
  {
    id: 'top_row',
    titleEn: 'Top Row',
    titleKm: 'ជួរលើ',
    hint: 'Q W E R T · Y U I O P',
    items: [
      makeWord('tr1', 'ឆ', 'chha', 'key Q', 'beginner', 'Top Row'),
      makeWord('tr2', 'រ', 'ro', 'key R', 'beginner', 'Top Row'),
      makeWord('tr3', 'ត', 'ta', 'key T', 'beginner', 'Top Row'),
      makeWord('tr4', 'យ', 'yo', 'key Y', 'beginner', 'Top Row'),
      makeWord('tr5', 'ផ', 'pha', 'key P', 'beginner', 'Top Row'),
      makeWord('tr6', 'តា', 'taa', 'grandfather', 'beginner', 'Top Row'),
      makeWord('tr7', 'រា', 'ria', 'turn / stop', 'beginner', 'Top Row'),
      makeWord('tr8', 'ទី', 'tii', 'place', 'beginner', 'Top Row'),
      makeWord('tr9', 'តេ', 'tee', 'call', 'beginner', 'Top Row'),
      makeWord('tr10', 'តោ', 'tao', 'lion', 'beginner', 'Top Row'),
      makeWord('tr11', 'រត់', 'rot', 'run', 'beginner', 'Top Row'),
      makeWord('tr12', 'ទឹក', 'teuk', 'water', 'beginner', 'Top Row'),
      makeWord('tr13', 'យក', 'yok', 'take', 'beginner', 'Top Row'),
      makeWord('tr14', 'រក', 'rok', 'find', 'beginner', 'Top Row'),
      makeWord('tr15', 'ទូ', 'tuu', 'cabinet', 'beginner', 'Top Row'),
      makeWord('tr16', 'ឈើ', 'chheu', 'wood / tree', 'beginner', 'Top Row'),
    ],
  },
  {
    id: 'bottom_row',
    titleEn: 'Bottom Row',
    titleKm: 'ជួរក្រោម',
    hint: 'Z X C V B · N M .',
    items: [
      makeWord('br1', 'ខ', 'kha', 'key X', 'beginner', 'Bottom Row'),
      makeWord('br2', 'ច', 'cha', 'key C', 'beginner', 'Bottom Row'),
      makeWord('br3', 'វ', 'vo', 'key V', 'beginner', 'Bottom Row'),
      makeWord('br4', 'ប', 'ba', 'key B', 'beginner', 'Bottom Row'),
      makeWord('br5', 'ន', 'no', 'key N', 'beginner', 'Bottom Row'),
      makeWord('br6', 'ម', 'mo', 'key M', 'beginner', 'Bottom Row'),
      makeWord('br7', 'បា', 'baa', 'father / male', 'beginner', 'Bottom Row'),
      makeWord('br8', 'មា', 'mia', 'uncle', 'beginner', 'Bottom Row'),
      makeWord('br9', 'នា', 'nia', 'at / during', 'beginner', 'Bottom Row'),
      makeWord('br10', 'ចា', 'chaa', 'yes (polite)', 'beginner', 'Bottom Row'),
      makeWord('br11', 'ខា', 'khaa', 'block', 'beginner', 'Bottom Row'),
      makeWord('br12', 'មក', 'mok', 'come', 'beginner', 'Bottom Row'),
      makeWord('br13', 'បាន', 'baan', 'able / got', 'beginner', 'Bottom Row'),
      makeWord('br14', 'មាន', 'mien', 'to have', 'beginner', 'Bottom Row'),
      makeWord('br15', 'ចាន', 'chaan', 'plate / bowl', 'beginner', 'Bottom Row'),
      makeWord('br16', 'ខាន', 'khaan', 'miss a turn', 'beginner', 'Bottom Row'),
    ],
  },
  {
    id: 'vowels',
    titleEn: 'Vowels & Signs',
    titleKm: 'ស្រៈ និងវណ្ណយុត្តិ',
    hint: 'Type vowels after consonants',
    items: [
      makeWord('vw1', 'កា', 'kaa', 'sra aa (A)', 'beginner', 'Vowels'),
      makeWord('vw2', 'កិ', 'ke', 'sra i (I)', 'beginner', 'Vowels'),
      makeWord('vw3', 'កី', 'kei', 'sra ii (Shift+I)', 'beginner', 'Vowels'),
      makeWord('vw4', 'កុ', 'ko', 'sra u (U)', 'beginner', 'Vowels'),
      makeWord('vw5', 'កូ', 'koo', 'sra uu (Shift+U)', 'beginner', 'Vowels'),
      makeWord('vw6', 'កេ', 'kee', 'sra e (E)', 'beginner', 'Vowels'),
      makeWord('vw7', 'កែ', 'kae', 'sra ae (Shift+E)', 'beginner', 'Vowels'),
      makeWord('vw8', 'កៃ', 'kai', 'sra ai (Shift+S)', 'beginner', 'Vowels'),
      makeWord('vw9', 'កោ', 'kao', 'sra ao (O)', 'beginner', 'Vowels'),
      makeWord('vw10', 'កៅ', 'kao', 'sra au (Shift+O)', 'beginner', 'Vowels'),
      makeWord('vw11', 'កើ', 'kae', 'sra oe (;)', 'beginner', 'Vowels'),
      makeWord('vw12', 'ដៃ', 'dai', 'hand', 'beginner', 'Vowels'),
      makeWord('vw13', 'សុំ', 'som', 'please / ask', 'beginner', 'Vowels'),
      makeWord('vw14', 'ចុះ', 'choh', 'go down', 'beginner', 'Vowels'),
      makeWord('vw15', 'កោះ', 'koh', 'island', 'beginner', 'Vowels'),
    ],
  },
  {
    id: 'subscripts',
    titleEn: 'Subscripts',
    titleKm: 'ជើងព្យញ្ជនៈ (J)',
    hint: 'Press J (◌្) between consonants',
    items: WORD_BANK.filter((w) =>
      ['ខ្មែរ', 'ភ្នំ', 'ផ្ទះ', 'ផ្កា', 'ស្លាប', 'ព្រៃ', 'ឆ្មា', 'ឆ្កែ', 'ស្រី', 'ប្រុស', 'ត្រី', 'ភ្លៀង', 'ខ្យល់', 'ផ្កាយ', 'មិត្ត'].includes(w.km)
    ),
  },
  {
    id: 'words',
    titleEn: 'Cultural Words',
    titleKm: 'ពាក្យវប្បធម៌',
    hint: 'Everyday & heritage vocabulary',
    items: WORD_BANK.filter((w) => w.tier === 'master' || w.tier === 'intermediate').slice(0, 18),
  },
];

export function getLessonById(id: PracticeLessonId): PracticeLesson {
  return PRACTICE_LESSONS.find((l) => l.id === id) ?? PRACTICE_LESSONS[0];
}
