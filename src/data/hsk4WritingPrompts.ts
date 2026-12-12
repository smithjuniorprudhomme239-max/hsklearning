export interface WritingTargetWord {
  zh: string;
  pinyin: string;
  en: string;
}

export interface HskWritingPrompt {
  id: number;
  titleZh: string;
  titleEn: string;
  promptZh: string;
  promptEn: string;
  recommendedChars: number;
  targetWords: WritingTargetWord[];
}

export const HSK4_WRITING_PROMPTS: HskWritingPrompt[] = [
  {
    id: 1,
    titleZh: '一次难忘的旅行',
    titleEn: 'An Unforgettable Trip',
    promptZh: '请介绍一次让你难忘的旅行：你去了哪里？和谁一起去的？那里的风景怎么样？发生了什么有趣的事情？',
    promptEn:
      'Describe an unforgettable trip: Where did you go? Who did you go with? What was the scenery like, and what interesting thing happened?',
    recommendedChars: 80,
    targetWords: [
      { zh: '安排', pinyin: 'ānpái', en: 'to arrange' },
      { zh: '风景', pinyin: 'fēngjǐng', en: 'scenery' },
      { zh: '当地', pinyin: 'dāngdì', en: 'local' },
      { zh: '难忘', pinyin: 'nánwàng', en: 'unforgettable' },
      { zh: '丰富', pinyin: 'fēngfù', en: 'rich' },
    ],
  },
  {
    id: 2,
    titleZh: '我最喜欢的一个好习惯',
    titleEn: 'A Good Habit I Like Best',
    promptZh: '你有什么好习惯（比如早睡早起、运动、阅读等）？你是怎么养成这个习惯的？它给你的生活带来了什么改变？',
    promptEn:
      'What good habit do you have (e.g., waking up early, exercising, reading)? How did you develop it, and how has it changed your life?',
    recommendedChars: 80,
    targetWords: [
      { zh: '养成', pinyin: 'yǎngchéng', en: 'to cultivate/form' },
      { zh: '改变', pinyin: 'gǎibiàn', en: 'to change' },
      { zh: '放松', pinyin: 'fàngsōng', en: 'to relax' },
      { zh: '效果', pinyin: 'xiàoguǒ', en: 'effect' },
      { zh: '愉快', pinyin: 'yúkuài', en: 'cheerful' },
    ],
  },
  {
    id: 3,
    titleZh: '一次难忘的面试或考试',
    titleEn: 'A Memorable Interview or Exam',
    promptZh: '写一写你参加过的一次重要考试或面试。你提前做了哪些准备？当时心情怎么样？最后结果如何？',
    promptEn:
      'Write about an important exam or interview you took. How did you prepare in advance? How did you feel, and what was the result?',
    recommendedChars: 80,
    targetWords: [
      { zh: '提前', pinyin: 'tíqián', en: 'in advance' },
      { zh: '紧张', pinyin: 'jǐnzhāng', en: 'nervous' },
      { zh: '冷静', pinyin: 'lěngjìng', en: 'calm' },
      { zh: '仔细', pinyin: 'zǐxì', en: 'careful' },
      { zh: '顺利', pinyin: 'shùnlì', en: 'smoothly' },
    ],
  },
  {
    id: 4,
    titleZh: '网购的好处和缺点',
    titleEn: 'Pros and Cons of Online Shopping',
    promptZh: '现在很多人喜欢网购。请谈谈你对网购的看法：网购有哪些优点和缺点？平时你买东西时最重视什么？',
    promptEn:
      'Many people like shopping online today. Share your view: what are the advantages and disadvantages, and what do you value most when shopping?',
    recommendedChars: 80,
    targetWords: [
      { zh: '网购', pinyin: 'wǎnggòu', en: 'shop online' },
      { zh: '优点', pinyin: 'yōudiǎn', en: 'advantage' },
      { zh: '缺点', pinyin: 'quēdiǎn', en: 'shortcoming' },
      { zh: '质量', pinyin: 'zhìliàng', en: 'quality' },
      { zh: '价格', pinyin: 'jiàgé', en: 'price' },
    ],
  },
  {
    id: 5,
    titleZh: '我学习中文的经历',
    titleEn: 'My Experience Learning Chinese',
    promptZh: '说说你为什么学习中文？在学习中文的过程中遇到过什么困难？你是用什么方法克服这些困难的？',
    promptEn:
      'Why are you learning Chinese? What difficulties have you encountered, and what methods helped you overcome them?',
    recommendedChars: 80,
    targetWords: [
      { zh: '普通话', pinyin: 'pǔtōnghuà', en: 'Mandarin' },
      { zh: '困难', pinyin: 'kùnnan', en: 'difficulty' },
      { zh: '交流', pinyin: 'jiāoliú', en: 'to communicate' },
      { zh: '流利', pinyin: 'liúlì', en: 'fluent' },
      { zh: '鼓励', pinyin: 'gǔlì', en: 'to encourage' },
    ],
  },
  {
    id: 6,
    titleZh: '给朋友的一封道歉信',
    titleEn: 'An Apology Note to a Friend',
    promptZh: '假如你因为有急事错过了和好朋友的约会，请写一段话向他/她道歉，解释原因，并提出下次见面的安排。',
    promptEn:
      'Suppose you missed a meetup with a close friend due to an urgent matter. Write a note apologizing, explaining the reason, and proposing a new plan.',
    recommendedChars: 75,
    targetWords: [
      { zh: '抱歉', pinyin: 'bàoqiàn', en: 'sorry' },
      { zh: '道歉', pinyin: 'dàoqiàn', en: 'to apologize' },
      { zh: '错过', pinyin: 'cuòguò', en: 'to miss' },
      { zh: '解释', pinyin: 'jiěshì', en: 'to explain' },
      { zh: '原谅', pinyin: 'yuánliàng', en: 'to forgive' },
    ],
  },
  {
    id: 7,
    titleZh: '如何保护环境',
    titleEn: 'How to Protect the Environment',
    promptZh: '保护环境越来越重要。在日常生活中，我们可以做哪些小事来减少污染、保护地球？请写出你的建议。',
    promptEn:
      'Protecting the environment is increasingly important. In daily life, what small actions can we take to reduce pollution and protect the Earth?',
    recommendedChars: 80,
    targetWords: [
      { zh: '保护', pinyin: 'bǎohù', en: 'to protect' },
      { zh: '环保', pinyin: 'huánbǎo', en: 'environmental protection' },
      { zh: '节约', pinyin: 'jiéyuē', en: 'to save/conserve' },
      { zh: '垃圾', pinyin: 'lājī', en: 'trash' },
      { zh: '责任', pinyin: 'zérèn', en: 'responsibility' },
    ],
  },
  {
    id: 8,
    titleZh: '我理想的工作',
    titleEn: 'My Ideal Job',
    promptZh: '你理想的工作是什么样的？你认为一份好工作最重要的是工资、时间自由，还是发展机会？为什么？',
    promptEn:
      'What is your ideal job like? Do you think salary, flexible time, or growth opportunities matter most in a good job, and why?',
    recommendedChars: 80,
    targetWords: [
      { zh: '理想', pinyin: 'lǐxiǎng', en: 'ideal' },
      { zh: '职业', pinyin: 'zhíyè', en: 'profession' },
      { zh: '经验', pinyin: 'jīngyàn', en: 'experience' },
      { zh: '能力', pinyin: 'nénglì', en: 'ability' },
      { zh: '负责', pinyin: 'fùzé', en: 'responsible' },
    ],
  },
  {
    id: 9,
    titleZh: '我和家人的周末',
    titleEn: 'A Weekend with My Family',
    promptZh: '描述一个你和家人一起度过的愉快周末。你们一起做了什么？聊了什么？你有什么感受？',
    promptEn:
      'Describe a pleasant weekend you spent with your family. What did you do together, what did you talk about, and how did you feel?',
    recommendedChars: 75,
    targetWords: [
      { zh: '聚会', pinyin: 'jùhuì', en: 'gathering' },
      { zh: '热闹', pinyin: 'rènao', en: 'lively' },
      { zh: '味道', pinyin: 'wèidào', en: 'taste/flavor' },
      { zh: '感动', pinyin: 'gǎndòng', en: 'moved/touched' },
      { zh: '幸福', pinyin: 'xìngfú', en: 'happy/blissful' },
    ],
  },
  {
    id: 10,
    titleZh: '手机给生活带来的变化',
    titleEn: 'How Smartphones Changed Our Lives',
    promptZh: '手机和互联网大大改变了我们的生活。请说说手机让哪些事情变得更方便，同时又带来了什么问题？',
    promptEn:
      'Smartphones and the Internet have greatly changed our lives. Explain what has become more convenient and what problems they have also brought.',
    recommendedChars: 80,
    targetWords: [
      { zh: '互联网', pinyin: 'hùliánwǎng', en: 'Internet' },
      { zh: '联系', pinyin: 'liánxì', en: 'to contact' },
      { zh: '方面', pinyin: 'fāngmiàn', en: 'aspect' },
      { zh: '否则', pinyin: 'fǒuzé', en: 'otherwise' },
      { zh: '减少', pinyin: 'jiǎnshǎo', en: 'to reduce' },
    ],
  },
];
