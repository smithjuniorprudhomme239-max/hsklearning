import fs from 'fs';

const j = JSON.parse(fs.readFileSync('_curated_function_words.json', 'utf8'));

j['不得不'] = [
  ['由于明天要考试，他不得不今天晚上复习。', 'Yóuyú míngtiān yào kǎoshì, tā bùdébù jīntiān wǎnshang fùxí.', 'Because there is an exam tomorrow, he has to review tonight.'],
  ['外面下雨了，我们不得不留在家里。', 'Wàimian xiàyǔ le, wǒmen bùdébù liú zài jiālǐ.', 'It is raining outside, so we have to stay at home.'],
  ['为了赶时间，我们不得不打车去。', 'Wèile gǎn shíjiān, wǒmen bùdébù dǎchē qù.', 'In order to save time, we have to take a taxi.'],
  ['因为太贵了，他不得不放弃了这个计划。', 'Yīnwèi tài guì le, tā bùdébù fàngqì le zhège jìhuà.', 'Because it was too expensive, he had to give up the plan.'],
];

j['准时'] = [
  ['他每天都准时到公司上班。', 'Tā měitiān dōu zhǔnshí dào gōngsī shàngbān.', 'He arrives at the company on time for work every day.'],
  ['会议准时在九点开始。', 'Huìyì zhǔnshí zài jiǔ diǎn kāishǐ.', 'The meeting starts on time at nine.'],
  ['请大家准时参加这次活动。', 'Qǐng dàjiā zhǔnshí cānjiā zhè cì huódòng.', 'Please attend this event on time.'],
  ['他从来不迟到，总是很准时。', 'Tā cónglái bù chídào, zǒngshì hěn zhǔnshí.', 'He is never late; he is always very punctual.'],
];

j['按时'] = [
  ['请按时把作业交上来。', 'Qǐng ànshí bǎ zuòyè jiāo shànglái.', 'Please hand in your homework on time.'],
  ['他每天都按时吃药。', 'Tā měitiān dōu ànshí chī yào.', 'He takes his medicine on time every day.'],
  ['你如果按时出发，就不会迟到。', 'Nǐ rúguǒ ànshí chūfā, jiù bú huì chídào.', 'If you leave on time, you will not be late.'],
  ['这次会议一定要按时开始。', 'Zhè cì huìyì yídìng yào ànshí kāishǐ.', 'This meeting must start on time.'],
];

j['明明'] = [
  ['他明明知道答案，却不说出来。', 'Tā míngmíng zhīdào dá’àn, què bù shuō chūlái.', 'He clearly knows the answer, yet he will not say it.'],
  ['我明明把钥匙放在桌子上了。', 'Wǒ míngmíng bǎ yàoshi fàng zài zhuōzi shàng le.', 'I clearly put the keys on the table.'],
  ['他们明明准备好了，却还是迟到了。', 'Tāmen míngmíng zhǔnbèi hǎo le, què háishi chídào le.', 'They were clearly ready, but they were still late.'],
  ['这件事明明不难，你为什么不做呢？', 'Zhè jiàn shì míngmíng bù nán, nǐ wèishénme bú zuò ne?', 'This is clearly not difficult, why will you not do it?'],
];

j['正好'] = [
  ['我到的时候，他正好要走。', 'Wǒ dào de shíhou, tā zhènghǎo yào zǒu.', 'When I arrived, he was just about to leave.'],
  ['这件衣服正好适合你。', 'Zhè jiàn yīfu zhènghǎo shìhé nǐ.', 'This piece of clothing is just right for you.'],
  ['太好了，你来得正好！', 'Tài hǎo le, nǐ lái de zhènghǎo!', 'Great, you came just at the right time!'],
  ['我们出发的时间正好。', 'Wǒmen chūfā de shíjiān zhènghǎo.', 'The time we left was just right.'],
];

j['恐怕'] = [
  ['天这么黑，恐怕要下雨了。', 'Tiān zhème hēi, kǒngpà yào xiàyǔ le.', 'It is so dark; I am afraid it is going to rain.'],
  ['这件事恐怕不太容易。', 'Zhè jiàn shì kǒngpà bú tài róngyì.', 'I am afraid this matter is not so easy.'],
  ['他恐怕来不了了。', 'Tā kǒngpà lái bù liǎo le.', 'I am afraid he will not be able to come.'],
  ['这个时间，商店恐怕已经关门了。', 'Zhège shíjiān, shāngdiàn kǒngpà yǐjīng guānmén le.', 'At this time, I am afraid the shop has already closed.'],
];

j['究竟'] = [
  ['你究竟想去哪里？', 'Nǐ jiūjìng xiǎng qù nǎlǐ?', 'Where exactly do you want to go?'],
  ['这件事究竟是谁做的？', 'Zhè jiàn shì jiūjìng shì shéi zuò de?', 'Who on earth did this?'],
  ['他究竟什么时候回来，没人知道。', 'Tā jiūjìng shénme shíhou huílái, méi rén zhīdào.', 'No one knows exactly when he will come back.'],
  ['我们究竟该怎么办呢？', 'Wǒmen jiūjìng gāi zěnme bàn ne?', 'What on earth should we do?'],
];

j['到底'] = [
  ['你到底去哪儿了？', 'Nǐ dàodǐ qù nǎr le?', 'Where on earth did you go?'],
  ['这件事到底是怎么回事？', 'Zhè jiàn shì dàodǐ shì zěnme huí shì?', 'What on earth is going on with this?'],
  ['他到底什么时候来，你能告诉我吗？', 'Tā dàodǐ shénme shíhou lái, nǐ néng gàosu wǒ ma?', 'Can you tell me exactly when he will come?'],
  ['这到底是谁的主意？', 'Zhè dàodǐ shì shéi de zhǔyi?', 'Whose idea on earth was this?'],
];

fs.writeFileSync('_curated_function_words.json', JSON.stringify(j, null, 2));
console.log('curated keys', Object.keys(j).length);
