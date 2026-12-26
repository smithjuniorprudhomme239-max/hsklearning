import fs from 'fs';

const data = JSON.parse(fs.readFileSync('_frames_verb_adj.json', 'utf8'));

// A more robust set of adjective frames: avoid ones that assume a person/thing
// can "look" or "speak" a certain way. Prefer frames that treat the adjective as
// a predicate or modifier.
data.ADJ_FRAMES = [
  ['我觉得这件事很{w}。', 'Wǒ juéde zhè jiàn shì hěn {p}.', 'I think this matter is very {m}.'],
  ['今天的天气特别{w}。', 'Jīntiān de tiānqì tèbié {p}.', "Today's weather is especially {m}."],
  ['这个办法其实很{w}。', 'Zhège bànfǎ qíshí hěn {p}.', 'This method is actually quite {m}.'],
  ['结果比我们想的更{w}。', 'Jiéguǒ bǐ wǒmen xiǎng de gèng {p}.', 'The result is more {m} than we expected.'],
  ['请不要觉得这太{w}。', 'Qǐng búyào juéde zhè tài {p}.', "Please don't think this is too {m}."],
  ['这个地方越来越{w}了。', 'Zhège dìfang yuèláiyuè {p} le.', 'This place is getting more and more {m}.'],
  ['大家都认为这个建议很{w}。', 'Dàjiā dōu rènwéi zhège jiànyì hěn {p}.', 'Everyone thinks this suggestion is very {m}.'],
  ['虽然有点{w}，但是我很喜欢。', 'Suīrán yǒudiǎn {p}, dànshì wǒ hěn xǐhuan.', "Although it's a bit {m}, I like it very much."],
  ['这个问题并不像看上去那么{w}。', 'Zhège wèntí bìng bù xiàng kàn shàngqù nàme {p}.', 'This problem is not as {m} as it looks.'],
  ['如果能更{w}一点就更好了。', 'Rúguǒ néng gèng {p} yìdiǎn jiù gèng hǎo le.', 'It would be even better if it were a bit more {m}.'],
  ['他们说这样{w}的变化让人吃惊。', 'Tāmen shuō zhèyàng {p} de biànhuà ràng rén chījīng.', 'They said such a {m} change is surprising.'],
  ['我觉得这里一点儿也不{w}。', 'Wǒ juéde zhèlǐ yìdiǎnr yě bù {p}.', "I don't think it's {m} here at all."],
  ['老师说这次考试会比较{w}。', 'Lǎoshī shuō zhè cì kǎoshì huì bǐjiào {p}.', 'The teacher said this exam will be relatively {m}.'],
  ['这种{w}的态度值得学习。', 'Zhè zhǒng {p} de tàidù zhídé xuéxí.', 'This kind of {m} attitude is worth learning from.'],
  ['他的表现比去年更{w}了。', 'Tā de biǎoxiàn bǐ qùnián gèng {p} le.', 'His performance is more {m} than last year.'],
  ['这道题对初学者来说比较{w}。', 'Zhè dào tí duì chūxuézhě lái shuō bǐjiào {p}.', 'This question is relatively {m} for beginners.'],
  ['那家店的菜味道很{w}。', 'Nà jiā diàn de cài wèidào hěn {p}.', 'That restaurant’s food tastes very {m}.'],
  ['这件事情做得很{w}，大家都很满意。', 'Zhè jiàn shìqing zuò de hěn {p}, dàjiā dōu hěn mǎnyì.', 'This matter was done very {m}, and everyone is satisfied.'],
  ['在这件事上，他一向很{w}。', 'Zài zhè jiàn shì shàng, tā yíxiàng hěn {p}.', 'On this matter, he has always been very {m}.'],
  ['我们得想办法让情况变得不那么{w}。', 'Wǒmen děi xiǎng bànfǎ ràng qíngkuàng biàn de bú nàme {p}.', 'We have to find a way to make the situation less {m}.'],
];

fs.writeFileSync('_frames_verb_adj.json', JSON.stringify(data, null, 2));
console.log('adj frames', data.ADJ_FRAMES.length);
