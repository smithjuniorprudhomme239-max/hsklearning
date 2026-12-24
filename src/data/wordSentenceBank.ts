import { HskVocabWord } from '../types/hsk';
import { HSK4_SENTENCES } from './hsk4Sentences';

export interface OfflineWordSentence {
  zh: string;
  pinyin: string;
  en: string;
  curated?: boolean;
}

interface SentenceFrame {
  zh: (w: string) => string;
  py: (p: string) => string;
  en: (m: string) => string;
}

const NOUN_FRAMES: SentenceFrame[] = [
  { zh: (w) => `我每天都能看到${w}。`, py: (p) => `Wǒ měitiān dōu néng kàndào ${p}.`, en: (m) => `I can see ${m} every day.` },
  { zh: (w) => `这个${w}非常重要。`, py: (p) => `Zhège ${p} fēicháng zhòngyào.`, en: (m) => `This ${m} is very important.` },
  { zh: (w) => `我们对${w}很感兴趣。`, py: (p) => `Wǒmen duì ${p} hěn gǎn xìngqù.`, en: (m) => `We are very interested in ${m}.` },
  { zh: (w) => `你知道这个${w}是什么意思吗？`, py: (p) => `Nǐ zhīdào zhège ${p} shì shénme yìsi ma?`, en: (m) => `Do you know what this ${m} means?` },
  { zh: (w) => `老师正在给大家介绍${w}。`, py: (p) => `Lǎoshī zhèngzài gěi dàjiā jièshào ${p}.`, en: (m) => `The teacher is introducing ${m} to everyone.` },
  { zh: (w) => `昨天我们在会上讨论了${w}。`, py: (p) => `Zuótiān wǒmen zài huì shàng tǎolùn le ${p}.`, en: (m) => `Yesterday we discussed ${m} at the meeting.` },
  { zh: (w) => `他特别喜欢聊关于${w}的话题。`, py: (p) => `Tā tèbié xǐhuan liáo guānyú ${p} de huàtí.`, en: (m) => `He especially likes talking about topics related to ${m}.` },
  { zh: (w) => `请记住“${w}”这个词。`, py: (p) => `Qǐng jìzhù "${p}" zhège cí.`, en: (m) => `Please remember the word "${m}".` },
  { zh: (w) => `大家都在寻找更好的${w}。`, py: (p) => `Dàjiā dōu zài xúnzhǎo gèng hǎo de ${p}.`, en: (m) => `Everyone is looking for a better ${m}.` },
  { zh: (w) => `如果没有${w}，事情会很难办。`, py: (p) => `Rúguǒ méiyǒu ${p}, shìqing huì hěn nán bàn.`, en: (m) => `Without ${m}, things would be hard to handle.` },
  { zh: (w) => `她花了不少时间研究${w}。`, py: (p) => `Tā huā le bùshǎo shíjiān yánjiū ${p}.`, en: (m) => `She spent quite a lot of time studying ${m}.` },
  { zh: (w) => `我朋友以前没有听说过${w}。`, py: (p) => `Wǒ péngyou yǐqián méiyǒu tīngshuō guo ${p}.`, en: (m) => `My friend had never heard of ${m} before.` },
  { zh: (w) => `在生活中，${w}是少不了的。`, py: (p) => `Zài shēnghuó zhōng, ${p} shì shǎo bùliǎo de.`, en: (m) => `In daily life, ${m} is indispensable.` },
  { zh: (w) => `这篇文章提到了${w}。`, py: (p) => `Zhè piān wénzhāng tídào le ${p}.`, en: (m) => `This article mentioned ${m}.` },
  { zh: (w) => `你能给我举一个关于${w}的例子吗？`, py: (p) => `Nǐ néng gěi wǒ jǔ yígè guānyú ${p} de lìzi ma?`, en: (m) => `Can you give me an example about ${m}?` },
  { zh: (w) => `很多人越来越重视${w}。`, py: (p) => `Hěn duō rén yuèláiyuè zhòngshì ${p}.`, en: (m) => `More and more people pay attention to ${m}.` },
  { zh: (w) => `我打算明天再了解${w}。`, py: (p) => `Wǒ dǎsuàn míngtiān zài liǎojiě ${p}.`, en: (m) => `I plan to learn more about ${m} tomorrow.` },
  { zh: (w) => `他觉得${w}其实并不复杂。`, py: (p) => `Tā juéde ${p} qíshí bìng bù fùzá.`, en: (m) => `He feels ${m} is actually not complicated.` },
  { zh: (w) => `今天的课文里出现了${w}。`, py: (p) => `Jīntiān de kèwén lǐ chūxiàn le ${p}.`, en: (m) => `Today's lesson includes ${m}.` },
  { zh: (w) => `你觉得${w}对我们有帮助吗？`, py: (p) => `Nǐ juéde ${p} duì wǒmen yǒu bāngzhù ma?`, en: (m) => `Do you think ${m} is helpful to us?` },
];

const VERB_FRAMES: SentenceFrame[] = [
  { zh: (w) => `我明天打算${w}。`, py: (p) => `Wǒ míngtiān dǎsuàn ${p}.`, en: (m) => `I plan to ${m} tomorrow.` },
  { zh: (w) => `我们必须学会${w}。`, py: (p) => `Wǒmen bìxū xuéhuì ${p}.`, en: (m) => `We must learn how to ${m}.` },
  { zh: (w) => `他每天都认真地${w}。`, py: (p) => `Tā měitiān dōu rènzhēn de ${p}.`, en: (m) => `He seriously tries to ${m} every day.` },
  { zh: (w) => `请你马上开始${w}。`, py: (p) => `Qǐng nǐ mǎshàng kāishǐ ${p}.`, en: (m) => `Please start to ${m} right away.` },
  { zh: (w) => `你以前试过${w}吗？`, py: (p) => `Nǐ yǐqián shì guo ${p} ma?`, en: (m) => `Have you ever tried to ${m} before?` },
  { zh: (w) => `她正在努力${w}。`, py: (p) => `Tā zhèngzài nǔlì ${p}.`, en: (m) => `She is working hard to ${m}.` },
  { zh: (w) => `别忘了今天要${w}。`, py: (p) => `Bié wàng le jīntiān yào ${p}.`, en: (m) => `Don't forget that you need to ${m} today.` },
  { zh: (w) => `大家都希望能够${w}。`, py: (p) => `Dàjiā dōu xīwàng nénggòu ${p}.`, en: (m) => `Everyone hopes to be able to ${m}.` },
  { zh: (w) => `我不知道应该怎么${w}。`, py: (p) => `Wǒ bù zhīdào yīnggāi zěnme ${p}.`, en: (m) => `I don't know how to ${m}.` },
  { zh: (w) => `老师鼓励我们多${w}。`, py: (p) => `Lǎoshī gǔlì wǒmen duō ${p}.`, en: (m) => `The teacher encourages us to ${m} more.` },
  { zh: (w) => `周末有空的时候，我会${w}。`, py: (p) => `Zhōumò yǒukòng de shíhou, wǒ huì ${p}.`, en: (m) => `When I'm free on weekends, I will ${m}.` },
  { zh: (w) => `如果天气好，我们就去${w}。`, py: (p) => `Rúguǒ tiānqì hǎo, wǒmen jiù qù ${p}.`, en: (m) => `If the weather is nice, we will go ${m}.` },
  { zh: (w) => `他花了一个小时才${w}。`, py: (p) => `Tā huā le yígè xiǎoshí cái ${p}.`, en: (m) => `It took him an hour to ${m}.` },
  { zh: (w) => `你觉得现在${w}合适吗？`, py: (p) => `Nǐ juéde xiànzài ${p} héshì ma?`, en: (m) => `Do you think it's a good time to ${m} now?` },
  { zh: (w) => `为了做好这件事，我们要先${w}。`, py: (p) => `Wèile zuò hǎo zhè jiàn shì, wǒmen yào xiān ${p}.`, en: (m) => `To do this well, we need to ${m} first.` },
  { zh: (w) => `我朋友刚才还提到要${w}。`, py: (p) => `Wǒ péngyou gāngcái hái tídào yào ${p}.`, en: (m) => `My friend just mentioned wanting to ${m}.` },
  { zh: (w) => `我们终于有机会${w}了。`, py: (p) => `Wǒmen zhōngyú yǒu jīhuì ${p} le.`, en: (m) => `We finally have the chance to ${m}.` },
  { zh: (w) => `在这个时候，不要随便${w}。`, py: (p) => `Zài zhège shíhou, búyào suíbiàn ${p}.`, en: (m) => `At this time, don't casually ${m}.` },
  { zh: (w) => `妈妈提醒我记得${w}。`, py: (p) => `Māma tíxǐng wǒ jìde ${p}.`, en: (m) => `Mom reminded me to remember to ${m}.` },
  { zh: (w) => `只要坚持${w}，就一定会有进步。`, py: (p) => `Zhǐyào jiānchí ${p}, jiù yídìng huì yǒu jìnbù.`, en: (m) => `As long as you keep trying to ${m}, you will make progress.` },
];

const ADJ_FRAMES: SentenceFrame[] = [
  { zh: (w) => `我觉得这件事很${w}。`, py: (p) => `Wǒ juéde zhè jiàn shì hěn ${p}.`, en: (m) => `I think this matter is very ${m}.` },
  { zh: (w) => `今天的天气特别${w}。`, py: (p) => `Jīntiān de tiānqì tèbié ${p}.`, en: (m) => `Today's weather is especially ${m}.` },
  { zh: (w) => `他看起来非常${w}。`, py: (p) => `Tā kàn qǐlái fēicháng ${p}.`, en: (m) => `He looks very ${m}.` },
  { zh: (w) => `这个办法其实很${w}。`, py: (p) => `Zhège bànfǎ qíshí hěn ${p}.`, en: (m) => `This method is actually quite ${m}.` },
  { zh: (w) => `结果比我们想的更${w}。`, py: (p) => `Jiéguǒ bǐ wǒmen xiǎng de gèng ${p}.`, en: (m) => `The result is more ${m} than we expected.` },
  { zh: (w) => `请不要觉得这太${w}。`, py: (p) => `Qǐng búyào juéde zhè tài ${p}.`, en: (m) => `Please don't think this is too ${m}.` },
  { zh: (w) => `她说话总是这么${w}。`, py: (p) => `Tā shuōhuà zǒngshì zhème ${p}.`, en: (m) => `She always speaks so ${m}.` },
  { zh: (w) => `这个地方越来越${w}了。`, py: (p) => `Zhège dìfang yuèláiyuè ${p} le.`, en: (m) => `This place is getting more and more ${m}.` },
  { zh: (w) => `大家都认为这个建议很${w}。`, py: (p) => `Dàjiā dōu rènwéi zhège jiànyì hěn ${p}.`, en: (m) => `Everyone thinks this suggestion is very ${m}.` },
  { zh: (w) => `虽然有点${w}，但是我很喜欢。`, py: (p) => `Suīrán yǒudiǎn ${p}, dànshì wǒ hěn xǐhuan.`, en: (m) => `Although it's a bit ${m}, I like it very much.` },
  { zh: (w) => `你觉得哪种颜色更${w}？`, py: (p) => `Nǐ juéde nǎ zhǒng yánsè gèng ${p}?`, en: (m) => `Which color do you think is more ${m}?` },
  { zh: (w) => `这个问题并不像看上去那么${w}。`, py: (p) => `Zhège wèntí bìng bù xiàng kàn shàngqù nàme ${p}.`, en: (m) => `This problem is not as ${m} as it looks.` },
  { zh: (w) => `保持${w}的心态非常重要。`, py: (p) => `Bǎochí ${p} de xīntài fēicháng zhòngyào.`, en: (m) => `Keeping a ${m} mindset is very important.` },
  { zh: (w) => `如果能更${w}一点就更好了。`, py: (p) => `Rúguǒ néng gèng ${p} yìdiǎn jiù gèng hǎo le.`, en: (m) => `It would be even better if it were a bit more ${m}.` },
  { zh: (w) => `昨天那场活动真${w}。`, py: (p) => `Zuótiān nà chǎng huódòng zhēn ${p}.`, en: (m) => `Yesterday's event was really ${m}.` },
  { zh: (w) => `他们对这样${w}的变化感到惊讶。`, py: (p) => `Tāmen duì zhèyàng ${p} de biànhuà gǎndào jīngyà.`, en: (m) => `They were surprised by such a ${m} change.` },
  { zh: (w) => `我觉得这里一点儿也不${w}。`, py: (p) => `Wǒ juéde zhèlǐ yìdiǎnr yě bù ${p}.`, en: (m) => `I don't think it's ${m} here at all.` },
  { zh: (w) => `老师说这次考试会比较${w}。`, py: (p) => `Lǎoshī shuō zhè cì kǎoshì huì bǐjiào ${p}.`, en: (m) => `The teacher said this exam will be relatively ${m}.` },
  { zh: (w) => `她的工作最近特别${w}。`, py: (p) => `Tā de gōngzuò zuìjìn tèbié ${p}.`, en: (m) => `Her work has been especially ${m} lately.` },
  { zh: (w) => `你今天怎么这么${w}？`, py: (p) => `Nǐ jīntiān zěnme zhème ${p}?`, en: (m) => `Why are you so ${m} today?` },
];

const GENERAL_FRAMES: SentenceFrame[] = [
  { zh: (w) => `我们可以用“${w}”来造一个句子。`, py: (p) => `Wǒmen kěyǐ yòng "${p}" lái zào yígè jùzi.`, en: (m) => `We can use "${m}" to make a sentence.` },
  { zh: (w) => `在中文里，“${w}”很常用。`, py: (p) => `Zài Zhōngwén lǐ, "${p}" hěn chángyòng.`, en: (m) => `In Chinese, "${m}" is very commonly used.` },
  { zh: (w) => `你听懂“${w}”怎么用了吗？`, py: (p) => `Nǐ tīng dǒng "${p}" zěnme yòng le ma?`, en: (m) => `Did you understand how to use "${m}"?` },
  { zh: (w) => `请大声朗读“${w}”这个词。`, py: (p) => `Qǐng dàshēng lǎngdú "${p}" zhège cí.`, en: (m) => `Please read the word "${m}" aloud.` },
  { zh: (w) => `老师要求我们掌握“${w}”。`, py: (p) => `Lǎoshī yāoqiú wǒmen zhǎngwò "${p}".`, en: (m) => `The teacher asked us to master "${m}".` },
  { zh: (w) => `练习写作的时候可以加上“${w}”。`, py: (p) => `Liànxí xiězuò de shíhou kěyǐ jiāshàng "${p}".`, en: (m) => `You can add "${m}" when practicing writing.` },
  { zh: (w) => `这个词“${w}”出现在 HSK 4 级里。`, py: (p) => `Zhège cí "${p}" chūxiàn zài HSK sì jí lǐ.`, en: (m) => `The word "${m}" appears in HSK Level 4.` },
  { zh: (w) => `多听几次，就会熟悉“${w}”。`, py: (p) => `Duō tīng jǐ cì, jiù huì shúxī "${p}".`, en: (m) => `Listen a few more times and you'll get familiar with "${m}".` },
  { zh: (w) => `昨天复习时我又看到了“${w}”。`, py: (p) => `Zuótiān fùxí shí wǒ yòu kàndào le "${p}".`, en: (m) => `When reviewing yesterday I saw "${m}" again.` },
  { zh: (w) => `你能解释一下“${w}”的意思吗？`, py: (p) => `Nǐ néng jiěshì yíxià "${p}" de yìsi ma?`, en: (m) => `Can you explain the meaning of "${m}"?` },
];

// Varied prefixes/time-context wrappers to turn 20 base frames into 100 unique, natural sentences
const CONTEXT_PREFIXES: Array<{ zh: string; py: string; en: string }> = [
  { zh: '', py: '', en: '' },
  { zh: '今天，', py: 'Jīntiān, ', en: 'Today, ' },
  { zh: '在公司里，', py: 'Zài gōngsī lǐ, ', en: 'At the office, ' },
  { zh: '在学校里，', py: 'Zài xuéxiào lǐ, ', en: 'At school, ' },
  { zh: '最近，', py: 'Zuìjìn, ', en: 'Recently, ' },
  { zh: '其实，', py: 'Qíshí, ', en: 'Actually, ' },
];

function cleanMeaning(word: HskVocabWord): string {
  const first = word.meanings?.[0] ?? word.simplified;
  return first.split(',')[0].trim().replace(/^to\s+/i, '');
}

function getBaseFrames(word: HskVocabWord): SentenceFrame[] {
  const pos = word.pos ?? [];
  if (pos.includes('verb')) return VERB_FRAMES;
  if (pos.includes('adjective')) return ADJ_FRAMES;
  if (pos.includes('noun')) return NOUN_FRAMES;
  return GENERAL_FRAMES;
}

const cache = new Map<number, OfflineWordSentence[]>();

export function getHundredSentencesForWord(word: HskVocabWord): OfflineWordSentence[] {
  const hit = cache.get(word.id);
  if (hit) return hit;

  const result: OfflineWordSentence[] = [];
  const seen = new Set<string>();

  const pushUnique = (item: OfflineWordSentence) => {
    const key = item.zh.replace(/\s+/g, '');
    if (!key || seen.has(key)) return;
    seen.add(key);
    result.push(item);
  };

  // 1. Pin any curated HSK 4 sentences first
  for (const s of HSK4_SENTENCES) {
    if (s.word === word.simplified) {
      pushUnique({
        zh: s.sentence,
        pinyin: s.sentencePinyin,
        en: s.sentenceEnglish,
        curated: true,
      });
    }
  }

  // 2. Also include any HSK 4 sentence that happens to contain this word
  for (const s of HSK4_SENTENCES) {
    if (s.word !== word.simplified && s.sentence.includes(word.simplified)) {
      pushUnique({
        zh: s.sentence,
        pinyin: s.sentencePinyin,
        en: s.sentenceEnglish,
        curated: true,
      });
    }
  }

  // 3. Fill up to 100 unique offline sentences using POS-matched frames + varied contexts
  const primaryMeaning = cleanMeaning(word);
  const rawMeaning = (word.meanings?.[0] ?? word.simplified).split(',')[0].trim();
  const baseFrames = getBaseFrames(word);
  const allFrames = [...baseFrames, ...GENERAL_FRAMES];

  for (let pIdx = 0; pIdx < CONTEXT_PREFIXES.length && result.length < 100; pIdx++) {
    const prefix = CONTEXT_PREFIXES[pIdx];
    for (let fIdx = 0; fIdx < allFrames.length && result.length < 100; fIdx++) {
      const frame = allFrames[(fIdx + word.id) % allFrames.length];
      const meaningToUse =
        baseFrames === VERB_FRAMES && fIdx < baseFrames.length ? primaryMeaning : rawMeaning;
      const baseZh = frame.zh(word.simplified);
      const basePy = frame.py(word.pinyin);
      const baseEn = frame.en(meaningToUse);

      if (!prefix.zh) {
        pushUnique({ zh: baseZh, pinyin: basePy, en: baseEn });
      } else {
        const lowerPy = basePy.charAt(0).toLowerCase() + basePy.slice(1);
        const lowerEn = baseEn.charAt(0).toLowerCase() + baseEn.slice(1);
        pushUnique({
          zh: `${prefix.zh}${baseZh}`,
          pinyin: `${prefix.py}${lowerPy}`,
          en: `${prefix.en}${lowerEn}`,
        });
      }
    }
  }

  cache.set(word.id, result);
  return result;
}
