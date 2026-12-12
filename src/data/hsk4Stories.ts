export interface StorySentence {
  zh: string;
  pinyin: string;
  en: string;
}

export interface HskStory {
  id: number;
  titleZh: string;
  titleEn: string;
  level: string;
  keyWords: string[];
  sentences: StorySentence[];
}

export const HSK4_STORIES: HskStory[] = [
  {
    id: 1,
    titleZh: '第一次坐动车出差',
    titleEn: 'First High-Speed Train Business Trip',
    level: 'New HSK 4',
    keyWords: ['安排', '出差', '按时', '动车', '提前'],
    sentences: [
      {
        zh: '上个月，公司安排我去上海出差三天。',
        pinyin: 'Shàng gè yuè, gōngsī ānpái wǒ qù Shànghǎi chūchāi sān tiān.',
        en: 'Last month, my company arranged for me to go to Shanghai on a three-day business trip.',
      },
      {
        zh: '因为路上有时候会堵车，所以我提前一个小时就出发了。',
        pinyin: 'Yīnwèi lùshang yǒu shíhou huì dǔchē, suǒyǐ wǒ tíqián yígè xiǎoshí jiù chūfā le.',
        en: 'Because there can be traffic jams on the road, I left an hour ahead of time.',
      },
      {
        zh: '按照时间表，动车上午九点准时发车。',
        pinyin: 'Ànzhào shíjiānbiǎo, dòngchē shàngwǔ jiǔ diǎn zhǔnshí fāchē.',
        en: 'According to the schedule, the high-speed train departed on time at 9 a.m.',
      },
      {
        zh: '在车上，我一边喝茶，一边整理会议资料。',
        pinyin: 'Zài chēshang, wǒ yìbiān hē chá, yìbiān zhěnglǐ huìyì zīliào.',
        en: 'On the train, I organized my meeting materials while drinking tea.',
      },
      {
        zh: '下午两点，我按时到达了上海的公司，顺利完成了任务。',
        pinyin: 'Xiàwǔ liǎng diǎn, wǒ ànshí dàodá le Shànghǎi de gōngsī, shùnlì wánchéng le rènwu.',
        en: 'At 2 p.m., I arrived at the Shanghai office on time and smoothly completed the task.',
      },
    ],
  },
  {
    id: 2,
    titleZh: '迟到的道歉',
    titleEn: 'An Apology for Being Late',
    level: 'New HSK 4',
    keyWords: ['抱歉', '道歉', '打扰', '误会', '原谅'],
    sentences: [
      {
        zh: '今天早上，我和朋友约好九点在餐厅见面。',
        pinyin: 'Jīntiān zǎoshang, wǒ hé péngyou yuēhǎo jiǔ diǎn zài cāntīng jiànmiàn.',
        en: 'This morning, I made an appointment with my friend to meet at a restaurant at 9 o’clock.',
      },
      {
        zh: '可是我因为太粗心，忘记了看时间，结果迟到了二十分钟。',
        pinyin: 'Kěshì wǒ yīnwèi tài cūxīn, wàngjì le kàn shíjiān, jiéguǒ chídào le èrshí fēnzhōng.',
        en: 'However, because I was too careless and forgot to check the time, I ended up twenty minutes late.',
      },
      {
        zh: '一进门，我就赶紧向她道歉，说真抱歉让她等这么久。',
        pinyin: 'Yí jìn mén, wǒ jiù gǎnjǐn xiàng tā dàoqiàn, shuō zhēn bàoqiàn ràng tā děng zhème jiǔ.',
        en: 'As soon as I entered, I quickly apologized to her and said I was really sorry for making her wait so long.',
      },
      {
        zh: '朋友笑了笑说没关系，她刚刚也在看杂志。',
        pinyin: 'Péngyou xiào le xiào shuō méiguānxi, tā gānggāng yě zài kàn zázhì.',
        en: 'My friend smiled and said it was fine; she had just been reading a magazine anyway.',
      },
      {
        zh: '为了表示感谢，我主动请她喝了一杯果汁。',
        pinyin: 'Wèile biǎoshì gǎnxiè, wǒ zhǔdòng qǐng tā hē le yì bēi guǒzhī.',
        en: 'To express my thanks, I took the initiative to buy her a glass of fruit juice.',
      },
    ],
  },
  {
    id: 3,
    titleZh: '毕业前的决定',
    titleEn: 'A Decision Before Graduation',
    level: 'New HSK 4',
    keyWords: ['毕业', '专业', '经验', '支持', '未来'],
    sentences: [
      {
        zh: '还有两个月，我就要从大学毕业了。',
        pinyin: 'Hái yǒu liǎng gè yuè, wǒ jiù yào cóng dàxué bìyè le.',
        en: 'In two more months, I will graduate from university.',
      },
      {
        zh: '最近我一直在考虑毕业以后的工作方向。',
        pinyin: 'Zuìjìn wǒ yìzhí zài kǎolǜ bìyè yǐhòu de gōngzuò fāngxiàng.',
        en: 'Recently I have been thinking about my career direction after graduation.',
      },
      {
        zh: '虽然我学的专业是法律，但是我对互联网更感兴趣。',
        pinyin: 'Suīrán wǒ xué de zhuānyè shì fǎlǜ, dànshì wǒ duì hùliánwǎng gèng gǎn xìngqù.',
        en: 'Although my major is law, I am more interested in the Internet.',
      },
      {
        zh: '父母非常尊重我的想法，也鼓励我勇敢去尝试。',
        pinyin: 'Fùmǔ fēicháng zūnzhòng wǒ de xiǎngfǎ, yě gǔlì wǒ yǒnggǎn qù chángshì.',
        en: 'My parents respect my ideas very much and also encourage me to try bravely.',
      },
      {
        zh: '我相信只要不断积累经验，将来一定会成功的。',
        pinyin: 'Wǒ xiāngxìn zhǐyào búduàn jīlěi jīngyàn, jiānglái yídìng huì chénggōng de.',
        en: 'I believe that as long as I continuously accumulate experience, I will definitely succeed in the future.',
      },
    ],
  },
  {
    id: 4,
    titleZh: '健身房的新习惯',
    titleEn: 'A New Habit at the Gym',
    level: 'New HSK 4',
    keyWords: ['健身房', '体重', '精力', '改变', '轻松'],
    sentences: [
      {
        zh: '以前我每天下班以后，总是喜欢躺在沙发上看手机。',
        pinyin: 'Yǐqián wǒ měitiān xiàbān yǐhòu, zǒngshì xǐhuan tǎng zài shāfā shàng kàn shǒujī.',
        en: 'Before, after getting off work every day, I always liked lying on the sofa looking at my phone.',
      },
      {
        zh: '半年以后，我发现自己的体重增加了不少。',
        pinyin: 'Bàn nián yǐhòu, wǒ fāxiàn zìjǐ de tǐzhòng zēngjiā le bùshǎo.',
        en: 'Half a year later, I noticed that my weight had increased quite a bit.',
      },
      {
        zh: '于是我决定办一张健身房的会员卡，每周锻炼三次。',
        pinyin: 'Yúshì wǒ juédìng bàn yì zhāng jiànshēnfáng de huìyuánkǎ, měi zhōu duànliàn sān cì.',
        en: 'So I decided to get a gym membership card and work out three times a week.',
      },
      {
        zh: '刚开始的时候，我每次跑完步都觉得很辛苦。',
        pinyin: 'Gāng kāishǐ de shíhou, wǒ měi cì pǎowán bù dōu juéde hěn xīnkǔ.',
        en: 'At the beginning, every time I finished running, I felt very exhausted.',
      },
      {
        zh: '现在我已经养成习惯了，每天都觉得非常轻松和愉快。',
        pinyin: 'Xiànzài wǒ yǐjīng yǎngchéng xíguàn le, měitiān dōu juéde fēicháng qīngsōng hé yúkuài.',
        en: 'Now I have formed the habit, and every day I feel very relaxed and cheerful.',
      },
    ],
  },
  {
    id: 5,
    titleZh: '周末的家庭聚会',
    titleEn: 'A Weekend Family Gathering',
    level: 'New HSK 4',
    keyWords: ['聚会', '厨房', '味道', '热闹', '幸福'],
    sentences: [
      {
        zh: '这个星期天，我们全家在爷爷奶奶的院子里聚会。',
        pinyin: 'Zhège xīngqītiān, wǒmen quánjiā zài yéye nǎinai de yuànzi lǐ jùhuì.',
        en: 'This Sunday, our whole family gathered in grandpa and grandma’s courtyard.',
      },
      {
        zh: '父亲和哥哥负责在厨房做菜，母亲负责准备水果和酸奶。',
        pinyin: 'Fùqīn hé gēge fùzé zài chúfáng zuòcài, mǔqīn fùzé zhǔnbèi shuǐguǒ hé suānnǎi.',
        en: 'Dad and my older brother were in charge of cooking in the kitchen, while Mom prepared fruit and yogurt.',
      },
      {
        zh: '客厅里大家一边喝茶，一边聊最近的有趣事情，十分热闹。',
        pinyin: 'Kètīng lǐ dàjiā yìbiān hē chá, yìbiān liáo zuìjìn de yǒuqù shìqing, shífēn rènao.',
        en: 'In the living room, everyone chatted about recent interesting things while drinking tea; it was very lively.',
      },
      {
        zh: '午餐做好以后，桌子上摆满了各种各样美味的食物。',
        pinyin: 'Wǔcān zuòhǎo yǐhòu, zhuōzi shàng bǎimǎn le gèzhǒng gèyàng měiwèi de shíwù.',
        en: 'After lunch was ready, the table was filled with all kinds of delicious food.',
      },
      {
        zh: '看着家人开心的样子，我内心感到特别幸福。',
        pinyin: 'Kànzhe jiārén kāixīn de yàngzi, wǒ nèixīn gǎndào tèbié xìngfú.',
        en: 'Looking at my family’s happy expressions, I felt especially blissful inside.',
      },
    ],
  },
  {
    id: 6,
    titleZh: '网购的体验',
    titleEn: 'An Online Shopping Experience',
    level: 'New HSK 4',
    keyWords: ['网购', '价格', '快递', '质量', '满意'],
    sentences: [
      {
        zh: '现在很多人喜欢网购，因为网上的商品不仅丰富，而且价格便宜。',
        pinyin: 'Xiànzài hěn duō rén xǐhuan wǎnggòu, yīnwèi wǎngshàng de shāngpǐn bùjǐn fēngfù, érqiě jiàgé piányi.',
        en: 'Nowadays many people like shopping online because products online are not only abundant, but also affordable.',
      },
      {
        zh: '上周末，我在一家网页上订了一件黑色的外套。',
        pinyin: 'Shàng zhōumò, wǒ zài yì jiā wǎngyè shàng dìng le yí jiàn hēisè de wàitào.',
        en: 'Last weekend, I ordered a black coat on a webpage.',
      },
      {
        zh: '让我吃惊的是，第二天下午快递就送到我家门口了。',
        pinyin: 'Ràng wǒ chījīng de shì, dì èr tiān xiàwǔ kuàidì jiù sòngdào wǒ jiā ménkǒu le.',
        en: 'What surprised me was that the express delivery arrived at my doorstep the very next afternoon.',
      },
      {
        zh: '我打开盒子试穿了一下，发现大小正好，质量也很好。',
        pinyin: 'Wǒ dǎkāi hézi shìchuān le yíxià, fāxiàn dàxiǎo zhènghǎo, zhìliàng yě hěn hǎo.',
        en: 'I opened the box and tried it on, and found the size was just right and the quality was very good too.',
      },
      {
        zh: '我对这次购物非常满意，打算下次再推荐给朋友。',
        pinyin: 'Wǒ duì zhè cì gòuwù fēicháng mǎnyì, dǎsuàn xià cì zài tuījiàn gěi péngyou.',
        en: 'I am very satisfied with this purchase and plan to recommend it to my friends next time.',
      },
    ],
  },
  {
    id: 7,
    titleZh: '租房子的经历',
    titleEn: 'Experience Renting an Apartment',
    level: 'New HSK 4',
    keyWords: ['租', '房东', '房租', '交通', '家具'],
    sentences: [
      {
        zh: '上个月我换了新工作，需要在公司附近租一套房子。',
        pinyin: 'Shàng gè yuè wǒ huàn le xīn gōngzuò, xūyào zài gōngsī fùjìn zū yí tào fángzi.',
        en: 'Last month I changed to a new job and needed to rent an apartment near the company.',
      },
      {
        zh: '我看了好几个地方，最后选了一间交通非常方便的房间。',
        pinyin: 'Wǒ kàn le hǎo jǐ gè dìfang, zuìhòu xuǎn le yì jiān jiāotōng fēicháng fāngbiàn de fángjiān.',
        en: 'I looked at several places and finally chose a room with very convenient transportation.',
      },
      {
        zh: '虽然房租稍微贵了一点，但是房间里的家具都很新。',
        pinyin: 'Suīrán fángzū shāowēi guì le yìdiǎn, dànshì fángjiān lǐ de jiājù dōu hěn xīn.',
        en: 'Although the rent was a little expensive, all the furniture in the room was very new.',
      },
      {
        zh: '房东是一位很客气的阿姨，还主动帮我修理了窗户。',
        pinyin: 'Fángdōng shì yí wèi hěn kèqi de āyí, hái zhǔdòng bāng wǒ xiūlǐ le chuānghu.',
        en: 'The landlord is a very polite auntie who even took the initiative to help me fix the window.',
      },
      {
        zh: '入住以后，每天走路十分钟就能到公司，我感觉特别轻松。',
        pinyin: 'Rùzhù yǐhòu, měitiān zǒulù shí fēnzhōng jiù néng dào gōngsī, wǒ gǎnjué tèbié qīngsōng.',
        en: 'After moving in, I can walk to the office in ten minutes every day, and I feel very relaxed.',
      },
    ],
  },
  {
    id: 8,
    titleZh: '第一次面试',
    titleEn: 'My First Job Interview',
    level: 'New HSK 4',
    keyWords: ['应聘', '面试', '紧张', '自信', '通知'],
    sentences: [
      {
        zh: '上周我在网上看到一家科技公司的招聘信息，决定去应聘。',
        pinyin: 'Shàng zhōu wǒ zài wǎngshàng kàndào yì jiā kējì gōngsī de zhāopìn xìnxī, juédìng qù yìngpìn.',
        en: 'Last week I saw a job posting from a tech company online and decided to apply.',
      },
      {
        zh: '去面试以前，我仔细准备了自我介绍和常见问题的答案。',
        pinyin: 'Qù miànshì yǐqián, wǒ zǐxì zhǔnbèi le zìwǒ jièshào hé chángjiàn wèntí de dá’àn.',
        en: 'Before going to the interview, I carefully prepared my self-introduction and answers to common questions.',
      },
      {
        zh: '刚开始回答问题的时候，我心里有点紧张，说话也比较快。',
        pinyin: 'Gāng kāishǐ huídá wèntí de shíhou, wǒ xīnlǐ yǒudiǎn jǐnzhāng, shuōhuà yě bǐjiào kuài.',
        en: 'When I first started answering questions, I was a bit nervous and spoke rather fast.',
      },
      {
        zh: '后来我提醒自己保持冷静，慢慢地变得越来越自信。',
        pinyin: 'Hòulái wǒ tíxǐng zìjǐ bǎochí lěngjìng, mànmàn de biànde yuèláiyuè zìxìn.',
        en: 'Later I reminded myself to stay calm, and gradually became more and more confident.',
      },
      {
        zh: '三天以后，我收到了公司的录取通知，兴奋得跳了起来。',
        pinyin: 'Sān tiān yǐhòu, wǒ shōudào le gōngsī de lùqǔ tōngzhī, xīngfèn de tiào le qǐlái.',
        en: 'Three days later, I received the company’s offer notice and jumped up with excitement.',
      },
    ],
  },
  {
    id: 9,
    titleZh: '去医院体检',
    titleEn: 'Getting a Physical Checkup',
    level: 'New HSK 4',
    keyWords: ['体检', '护士', '大夫', '正常', '提醒'],
    sentences: [
      {
        zh: '每年年底，公司都会安排所有员工去医院做一次体检。',
        pinyin: 'Měi nián niándǐ, gōngsī dōu huì ānpái suǒyǒu yuángōng qù yīyuàn zuò yí cì tǐjiǎn.',
        en: 'At the end of every year, the company arranges for all employees to go to the hospital for a checkup.',
      },
      {
        zh: '到了医院大厅，我先排队领了表格，然后去了二楼。',
        pinyin: 'Dào le yīyuàn dàtīng, wǒ xiān páiduì lǐng le biǎogé, ránhòu qù le èr lóu.',
        en: 'When I arrived at the hospital lobby, I first queued up to get the form, then went to the second floor.',
      },
      {
        zh: '护士非常耐心地帮我量了身高、体重和体温。',
        pinyin: 'Hùshi fēicháng nàixīn de bāng wǒ liáng le shēngāo, tǐzhòng hé tǐwēn.',
        en: 'The nurse patiently helped me measure my height, weight, and body temperature.',
      },
      {
        zh: '检查完以后，大夫告诉我各项结果都非常正常。',
        pinyin: 'Jiǎnchá wán yǐhòu, dàifu gàosu wǒ gè xiàng jiéguǒ dōu fēicháng zhèngcháng.',
        en: 'After the examination, the doctor told me that all the results were completely normal.',
      },
      {
        zh: '大夫还提醒我不要经常加班，平时要多注意休息。',
        pinyin: 'Dàifu hái tíxǐng wǒ búyào jīngcháng jiābān, píngshí yào duō zhùyì xiūxi.',
        en: 'The doctor also reminded me not to work overtime too often and to get more rest in daily life.',
      },
    ],
  },
  {
    id: 10,
    titleZh: '学说普通话',
    titleEn: 'Learning to Speak Mandarin',
    level: 'New HSK 4',
    keyWords: ['普通话', '口语', '流利', '交流', '鼓励'],
    sentences: [
      {
        zh: '刚来中国学习的时候，我的汉语口语还不够流利。',
        pinyin: 'Gāng lái Zhōngguó xuéxí de shíhou, wǒ de Hànyǔ kǒuyǔ hái búgòu liúlì.',
        en: 'When I first came to China to study, my spoken Chinese was not fluent enough yet.',
      },
      {
        zh: '每次跟中国人交流，我都怕说错，所以有点害羞。',
        pinyin: 'Měi cì gēn Zhōngguórén jiāoliú, wǒ dōu pà shuōcuò, suǒyǐ yǒudiǎn hàixiū.',
        en: 'Every time I communicated with Chinese people, I was afraid of making mistakes, so I felt a bit shy.',
      },
      {
        zh: '老师经常鼓励我，说语言只有多说才能提高。',
        pinyin: 'Lǎoshī jīngcháng gǔlì wǒ, shuō yǔyán zhǐyǒu duō shuō cái néng tígāo.',
        en: 'My teacher often encouraged me, saying that a language can only improve by speaking more.',
      },
      {
        zh: '从那以后，我每天坚持听广播，还经常看中文电视剧。',
        pinyin: 'Cóng nà yǐhòu, wǒ měitiān jiānchí tīng guǎngbō, hái jīngcháng kàn Zhōngwén diànshìjù.',
        en: 'From then on, I listened to the radio every day and often watched Chinese TV dramas.',
      },
      {
        zh: '现在我的普通话越来越标准，已经交到了很多中国朋友。',
        pinyin: 'Xiànzài wǒ de Pǔtōnghuà yuèláiyuè biāozhǔn, yǐjīng jiāodào le hěn duō Zhōngguó péngyou.',
        en: 'Now my Mandarin is getting more and more standard, and I have already made many Chinese friends.',
      },
    ],
  },
  {
    id: 11,
    titleZh: '去景区旅游',
    titleEn: 'Traveling to a Scenic Area',
    level: 'New HSK 4',
    keyWords: ['景区', '风景', '导游', '森林', '难忘'],
    sentences: [
      {
        zh: '今年暑假，我和同学一起去中国南部的一个著名景区旅游。',
        pinyin: 'Jīnnián shǔjià, wǒ hé tóngxué yìqǐ qù Zhōngguó nánbù de yígè zhùmíng jǐngqū lǚyóu.',
        en: 'This summer vacation, my classmates and I traveled to a famous scenic area in southern China.',
      },
      {
        zh: '那里的空气非常新鲜，到处都是绿色的森林和清澈的河水。',
        pinyin: 'Nàlǐ de kōngqì fēicháng xīnxiān, dàochù dōu shì lǜsè de sēnlín hé qīngchè de héshuǐ.',
        en: 'The air there was very fresh, with green forests and clear rivers everywhere.',
      },
      {
        zh: '导游热情地给我们介绍了每个景点的历史和特点。',
        pinyin: 'Dǎoyóu rèqíng de gěi wǒmen jièshào le měi gè jǐngdiǎn de lìshǐ hé tèdiǎn.',
        en: 'The tour guide enthusiastically introduced the history and features of each attraction to us.',
      },
      {
        zh: '我们一边欣赏美丽的风景，一边拍了很多好看的照片。',
        pinyin: 'Wǒmen yìbiān xīnshǎng měilì de fēngjǐng, yìbiān pāi le hěn duō hǎokàn de zhàopiàn.',
        en: 'While enjoying the beautiful scenery, we took many nice photos.',
      },
      {
        zh: '虽然每天走路很累，但是这次旅行真的非常难忘。',
        pinyin: 'Suīrán měitiān zǒulù hěn lèi, dànshì zhè cì lǚxíng zhēnde fēicháng nánwàng.',
        en: 'Although walking every day was tiring, this trip was truly unforgettable.',
      },
    ],
  },
  {
    id: 12,
    titleZh: '忘带钥匙的一天',
    titleEn: 'The Day I Forgot My Keys',
    level: 'New HSK 4',
    keyWords: ['钥匙', '粗心', '麻烦', '联系', '正好'],
    sentences: [
      {
        zh: '昨天早上我起床晚了，拿上背包就赶快出门了。',
        pinyin: 'Zuótiān zǎoshang wǒ qǐchuáng wǎn le, ná shàng bēibāo jiù gǎnkuài chūmén le.',
        en: 'Yesterday morning I woke up late, grabbed my backpack, and hurried out the door.',
      },
      {
        zh: '晚上下班回到家门口，我才发现自己忘了带钥匙。',
        pinyin: 'Wǎnshang xiàbān huídào jiā ménkǒu, wǒ cái fāxiàn zìjǐ wàng le dài yàoshi.',
        en: 'When I got home from work in the evening, I realized I had forgotten my keys.',
      },
      {
        zh: '我真后悔自己太粗心，只好给室友发短信联系他。',
        pinyin: 'Wǒ zhēn hòuhuǐ zìjǐ tài cūxīn, zhǐhǎo gěi shìyǒu fā duǎnxìn liánxì tā.',
        en: 'I really regretted being so careless, so I had to text my roommate to contact him.',
      },
      {
        zh: '正好室友就在附近吃晚餐，他说十分钟就能赶回来。',
        pinyin: 'Zhènghǎo shìyǒu jiù zài fùjìn chī wǎncān, tā shuō shí fēnzhōng jiù néng gǎn huílái.',
        en: 'Coincidentally my roommate was having dinner nearby, and he said he could rush back in ten minutes.',
      },
      {
        zh: '门打开以后，我连忙向他道谢，说这次真的太麻烦你了。',
        pinyin: 'Mén dǎkāi yǐhòu, wǒ liánmáng xiàng tā dàoxiè, shuō zhè cì zhēnde tài máfan nǐ le.',
        en: 'After the door opened, I quickly thanked him and said sorry for troubling him so much.',
      },
    ],
  },
  {
    id: 13,
    titleZh: '保护环境从小事做起',
    titleEn: 'Protecting the Environment Starts Small',
    level: 'New HSK 4',
    keyWords: ['环保', '塑料', '垃圾', '节约', '地球'],
    sentences: [
      {
        zh: '现在越来越多的人开始重视环保和节约能源。',
        pinyin: 'Xiànzài yuèláiyuè duō de rén kāishǐ zhòngshì huánbǎo hé jiéyuē néngyuán.',
        en: 'Nowadays more and more people are starting to value environmental protection and saving energy.',
      },
      {
        zh: '每次去超市购物，我都会自己带袋子，尽量减少使用塑料袋。',
        pinyin: 'Měi cì qù chāoshì gòuwù, wǒ dōu huì zìjǐ dài dàizi, jǐnliàng jiǎnshǎo shǐyòng sùliào dài.',
        en: 'Every time I go shopping at the supermarket, I bring my own bag to reduce using plastic bags.',
      },
      {
        zh: '在家里，我们按照规定把垃圾分开，避免造成污染。',
        pinyin: 'Zài jiālǐ, wǒmen ànzhào guīdìng bǎ lājī fēnkāi, bìmiǎn zàochéng wūrǎn.',
        en: 'At home, we sort the trash according to the rules to avoid causing pollution.',
      },
      {
        zh: '平时出门如果距离不远，我会选择走路或者乘坐地铁。',
        pinyin: 'Píngshí chūmén rúguǒ jùlí bù yuǎn, wǒ huì xuǎnzé zǒulù huòzhě chéngzuò dìtiě.',
        en: 'Normally when going out, if the distance isn’t far, I choose to walk or take the subway.',
      },
      {
        zh: '保护地球是我们每个人的责任，让我们一起行动吧。',
        pinyin: 'Bǎohù dìqiú shì wǒmen měi gè rén de zérèn, ràng wǒmen yìqǐ xíngdòng ba.',
        en: 'Protecting the Earth is everyone’s responsibility; let’s take action together.',
      },
    ],
  },
  {
    id: 14,
    titleZh: '准备汉语考试',
    titleEn: 'Preparing for the Chinese Exam',
    level: 'New HSK 4',
    keyWords: ['报考', '笔试', '听力', '仔细', '分数'],
    sentences: [
      {
        zh: '这个学期，我报名参加了新汉语水平四级考试。',
        pinyin: 'Zhège xuéqī, wǒ bàomíng cānjiā le Xīn Hànyǔ Shuǐpíng Sìjí kǎoshì.',
        en: 'This semester, I signed up for the New HSK Level 4 exam.',
      },
      {
        zh: '为了取得好分数，我每天晚上都会在图书馆自习两个小时。',
        pinyin: 'Wèile qǔdé hǎo fēnshù, wǒ měitiān wǎnshang dōu huì zài túshūguǎn zìxí liǎng gè xiǎoshí.',
        en: 'To get a good score, I study on my own at the library for two hours every evening.',
      },
      {
        zh: '我先复习重点词语和语法，然后练习听力和阅读试题。',
        pinyin: 'Wǒ xiān fùxí zhòngdiǎn cíyǔ hé yǔfǎ, ránhòu liànxí tīnglì hé yuèdú shìtí.',
        en: 'I first review key vocabulary and grammar, and then practice listening and reading test questions.',
      },
      {
        zh: '笔试的时候，我仔细检查了每一道题，没有留下任何错误。',
        pinyin: 'Bǐshì de shíhou, wǒ zǐxì jiǎnchá le měi yí dào tí, méiyǒu liúxia rènhé cuòwù.',
        en: 'During the written test, I carefully checked every question and left no mistakes.',
      },
      {
        zh: '考试结果出来以后，我顺利通过了，心里特别有成就感。',
        pinyin: 'Kǎoshì jiéguǒ chūlái yǐhòu, wǒ shùnlì tōngguò le, xīnlǐ tèbié yǒu chéngjiùgǎn.',
        en: 'When the exam results came out, I passed smoothly and felt a great sense of achievement.',
      },
    ],
  },
  {
    id: 15,
    titleZh: '和老朋友重逢',
    titleEn: 'Reuniting with an Old Friend',
    level: 'New HSK 4',
    keyWords: ['友情', '回忆', '聚餐', '干杯', '永远'],
    sentences: [
      {
        zh: '昨天，我大学时候最好的朋友从老家来看我了。',
        pinyin: 'Zuótiān, wǒ dàxué shíhou zuì hǎo de péngyou cóng lǎojiā lái kàn wǒ le.',
        en: 'Yesterday, my best friend from university came from our hometown to visit me.',
      },
      {
        zh: '我们已经三年没有见面了，但是一说话就觉得非常熟悉。',
        pinyin: 'Wǒmen yǐjīng sān nián méiyǒu jiànmiàn le, dànshì yì shuōhuà jiù juéde fēicháng shúxi.',
        en: 'We hadn’t seen each other for three years, yet as soon as we spoke it felt completely familiar.',
      },
      {
        zh: '晚上我们找了一家环境安静的餐厅聚餐，点了很多美食。',
        pinyin: 'Wǎnshang wǒmen zhǎo le yì jiā huánjìng ānjìng de cāntīng jùcān, diǎn le hěn duō měishí.',
        en: 'In the evening we found a quiet restaurant to dine together and ordered lots of delicious food.',
      },
      {
        zh: '我们一边回忆过去的趣事，一边笑着举起杯子干杯。',
        pinyin: 'Wǒmen yìbiān huíyì guòqù de qùshì, yìbiān xiàozhe jǔqǐ bēizi gānbēi.',
        en: 'While recalling funny stories from the past, we laughed and raised our glasses to toast.',
      },
      {
        zh: '我希望无论时间怎么改变，我们的友情都能永远保持下去。',
        pinyin: 'Wǒ xīwàng wúlùn shíjiān zěnme gǎibiàn, wǒmen de yǒuqíng dōu néng yǒngyuǎn bǎochí xiàqù.',
        en: 'I hope that no matter how time changes, our friendship will last forever.',
      },
    ],
  },
];
