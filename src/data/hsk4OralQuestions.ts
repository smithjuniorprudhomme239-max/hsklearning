export interface OralHintWord {
  zh: string;
  pinyin: string;
  en: string;
}

export interface HskOralQuestion {
  id: number;
  category: string;
  questionZh: string;
  questionPinyin: string;
  questionEn: string;
  hintWords: OralHintWord[];
}

export const HSK4_ORAL_QUESTIONS: HskOralQuestion[] = [
  {
    id: 1,
    category: 'Daily Life',
    questionZh: '你平时下班或者放学以后，喜欢做什么来放松？',
    questionPinyin: 'Nǐ píngshí xiàbān huòzhě fàngxué yǐhòu, xǐhuan zuò shénme lái fàngsōng?',
    questionEn: 'What do you usually like to do to relax after work or school?',
    hintWords: [
      { zh: '放松', pinyin: 'fàngsōng', en: 'to relax' },
      { zh: '散步', pinyin: 'sànbù', en: 'to take a walk' },
      { zh: '压力', pinyin: 'yālì', en: 'stress / pressure' },
      { zh: '养成', pinyin: 'yǎngchéng', en: 'to form (a habit)' },
    ],
  },
  {
    id: 2,
    category: 'Work & Study',
    questionZh: '你为什么想学习中文？学习中文的时候，你觉得最难的是什么？',
    questionPinyin: 'Nǐ wèishénme xiǎng xuéxí Zhōngwén? Xuéxí Zhōngwén de shíhou, nǐ juéde zuì nán de shì shénme?',
    questionEn: 'Why do you want to learn Chinese, and what do you find hardest when studying it?',
    hintWords: [
      { zh: '流利', pinyin: 'liúlì', en: 'fluent' },
      { zh: '交流', pinyin: 'jiāoliú', en: 'to communicate' },
      { zh: '坚持', pinyin: 'jiānchí', en: 'to persist' },
      { zh: '提高', pinyin: 'tígāo', en: 'to improve' },
    ],
  },
  {
    id: 3,
    category: 'Travel',
    questionZh: '你去过的最难忘的地方是哪里？那里的风景怎么样？',
    questionPinyin: 'Nǐ qùguo de zuì nánwàng de dìfang shì nǎlǐ? Nàlǐ de fēngjǐng zěnmeyàng?',
    questionEn: 'What is the most unforgettable place you have visited, and what was the scenery like?',
    hintWords: [
      { zh: '难忘', pinyin: 'nánwàng', en: 'unforgettable' },
      { zh: '风景', pinyin: 'fēngjǐng', en: 'scenery' },
      { zh: '当地', pinyin: 'dāngdì', en: 'local' },
      { zh: '印象', pinyin: 'yìnxiàng', en: 'impression' },
    ],
  },
  {
    id: 4,
    category: 'Habits & Health',
    questionZh: '为了保持身体健康，你平时会注意哪些方面？',
    questionPinyin: 'Wèile bǎochí shēntǐ jiànkāng, nǐ píngshí huì zhùyì nǎxiē fāngmiàn?',
    questionEn: 'To stay healthy, what aspects do you usually pay attention to?',
    hintWords: [
      { zh: '健康', pinyin: 'jiànkāng', en: 'healthy' },
      { zh: '规律', pinyin: 'guīlǜ', en: 'regular' },
      { zh: '锻炼', pinyin: 'duànliàn', en: 'to work out' },
      { zh: '饮食', pinyin: 'yǐnshí', en: 'diet' },
    ],
  },
  {
    id: 5,
    category: 'Social',
    questionZh: '如果好朋友向你道歉，或者你们之间有误会，你会怎么处理？',
    questionPinyin: 'Rúguǒ hǎo péngyou xiàng nǐ dàoqiàn, huòzhě nǐmen zhījiān yǒu wùhuì, nǐ huì zěnme chǔlǐ?',
    questionEn: 'If a close friend apologizes to you or there is a misunderstanding between you, how do you handle it?',
    hintWords: [
      { zh: '误会', pinyin: 'wùhuì', en: 'misunderstanding' },
      { zh: '原谅', pinyin: 'yuánliàng', en: 'to forgive' },
      { zh: '解释', pinyin: 'jiěshì', en: 'to explain' },
      { zh: '理解', pinyin: 'lǐjiě', en: 'to understand' },
    ],
  },
  {
    id: 6,
    category: 'Technology',
    questionZh: '现在很多人喜欢在网上买东西，你觉得网购有什么优点和缺点？',
    questionPinyin: 'Xiànzài hěn duō rén xǐhuan zài wǎngshàng mǎi dōngxi, nǐ juéde wǎnggòu yǒu shénme yōudiǎn hé quēdiǎn?',
    questionEn: 'Many people like shopping online now. What do you think are the pros and cons of online shopping?',
    hintWords: [
      { zh: '优点', pinyin: 'yōudiǎn', en: 'advantage' },
      { zh: '缺点', pinyin: 'quēdiǎn', en: 'disadvantage' },
      { zh: '质量', pinyin: 'zhìliàng', en: 'quality' },
      { zh: '节省', pinyin: 'jiéshěng', en: 'to save (time/money)' },
    ],
  },
  {
    id: 7,
    category: 'Experiences',
    questionZh: '你最近看的一部电影或者一本书是什么？它主要讲了什么？',
    questionPinyin: 'Nǐ zuìjìn kàn de yí bù diànyǐng huòzhě yì běn shū shì shénme? Tā zhǔyào jiǎngle shénme?',
    questionEn: 'What is a movie or book you recently watched or read, and what is it mainly about?',
    hintWords: [
      { zh: '精彩', pinyin: 'jīngcǎi', en: 'wonderful / exciting' },
      { zh: '感动', pinyin: 'gǎndòng', en: 'moved / touched' },
      { zh: '内容', pinyin: 'nèiróng', en: 'content' },
      { zh: '值得', pinyin: 'zhídé', en: 'worthwhile' },
    ],
  },
  {
    id: 8,
    category: 'Work & Study',
    questionZh: '工作或者学习遇到很大压力的时候，你通常怎么让自己冷静下来？',
    questionPinyin: 'Gōngzuò huòzhě xuéxí yùdào hěn dà yālì de shíhou, nǐ tōngcháng zěnme ràng zìjǐ lěngjìng xiàlái?',
    questionEn: 'When you face heavy pressure at work or school, how do you usually calm yourself down?',
    hintWords: [
      { zh: '冷静', pinyin: 'lěngjìng', en: 'calm' },
      { zh: '解决', pinyin: 'jiějué', en: 'to solve' },
      { zh: '鼓励', pinyin: 'gǔlì', en: 'to encourage' },
      { zh: '信心', pinyin: 'xìnxīn', en: 'confidence' },
    ],
  },
  {
    id: 9,
    category: 'Plans',
    questionZh: '这个周末你有什么打算？如果有机会，你想怎么安排？',
    questionPinyin: 'Zhège zhōumò nǐ yǒu shénme dǎsuàn? Rúguǒ yǒu jīhuì, nǐ xiǎng zěnme ānpái?',
    questionEn: 'What are your plans for this weekend? If you have the chance, how would you arrange it?',
    hintWords: [
      { zh: '打算', pinyin: 'dǎsuàn', en: 'plan' },
      { zh: '安排', pinyin: 'ānpái', en: 'to arrange' },
      { zh: '聚会', pinyin: 'jùhuì', en: 'gathering' },
      { zh: '顺便', pinyin: 'shùnbiàn', en: 'conveniently / by the way' },
    ],
  },
  {
    id: 10,
    category: 'Opinions',
    questionZh: '你觉得一个人工作，最重要的是高工资还是兴趣？为什么？',
    questionPinyin: 'Nǐ juéde yí ge rén gōngzuò, zuì zhòngyào de shì gāo gōngzī háishi xìngqù? Wèishénme?',
    questionEn: 'In a job, do you think a high salary or personal interest is more important, and why?',
    hintWords: [
      { zh: '工资', pinyin: 'gōngzī', en: 'salary' },
      { zh: '兴趣', pinyin: 'xìngqù', en: 'interest' },
      { zh: '发展', pinyin: 'fāzhǎn', en: 'development' },
      { zh: '经验', pinyin: 'jīngyàn', en: 'experience' },
    ],
  },
  {
    id: 11,
    category: 'Daily Life',
    questionZh: '你平时喜欢自己做饭还是去饭馆吃？说说你的理由。',
    questionPinyin: 'Nǐ píngshí xǐhuan zìjǐ zuòfàn háishi qù fànguǎn chī? Shuōshuo nǐ de lǐyóu.',
    questionEn: 'Do you usually prefer cooking yourself or eating at restaurants? Tell me your reasons.',
    hintWords: [
      { zh: '味道', pinyin: 'wèidao', en: 'taste / flavor' },
      { zh: '节约', pinyin: 'jiéyuē', en: 'to save / economical' },
      { zh: '丰富', pinyin: 'fēngfù', en: 'abundant / rich' },
      { zh: '麻烦', pinyin: 'máfan', en: 'troublesome' },
    ],
  },
  {
    id: 12,
    category: 'Experiences',
    questionZh: '你曾经帮助过别人，或者别人帮助过你吗？那是一次怎样的经历？',
    questionPinyin: 'Nǐ céngjīng bāngzhùguo biérén, huòzhě biérén bāngzhùguo nǐ ma? Nà shì yí cì zěnyàng de jīnglì?',
    questionEn: 'Have you ever helped someone or been helped by someone? What was that experience like?',
    hintWords: [
      { zh: '经历', pinyin: 'jīnglì', en: 'experience' },
      { zh: '感谢', pinyin: 'gǎnxiè', en: 'to thank / grateful' },
      { zh: '主动', pinyin: 'zhǔdòng', en: 'on one’s own initiative' },
      { zh: '温暖', pinyin: 'wēnnuǎn', en: 'warm' },
    ],
  },
  {
    id: 13,
    category: 'Environment',
    questionZh: '为了保护环境，我们在日常生活中可以做哪些小事？',
    questionPinyin: 'Wèile bǎohù huánjìng, wǒmen zài rìcháng shēnghuó zhōng kěyǐ zuò nǎxiē xiǎoshì?',
    questionEn: 'To protect the environment, what small things can we do in daily life?',
    hintWords: [
      { zh: '保护', pinyin: 'bǎohù', en: 'to protect' },
      { zh: '环保', pinyin: 'huánbǎo', en: 'eco-friendly' },
      { zh: '塑料袋', pinyin: 'sùliàodài', en: 'plastic bag' },
      { zh: '浪费', pinyin: 'làngfèi', en: 'to waste' },
    ],
  },
  {
    id: 14,
    category: 'Plans',
    questionZh: '在未来的一年里，你最想实现的目标是什么？你打算怎么完成它？',
    questionPinyin: 'Zài wèilái de yì nián lǐ, nǐ zuì xiǎng shíxiàn de mùbiāo shì shénme? Nǐ dǎsuàn zěnme wánchéng tā?',
    questionEn: 'In the coming year, what goal do you most want to achieve, and how do you plan to accomplish it?',
    hintWords: [
      { zh: '目标', pinyin: 'mùbiāo', en: 'goal' },
      { zh: '计划', pinyin: 'jìhuà', en: 'plan' },
      { zh: '努力', pinyin: 'nǔlì', en: 'to work hard' },
      { zh: '成功', pinyin: 'chénggōng', en: 'to succeed' },
    ],
  },
  {
    id: 15,
    category: 'Social',
    questionZh: '你喜欢交新朋友吗？你觉得什么样的朋友才算真正的好朋友？',
    questionPinyin: 'Nǐ xǐhuan jiāo xīn péngyou ma? Nǐ juéde shénmeyàng de péngyou cái suàn zhēnzhèng de hǎo péngyou?',
    questionEn: 'Do you like making new friends? What kind of person counts as a true good friend in your view?',
    hintWords: [
      { zh: '诚实', pinyin: 'chéngshí', en: 'honest' },
      { zh: '信任', pinyin: 'xìnrèn', en: 'to trust' },
      { zh: '性格', pinyin: 'xìnggé', en: 'personality' },
      { zh: '互相', pinyin: 'hùxiāng', en: 'mutually / each other' },
    ],
  },
  {
    id: 16,
    category: 'Travel',
    questionZh: '如果有一位中国朋友来你的城市旅游，你会推荐他去哪里、吃什么？',
    questionPinyin: 'Rúguǒ yǒu yí wèi Zhōngguó péngyou lái nǐ de chéngshì lǚyóu, nǐ huì tuījiàn tā qù nǎlǐ, chī shénme?',
    questionEn: 'If a Chinese friend visits your city, where would you recommend they go and what should they eat?',
    hintWords: [
      { zh: '推荐', pinyin: 'tuījiàn', en: 'to recommend' },
      { zh: '特色', pinyin: 'tèsè', en: 'characteristic / specialty' },
      { zh: '热闹', pinyin: 'rènao', en: 'lively' },
      { zh: '值得', pinyin: 'zhídé', en: 'worth' },
    ],
  },
];
