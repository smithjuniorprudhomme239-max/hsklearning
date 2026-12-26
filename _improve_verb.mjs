import fs from 'fs';

const data = JSON.parse(fs.readFileSync('_frames_verb_adj.json', 'utf8'));

// A more forgiving set of verb frames. Many HSK4 verbs are transitive and need
// an object, so bare "我明天打算{w}。" can read poorly. Prefer frames that work
// for both transitive and intransitive verbs, and keep a few that give the verb
// a natural context.
data.VERB_FRAMES = [
  ['我们应该学会{w}。', 'Wǒmen yīnggāi xuéhuì {p}.', 'We should learn to {m}.'],
  ['他每天都认真地{w}。', 'Tā měitiān dōu rènzhēn de {p}.', 'He seriously {m} every day.'],
  ['请你马上开始{w}吧。', 'Qǐng nǐ mǎshàng kāishǐ {p} ba.', 'Please start to {m} right away.'],
  ['你以前试过{w}吗？', 'Nǐ yǐqián shì guo {p} ma?', 'Have you ever tried to {m} before?'],
  ['她正在努力{w}。', 'Tā zhèngzài nǔlì {p}.', 'She is working hard to {m}.'],
  ['别忘了今天要{w}。', 'Bié wàng le jīntiān yào {p}.', 'Do not forget to {m} today.'],
  ['大家都希望能够{w}。', 'Dàjiā dōu xīwàng nénggòu {p}.', 'Everyone hopes to be able to {m}.'],
  ['我不知道应该怎么{w}。', 'Wǒ bù zhīdào yīnggāi zěnme {p}.', 'I do not know how to {m}.'],
  ['老师鼓励我们多{w}。', 'Lǎoshī gǔlì wǒmen duō {p}.', 'The teacher encourages us to {m} more.'],
  ['周末有空的时候，我会{w}。', 'Zhōumò yǒu kòng de shíhou, wǒ huì {p}.', 'When I am free on weekends, I will {m}.'],
  ['他花了一个小时才{w}。', 'Tā huā le yígè xiǎoshí cái {p}.', 'He spent an hour before he {m}.'],
  ['你觉得现在{w}合适吗？', 'Nǐ juéde xiànzài {p} héshì ma?', 'Do you think it is suitable to {m} now?'],
  ['为了做好这件事，我们要先{w}。', 'Wèile zuò hǎo zhè jiàn shì, wǒmen yào xiān {p}.', 'To do this well, we should first {m}.'],
  ['我们终于有机会{w}了。', 'Wǒmen zhōngyú yǒu jīhuì {p} le.', 'We finally have a chance to {m}.'],
  ['在这个时候，不要随便{w}。', 'Zài zhège shíhou, búyào suíbiàn {p}.', 'At this time, do not casually {m}.'],
  ['妈妈提醒我记得{w}。', 'Māma tíxǐng wǒ jìde {p}.', 'Mom reminded me to remember to {m}.'],
  ['只要坚持{w}，就一定会有进步。', 'Zhǐyào jiānchí {p}, jiù yídìng huì yǒu jìnbù.', 'As long as you keep {m}, you will definitely make progress.'],
  ['如果天气好，我们就去{w}。', 'Rúguǒ tiānqì hǎo, wǒmen jiù qù {p}.', 'If the weather is good, we will go {m}.'],
  ['他从小就喜欢{w}。', 'Tā cóngxiǎo jiù xǐhuan {p}.', 'He has liked to {m} since childhood.'],
  ['这件事你一定要{w}。', 'Zhè jiàn shì nǐ yídìng yào {p}.', 'You must definitely {m} this matter.'],
];

fs.writeFileSync('_frames_verb_adj.json', JSON.stringify(data, null, 2));
console.log('verb frames', data.VERB_FRAMES.length);
