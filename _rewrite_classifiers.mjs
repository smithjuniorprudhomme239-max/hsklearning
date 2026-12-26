import fs from 'fs';

const j = JSON.parse(fs.readFileSync('_frames_special.json', 'utf8'));

// Measure/classifier frames: use a pattern "number + classifier + noun" that is
// as compatible as possible with most measure words. We avoid nouns that clash
// (e.g. 倍 is only used with 数词+倍 like 一倍/两倍), and instead use templates
// that lean on the measure-word's own semantics: 量词+名词 is the standard shape.
j.CLASSIFIER_FRAMES = [
  ['他买了三{w}。', 'Tā mǎi le sān {p}.', 'He bought three {m}.'],
  ['这本书我看了两{w}。', 'Zhè běn shū wǒ kàn le liǎng {p}.', 'I read this book two {m}.'],
  ['老师给我们布置了五{w}。', 'Lǎoshī gěi wǒmen bùzhì le wǔ {p}.', 'The teacher assigned us five {m}.'],
  ['我们一共等了大约三{w}。', 'Wǒmen yígòng děng le dàyuē sān {p}.', 'We waited about three {m} in total.'],
  ['这次旅行我一共花了三{w}。', 'Zhè cì lǚxíng wǒ yígòng huā le sān {p}.', 'I spent three {m} in total on this trip.'],
  ['桌子上放着两{w}。', 'Zhuōzi shàng fàng zhe liǎng {p}.', 'Two {m} are placed on the table.'],
  ['这个问题我们已经讨论了三{w}。', 'Zhège wèntí wǒmen yǐjīng tǎolùn le sān {p}.', 'We have already discussed this problem three {m}.'],
  ['他们的收入比去年增加了一{w}。', 'Tāmen de shōurù bǐ qùnián zēngjiā le yí {p}.', 'Their income increased by one {m} compared to last year.'],
  ['这些书一共分成了四{w}。', 'Zhèxiē shū yígòng fēnchéng le sì {p}.', 'These books were divided into four {m} in total.'],
  ['我刚才只看了两{w}。', 'Wǒ gāngcái zhǐ kàn le liǎng {p}.', 'I only watched two {m} just now.'],
  ['他从北京到上海一共坐了两{w}。', 'Tā cóng Běijīng dào Shànghǎi yígòng zuò le liǎng {p}.', 'He took two {m} in total from Beijing to Shanghai.'],
  ['我每天坚持运动三{w}。', 'Wǒ měitiān jiānchí yùndòng sān {p}.', 'I insist on exercising three {m} every day.'],
  ['这篇报告一共有十{w}。', 'Zhè piān bàogào yígòng yǒu shí {p}.', 'This report has ten {m} in total.'],
  ['这一次我们少收了一{w}。', 'Zhè yí cì wǒmen shǎo shōu le yí {p}.', 'We collected one {m} less this time.'],
  ['我听了这首歌上百{w}。', 'Wǒ tīng le zhè shǒu gē shàng bǎi {p}.', 'I have listened to this song over a hundred {m}.'],
  ['今天我一共走了两{w}。', 'Jīntiān wǒ yígòng zǒu le liǎng {p}.', 'I walked two {m} in total today.'],
  ['他们小组一共有八{w}。', 'Tāmen xiǎozǔ yígòng yǒu bā {p}.', 'Their group has eight {m} in total.'],
  ['这只小猫一天要吃三{w}。', 'Zhè zhī xiǎomāo yì tiān yào chī sān {p}.', 'This little cat eats three {m} a day.'],
  ['他从椅子上跳了两{w}。', 'Tā cóng yǐzi shàng tiào le liǎng {p}.', 'He jumped two {m} from the chair.'],
  ['我每天要喝三{w}水。', 'Wǒ měitiān yào hē sān {p} shuǐ.', 'I need to drink three {m} of water every day.'],
];

fs.writeFileSync('_frames_special.json', JSON.stringify(j, null, 2));
console.log('classifier frames:', j.CLASSIFIER_FRAMES.length);
