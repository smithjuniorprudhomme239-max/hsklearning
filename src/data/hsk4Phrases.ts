export interface HskPhraseItem {
  id: number;
  zh: string;
  pinyin: string;
  en: string;
  category: string;
}

export interface PhraseSet {
  setNumber: number;
  startIndex: number;
  endIndex: number;
  title: string;
  phrases: HskPhraseItem[];
}

export const PHRASES_PER_SET = 20;

const SET_TITLES: Record<number, string> = {
  1: 'Daily Conversation',
  2: 'Work, Study & Plans',
  3: 'Feelings & Opinions',
  4: 'Out & About',
  5: 'Useful Connectors & Responses',
};

export const HSK4_PHRASES: HskPhraseItem[] = [
  // Set 1: Daily Conversation (1–20)
  { id: 1, zh: '好久不见', pinyin: 'hǎo jiǔ bù jiàn', en: 'Long time no see', category: 'Daily Chat' },
  { id: 2, zh: '没关系', pinyin: 'méi guānxi', en: "It doesn't matter / No problem", category: 'Daily Chat' },
  { id: 3, zh: '别客气', pinyin: 'bié kèqi', en: "Don't stand on ceremony / You're welcome", category: 'Daily Chat' },
  { id: 4, zh: '不好意思', pinyin: 'bù hǎo yìsi', en: 'Excuse me / Sorry to bother you', category: 'Daily Chat' },
  { id: 5, zh: '说实话', pinyin: 'shuō shíhuà', en: 'To tell the truth', category: 'Daily Chat' },
  { id: 6, zh: '顺便问一下', pinyin: 'shùnbiàn wèn yīxià', en: 'By the way, may I ask', category: 'Daily Chat' },
  { id: 7, zh: '差不多', pinyin: 'chàbuduō', en: 'More or less / Almost the same', category: 'Daily Chat' },
  { id: 8, zh: '随便你', pinyin: 'suíbiàn nǐ', en: 'Up to you / Whatever you like', category: 'Daily Chat' },
  { id: 9, zh: '怎么回事', pinyin: 'zěnme huí shì', en: "What's going on?", category: 'Daily Chat' },
  { id: 10, zh: '别着急', pinyin: 'bié zháojí', en: "Don't worry / Don't rush", category: 'Daily Chat' },
  { id: 11, zh: '慢慢来', pinyin: 'mànmàn lái', en: 'Take your time', category: 'Daily Chat' },
  { id: 12, zh: '真可惜', pinyin: 'zhēn kěxī', en: 'What a pity', category: 'Daily Chat' },
  { id: 13, zh: '真不好意思', pinyin: 'zhēn bù hǎo yìsi', en: "I'm really sorry / How embarrassing", category: 'Daily Chat' },
  { id: 14, zh: '我明白了', pinyin: 'wǒ míngbai le', en: 'I understand / Got it', category: 'Daily Chat' },
  { id: 15, zh: '我也这么觉得', pinyin: 'wǒ yě zhème juéde', en: 'I think so too', category: 'Daily Chat' },
  { id: 16, zh: '听起来不错', pinyin: 'tīng qǐlái bùcuò', en: 'Sounds good', category: 'Daily Chat' },
  { id: 17, zh: '太麻烦你了', pinyin: 'tài máfan nǐ le', en: 'Sorry to trouble you so much', category: 'Daily Chat' },
  { id: 18, zh: '一言为定', pinyin: 'yī yán wéi dìng', en: "It's a deal / Agreed", category: 'Daily Chat' },
  { id: 19, zh: '保持联系', pinyin: 'bǎochí liánxì', en: 'Keep in touch', category: 'Daily Chat' },
  { id: 20, zh: '一切顺利', pinyin: 'yīqiè shùnlì', en: 'All the best / Hope everything goes smoothly', category: 'Daily Chat' },

  // Set 2: Work, Study & Plans (21–40)
  { id: 21, zh: '按时完成', pinyin: 'ànshí wánchéng', en: 'Finish on time', category: 'Work & Study' },
  { id: 22, zh: '准时到', pinyin: 'zhǔnshí dào', en: 'Arrive on time', category: 'Work & Study' },
  { id: 23, zh: '抓紧时间', pinyin: 'zhuājǐn shíjiān', en: 'Make the most of your time / Hurry up', category: 'Work & Study' },
  { id: 24, zh: '抽时间', pinyin: 'chōu shíjiān', en: 'Find/make time', category: 'Work & Study' },
  { id: 25, zh: '做决定', pinyin: 'zuò juédìng', en: 'Make a decision', category: 'Work & Study' },
  { id: 26, zh: '提前通知', pinyin: 'tíqián tōngzhī', en: 'Notify in advance', category: 'Work & Study' },
  { id: 27, zh: '推迟会议', pinyin: 'tuīchí huìyì', en: 'Postpone a meeting', category: 'Work & Study' },
  { id: 28, zh: '积累经验', pinyin: 'jīlěi jīngyàn', en: 'Gain/accumulate experience', category: 'Work & Study' },
  { id: 29, zh: '提高水平', pinyin: 'tígāo shuǐpíng', en: "Improve one's level", category: 'Work & Study' },
  { id: 30, zh: '解决困难', pinyin: 'jiějué kùnnan', en: 'Solve difficulties', category: 'Work & Study' },
  { id: 31, zh: '认真准备', pinyin: 'rènzhēn zhǔnbèi', en: 'Prepare carefully', category: 'Work & Study' },
  { id: 32, zh: '仔细检查', pinyin: 'zǐxì jiǎnchá', en: 'Check carefully', category: 'Work & Study' },
  { id: 33, zh: '加班加点', pinyin: 'jiābān jiādiǎn', en: 'Work overtime', category: 'Work & Study' },
  { id: 34, zh: '互相帮助', pinyin: 'hùxiāng bāngzhù', en: 'Help each other', category: 'Work & Study' },
  { id: 35, zh: '共同努力', pinyin: 'gòngtóng nǔlì', en: 'Work hard together', category: 'Work & Study' },
  { id: 36, zh: '有计划地', pinyin: 'yǒu jìhuà de', en: 'In a planned way', category: 'Work & Study' },
  { id: 37, zh: '从头开始', pinyin: 'cóngtóu kāishǐ', en: 'Start from scratch', category: 'Work & Study' },
  { id: 38, zh: '养成习惯', pinyin: 'yǎngchéng xíguàn', en: 'Develop a habit', category: 'Work & Study' },
  { id: 39, zh: '取得成功', pinyin: 'qǔdé chénggōng', en: 'Achieve success', category: 'Work & Study' },
  { id: 40, zh: '继续加油', pinyin: 'jìxù jiāyóu', en: 'Keep up the good work', category: 'Work & Study' },

  // Set 3: Feelings & Opinions (41–60)
  { id: 41, zh: '放心吧', pinyin: 'fàngxīn ba', en: "Don't worry / Rest assured", category: 'Feelings' },
  { id: 42, zh: '感到失望', pinyin: 'gǎndào shīwàng', en: 'Feel disappointed', category: 'Feelings' },
  { id: 43, zh: '感到骄傲', pinyin: 'gǎndào jiāo’ào', en: 'Feel proud', category: 'Feelings' },
  { id: 44, zh: '很感动', pinyin: 'hěn gǎndòng', en: 'Very touched / moved', category: 'Feelings' },
  { id: 45, zh: '真讨厌', pinyin: 'zhēn tǎoyàn', en: 'How annoying', category: 'Feelings' },
  { id: 46, zh: '别紧张', pinyin: 'bié jǐnzhāng', en: "Don't be nervous", category: 'Feelings' },
  { id: 47, zh: '很放松', pinyin: 'hěn fàngsōng', en: 'Very relaxed', category: 'Feelings' },
  { id: 48, zh: '我不在乎', pinyin: 'wǒ bù zàihu', en: "I don't mind / I don't care", category: 'Feelings' },
  { id: 49, zh: '在我看来', pinyin: 'zài wǒ kànlái', en: 'In my opinion', category: 'Opinions' },
  { id: 50, zh: '总的来说', pinyin: 'zǒng de lái shuō', en: 'Generally speaking / Overall', category: 'Opinions' },
  { id: 51, zh: '有道理', pinyin: 'yǒu dàolǐ', en: 'Makes sense / Reasonable', category: 'Opinions' },
  { id: 52, zh: '不太同意', pinyin: 'bù tài tóngyì', en: "Don't quite agree", category: 'Opinions' },
  { id: 53, zh: '完全一样', pinyin: 'wánquán yīyàng', en: 'Completely the same', category: 'Opinions' },
  { id: 54, zh: '区别很大', pinyin: 'qūbié hěn dà', en: 'The difference is huge', category: 'Opinions' },
  { id: 55, zh: '令人惊讶', pinyin: 'lìng rén jīngyà', en: 'Surprising / Astonishing', category: 'Feelings' },
  { id: 56, zh: '让人放心', pinyin: 'ràng rén fàngxīn', en: 'Reassuring', category: 'Feelings' },
  { id: 57, zh: '值得注意', pinyin: 'zhídé zhùyì', en: 'Worth noting', category: 'Opinions' },
  { id: 58, zh: '值得一看', pinyin: 'zhídé yī kàn', en: 'Worth watching/seeing', category: 'Opinions' },
  { id: 59, zh: '很有耐心', pinyin: 'hěn yǒu nàixīn', en: 'Very patient', category: 'Feelings' },
  { id: 60, zh: '开个玩笑', pinyin: 'kāi gè wánxiào', en: 'Just kidding / Make a joke', category: 'Daily Chat' },

  // Set 4: Out & About (61–80)
  { id: 61, zh: '堵车了', pinyin: 'dǔchē le', en: 'Stuck in traffic', category: 'Out & About' },
  { id: 62, zh: '迷路了', pinyin: 'mílù le', en: 'Got lost', category: 'Out & About' },
  { id: 63, zh: '出发吧', pinyin: 'chūfā ba', en: "Let's set off", category: 'Out & About' },
  { id: 64, zh: '安全第一', pinyin: 'ānquán dì yī', en: 'Safety first', category: 'Out & About' },
  { id: 65, zh: '排队等一下', pinyin: 'páiduì děng yīxià', en: 'Line up and wait a moment', category: 'Out & About' },
  { id: 66, zh: '打折吗', pinyin: 'dǎzhé ma', en: 'Is it on discount?', category: 'Shopping' },
  { id: 67, zh: '物美价廉', pinyin: 'wù měi jià lián', en: 'Good quality and affordable', category: 'Shopping' },
  { id: 68, zh: '结账吧', pinyin: 'jiézhàng ba', en: "Let's pay the bill", category: 'Dining' },
  { id: 69, zh: 'AA制', pinyin: 'AA zhì', en: 'Split the bill / Go Dutch', category: 'Dining' },
  { id: 70, zh: '味道不错', pinyin: 'wèidào bùcuò', en: 'Tastes really good', category: 'Dining' },
  { id: 71, zh: '我吃饱了', pinyin: 'wǒ chī bǎo le', en: "I'm full", category: 'Dining' },
  { id: 72, zh: '顺便买点', pinyin: 'shùnbiàn mǎi diǎn', en: 'Buy some on the way', category: 'Shopping' },
  { id: 73, zh: '带把伞', pinyin: 'dài bǎ sǎn', en: 'Bring an umbrella', category: 'Out & About' },
  { id: 74, zh: '注意身体', pinyin: 'zhùyì shēntǐ', en: 'Take care of your health', category: 'Daily Care' },
  { id: 75, zh: '早点休息', pinyin: 'zǎodiǎn xiūxi', en: 'Get some rest early', category: 'Daily Care' },
  { id: 76, zh: '别熬夜了', pinyin: 'bié áoyè le', en: "Don't stay up late", category: 'Daily Care' },
  { id: 77, zh: '路上小心', pinyin: 'lùshang xiǎoxīn', en: 'Be careful on the way', category: 'Out & About' },
  { id: 78, zh: '到了告诉我', pinyin: 'dào le gàosu wǒ', en: 'Let me know when you arrive', category: 'Out & About' },
  { id: 79, zh: '天气预报说', pinyin: 'tiānqì yùbào shuō', en: 'The weather forecast says', category: 'Out & About' },
  { id: 80, zh: '适应环境', pinyin: 'shìyìng huánjìng', en: 'Adapt to the environment', category: 'Out & About' },

  // Set 5: Useful Connectors & Responses (81–100)
  { id: 81, zh: '不管怎么样', pinyin: 'bùguǎn zěnmeyàng', en: 'No matter what', category: 'Connectors' },
  { id: 82, zh: '无论如何', pinyin: 'wúlùn rúhé', en: 'In any case / By all means', category: 'Connectors' },
  { id: 83, zh: '怪不得呢', pinyin: 'guàibude ne', en: 'No wonder!', category: 'Responses' },
  { id: 84, zh: '难怪如此', pinyin: 'nánguài rúcǐ', en: 'No wonder it is like that', category: 'Responses' },
  { id: 85, zh: '好不容易', pinyin: 'hǎo bù róngyì', en: 'With great difficulty / Finally', category: 'Connectors' },
  { id: 86, zh: '越来越好', pinyin: 'yuè lái yuè hǎo', en: 'Getting better and better', category: 'Responses' },
  { id: 87, zh: '一方面', pinyin: 'yī fāngmiàn', en: 'On the one hand', category: 'Connectors' },
  { id: 88, zh: '另一方面', pinyin: 'lìng yī fāngmiàn', en: 'On the other hand', category: 'Connectors' },
  { id: 89, zh: '不仅如此', pinyin: 'bùjǐn rúcǐ', en: 'Not only that / Moreover', category: 'Connectors' },
  { id: 90, zh: '换句话说', pinyin: 'huàn jù huà shuō', en: 'In other words', category: 'Connectors' },
  { id: 91, zh: '也就是说', pinyin: 'yě jiùshì shuō', en: 'That is to say', category: 'Connectors' },
  { id: 92, zh: '除此之外', pinyin: 'chúcǐ zhīwài', en: 'Besides that / In addition', category: 'Connectors' },
  { id: 93, zh: '尽管如此', pinyin: 'jǐnguǎn rúcǐ', en: 'Even so / Despite that', category: 'Connectors' },
  { id: 94, zh: '恰好相反', pinyin: 'qiàhǎo xiāngfǎn', en: 'Quite the opposite', category: 'Connectors' },
  { id: 95, zh: '幸运的是', pinyin: 'xìngyùn de shì', en: 'Fortunately', category: 'Connectors' },
  { id: 96, zh: '遗憾的是', pinyin: 'yíhàn de shì', en: 'Unfortunately', category: 'Connectors' },
  { id: 97, zh: '事实上', pinyin: 'shìshí shàng', en: 'In fact / Actually', category: 'Connectors' },
  { id: 98, zh: '毕竟如此', pinyin: 'bìjìng rúcǐ', en: 'After all, it is like that', category: 'Connectors' },
  { id: 99, zh: '看情况吧', pinyin: 'kàn qíngkuàng ba', en: 'It depends / We will see', category: 'Responses' },
  { id: 100, zh: '没问题', pinyin: 'méi wèntí', en: 'No problem', category: 'Responses' },
];

export function chunkPhrasesIntoSets(phrases: HskPhraseItem[], size = PHRASES_PER_SET): PhraseSet[] {
  const sets: PhraseSet[] = [];
  for (let i = 0; i < phrases.length; i += size) {
    const slice = phrases.slice(i, i + size);
    const setNumber = sets.length + 1;
    sets.push({
      setNumber,
      startIndex: i + 1,
      endIndex: i + slice.length,
      title: SET_TITLES[setNumber] ?? `Everyday Phrases ${setNumber}`,
      phrases: slice,
    });
  }
  return sets;
}
