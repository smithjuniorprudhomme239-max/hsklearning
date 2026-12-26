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
  { zh: (w) => `请记住“${w}”这个词。`, py: (p) => `Qǐng jìzhù “${p}” zhège cí.`, en: (m) => `Please remember the word “${m}”.` },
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
  { zh: (w) => `我们应该学会${w}。`, py: (p) => `Wǒmen yīnggāi xuéhuì ${p}.`, en: (m) => `We should learn to ${m}.` },
  { zh: (w) => `他每天都认真地${w}。`, py: (p) => `Tā měitiān dōu rènzhēn de ${p}.`, en: (m) => `He seriously ${m} every day.` },
  { zh: (w) => `请你马上开始${w}吧。`, py: (p) => `Qǐng nǐ mǎshàng kāishǐ ${p} ba.`, en: (m) => `Please start to ${m} right away.` },
  { zh: (w) => `你以前试过${w}吗？`, py: (p) => `Nǐ yǐqián shì guo ${p} ma?`, en: (m) => `Have you ever tried to ${m} before?` },
  { zh: (w) => `她正在努力${w}。`, py: (p) => `Tā zhèngzài nǔlì ${p}.`, en: (m) => `She is working hard to ${m}.` },
  { zh: (w) => `别忘了今天要${w}。`, py: (p) => `Bié wàng le jīntiān yào ${p}.`, en: (m) => `Do not forget to ${m} today.` },
  { zh: (w) => `大家都希望能够${w}。`, py: (p) => `Dàjiā dōu xīwàng nénggòu ${p}.`, en: (m) => `Everyone hopes to be able to ${m}.` },
  { zh: (w) => `我不知道应该怎么${w}。`, py: (p) => `Wǒ bù zhīdào yīnggāi zěnme ${p}.`, en: (m) => `I do not know how to ${m}.` },
  { zh: (w) => `老师鼓励我们多${w}。`, py: (p) => `Lǎoshī gǔlì wǒmen duō ${p}.`, en: (m) => `The teacher encourages us to ${m} more.` },
  { zh: (w) => `周末有空的时候，我会${w}。`, py: (p) => `Zhōumò yǒu kòng de shíhou, wǒ huì ${p}.`, en: (m) => `When I am free on weekends, I will ${m}.` },
  { zh: (w) => `他花了一个小时才${w}。`, py: (p) => `Tā huā le yígè xiǎoshí cái ${p}.`, en: (m) => `He spent an hour before he ${m}.` },
  { zh: (w) => `你觉得现在${w}合适吗？`, py: (p) => `Nǐ juéde xiànzài ${p} héshì ma?`, en: (m) => `Do you think it is suitable to ${m} now?` },
  { zh: (w) => `为了做好这件事，我们要先${w}。`, py: (p) => `Wèile zuò hǎo zhè jiàn shì, wǒmen yào xiān ${p}.`, en: (m) => `To do this well, we should first ${m}.` },
  { zh: (w) => `我们终于有机会${w}了。`, py: (p) => `Wǒmen zhōngyú yǒu jīhuì ${p} le.`, en: (m) => `We finally have a chance to ${m}.` },
  { zh: (w) => `在这个时候，不要随便${w}。`, py: (p) => `Zài zhège shíhou, búyào suíbiàn ${p}.`, en: (m) => `At this time, do not casually ${m}.` },
  { zh: (w) => `妈妈提醒我记得${w}。`, py: (p) => `Māma tíxǐng wǒ jìde ${p}.`, en: (m) => `Mom reminded me to remember to ${m}.` },
  { zh: (w) => `只要坚持${w}，就一定会有进步。`, py: (p) => `Zhǐyào jiānchí ${p}, jiù yídìng huì yǒu jìnbù.`, en: (m) => `As long as you keep ${m}, you will definitely make progress.` },
  { zh: (w) => `如果天气好，我们就去${w}。`, py: (p) => `Rúguǒ tiānqì hǎo, wǒmen jiù qù ${p}.`, en: (m) => `If the weather is good, we will go ${m}.` },
  { zh: (w) => `他从小就喜欢${w}。`, py: (p) => `Tā cóngxiǎo jiù xǐhuan ${p}.`, en: (m) => `He has liked to ${m} since childhood.` },
  { zh: (w) => `这件事你一定要${w}。`, py: (p) => `Zhè jiàn shì nǐ yídìng yào ${p}.`, en: (m) => `You must definitely ${m} this matter.` },
];

const ADJ_FRAMES: SentenceFrame[] = [
  { zh: (w) => `我觉得这件事很${w}。`, py: (p) => `Wǒ juéde zhè jiàn shì hěn ${p}.`, en: (m) => `I think this matter is very ${m}.` },
  { zh: (w) => `今天的天气特别${w}。`, py: (p) => `Jīntiān de tiānqì tèbié ${p}.`, en: (m) => `Today's weather is especially ${m}.` },
  { zh: (w) => `这个办法其实很${w}。`, py: (p) => `Zhège bànfǎ qíshí hěn ${p}.`, en: (m) => `This method is actually quite ${m}.` },
  { zh: (w) => `结果比我们想的更${w}。`, py: (p) => `Jiéguǒ bǐ wǒmen xiǎng de gèng ${p}.`, en: (m) => `The result is more ${m} than we expected.` },
  { zh: (w) => `请不要觉得这太${w}。`, py: (p) => `Qǐng búyào juéde zhè tài ${p}.`, en: (m) => `Please don't think this is too ${m}.` },
  { zh: (w) => `这个地方越来越${w}了。`, py: (p) => `Zhège dìfang yuèláiyuè ${p} le.`, en: (m) => `This place is getting more and more ${m}.` },
  { zh: (w) => `大家都认为这个建议很${w}。`, py: (p) => `Dàjiā dōu rènwéi zhège jiànyì hěn ${p}.`, en: (m) => `Everyone thinks this suggestion is very ${m}.` },
  { zh: (w) => `虽然有点${w}，但是我很喜欢。`, py: (p) => `Suīrán yǒudiǎn ${p}, dànshì wǒ hěn xǐhuan.`, en: (m) => `Although it's a bit ${m}, I like it very much.` },
  { zh: (w) => `这个问题并不像看上去那么${w}。`, py: (p) => `Zhège wèntí bìng bù xiàng kàn shàngqù nàme ${p}.`, en: (m) => `This problem is not as ${m} as it looks.` },
  { zh: (w) => `如果能更${w}一点就更好了。`, py: (p) => `Rúguǒ néng gèng ${p} yìdiǎn jiù gèng hǎo le.`, en: (m) => `It would be even better if it were a bit more ${m}.` },
  { zh: (w) => `他们说这样${w}的变化让人吃惊。`, py: (p) => `Tāmen shuō zhèyàng ${p} de biànhuà ràng rén chījīng.`, en: (m) => `They said such a ${m} change is surprising.` },
  { zh: (w) => `我觉得这里一点儿也不${w}。`, py: (p) => `Wǒ juéde zhèlǐ yìdiǎnr yě bù ${p}.`, en: (m) => `I don't think it's ${m} here at all.` },
  { zh: (w) => `老师说这次考试会比较${w}。`, py: (p) => `Lǎoshī shuō zhè cì kǎoshì huì bǐjiào ${p}.`, en: (m) => `The teacher said this exam will be relatively ${m}.` },
  { zh: (w) => `这种${w}的态度值得学习。`, py: (p) => `Zhè zhǒng ${p} de tàidù zhídé xuéxí.`, en: (m) => `This kind of ${m} attitude is worth learning from.` },
  { zh: (w) => `他的表现比去年更${w}了。`, py: (p) => `Tā de biǎoxiàn bǐ qùnián gèng ${p} le.`, en: (m) => `His performance is more ${m} than last year.` },
  { zh: (w) => `这道题对初学者来说比较${w}。`, py: (p) => `Zhè dào tí duì chūxuézhě lái shuō bǐjiào ${p}.`, en: (m) => `This question is relatively ${m} for beginners.` },
  { zh: (w) => `那家店的菜味道很${w}。`, py: (p) => `Nà jiā diàn de cài wèidào hěn ${p}.`, en: (m) => `That restaurant’s food tastes very ${m}.` },
  { zh: (w) => `这件事情做得很${w}，大家都很满意。`, py: (p) => `Zhè jiàn shìqing zuò de hěn ${p}, dàjiā dōu hěn mǎnyì.`, en: (m) => `This matter was done very ${m}, and everyone is satisfied.` },
  { zh: (w) => `在这件事上，他一向很${w}。`, py: (p) => `Zài zhè jiàn shì shàng, tā yíxiàng hěn ${p}.`, en: (m) => `On this matter, he has always been very ${m}.` },
  { zh: (w) => `我们得想办法让情况变得不那么${w}。`, py: (p) => `Wǒmen děi xiǎng bànfǎ ràng qíngkuàng biàn de bú nàme ${p}.`, en: (m) => `We have to find a way to make the situation less ${m}.` },
];

const ADVERB_FRAMES: SentenceFrame[] = [
  { zh: (w) => `他${w}完成了今天的任务。`, py: (p) => `Tā ${p} wánchéng le jīntiān de rènwu.`, en: (m) => `He ${m} finished today's task.` },
  { zh: (w) => `请你${w}再检查一遍。`, py: (p) => `Qǐng nǐ ${p} zài jiǎnchá yíbiàn.`, en: (m) => `Please ${m} check it once more.` },
  { zh: (w) => `我们${w}需要你的帮助。`, py: (p) => `Wǒmen ${p} xūyào nǐ de bāngzhù.`, en: (m) => `We ${m} need your help.` },
  { zh: (w) => `他${w}说今天会来。`, py: (p) => `Tā ${p} shuō jīntiān huì lái.`, en: (m) => `He ${m} said he would come today.` },
  { zh: (w) => `这件事${w}让人放心。`, py: (p) => `Zhè jiàn shì ${p} ràng rén fàngxīn.`, en: (m) => `This matter ${m} makes people feel at ease.` },
  { zh: (w) => `你${w}说的我都同意。`, py: (p) => `Nǐ ${p} shuō de wǒ dōu tóngyì.`, en: (m) => `I agree with everything you ${m} said.` },
  { zh: (w) => `天气${w}在变化。`, py: (p) => `Tiānqì ${p} zài biànhuà.`, en: (m) => `The weather is ${m} changing.` },
  { zh: (w) => `她${w}帮助别人。`, py: (p) => `Tā ${p} bāngzhù biérén.`, en: (m) => `She ${m} helps others.` },
  { zh: (w) => `我们${w}要考虑到大家的意见。`, py: (p) => `Wǒmen ${p} yào kǎolǜ dào dàjiā de yìjiàn.`, en: (m) => `We ${m} need to consider everyone's opinions.` },
  { zh: (w) => `这本书${w}值得一读。`, py: (p) => `Zhè běn shū ${p} zhídé yìdú.`, en: (m) => `This book is ${m} worth reading.` },
  { zh: (w) => `他${w}在努力练习普通话。`, py: (p) => `Tā ${p} zài nǔlì liànxí Pǔtōnghuà.`, en: (m) => `He is ${m} working hard on practicing Mandarin.` },
  { zh: (w) => `我${w}觉得这个主意不错。`, py: (p) => `Wǒ ${p} juéde zhège zhǔyi bùcuò.`, en: (m) => `I ${m} think this idea is good.` },
  { zh: (w) => `这件事${w}要按时完成。`, py: (p) => `Zhè jiàn shì ${p} yào ànshí wánchéng.`, en: (m) => `This matter ${m} needs to be finished on time.` },
  { zh: (w) => `你${w}别忘了带伞。`, py: (p) => `Nǐ ${p} bié wàng le dài sǎn.`, en: (m) => `You ${m} don't forget to bring an umbrella.` },
  { zh: (w) => `他们${w}对这些变化很敏感。`, py: (p) => `Tāmen ${p} duì zhèxiē biànhuà hěn mǐngǎn.`, en: (m) => `They are ${m} very sensitive to these changes.` },
  { zh: (w) => `我们${w}讨论一下这个问题。`, py: (p) => `Wǒmen ${p} tǎolùn yíxià zhège wèntí.`, en: (m) => `We ${m} discuss this problem for a bit.` },
  { zh: (w) => `我${w}明白你的意思了。`, py: (p) => `Wǒ ${p} míngbai nǐ de yìsi le.`, en: (m) => `I ${m} understand what you mean.` },
  { zh: (w) => `他${w}还没到学校。`, py: (p) => `Tā ${p} hái méi dào xuéxiào.`, en: (m) => `He ${m} still hasn't arrived at school.` },
  { zh: (w) => `这个办法${w}能解决问题。`, py: (p) => `Zhège bànfǎ ${p} néng jiějué wèntí.`, en: (m) => `This method ${m} can solve the problem.` },
  { zh: (w) => `你${w}可以试一试。`, py: (p) => `Nǐ ${p} kěyǐ shì yí shì.`, en: (m) => `You ${m} can give it a try.` },
];

const CONJUNCTION_FRAMES: SentenceFrame[] = [
  { zh: (w) => `我想去，${w}今天要加班。`, py: (p) => `Wǒ xiǎng qù, ${p} jīntiān yào jiābān.`, en: (m) => `I want to go, ${m} I have to work overtime today.` },
  { zh: (w) => `他学习很努力，${w}成绩一直很好。`, py: (p) => `Tā xuéxí hěn nǔlì, ${p} chéngjì yìzhí hěn hǎo.`, en: (m) => `He studies hard, ${m} his grades are always good.` },
  { zh: (w) => `这家店不贵，${w}味道也不错。`, py: (p) => `Zhè jiā diàn bú guì, ${p} wèidào yě búcuò.`, en: (m) => `This shop isn't expensive, ${m} the food is good too.` },
  { zh: (w) => `我昨天去了，${w}他没来。`, py: (p) => `Wǒ zuótiān qù le, ${p} tā méi lái.`, en: (m) => `I went yesterday, ${m} he didn't come.` },
  { zh: (w) => `这件衣服很好看，${w}有点贵。`, py: (p) => `Zhè jiàn yīfu hěn hǎokàn, ${p} yǒudiǎn guì.`, en: (m) => `This piece of clothing looks nice, ${m} it's a bit expensive.` },
  { zh: (w) => `你可以坐地铁，${w}打车也很快。`, py: (p) => `Nǐ kěyǐ zuò dìtiě, ${p} dǎchē yě hěn kuài.`, en: (m) => `You can take the subway, ${m} taking a taxi is fast too.` },
  { zh: (w) => `这件事不简单，${w}我们必须认真对待。`, py: (p) => `Zhè jiàn shì bù jiǎndān, ${p} wǒmen bìxū rènzhēn duìdài.`, en: (m) => `This matter isn't simple, ${m} we must treat it seriously.` },
  { zh: (w) => `他很忙，${w}还是抽时间来看我们。`, py: (p) => `Tā hěn máng, ${p} háishi chōu shíjiān lái kàn wǒmen.`, en: (m) => `He is busy, ${m} he still made time to see us.` },
  { zh: (w) => `天气很冷，${w}我们还是决定出门。`, py: (p) => `Tiānqì hěn lěng, ${p} wǒmen háishi juédìng chūmén.`, en: (m) => `The weather is cold, ${m} we still decided to go out.` },
  { zh: (w) => `我早就想去了，${w}一直没有时间。`, py: (p) => `Wǒ zǎojiù xiǎng qù le, ${p} yìzhí méiyǒu shíjiān.`, en: (m) => `I've wanted to go for a long time, ${m} I never had time.` },
  { zh: (w) => `这不是我的书，${w}是他借给我的。`, py: (p) => `Zhè bú shì wǒ de shū, ${p} shì tā jiè gěi wǒ de.`, en: (m) => `This isn't my book, ${m} he lent it to me.` },
  { zh: (w) => `他汉语说得很好，${w}写作还需要练习。`, py: (p) => `Tā Hànyǔ shuō de hěn hǎo, ${p} xiězuò hái xūyào liànxí.`, en: (m) => `His Chinese speaking is good, ${m} his writing still needs practice.` },
  { zh: (w) => `我们先吃饭，${w}一起看电影。`, py: (p) => `Wǒmen xiān chīfàn, ${p} yìqǐ kàn diànyǐng.`, en: (m) => `Let's eat first, ${m} watch a movie together.` },
  { zh: (w) => `这个问题很难，${w}我愿意试一试。`, py: (p) => `Zhège wèntí hěn nán, ${p} wǒ yuànyì shì yí shì.`, en: (m) => `This problem is hard, ${m} I'm willing to try.` },
  { zh: (w) => `他昨天很累，${w}还是坚持完成了工作。`, py: (p) => `Tā zuótiān hěn lèi, ${p} háishi jiānchí wánchéng le gōngzuò.`, en: (m) => `He was very tired yesterday, ${m} he still insisted on finishing the work.` },
  { zh: (w) => `这个地方风景很美，${w}游客不多。`, py: (p) => `Zhège dìfang fēngjǐng hěn měi, ${p} yóukè bù duō.`, en: (m) => `This place has beautiful scenery, ${m} there aren't many tourists.` },
  { zh: (w) => `我想买这个，${w}钱不够了。`, py: (p) => `Wǒ xiǎng mǎi zhège, ${p} qián bù gòu le.`, en: (m) => `I want to buy this, ${m} I don't have enough money.` },
  { zh: (w) => `我们约好了，${w}他突然来不了。`, py: (p) => `Wǒmen yuē hǎo le, ${p} tā tūrán lái bù liǎo.`, en: (m) => `We made plans, ${m} he suddenly couldn't come.` },
  { zh: (w) => `他年纪不大，${w}经验很丰富。`, py: (p) => `Tā niánjì bú dà, ${p} jīngyàn hěn fēngfù.`, en: (m) => `He isn't old, ${m} he has rich experience.` },
  { zh: (w) => `你先休息一下，${w}我们再说。`, py: (p) => `Nǐ xiān xiūxi yíxià, ${p} wǒmen zài shuō.`, en: (m) => `Rest for a bit first, ${m} then we'll talk.` },
];

const PREPOSITION_FRAMES: SentenceFrame[] = [
  { zh: (w) => `${w}老师的安排，我们提前完成了作业。`, py: (p) => `${p} lǎoshī de ānpái, wǒmen tíqián wánchéng le zuòyè.`, en: (m) => `${m} the teacher's arrangement, we finished our homework early.` },
  { zh: (w) => `${w}这次活动，我们学到了很多东西。`, py: (p) => `${p} zhè cì huódòng, wǒmen xué dào le hěn duō dōngxi.`, en: (m) => `${m} this activity, we learned a lot.` },
  { zh: (w) => `${w}他的努力，成绩提高得很快。`, py: (p) => `${p} tā de nǔlì, chéngjì tígāo de hěn kuài.`, en: (m) => `${m} his hard work, his grades improved quickly.` },
  { zh: (w) => `${w}这个问题，我想听听你的意见。`, py: (p) => `${p} zhège wèntí, wǒ xiǎng tīngting nǐ de yìjiàn.`, en: (m) => `${m} this question, I'd like to hear your opinion.` },
  { zh: (w) => `${w}天气的变化，我们调整了计划。`, py: (p) => `${p} tiānqì de biànhuà, wǒmen tiáozhěng le jìhuà.`, en: (m) => `${m} the change in weather, we adjusted our plans.` },
  { zh: (w) => `${w}大家的建议，他把文章改了好几遍。`, py: (p) => `${p} dàjiā de jiànyì, tā bǎ wénzhāng gǎi le hǎo jǐ biàn.`, en: (m) => `${m} everyone's suggestions, he revised the article several times.` },
  { zh: (w) => `${w}朋友的关系，他变得更开朗了。`, py: (p) => `${p} péngyou de guānxi, tā biàn de gèng kāilǎng le.`, en: (m) => `${m} his relationships with friends, he became more cheerful.` },
  { zh: (w) => `${w}时间，我们决定明年再来。`, py: (p) => `${p} shíjiān, wǒmen juédìng míngnián zài lái.`, en: (m) => `${m} time, we decided to come again next year.` },
  { zh: (w) => `${w}你的支持，这件事才顺利完成。`, py: (p) => `${p} nǐ de zhīchí, zhè jiàn shì cái shùnlì wánchéng.`, en: (m) => `${m} your support, this matter was finally completed smoothly.` },
  { zh: (w) => `${w}自己的经验，他给大家提了不少建议。`, py: (p) => `${p} zìjǐ de jīngyàn, tā gěi dàjiā tí le bùshǎo jiànyì.`, en: (m) => `${m} his own experience, he gave everyone quite a few suggestions.` },
  { zh: (w) => `${w}母亲的意见，她把工作地点换到了北京。`, py: (p) => `${p} mǔqīn de yìjiàn, tā bǎ gōngzuò dìdiǎn huàn dào le Běijīng.`, en: (m) => `${m} his/her mother's opinion, the work location was changed to Beijing.` },
  { zh: (w) => `${w}这次考试，他准备得很充分。`, py: (p) => `${p} zhè cì kǎoshì, tā zhǔnbèi de hěn chōngfèn.`, en: (m) => `${m} this exam, he prepared very thoroughly.` },
  { zh: (w) => `${w}同事的帮助，新员工很快适应了工作。`, py: (p) => `${p} tóngshì de bāngzhù, xīn yuángōng hěn kuài shìyìng le gōngzuò.`, en: (m) => `${m} the colleagues' help, the new employee quickly adapted to the job.` },
  { zh: (w) => `${w}实际情况，我们应该换个办法。`, py: (p) => `${p} shíjì qíngkuàng, wǒmen yīnggāi huàn gè bànfǎ.`, en: (m) => `${m} the actual situation, we should change our approach.` },
  { zh: (w) => `${w}老师的提醒，我注意到了一个细节。`, py: (p) => `${p} lǎoshī de tíxǐng, wǒ zhùyì dào le yígè xìjié.`, en: (m) => `${m} the teacher's reminder, I noticed a detail.` },
  { zh: (w) => `${w}今天的安排，我们下午去参观博物馆。`, py: (p) => `${p} jīntiān de ānpái, wǒmen xiàwǔ qù cānguān bówùguǎn.`, en: (m) => `${m} today's arrangement, we will visit the museum in the afternoon.` },
  { zh: (w) => `${w}这个标准，他的作品还不够完美。`, py: (p) => `${p} zhège biāozhǔn, tā de zuòpǐn hái bú gòu wánměi.`, en: (m) => `${m} this standard, his work is still not perfect enough.` },
  { zh: (w) => `${w}大家的意见，我们重新安排了时间。`, py: (p) => `${p} dàjiā de yìjiàn, wǒmen chóngxīn ānpái le shíjiān.`, en: (m) => `${m} everyone's opinions, we re-arranged the time.` },
  { zh: (w) => `${w}这个原因，会议推迟到了下周一。`, py: (p) => `${p} zhège yuányīn, huìyì tuīchí dào le xià zhōuyī.`, en: (m) => `${m} this reason, the meeting was postponed to next Monday.` },
  { zh: (w) => `${w}这类情况，医生建议多休息。`, py: (p) => `${p} zhè lèi qíngkuàng, yīshēng jiànyì duō xiūxi.`, en: (m) => `${m} this kind of situation, the doctor advises getting more rest.` },
];

const CLASSIFIER_FRAMES: SentenceFrame[] = [
  { zh: (w) => `他买了三${w}。`, py: (p) => `Tā mǎi le sān ${p}.`, en: (m) => `He bought three ${m}.` },
  { zh: (w) => `这本书我看了两${w}。`, py: (p) => `Zhè běn shū wǒ kàn le liǎng ${p}.`, en: (m) => `I read this book two ${m}.` },
  { zh: (w) => `老师给我们布置了五${w}。`, py: (p) => `Lǎoshī gěi wǒmen bùzhì le wǔ ${p}.`, en: (m) => `The teacher assigned us five ${m}.` },
  { zh: (w) => `我们一共等了大约三${w}。`, py: (p) => `Wǒmen yígòng děng le dàyuē sān ${p}.`, en: (m) => `We waited about three ${m} in total.` },
  { zh: (w) => `这次旅行我一共花了三${w}。`, py: (p) => `Zhè cì lǚxíng wǒ yígòng huā le sān ${p}.`, en: (m) => `I spent three ${m} in total on this trip.` },
  { zh: (w) => `桌子上放着两${w}。`, py: (p) => `Zhuōzi shàng fàng zhe liǎng ${p}.`, en: (m) => `Two ${m} are placed on the table.` },
  { zh: (w) => `这个问题我们已经讨论了三${w}。`, py: (p) => `Zhège wèntí wǒmen yǐjīng tǎolùn le sān ${p}.`, en: (m) => `We have already discussed this problem three ${m}.` },
  { zh: (w) => `他们的收入比去年增加了一${w}。`, py: (p) => `Tāmen de shōurù bǐ qùnián zēngjiā le yí ${p}.`, en: (m) => `Their income increased by one ${m} compared to last year.` },
  { zh: (w) => `这些书一共分成了四${w}。`, py: (p) => `Zhèxiē shū yígòng fēnchéng le sì ${p}.`, en: (m) => `These books were divided into four ${m} in total.` },
  { zh: (w) => `我刚才只看了两${w}。`, py: (p) => `Wǒ gāngcái zhǐ kàn le liǎng ${p}.`, en: (m) => `I only watched two ${m} just now.` },
  { zh: (w) => `他从北京到上海一共坐了两${w}。`, py: (p) => `Tā cóng Běijīng dào Shànghǎi yígòng zuò le liǎng ${p}.`, en: (m) => `He took two ${m} in total from Beijing to Shanghai.` },
  { zh: (w) => `我每天坚持运动三${w}。`, py: (p) => `Wǒ měitiān jiānchí yùndòng sān ${p}.`, en: (m) => `I insist on exercising three ${m} every day.` },
  { zh: (w) => `这篇报告一共有十${w}。`, py: (p) => `Zhè piān bàogào yígòng yǒu shí ${p}.`, en: (m) => `This report has ten ${m} in total.` },
  { zh: (w) => `这一次我们少收了一${w}。`, py: (p) => `Zhè yí cì wǒmen shǎo shōu le yí ${p}.`, en: (m) => `We collected one ${m} less this time.` },
  { zh: (w) => `我听了这首歌上百${w}。`, py: (p) => `Wǒ tīng le zhè shǒu gē shàng bǎi ${p}.`, en: (m) => `I have listened to this song over a hundred ${m}.` },
  { zh: (w) => `今天我一共走了两${w}。`, py: (p) => `Jīntiān wǒ yígòng zǒu le liǎng ${p}.`, en: (m) => `I walked two ${m} in total today.` },
  { zh: (w) => `他们小组一共有八${w}。`, py: (p) => `Tāmen xiǎozǔ yígòng yǒu bā ${p}.`, en: (m) => `Their group has eight ${m} in total.` },
  { zh: (w) => `这只小猫一天要吃三${w}。`, py: (p) => `Zhè zhī xiǎomāo yì tiān yào chī sān ${p}.`, en: (m) => `This little cat eats three ${m} a day.` },
  { zh: (w) => `他从椅子上跳了两${w}。`, py: (p) => `Tā cóng yǐzi shàng tiào le liǎng ${p}.`, en: (m) => `He jumped two ${m} from the chair.` },
  { zh: (w) => `我每天要喝三${w}水。`, py: (p) => `Wǒ měitiān yào hē sān ${p} shuǐ.`, en: (m) => `I need to drink three ${m} of water every day.` },
];

const INTERJECTION_FRAMES: SentenceFrame[] = [
  { zh: (w) => `${w}，原来是你啊！`, py: (p) => `${p}, yuánlái shì nǐ a!`, en: (m) => `${m}, it's you!` },
  { zh: (w) => `${w}，我明白了。`, py: (p) => `${p}, wǒ míngbai le.`, en: (m) => `${m}, I understand now.` },
  { zh: (w) => `${w}，这个办法真不错！`, py: (p) => `${p}, zhège bànfǎ zhēn búcuò!`, en: (m) => `${m}, this method is really good!` },
  { zh: (w) => `${w}，你今天怎么这么早？`, py: (p) => `${p}, nǐ jīntiān zěnme zhème zǎo?`, en: (m) => `${m}, why are you so early today?` },
  { zh: (w) => `${w}，我们下次再聊吧。`, py: (p) => `${p}, wǒmen xià cì zài liáo ba.`, en: (m) => `${m}, let's talk again next time.` },
  { zh: (w) => `${w}，这件衣服太好看了！`, py: (p) => `${p}, zhè jiàn yīfu tài hǎokàn le!`, en: (m) => `${m}, this piece of clothing is so pretty!` },
  { zh: (w) => `${w}，真是让我吃惊。`, py: (p) => `${p}, zhēnshi ràng wǒ chījīng.`, en: (m) => `${m}, that really surprises me.` },
  { zh: (w) => `${w}，那就这样决定吧。`, py: (p) => `${p}, nà jiù zhèyàng juédìng ba.`, en: (m) => `${m}, let's decide it this way then.` },
  { zh: (w) => `${w}，你说得有道理。`, py: (p) => `${p}, nǐ shuō de yǒu dàolǐ.`, en: (m) => `${m}, what you said makes sense.` },
  { zh: (w) => `${w}，今天天气真好！`, py: (p) => `${p}, jīntiān tiānqì zhēn hǎo!`, en: (m) => `${m}, the weather is really nice today!` },
  { zh: (w) => `${w}，这件事交给我吧。`, py: (p) => `${p}, zhè jiàn shì jiāo gěi wǒ ba.`, en: (m) => `${m}, leave this matter to me.` },
  { zh: (w) => `${w}，时间过得真快。`, py: (p) => `${p}, shíjiān guò de zhēn kuài.`, en: (m) => `${m}, time passes so fast.` },
  { zh: (w) => `${w}，我差点儿忘了。`, py: (p) => `${p}, wǒ chàdiǎnr wàng le.`, en: (m) => `${m}, I almost forgot.` },
  { zh: (w) => `${w}，这样也挺好的。`, py: (p) => `${p}, zhèyàng yě tǐng hǎo de.`, en: (m) => `${m}, this is fine too.` },
  { zh: (w) => `${w}，你慢慢来，别着急。`, py: (p) => `${p}, nǐ mànmàn lái, bié zháojí.`, en: (m) => `${m}, take your time, don't rush.` },
  { zh: (w) => `${w}，没想到会这么顺利。`, py: (p) => `${p}, méi xiǎngdào huì zhème shùnlì.`, en: (m) => `${m}, I didn't expect it would go so smoothly.` },
  { zh: (w) => `${w}，原来是这么回事。`, py: (p) => `${p}, yuánlái shì zhème huí shì.`, en: (m) => `${m}, so that's how it is.` },
  { zh: (w) => `${w}，我可真没想到。`, py: (p) => `${p}, wǒ kě zhēn méi xiǎngdào.`, en: (m) => `${m}, I really didn't expect that.` },
  { zh: (w) => `${w}，我们马上出发吧。`, py: (p) => `${p}, wǒmen mǎshàng chūfā ba.`, en: (m) => `${m}, let's set off right away.` },
  { zh: (w) => `${w}，这真是一个好消息！`, py: (p) => `${p}, zhè zhēnshi yígè hǎo xiāoxi!`, en: (m) => `${m}, this is really good news!` },
];

const GENERAL_FRAMES: SentenceFrame[] = [
  { zh: (w) => `我们可以用“${w}”来造一个句子。`, py: (p) => `Wǒmen kěyǐ yòng “${p}” lái zào yígè jùzi.`, en: (m) => `We can use “${m}” to make a sentence.` },
  { zh: (w) => `在中文里，“${w}”很常用。`, py: (p) => `Zài Zhōngwén lǐ, “${p}” hěn chángyòng.`, en: (m) => `In Chinese, “${m}” is very commonly used.` },
  { zh: (w) => `你听懂“${w}”怎么用了吗？`, py: (p) => `Nǐ tīng dǒng “${p}” zěnme yòng le ma?`, en: (m) => `Did you understand how to use “${m}”?` },
  { zh: (w) => `请大声朗读“${w}”这个词。`, py: (p) => `Qǐng dàshēng lǎngdú “${p}” zhège cí.`, en: (m) => `Please read the word “${m}” aloud.` },
  { zh: (w) => `老师要求我们掌握“${w}”。`, py: (p) => `Lǎoshī yāoqiú wǒmen zhǎngwò “${p}”.`, en: (m) => `The teacher asked us to master “${m}”.` },
  { zh: (w) => `练习写作的时候可以加上“${w}”。`, py: (p) => `Liànxí xiězuò de shíhou kěyǐ jiāshàng “${p}”.`, en: (m) => `You can add “${m}” when practicing writing.` },
  { zh: (w) => `这个词“${w}”出现在 HSK 4 级里。`, py: (p) => `Zhège cí “${p}” chūxiàn zài HSK sì jí lǐ.`, en: (m) => `The word “${m}” appears in HSK Level 4.` },
  { zh: (w) => `多听几次，就会熟悉“${w}”。`, py: (p) => `Duō tīng jǐ cì, jiù huì shúxī “${p}”.`, en: (m) => `Listen a few more times and you'll get familiar with “${m}”.` },
  { zh: (w) => `昨天复习时我又看到了“${w}”。`, py: (p) => `Zuótiān fùxí shí wǒ yòu kàndào le “${p}”.`, en: (m) => `When reviewing yesterday I saw “${m}” again.` },
  { zh: (w) => `你能解释一下“${w}”的意思吗？`, py: (p) => `Nǐ néng jiěshì yíxià “${p}” de yìsi ma?`, en: (m) => `Can you explain the meaning of “${m}”?` },
];

/**
 * Curated sentences for function words and other irregular HSK 4 entries that
 * cannot be handled well by the generic sentence frames (adverbs, conjunctions,
 * prepositions, measure words, particles, etc.). These sentences are written to
 * match the word's real grammatical pattern and are shown with `curated: true`.
 */
const FUNCTION_WORD_SENTENCES: Record<string, Array<[string, string, string]>> = {
  "并": [["他不仅学习好，而且还很会运动。","Tā bùjǐn xuéxí hǎo, érqiě hái hěn huì yùndòng.","He not only studies well, but also is good at sports."],["我并不同意他的看法。","Wǒ bìng bù tóngyì tā de kànfǎ.","I do not agree with his view at all."],["他已经道歉了，并保证以后不会再迟到。","Tā yǐjīng dàoqiàn le, bìng bǎozhèng yǐhòu bú huì zài chídào.","He has apologized and promised not to be late again."],["这两个问题并没有解决。","Zhè liǎng gè wèntí bìng méiyǒu jiějué.","These two problems were not solved at all."]],
  "不仅": [["他不仅会说中文，还会说英语。","Tā bùjǐn huì shuō Zhōngwén, hái huì shuō Yīngyǔ.","He not only speaks Chinese, but also English."],["这地方不仅风景美，而且游客也不多。","Zhè dìfang bùjǐn fēngjǐng měi, érqiě yóukè yě bù duō.","This place not only has beautiful scenery, but also few tourists."],["他不仅学习努力，还经常帮助同学。","Tā bùjǐn xuéxí nǔlì, hái jīngcháng bāngzhù tóngxué.","He not only studies hard, but also often helps classmates."],["不仅孩子喜欢，大人也觉得很开心。","Bùjǐn háizi xǐhuan, dàrén yě juéde hěn kāixīn.","Not only children like it, adults also feel happy about it."]],
  "不光": [["不光他一个人，我们大家都想去。","Bùguāng tā yígè rén, wǒmen dàjiā dōu xiǎng qù.","Not only he, but all of us want to go."],["不光要努力工作，还要记得休息。","Bùguāng yào nǔlì gōngzuò, hái yào jìde xiūxi.","You should not only work hard, but also remember to rest."],["不光这条街，整个城市都变得很干净。","Bùguāng zhè tiáo jiē, zhěnggè chéngshì dōu biàn de hěn gānjìng.","Not only this street, but the whole city has become very clean."],["他不光学中文学得好，数学也很好。","Tā bùguāng xué Zhōngwén xué de hǎo, shùxué yě hěn hǎo.","He not only learns Chinese well, but also is good at math."]],
  "尽管": [["尽管天气不好，他还是坚持去跑步了。","Jǐnguǎn tiānqì bù hǎo, tā háishi jiānchí qù pǎobù le.","Although the weather was bad, he still insisted on going running."],["尽管工作很忙，他还是每天都打电话回家。","Jǐnguǎn gōngzuò hěn máng, tā háishi měitiān dōu dǎ diànhuà huí jiā.","Although he is very busy with work, he still calls home every day."],["尽管失败了多次，他还是没有放弃。","Jǐnguǎn shībài le duō cì, tā háishi méiyǒu fàngqì.","Although he failed many times, he still didn't give up."],["尽管我们认识不久，但是聊得很开心。","Jǐnguǎn wǒmen rènshi bù jiǔ, dànshì liáo de hěn kāixīn.","Although we haven't known each other long, we had a happy chat."]],
  "即使": [["即使下雨，我们也要去参加活动。","Jíshǐ xiàyǔ, wǒmen yě yào qù cānjiā huódòng.","Even if it rains, we still have to go to the activity."],["即使他说得再好，我也不会改变主意。","Jíshǐ tā shuō de zài hǎo, wǒ yě bú huì gǎibiàn zhǔyi.","Even if he speaks better, I won't change my mind."],["即使有很多困难，她也没有放弃。","Jíshǐ yǒu hěn duō kùnnan, tā yě méiyǒu fàngqì.","Even though there were many difficulties, she didn't give up."],["即使你不同意，我也要试一试。","Jíshǐ nǐ bù tóngyì, wǒ yě yào shì yí shì.","Even if you disagree, I still want to give it a try."]],
  "既然": [["既然你已经决定了，那就好好去做吧。","Jìrán nǐ yǐjīng juédìng le, nà jiù hǎohāo qù zuò ba.","Since you have already decided, just do it well."],["既然来了，就一起吃个饭吧。","Jìrán lái le, jiù yìqǐ chī gè fàn ba.","Since you're here, let's have a meal together."],["既然天气这么好，我们就出去走走吧。","Jìrán tiānqì zhème hǎo, wǒmen jiù chūqù zǒuzou ba.","Since the weather is so nice, let's go out for a walk."],["既然你已经答应了，就应该做到。","Jìrán nǐ yǐjīng dāying le, jiù yīnggāi zuò dào.","Since you have agreed, you should keep your word."]],
  "无论": [["无论多忙，他每天都抽出一点时间读书。","Wúlùn duō máng, tā měitiān dōu chōu chū yìdiǎn shíjiān dúshū.","No matter how busy, he spares a little time to read every day."],["无论结果怎么样，我们都应该尽力。","Wúlùn jiéguǒ zěnmeyàng, wǒmen dōu yīnggāi jìnlì.","No matter what the result is, we should do our best."],["无论天气如何，比赛都会按时开始。","Wúlùn tiānqì rúhé, bǐsài dōu huì ànshí kāishǐ.","No matter what the weather is like, the match will start on time."],["无论遇到什么困难，她都不会轻易放弃。","Wúlùn yùdào shénme kùnnan, tā dōu bú huì qīngyì fàngqì.","No matter what difficulties she meets, she won't give up easily."]],
  "不管": [["不管多累，他都要把当天的活儿做完。","Bùguǎn duō lèi, tā dōu yào bǎ dāngtiān de huór zuò wán.","No matter how tired, he has to finish the day's work."],["不管你去不去，我都会去。","Bùguǎn nǐ qù bú qù, wǒ dōu huì qù.","Whether you go or not, I'll go."],["不管事情多难，他都愿意试一试。","Bùguǎn shìqing duō nán, tā dōu yuànyì shì yí shì.","No matter how difficult it is, he's willing to try."],["不管别人怎么说，他都有自己的想法。","Bùguǎn biérén zěnme shuō, tā dōu yǒu zìjǐ de xiǎngfǎ.","No matter what others say, he has his own ideas."]],
  "此外": [["此外，我们还需要准备一些资料。","Cǐwài, wǒmen hái xūyào zhǔnbèi yìxiē zīliào.","Besides, we still need to prepare some materials."],["这次活动免费参加，此外还有小礼物送。","Zhè cì huódòng miǎnfèi cānjiā, cǐwài hái yǒu xiǎo lǐwù sòng.","This activity is free, and besides, there are small gifts."],["此外，大家还需要注意安全问题。","Cǐwài, dàjiā hái xūyào zhùyì ānquán wèntí.","Besides, everyone also needs to pay attention to safety."],["此外，我们还要确认一下开会的地点。","Cǐwài, wǒmen hái yào quèrèn yíxià kāihuì de dìdiǎn.","Besides, we also need to confirm the meeting location."]],
  "然而": [["他准备得很充分，然而结果还是让人失望。","Tā zhǔnbèi de hěn chōngfèn, rán'ér jiéguǒ háishi ràng rén shīwàng.","He prepared very thoroughly, however the result was still disappointing."],["天气很冷，然而他还是坚持去跑步了。","Tiānqì hěn lěng, rán'ér tā háishi jiānchí qù pǎobù le.","The weather was very cold, however he still insisted on going running."],["问题看起来很简单，然而实际并不容易。","Wèntí kàn qǐlái hěn jiǎndān, rán'ér shíjì bìng bù róngyì.","The problem looks simple, however it's actually not easy."],["我打电话给他，然而他一直没接。","Wǒ dǎ diànhuà gěi tā, rán'ér tā yìzhí méi jiē.","I called him, however he never answered."]],
  "因此": [["今天下雨，因此活动改到了明天。","Jīntiān xiàyǔ, yīncǐ huódòng gǎi dào le míngtiān.","It's raining today, therefore the activity was changed to tomorrow."],["他工作认真，因此大家都信任他。","Tā gōngzuò rènzhēn, yīncǐ dàjiā dōu xìnrèn tā.","He works seriously, therefore everyone trusts him."],["这题太难了，因此我请教了老师。","Zhè tí tài nán le, yīncǐ wǒ qǐngjiào le lǎoshī.","This question was too hard, therefore I asked the teacher."],["他没有经验，因此做得不够好。","Tā méiyǒu jīngyàn, yīncǐ zuò de bú gòu hǎo.","He has no experience, therefore he didn't do it well enough."]],
  "于是": [["他饿了，于是去厨房做了一碗面。","Tā è le, yúshì qù chúfáng zuò le yì wǎn miàn.","He was hungry, so he went to the kitchen and made a bowl of noodles."],["我们等了很久，于是他先去买了水。","Wǒmen děng le hěn jiǔ, yúshì tā xiān qù mǎi le shuǐ.","We waited a long time, so he went to buy water first."],["他发现忘了带钥匙，于是打电话给室友。","Tā fāxiàn wàng le dài yàoshi, yúshì dǎ diànhuà gěi shìyǒu.","He realized he forgot his keys, so he called his roommate."],["大家都不懂这个问题，于是请老师来讲解。","Dàjiā dōu bù dǒng zhège wèntí, yúshì qǐng lǎoshī lái jiǎngjiě.","No one understood the question, so we asked the teacher to explain."]],
  "否则": [["快一点儿，否则我们会迟到。","Kuài yìdiǎnr, fǒuzé wǒmen huì chídào.","Hurry up, otherwise we'll be late."],["你要认真复习，否则考试会不及格。","Nǐ yào rènzhēn fùxí, fǒuzé kǎoshì huì bù jígé.","You should review carefully, otherwise you'll fail the exam."],["记得多穿衣服，否则容易感冒。","Jìde duō chuān yīfu, fǒuzé róngyì gǎnmào.","Remember to wear more clothes, otherwise it's easy to catch a cold."],["你必须按时交作业，否则老师会批评你。","Nǐ bìxū ànshí jiāo zuòyè, fǒuzé lǎoshī huì pīpíng nǐ.","You must hand in your homework on time, otherwise the teacher will criticize you."]],
  "甚至": [["他太饿了，甚至吃了三碗米饭。","Tā tài è le, shènzhì chī le sān wǎn mǐfàn.","He was so hungry that he even ate three bowls of rice."],["这件事情太难了，甚至连老师都做不出来。","Zhè jiàn shìqing tài nán le, shènzhì lián lǎoshī dōu zuò bù chūlái.","This problem is so hard that even the teacher can't solve it."],["他忙得甚至没时间吃饭。","Tā máng de shènzhì méi shíjiān chīfàn.","He was so busy that he even had no time to eat."],["他甚至不记得昨天说过什么。","Tā shènzhì bú jìde zuótiān shuō guo shénme.","He even doesn't remember what he said yesterday."]],
  "另外": [["另外，我还要提醒大家一件事。","Lìngwài, wǒ hái yào tíxǐng dàjiā yí jiàn shì.","In addition, I also want to remind everyone of something."],["这份文件请另外保存一份。","Zhè fèn wénjiàn qǐng lìngwài bǎocún yí fèn.","Please save an additional copy of this document."],["另外两个人还没到，我们先等一会儿吧。","Lìngwài liǎng gè rén hái méi dào, wǒmen xiān děng yíhuìr ba.","The other two people haven't arrived; let's wait a bit first."],["除了这些，另外还有什么需要吗？","Chúle zhèxiē, lìngwài hái yǒu shénme xūyào ma?","Besides these, is there anything else you need?"]],
  "反而": [["他不但没有生气，反而笑了。","Tā búdàn méiyǒu shēngqì, fǎn'ér xiào le.","Instead of getting angry, he actually laughed."],["吃了这个药，他的病反而更严重了。","Chī le zhège yào, tā de bìng fǎn'ér gèng yánzhòng le.","After taking this medicine, his illness actually got worse."],["我帮他，他反而怪我。","Wǒ bāng tā, tā fǎn'ér guài wǒ.","I helped him, but he blamed me instead."],["天气一暖，反而让人容易犯困。","Tiānqì yì nuǎn, fǎn'ér ràng rén róngyì fànkùn.","When the weather warms up, it actually makes people sleepy."]],
  "同时": [["他同时学三种语言，真了不起。","Tā tóngshí xué sān zhǒng yǔyán, zhēn liǎobuqǐ.","He studies three languages at the same time — amazing."],["请大家同时注意安全和效率。","Qǐng dàjiā tóngshí zhùyì ānquán hé xiàolǜ.","Please pay attention to both safety and efficiency at the same time."],["他同时在两个地方工作。","Tā tóngshí zài liǎng gè dìfang gōngzuò.","He works in two places at the same time."],["我们部门要同时完成两项任务。","Wǒmen bùmén yào tóngshí wánchéng liǎng xiàng rènwu.","Our department has to complete two tasks at the same time."]],
  "再说": [["这件事以后再说吧，今天先休息。","Zhè jiàn shì yǐhòu zài shuō ba, jīntiān xiān xiūxi.","Let's talk about this later; let's rest today first."],["这样不好，再说我们也没时间。","Zhèyàng bù hǎo, zàishuō wǒmen yě méi shíjiān.","This is not good, and besides, we don't have time."],["你先别着急，我们再说。","Nǐ xiān bié zháojí, wǒmen zài shuō.","Don't worry first; we'll talk later."],["天气这么冷，再说路也不近，改天再去吧。","Tiānqì zhème lěng, zàishuō lù yě bù jìn, gǎitiān zài qù ba.","It's so cold, and besides the road is not short; let's go another day."]],
  "结果": [["我们等了很久，结果他没来。","Wǒmen děng le hěn jiǔ, jiéguǒ tā méi lái.","We waited a long time, but as it turns out, he didn't come."],["他准备得很充分，结果考试还是没考好。","Tā zhǔnbèi de hěn chōngfèn, jiéguǒ kǎoshì háishi méi kǎo hǎo.","He prepared thoroughly, but the result was he still did badly on the exam."],["大家都觉得会下雨，结果出了大太阳。","Dàjiā dōu juéde huì xiàyǔ, jiéguǒ chū le dà tàiyáng.","Everyone thought it would rain, but it turned out to be very sunny."],["他努力了很久，结果终于成功了。","Tā nǔlì le hěn jiǔ, jiéguǒ zhōngyú chénggōng le.","He worked hard for a long time, and in the end he finally succeeded."]],
  "对于": [["对于这个问题，我想听听你的想法。","Duìyú zhège wèntí, wǒ xiǎng tīngting nǐ de xiǎngfǎ.","Regarding this question, I'd like to hear your thoughts."],["对于学生来说，好的学习方法很重要。","Duìyú xuésheng lái shuō, hǎo de xuéxí fāngfǎ hěn zhòngyào.","For students, a good study method is very important."],["对于这个决定，大家有不同的意见。","Duìyú zhège juédìng, dàjiā yǒu bùtóng de yìjiàn.","Regarding this decision, everyone has different opinions."],["对于这件事，他已经解释得很清楚了。","Duìyú zhè jiàn shì, tā yǐjīng jiěshì de hěn qīngchu le.","Regarding this matter, he has already explained it very clearly."]],
  "关于": [["关于这个问题，我们需要再讨论一下。","Guānyú zhège wèntí, wǒmen xūyào zài tǎolùn yíxià.","About this question, we need to discuss it a bit more."],["这本书是关于中国历史的。","Zhè běn shū shì guānyú Zhōngguó lìshǐ de.","This book is about Chinese history."],["关于他的计划，我一点儿也不知道。","Guānyú tā de jìhuà, wǒ yìdiǎnr yě bù zhīdào.","About his plan, I know nothing at all."],["关于这次旅行的安排，老师已经通知大家了。","Guānyú zhè cì lǚxíng de ānpái, lǎoshī yǐjīng tōngzhī dàjiā le.","About the arrangements for this trip, the teacher has already notified everyone."]],
  "由于": [["由于天气原因，飞机晚点了两个小时。","Yóuyú tiānqì yuányīn, fēijī wǎndiǎn le liǎng gè xiǎoshí.","Due to weather, the flight was delayed by two hours."],["由于你及时帮忙，事情才顺利完成。","Yóuyú nǐ jíshí bāngmáng, shìqing cái shùnlì wánchéng.","Because of your timely help, the matter was completed smoothly."],["由于工作太忙，他已经很久没有回家。","Yóuyú gōngzuò tài máng, tā yǐjīng hěn jiǔ méiyǒu huí jiā.","Because work is too busy, he hasn't been home for a long time."],["由于大家的努力，这个项目非常成功。","Yóuyú dàjiā de nǔlì, zhège xiàngmù fēicháng chénggōng.","Thanks to everyone's efforts, this project was very successful."]],
  "随着": [["随着时间的推移，这件事慢慢被大家忘记了。","Suízhe shíjiān de tuīyí, zhè jiàn shì mànmàn bèi dàjiā wàngjì le.","As time passed, this matter was gradually forgotten by everyone."],["随着经济的发展，人们的生活越来越方便。","Suízhe jīngjì de fāzhǎn, rénmen de shēnghuó yuèláiyuè fāngbiàn.","With economic development, people's lives are getting more and more convenient."],["随着年龄的增长，他变得越来越懂事。","Suízhe niánlíng de zēngzhǎng, tā biàn de yuèláiyuè dǒngshì.","As he grows older, he becomes more and more sensible."],["随着音乐响起，大家都开始跳起舞来。","Suízhe yīnyuè xiǎng qǐ, dàjiā dōu kāishǐ tiào qǐ wǔ lái.","As the music started, everyone began to dance."]],
  "通过": [["通过这次交流，我们互相了解了很多。","Tōngguò zhè cì jiāoliú, wǒmen hùxiāng liǎojiě le hěn duō.","Through this exchange, we learned a lot about each other."],["通过老师的帮助，他顺利通过了考试。","Tōngguò lǎoshī de bāngzhù, tā shùnlì tōngguò le kǎoshì.","With the teacher's help, he passed the exam smoothly."],["他每天练习，很快就通过了口语测试。","Tā měitiān liànxí, hěn kuài jiù tōngguò le kǒuyǔ cèshì.","He practiced every day and soon passed the oral test."],["通过观察，他发现了一个有趣的现象。","Tōngguò guānchá, tā fāxiàn le yígè yǒuqù de xiànxiàng.","Through observation, he discovered an interesting phenomenon."]],
  "按照": [["按照计划，我们明天早上八点出发。","Ànzhào jìhuà, wǒmen míngtiān zǎoshang bā diǎn chūfā.","According to the plan, we set off at 8 a.m. tomorrow."],["按照老师的要求，这篇作文必须手写。","Ànzhào lǎoshī de yāoqiú, zhè piān zuòwén bìxū shǒuxiě.","According to the teacher's requirement, this essay must be handwritten."],["请按照顺序排队。","Qǐng ànzhào shùnxù páiduì.","Please line up in order."],["按照这个办法做，问题就能解决。","Ànzhào zhège bànfǎ zuò, wèntí jiù néng jiějué.","Do it according to this method and the problem will be solved."]],
  "当": [["当他走进教室的时候，大家都在鼓掌。","Dāng tā zǒu jìn jiàoshì de shíhou, dàjiā dōu zài gǔzhǎng.","When he walked into the classroom, everyone was clapping."],["当我有困难的时候，他总是来帮我。","Dāng wǒ yǒu kùnnan de shíhou, tā zǒngshì lái bāng wǒ.","When I have difficulties, he always comes to help me."],["当天气太热时，最好少出门。","Dāng tiānqì tài rè shí, zuìhǎo shǎo chūmén.","When the weather is too hot, it's best to go out less."],["当他回到家，饭已经做好了。","Dāng tā huí dào jiā, fàn yǐjīng zuò hǎo le.","When he got home, the meal was already ready."]],
  "等到": [["等到明天，我们就能知道结果了。","Děngdào míngtiān, wǒmen jiù néng zhīdào jiéguǒ le.","By tomorrow, we'll be able to know the result."],["等到他来了，我们才开始吃饭。","Děngdào tā lái le, wǒmen cái kāishǐ chīfàn.","We didn't start eating until he arrived."],["等到秋天，这里的树叶就会变黄。","Děngdào qiūtiān, zhèlǐ de shùyè jiù huì biàn huáng.","By autumn, the leaves here will turn yellow."],["等到下课，我们再一起去打球。","Děngdào xiàkè, wǒmen zài yìqǐ qù dǎqiú.","After class, let's go play ball together."]],
  "连": [["他忙得连饭都没吃。","Tā máng de lián fàn dōu méi chī.","He was so busy that he didn't even eat."],["这道题太难了，连老师都做不出来。","Zhè dào tí tài nán le, lián lǎoshī dōu zuò bù chūlái.","This question is so hard that even the teacher can't solve it."],["他连名字都不记得了。","Tā lián míngzi dōu bú jìde le.","He doesn't even remember the name."],["连小孩都知道这个道理。","Lián xiǎohái dōu zhīdào zhège dàolǐ.","Even a child knows this truth."]],
  "由": [["这次会议由王经理主持。","Zhè cì huìyì yóu Wáng jīnglǐ zhǔchí.","This meeting is hosted by Manager Wang."],["这个计划由她负责，我们配合她。","Zhège jìhuà yóu tā fùzé, wǒmen pèihé tā.","This plan is her responsibility; we'll support her."],["这本书由三个人一起完成。","Zhè běn shū yóu sān gè rén yìqǐ wánchéng.","This book was completed by three people together."],["问题由我们两个部门一起解决。","Wèntí yóu wǒmen liǎng gè bùmén yìqǐ jiějué.","The problem will be solved by our two departments together."]],
  "与": [["这个决定与大家的想法不太一样。","Zhège juédìng yǔ dàjiā de xiǎngfǎ bú tài yíyàng.","This decision is not quite the same as everyone's ideas."],["他每天与朋友一起运动。","Tā měitiān yǔ péngyou yìqǐ yùndòng.","He exercises with friends every day."],["北京与上海之间的距离有一千多公里。","Běijīng yǔ Shànghǎi zhījiān de jùlí yǒu yìqiān duō gōnglǐ.","The distance between Beijing and Shanghai is over a thousand kilometers."],["这个问题与我们每个人都有关。","Zhège wèntí yǔ wǒmen měi gè rén dōu yǒuguān.","This question concerns each of us."]],
  "作为": [["作为一名老师，他非常有耐心。","Zuòwéi yì míng lǎoshī, tā fēicháng yǒu nàixīn.","As a teacher, he is very patient."],["作为朋友，我应该提醒你。","Zuòwéi péngyou, wǒ yīnggāi tíxǐng nǐ.","As a friend, I should remind you."],["作为班长，他带头做了很多事。","Zuòwéi bānzhǎng, tā dàitóu zuò le hěn duō shì.","As class monitor, he took the lead in doing many things."],["把这件事作为重点来讨论。","Bǎ zhè jiàn shì zuòwéi zhòngdiǎn lái tǎolùn.","Let's take this matter as the key point to discuss."]],
  "将": [["下周我们将举行一次重要的会议。","Xià zhōu wǒmen jiāng jǔxíng yí cì zhòngyào de huìyì.","Next week we will hold an important meeting."],["他将在明年春天毕业。","Tā jiāng zài míngnián chūntiān bìyè.","He will graduate next spring."],["这份报告将要在周五之前完成。","Zhè fèn bàogào jiāng yào zài zhōuwǔ zhīqián wánchéng.","This report must be finished before Friday."],["老师将明天的活动安排告诉了大家。","Lǎoshī jiāng míngtiān de huódòng ānpái gàosu le dàjiā.","The teacher told everyone about tomorrow's activity arrangements."]],
  "趁": [["趁天气好，我们出去走走吧。","Chèn tiānqì hǎo, wǒmen chūqù zǒuzou ba.","While the weather is nice, let's go out for a walk."],["趁年轻，多学点儿东西。","Chèn niánqīng, duō xué diǎnr dōngxi.","While young, learn more things."],["趁他还没走，赶紧把事情说完。","Chèn tā hái méi zǒu, gǎnjǐn bǎ shìqing shuō wán.","While he hasn't left yet, hurry up and finish talking about it."],["趁这个机会，我想和你聊聊。","Chèn zhège jīhuì, wǒ xiǎng hé nǐ liáoliao.","Let me take this opportunity to chat with you."]],
  "按": [["请你按一下这个按钮。","Qǐng nǐ àn yíxià zhège ànniǔ.","Please press this button."],["按他的话去做，应该没问题。","Àn tā de huà qù zuò, yīnggāi méi wèntí.","If you do what he says, it should be fine."],["按照时间算，他应该已经到了。","Ànzhào shíjiān suàn, tā yīnggāi yǐjīng dào le.","Judging by the time, he should have arrived already."],["按计划，我们下午三点出发。","Àn jìhuà, wǒmen xiàwǔ sān diǎn chūfā.","According to the plan, we leave at 3 p.m."]],
  "不得不": [["由于明天要考试，他不得不今天晚上复习。","Yóuyú míngtiān yào kǎoshì, tā bùdébù jīntiān wǎnshang fùxí.","Because there is an exam tomorrow, he has to review tonight."],["外面下雨了，我们不得不留在家里。","Wàimian xiàyǔ le, wǒmen bùdébù liú zài jiālǐ.","It is raining outside, so we have to stay at home."],["为了赶时间，我们不得不打车去。","Wèile gǎn shíjiān, wǒmen bùdébù dǎchē qù.","In order to save time, we have to take a taxi."],["因为太贵了，他不得不放弃了这个计划。","Yīnwèi tài guì le, tā bùdébù fàngqì le zhège jìhuà.","Because it was too expensive, he had to give up the plan."]],
  "准时": [["他每天都准时到公司上班。","Tā měitiān dōu zhǔnshí dào gōngsī shàngbān.","He arrives at the company on time for work every day."],["会议准时在九点开始。","Huìyì zhǔnshí zài jiǔ diǎn kāishǐ.","The meeting starts on time at nine."],["请大家准时参加这次活动。","Qǐng dàjiā zhǔnshí cānjiā zhè cì huódòng.","Please attend this event on time."],["他从来不迟到，总是很准时。","Tā cónglái bù chídào, zǒngshì hěn zhǔnshí.","He is never late; he is always very punctual."]],
  "按时": [["请按时把作业交上来。","Qǐng ànshí bǎ zuòyè jiāo shànglái.","Please hand in your homework on time."],["他每天都按时吃药。","Tā měitiān dōu ànshí chī yào.","He takes his medicine on time every day."],["你如果按时出发，就不会迟到。","Nǐ rúguǒ ànshí chūfā, jiù bú huì chídào.","If you leave on time, you will not be late."],["这次会议一定要按时开始。","Zhè cì huìyì yídìng yào ànshí kāishǐ.","This meeting must start on time."]],
  "明明": [["他明明知道答案，却不说出来。","Tā míngmíng zhīdào dá’àn, què bù shuō chūlái.","He clearly knows the answer, yet he will not say it."],["我明明把钥匙放在桌子上了。","Wǒ míngmíng bǎ yàoshi fàng zài zhuōzi shàng le.","I clearly put the keys on the table."],["他们明明准备好了，却还是迟到了。","Tāmen míngmíng zhǔnbèi hǎo le, què háishi chídào le.","They were clearly ready, but they were still late."],["这件事明明不难，你为什么不做呢？","Zhè jiàn shì míngmíng bù nán, nǐ wèishénme bú zuò ne?","This is clearly not difficult, why will you not do it?"]],
  "正好": [["我到的时候，他正好要走。","Wǒ dào de shíhou, tā zhènghǎo yào zǒu.","When I arrived, he was just about to leave."],["这件衣服正好适合你。","Zhè jiàn yīfu zhènghǎo shìhé nǐ.","This piece of clothing is just right for you."],["太好了，你来得正好！","Tài hǎo le, nǐ lái de zhènghǎo!","Great, you came just at the right time!"],["我们出发的时间正好。","Wǒmen chūfā de shíjiān zhènghǎo.","The time we left was just right."]],
  "恐怕": [["天这么黑，恐怕要下雨了。","Tiān zhème hēi, kǒngpà yào xiàyǔ le.","It is so dark; I am afraid it is going to rain."],["这件事恐怕不太容易。","Zhè jiàn shì kǒngpà bú tài róngyì.","I am afraid this matter is not so easy."],["他恐怕来不了了。","Tā kǒngpà lái bù liǎo le.","I am afraid he will not be able to come."],["这个时间，商店恐怕已经关门了。","Zhège shíjiān, shāngdiàn kǒngpà yǐjīng guānmén le.","At this time, I am afraid the shop has already closed."]],
  "究竟": [["你究竟想去哪里？","Nǐ jiūjìng xiǎng qù nǎlǐ?","Where exactly do you want to go?"],["这件事究竟是谁做的？","Zhè jiàn shì jiūjìng shì shéi zuò de?","Who on earth did this?"],["他究竟什么时候回来，没人知道。","Tā jiūjìng shénme shíhou huílái, méi rén zhīdào.","No one knows exactly when he will come back."],["我们究竟该怎么办呢？","Wǒmen jiūjìng gāi zěnme bàn ne?","What on earth should we do?"]],
  "到底": [["你到底去哪儿了？","Nǐ dàodǐ qù nǎr le?","Where on earth did you go?"],["这件事到底是怎么回事？","Zhè jiàn shì dàodǐ shì zěnme huí shì?","What on earth is going on with this?"],["他到底什么时候来，你能告诉我吗？","Tā dàodǐ shénme shíhou lái, nǐ néng gàosu wǒ ma?","Can you tell me exactly when he will come?"],["这到底是谁的主意？","Zhè dàodǐ shì shéi de zhǔyi?","Whose idea on earth was this?"]],
  "倍": [["今年他家的收入增加了一倍。","Jīnnián tā jiā de shōurù zēngjiā le yí bèi.","This year his family income doubled."],["这个箱子比那个重两倍。","Zhège xiāngzi bǐ nàge zhòng liǎng bèi.","This box is twice as heavy as that one."],["这栋楼比那栋楼高出三倍。","Zhè dòng lóu bǐ nà dòng lóu gāo chū sān bèi.","This building is three times taller than that one."],["他的速度比我快了不止一倍。","Tā de sùdù bǐ wǒ kuài le bùzhǐ yí bèi.","His speed is more than twice as fast as mine."]],
  "部": [["这部电话是办公室的。","Zhè bù diànhuà shì bàngōngshì de.","This telephone is for the office."],["我看过这部精彩的电影。","Wǒ kàn guo zhè bù jīngcǎi de diànyǐng.","I have seen this wonderful movie."],["这部长篇小说非常有名。","Zhè bù chángpiān xiǎoshuō fēicháng yǒumíng.","This full-length novel is very famous."],["他分到了公司的一个新部门。","Tā fēn dào le gōngsī de yígè xīn bùmén.","He was assigned to a new department of the company."]],
  "场": [["昨天有一场精彩的比赛。","Zuótiān yǒu yì chǎng jīngcǎi de bǐsài.","There was a wonderful match yesterday."],["这是一场非常重要的会议。","Zhè shì yì chǎng fēicháng zhòngyào de huìyì.","This is a very important meeting."],["我们看了一场电影，很有意思。","Wǒmen kàn le yì chǎng diànyǐng, hěn yǒu yìsi.","We watched a movie; it was very interesting."],["这场雨下得真大。","Zhè chǎng yǔ xià de zhēn dà.","This rain is really heavy."]],
  "道": [["这道题我不太会做。","Zhè dào tí wǒ bú tài huì zuò.","I am not very good at doing this problem."],["前面有一条很宽的道路。","Qiánmian yǒu yì tiáo hěn kuān de dàolù.","There is a very wide road ahead."],["门口有两道门要检查。","Ménkǒu yǒu liǎng dào mén yào jiǎnchá.","There are two doors to check at the entrance."],["请你介绍几个简单的方法。","Qǐng nǐ jièshào jǐ gè jiǎndān de fāngfǎ.","Please introduce a few simple methods."]],
  "等": [["书包里装着书、笔等东西。","Shūbāo lǐ zhuāng zhe shū, bǐ děng dōngxi.","The schoolbag holds things like books and pens."],["我们买了苹果、香蕉等水果。","Wǒmen mǎi le píngguǒ, xiāngjiāo děng shuǐguǒ.","We bought fruits like apples and bananas."],["这次活动需要水、面包等用品。","Zhè cì huódòng xūyào shuǐ, miànbāo děng yòngpǐn.","This activity needs things like water and bread."],["你会说英语、日语等语言吗？","Nǐ huì shuō Yīngyǔ, Rìyǔ děng yǔyán ma?","Can you speak languages like English and Japanese?"]],
  "队": [["我们学校的排球队得了第一名。","Wǒmen xuéxiào de páiqiúduì dé le dì yī míng.","Our school volleyball team won first place."],["这支足球队很有实力。","Zhè zhī zúqiúduì hěn yǒu shílì.","This football team is very capable."],["请大家排成一队，不要插队。","Qǐng dàjiā páichéng yí duì, búyào chāduì.","Please line up in one team, do not cut in line."],["队员们正在认真训练。","Duìyuánmen zhèngzài rènzhēn xùnliàn.","The team members are training carefully."]],
  "顿": [["我们中午吃了一顿午饭。","Wǒmen zhōngwǔ chī le yí dùn wǔfàn.","We had a lunch at noon."],["他今天被老师批评了一顿。","Tā jīntiān bèi lǎoshī pīpíng le yí dùn.","He was criticized by the teacher today."],["这顿饭吃得非常开心。","Zhè dùn fàn chī de fēicháng kāixīn.","This meal was very enjoyable."],["妈妈做了一顿丰盛的晚饭。","Māma zuò le yí dùn fēngshèng de wǎnfàn.","Mom made a sumptuous dinner."]],
  "份": [["我买了三份报纸。","Wǒ mǎi le sān fèn bàozhǐ.","I bought three newspapers."],["请给我一份菜单。","Qǐng gěi wǒ yí fèn càidān.","Please give me a menu."],["这份文件很重要，请保存好。","Zhè fèn wénjiàn hěn zhòngyào, qǐng bǎocún hǎo.","This document is very important; please keep it well."],["他送给我一份精美的礼物。","Tā sòng gěi wǒ yí fèn jīngměi de lǐwù.","He gave me a beautiful gift."]],
  "幅": [["墙上挂着一幅漂亮的画。","Qiáng shàng guà zhe yì fú piàoliang de huà.","A beautiful painting is hanging on the wall."],["这幅画是一位年轻画家画的。","Zhè fú huà shì yí wèi niánqīng huàjiā huà de.","This painting was painted by a young painter."],["她拍了几幅风景照片。","Tā pāi le jǐ fú fēngjǐng zhàopiàn.","She took several landscape photos."],["我买了两幅中国地图。","Wǒ mǎi le liǎng fú Zhōngguó dìtú.","I bought two maps of China."]],
  "公里": [["从北京到上海有一千多公里。","Cóng Běijīng dào Shànghǎi yǒu yìqiān duō gōnglǐ.","It is over a thousand kilometers from Beijing to Shanghai."],["他每天跑步五公里。","Tā měitiān pǎobù wǔ gōnglǐ.","He runs five kilometers every day."],["这里离学校只有两公里。","Zhèlǐ lí xuéxiào zhǐyǒu liǎng gōnglǐ.","This place is only two kilometers from the school."],["这座桥长一千米。","Zhè zuò qiáo cháng yìqiān mǐ.","This bridge is one thousand meters long."]],
  "管": [["这件事你别管了。","Zhè jiàn shì nǐ bié guǎn le.","Do not worry about this matter."],["他负责管理这个部门。","Tā fùzé guǎnlǐ zhège bùmén.","He is in charge of managing this department."],["小孩的事由妈妈管。","Xiǎohái de shì yóu māma guǎn.","The child is taken care of by the mother."],["你别管我，我自己能行。","Nǐ bié guǎn wǒ, wǒ zìjǐ néng xíng.","Do not bother about me; I can manage myself."]],
  "棵": [["院子里种了三棵树。","Yuànzi lǐ zhòng le sān kē shù.","Three trees were planted in the yard."],["这棵大树有一百多年了。","Zhè kē dà shù yǒu yìbǎi duō nián le.","This big tree is over one hundred years old."],["路边有很多棵小树。","Lùbiān yǒu hěn duō kē xiǎoshù.","There are many little trees by the roadside."],["我买了一棵圣诞树。","Wǒ mǎi le yì kē shèngdànshù.","I bought a Christmas tree."]],
  "克": [["这袋糖有一百克。","Zhè dài táng yǒu yìbǎi kè.","This bag of sugar weighs one hundred grams."],["请给我称两百克牛肉。","Qǐng gěi wǒ chēng liǎngbǎi kè niúròu.","Please weigh two hundred grams of beef for me."],["这种茶一克要好几块钱。","Zhè zhǒng chá yì kè yào hǎo jǐ kuài qián.","This tea costs several yuan per gram."],["一克到底有多重？","Yì kè dàodǐ yǒu duō zhòng?","How heavy is one gram exactly?"]],
  "两": [["我买了两辆车。","Wǒ mǎi le liǎng liàng chē.","I bought two cars."],["他家养了三条狗。","Tā jiā yǎng le sān tiáo gǒu.","His family keeps three dogs."],["这匹马跑得很快。","Zhè pǐ mǎ pǎo de hěn kuài.","This horse runs very fast."],["他有两套房子。","Tā yǒu liǎng tào fángzi.","He has two houses."]],
  "列": [["这是一列从北京开往上海的火车。","Zhè shì yí liè cóng Běijīng kāi wǎng Shànghǎi de huǒchē.","This is a train from Beijing to Shanghai."],["请把名字列在表格里。","Qǐng bǎ míngzi liè zài biǎogé lǐ.","Please list the names in the form."],["老师把内容列成了几个要点。","Lǎoshī bǎ nèiróng lièchéng le jǐ gè yàodiǎn.","The teacher listed the content as several key points."],["一列火车正在进站。","Yí liè huǒchē zhèngzài jìnzhàn.","A train is pulling into the station."]],
  "秒": [["请给我十秒钟的时间。","Qǐng gěi wǒ shí miǎozhōng de shíjiān.","Please give me ten seconds of time."],["他一百米跑了十二秒。","Tā yìbǎi mǐ pǎo le shí èr miǎo.","He ran one hundred meters in twelve seconds."],["请再等几秒钟。","Qǐng zài děng jǐ miǎozhōng.","Please wait a few more seconds."],["时间过得真快，一转眼就是几秒。","Shíjiān guò de zhēn kuài, yì zhuǎnyǎn jiù shì jǐ miǎo.","Time flies so fast; a blink is already a few seconds."]],
  "排": [["我们坐在第一排。","Wǒmen zuò zài dì yī pái.","We sit in the first row."],["请把椅子排好。","Qǐng bǎ yǐzi pái hǎo.","Please line up the chairs."],["教室里的桌椅排得很整齐。","Jiàoshì lǐ de zhuōyǐ pái de hěn zhěngqí.","The desks and chairs in the classroom are lined up neatly."],["前面有一排高大的树。","Qiánmian yǒu yì pái gāodà de shù.","There is a row of tall trees ahead."]],
  "篇": [["我写了一篇作文。","Wǒ xiě le yì piān zuòwén.","I wrote an essay."],["这篇文章很有意思。","Zhè piān wénzhāng hěn yǒu yìsi.","This article is very interesting."],["他一口气读了三篇课文。","Tā yìkǒuqì dú le sān piān kèwén.","He read three lessons in one go."],["老师让我们写一篇日记。","Lǎoshī ràng wǒmen xiě yì piān rìjì.","The teacher asked us to write a diary entry."]],
  "片": [["我想吃一片面包。","Wǒ xiǎng chī yí piàn miànbāo.","I want to eat a slice of bread."],["前面是一片美丽的海滩。","Qiánmian shì yí piàn měilì de hǎitān.","Ahead is a beautiful beach."],["请吃两片药。","Qǐng chī liǎng piàn yào.","Please take two tablets of medicine."],["天上飘着一片白云。","Tiānshàng piāo zhe yí piàn báiyún.","A white cloud is floating in the sky."]],
  "期": [["这本杂志是这一期的。","Zhè běn zázhì shì zhè yì qī de.","This magazine is from this issue."],["我们将举行一期的培训课。","Wǒmen jiāng jǔxíng yì qī de péixùnkè.","We will hold one session of training classes."],["他的病已经到了晚期。","Tā de bìng yǐjīng dào le wǎnqī.","His illness has already reached the late stage."],["这一期节目很有意义。","Zhè yì qī jiémù hěn yǒu yìyì.","This episode of the program is very meaningful."]],
  "千克": [["这个箱子有五千克重。","Zhège xiāngzi yǒu wǔ qiānkè zhòng.","This box weighs five kilograms."],["我买了一千克苹果。","Wǒ mǎi le yì qiānkè píngguǒ.","I bought one kilogram of apples."],["他每天要搬两千克的货物。","Tā měitiān yào bān liǎng qiānkè de huòwù.","He has to carry two kilograms of goods every day."],["一千克等于多少斤？","Yì qiānkè děngyú duōshao jīn?","How many jin does one kilogram equal?"]],
  "摄氏度": [["今天的温度是二十摄氏度。","Jīntiān de wēndù shì èrshí shèshìdù.","Today the temperature is twenty degrees Celsius."],["这个季节平均气温只有十摄氏度。","Zhège jìjié píngjūn qìwēn zhǐyǒu shí shèshìdù.","This season the average temperature is only ten degrees Celsius."],["水在一百摄氏度时沸腾。","Shuǐ zài yìbǎi shèshìdù shí fèiténg.","Water boils at one hundred degrees Celsius."],["屋里比外面高了五摄氏度。","Wūlǐ bǐ wàimian gāo le wǔ shèshìdù.","Inside it is five degrees Celsius warmer than outside."]],
  "身": [["他穿上了一身新衣服。","Tā chuānshàng le yì shēn xīn yīfu.","He put on a new set of clothes."],["他累得出了一身汗。","Tā lèi de chū le yì shēn hàn.","He was so tired that he was covered in sweat."],["他一身都是泥，看起来很脏。","Tā yì shēn dōu shì ní, kàn qǐlái hěn zāng.","He was covered in mud and looked very dirty."],["这位老师一身正气，很受人尊敬。","Zhè wèi lǎoshī yì shēn zhèngqì, hěn shòu rén zūnjìng.","This teacher is full of integrity and is respected."]],
  "首": [["我最喜欢这首歌曲。","Wǒ zuì xǐhuan zhè shǒu gēqǔ.","I like this song best."],["他写了一首很美的诗。","Tā xiě le yì shǒu hěn měi de shī.","He wrote a very beautiful poem."],["这首歌我听了无数遍。","Zhè shǒu gē wǒ tīng le wúshù biàn.","I have listened to this song countless times."],["她唱了一首英语歌。","Tā chàng le yì shǒu Yīngyǔ gē.","She sang an English song."]],
  "台": [["这台电脑是我的。","Zhè tái diànnǎo shì wǒ de.","This computer is mine."],["我家新买了一台电视。","Wǒ jiā xīn mǎi le yì tái diànshì.","My family bought a new television."],["这台机器出了点儿问题。","Zhè tái jīqì chū le diǎnr wèntí.","This machine has a problem."],["桌子上放着一台录音机。","Zhuōzi shàng fàng zhe yì tái lùyīnjī.","A recorder is placed on the table."]],
  "趟": [["我去了一趟超市。","Wǒ qù le yí tàng chāoshì.","I made a trip to the supermarket."],["他今天跑了好几趟医院。","Tā jīntiān pǎo le hǎo jǐ tàng yīyuàn.","He made several trips to the hospital today."],["这次旅行我们一共去了三趟。","Zhè cì lǚxíng wǒmen yígòng qù le sān tàng.","We went three times in total on this trip."],["请你帮我跑一趟邮局。","Qǐng nǐ bāng wǒ pǎo yí tàng yóujú.","Please make a trip to the post office for me."]],
  "通": [["我给他打了一通电话。","Wǒ gěi tā dǎ le yì tōng diànhuà.","I made a phone call to him."],["这门课我已经听了两通。","Zhè mén kè wǒ yǐjīng tīng le liǎng tōng.","I have attended this class twice."],["老师讲了一通，大家都明白了。","Lǎoshī jiǎng le yì tōng, dàjiā dōu míngbai le.","The teacher explained for a round and everyone understood."],["他发了一通脾气。","Tā fā le yì tōng píqi.","He threw a tantrum."]],
  "项": [["这是我们今年的一个重要项目。","Zhè shì wǒmen jīnnián de yígè zhòngyào xiàngmù.","This is an important project for us this year."],["他一个人完成了三项任务。","Tā yígè rén wánchéng le sān xiàng rènwu.","He alone completed three tasks."],["这次比赛共有五个项目。","Zhè cì bǐsài gòng yǒu wǔ gè xiàngmù.","This competition has five events in total."],["这项规定从下周开始实行。","Zhè xiàng guīdìng cóng xià zhōu kāishǐ shíxíng.","This regulation takes effect starting next week."]],
  "夜": [["他昨天一夜没睡。","Tā zuótiān yí yè méi shuì.","He did not sleep all night yesterday."],["我们在酒店住了两夜。","Wǒmen zài jiǔdiàn zhù le liǎng yè.","We stayed two nights at the hotel."],["昨天晚上他看了一夜的书。","Zuótiān wǎnshang tā kàn le yí yè de shū.","Last night he read books all night."],["那是一个安静的夜晚。","Nà shì yígè ānjìng de yèwǎn.","That was a quiet night."]],
  "组": [["我们班分成四个小组。","Wǒmen bān fēnchéng sì gè xiǎozǔ.","Our class is divided into four groups."],["第一组的同学先去。","Dì yī zǔ de tóngxué xiān qù.","The students in the first group go first."],["老师把学生分成了三组。","Lǎoshī bǎ xuésheng fēnchéng le sān zǔ.","The teacher divided the students into three groups."],["这一组的数据比较准确。","Zhè yì zǔ de shùjù bǐjiào zhǔnquè.","The data of this group is relatively accurate."]],
  "座": [["这座大楼很高。","Zhè zuò dàlóu hěn gāo.","This building is very tall."],["山上有一座古老的庙。","Shān shàng yǒu yí zuò gǔlǎo de miào.","There is an ancient temple on the mountain."],["这座城市非常美丽。","Zhè zuò chéngshì fēicháng měilì.","This city is very beautiful."],["前面有一座小桥。","Qiánmian yǒu yí zuò xiǎoqiáo.","There is a small bridge ahead."]],
  "本来": [["我本来想去的，后来有事没去。","Wǒ běnlái xiǎng qù de, hòulái yǒu shì méi qù.","I originally wanted to go, but later something came up so I did not go."],["他本来不是这样的。","Tā běnlái bú shì zhèyàng de.","He was not originally like this."],["本来以为很难，其实很简单。","Běnlái yǐwéi hěn nán, qíshí hěn jiǎndān.","I originally thought it was hard, but it is actually very simple."],["这本书本来很便宜，现在涨价了。","Zhè běn shū běnlái hěn piányi, xiànzài zhǎngjià le.","This book was originally very cheap, but the price has gone up now."]],
  "并且": [["他学习认真，并且非常乐于助人。","Tā xuéxí rènzhēn, bìngqiě fēicháng lèyú zhùrén.","He studies seriously, and is also very willing to help others."],["这家店的服务很好，并且价格也公道。","Zhè jiā diàn de fúwù hěn hǎo, bìngqiě jiàgé yě gōngdào.","This shop has good service, and the prices are fair too."],["他不但答应了，并且马上就做了。","Tā búdàn dāying le, bìngqiě mǎshàng jiù zuò le.","He not only agreed, but also did it right away."],["我们应该认真工作，并且注意休息。","Wǒmen yīnggāi rènzhēn gōngzuò, bìngqiě zhùyì xiūxi.","We should work seriously, and also pay attention to rest."]],
  "不必": [["这件事你不必担心。","Zhè jiàn shì nǐ búbì dānxīn.","You do not need to worry about this."],["你不必这么客气，大家都是朋友。","Nǐ búbì zhème kèqi, dàjiā dōu shì péngyou.","You do not need to be so polite; everyone is a friend."],["你不必每天都来，周末可以休息。","Nǐ búbì měitiān dōu lái, zhōumò kěyǐ xiūxi.","You do not need to come every day; you can rest on weekends."],["既然已经决定了，就不必再说了。","Jìrán yǐjīng juédìng le, jiù búbì zài shuō le.","Since it is already decided, there is no need to say more."]],
  "不断": [["他不断努力，终于成功了。","Tā búduàn nǔlì, zhōngyú chénggōng le.","He kept making continuous efforts and finally succeeded."],["随着时代的发展，技术不断进步。","Suízhe shídài de fāzhǎn, jìshù búduàn jìnbù.","With the development of the times, technology keeps progressing."],["他不断地重复这句话，大家都记住了。","Tā búduàn de chóngfù zhè jù huà, dàjiā dōu jìzhù le.","He kept repeating this sentence, so everyone remembered it."],["我们需要不断学习新的知识。","Wǒmen xūyào búduàn xuéxí xīn de zhīshi.","We need to keep learning new knowledge."]],
  "不够": [["这些钱恐怕不够。","Zhèxiē qián kǒngpà bú gòu.","I am afraid this money is not enough."],["他觉得自己的能力还不够。","Tā juéde zìjǐ de nénglì hái bú gòu.","He feels his ability is still not enough."],["时间不够了，我们得加快速度。","Shíjiān bú gòu le, wǒmen děi jiākuài sùdù.","There is not enough time; we have to speed up."],["你的答案不够清楚。","Nǐ de dá’àn bú gòu qīngchu.","Your answer is not clear enough."]],
  "不论": [["不论天气怎么样，他每天都去跑步。","Búlùn tiānqì zěnmeyàng, tā měitiān dōu qù pǎobù.","No matter how the weather is, he goes running every day."],["不论多忙，他都会按时吃饭。","Búlùn duō máng, tā dōu huì ànshí chīfàn.","No matter how busy, he will eat on time."],["不论结果如何，我们都要试一试。","Búlùn jiéguǒ rúhé, wǒmen dōu yào shì yí shì.","No matter what the result is, we all want to give it a try."],["不论是谁，都应该遵守规定。","Búlùn shì shéi, dōu yīnggāi zūnshǒu guīdìng.","No matter who it is, everyone should follow the rules."]],
  "差点儿": [["我差点儿就迟到了。","Wǒ chàdiǎnr jiù chídào le.","I almost was late."],["他差点儿把钥匙丢了。","Tā chàdiǎnr bǎ yàoshi diū le.","He almost lost the keys."],["我差点儿忘了这件事。","Wǒ chàdiǎnr wàng le zhè jiàn shì.","I almost forgot this matter."],["车差点儿撞到路人。","Chē chàdiǎnr zhuàng dào lùrén.","The car almost hit a passerby."]],
  "重新": [["这个句子写得不好，请重新写一遍。","Zhège jùzi xiě de bù hǎo, qǐng chóngxīn xiě yí biàn.","This sentence is not well written; please write it again."],["我们需要重新考虑这个问题。","Wǒmen xūyào chóngxīn kǎolǜ zhège wèntí.","We need to reconsider this problem."],["他把家具重新摆放了一下。","Tā bǎ jiājù chóngxīn bǎifàng le yíxià.","He rearranged the furniture."],["考试没通过，他只好重新准备。","Kǎoshì méi tōngguò, tā zhǐhǎo chóngxīn zhǔnbèi.","He did not pass the exam, so he had to prepare again."]],
  "从来": [["我从来没有去过北京。","Wǒ cónglái méiyǒu qù guo Běijīng.","I have never been to Beijing."],["他从来不迟到。","Tā cónglái bù chídào.","He is never late."],["这家店从来不打折。","Zhè jiā diàn cónglái bù dǎzhé.","This shop never gives discounts."],["妈妈从来不允许我们多吃糖。","Māma cónglái bù yǔnxǔ wǒmen duō chī táng.","Mom never allows us to eat too much sugar."]],
  "从中": [["这次活动让我们从中学会了很多。","Zhè cì huódòng ràng wǒmen cóngzhōng xuéhuì le hěn duō.","This activity let us learn a lot from it."],["我们可以从中吸取教训。","Wǒmen kěyǐ cóngzhōng xīqǔ jiàoxun.","We can learn a lesson from it."],["你可以从中选择一本喜欢的书。","Nǐ kěyǐ cóngzhōng xuǎnzé yì běn xǐhuan de shū.","You can choose a book you like from among them."],["从中可以看出他很有经验。","Cóngzhōng kěyǐ kànchū tā hěn yǒu jīngyàn.","From this one can see that he is very experienced."]],
  "大大": [["这个方法大大提高了工作效率。","Zhège fāngfǎ dàdà tígāo le gōngzuò xiàolǜ.","This method greatly improved work efficiency."],["他的成绩大大超过了去年。","Tā de chéngjì dàdà chāoguò le qùnián.","His grades greatly exceeded last year’s."],["这次活动大大增强了两国的友谊。","Zhè cì huódòng dàdà zēngqiáng le liǎng guó de yǒuyì.","This event greatly strengthened friendship between the two countries."],["新政策大大改善了居民的生活。","Xīn zhèngcè dàdà gǎishàn le jūmín de shēnghuó.","The new policy greatly improved the residents’ lives."]],
  "大约": [["从家到学校大约需要二十分钟。","Cóng jiā dào xuéxiào dàyuē xūyào èrshí fēnzhōng.","It takes about twenty minutes from home to school."],["这个房间大约有三十平方米。","Zhège fángjiān dàyuē yǒu sānshí píngfāngmǐ.","This room is about thirty square meters."],["我们大约等了半个小时。","Wǒmen dàyuē děng le bàn gè xiǎoshí.","We waited about half an hour."],["参加活动的人大约有一百个。","Cānjiā huódòng de rén dàyuē yǒu yìbǎi gè.","About one hundred people participated in the activity."]],
  "多么": [["今天的天气多么好啊！","Jīntiān de tiānqì duōme hǎo a!","How nice the weather is today!"],["她多么希望自己能成功啊！","Tā duōme xīwàng zìjǐ néng chénggōng a!","How much she hopes she can succeed!"],["这件事多么重要，你知道吗？","Zhè jiàn shì duōme zhòngyào, nǐ zhīdào ma?","Do you know how important this matter is?"],["多么美的风景啊！","Duōme měi de fēngjǐng a!","What beautiful scenery!"]],
  "而": [["他个子不高，而成绩却很优秀。","Tā gèzi bù gāo, ér chéngjì què hěn yōuxiù.","He is not tall, but his grades are excellent."],["这不是我的错，而是他的错。","Zhè bú shì wǒ de cuò, ér shì tā de cuò.","This is not my fault, but his fault."],["我们是为了帮助他，而不是批评他。","Wǒmen shì wèile bāngzhù tā, ér bú shì pīpíng tā.","We did it to help him, not to criticize him."],["他一边看书，一边喝茶，而我在听音乐。","Tā yìbiān kànshū, yìbiān hēchá, ér wǒ zài tīng yīnyuè.","He was reading and drinking tea, while I was listening to music."]],
  "赶紧": [["时间不早了，赶紧出发吧。","Shíjiān bù zǎo le, gǎnjǐn chūfā ba.","It is getting late; hurry up and set off."],["下雨了，赶紧收衣服吧。","Xiàyǔ le, gǎnjǐn shōu yīfu ba.","It is raining; hurry up and bring in the clothes."],["他赶紧跑过去扶老人。","Tā gǎnjǐn pǎo guòqù fú lǎorén.","He hurried over to help the old person."],["看到老师进来，大家赶紧坐好。","Kàndào lǎoshī jìnlái, dàjiā gǎnjǐn zuò hǎo.","Seeing the teacher come in, everyone hurried to sit properly."]],
  "赶快": [["请你赶快把这个消息告诉他。","Qǐng nǐ gǎnkuài bǎ zhège xiāoxi gàosu tā.","Please quickly tell him this news."],["天要下雨了，我们赶快回家吧。","Tiān yào xiàyǔ le, wǒmen gǎnkuài huí jiā ba.","It is going to rain; let us hurry home."],["电影马上开始了，赶快进去吧。","Diànyǐng mǎshàng kāishǐ le, gǎnkuài jìnqù ba.","The movie is about to start; hurry in."],["你必须赶快做决定。","Nǐ bìxū gǎnkuài zuò juédìng.","You must make a decision quickly."]],
  "更加": [["经过努力，他的成绩更加优秀了。","Jīngguò nǔlì, tā de chéngjì gèngjiā yōuxiù le.","Through hard work, his grades became even better."],["随着年龄的增长，他变得更加成熟。","Suízhe niánlíng de zēngzhǎng, tā biàn de gèngjiā chéngshú.","As he grows older, he has become even more mature."],["这样做会使问题更加复杂。","Zhèyàng zuò huì shǐ wèntí gèngjiā fùzá.","Doing this will make the problem even more complicated."],["今天的天气比昨天更加寒冷。","Jīntiān de tiānqì bǐ zuótiān gèngjiā hánlěng.","Today’s weather is even colder than yesterday’s."]],
  "共": [["这次活动共有五十人参加。","Zhè cì huódòng gòng yǒu wǔshí rén cānjiā.","Fifty people in total participated in this activity."],["我们班共有三十个学生。","Wǒmen bān gòng yǒu sānshí gè xuésheng.","Our class has thirty students in total."],["这本词典共收录了一万个词。","Zhè běn cídiǎn gòng shōulù le yí wàn gè cí.","This dictionary contains ten thousand words in total."],["从家到公司共五公里。","Cóng jiā dào gōngsī gòng wǔ gōnglǐ.","It is five kilometers in total from home to the company."]],
  "故意": [["他故意不说，就是想看你的反应。","Tā gùyì bù shuō, jiù shì xiǎng kàn nǐ de fǎnyìng.","He deliberately did not say, just to see your reaction."],["我不是故意的，请你原谅。","Wǒ bú shì gùyì de, qǐng nǐ yuánliàng.","I did not do it on purpose; please forgive me."],["他故意把声音说得很大。","Tā gùyì bǎ shēngyīn shuō de hěn dà.","He deliberately spoke in a very loud voice."],["别故意为难别人。","Bié gùyì wéinán biérén.","Do not deliberately make things difficult for others."]],
  "好好": [["你应该好好休息一下。","Nǐ yīnggāi hǎohāo xiūxi yíxià.","You should rest well."],["这件事我们得好好商量商量。","Zhè jiàn shì wǒmen děi hǎohāo shāngliang shāngliang.","We have to discuss this matter thoroughly."],["请你好好照顾自己。","Qǐng nǐ hǎohāo zhàogù zìjǐ.","Please take good care of yourself."],["他好好地反省了自己。","Tā hǎohāo de fǎnxǐng le zìjǐ.","He reflected on himself well."]],
  "忽然": [["天忽然下起了大雨。","Tiān hūrán xià qǐ le dàyǔ.","It suddenly started to rain heavily."],["他忽然想起自己忘了带钥匙。","Tā hūrán xiǎngqǐ zìjǐ wàng le dài yàoshi.","He suddenly remembered that he forgot to bring his keys."],["我忽然明白了他说的话。","Wǒ hūrán míngbai le tā shuō de huà.","I suddenly understood what he said."],["路上忽然出现了一辆车。","Lùshang hūrán chūxiàn le yí liàng chē.","A car suddenly appeared on the road."]],
  "互相": [["我们应该互相帮助。","Wǒmen yīnggāi hùxiāng bāngzhù.","We should help each other."],["他们互相看了一眼，就笑了起来。","Tāmen hùxiāng kàn le yì yǎn, jiù xiào le qǐlái.","They looked at each other once, then started laughing."],["这两个城市互相离得很远。","Zhè liǎng gè chéngshì hùxiāng lí de hěn yuǎn.","These two cities are far apart from each other."],["虽然意见不同，他们还是互相理解。","Suīrán yìjiàn bùtóng, tāmen háishi hùxiāng lǐjiě.","Although they had different opinions, they still understood each other."]],
  "既": [["这个办法既简单又有效。","Zhège bànfǎ jì jiǎndān yòu yǒuxiào.","This method is both simple and effective."],["他既会做饭，又会打扫房间。","Tā jì huì zuòfàn, yòu huì dǎsǎo fángjiān.","He can both cook and clean the room."],["这家店的东西既便宜又好吃。","Zhè jiā diàn de dōngxi jì piányi yòu hǎochī.","The things in this shop are both cheap and tasty."],["她既紧张又兴奋。","Tā jì jǐnzhāng yòu xīngfèn.","She is both nervous and excited."]],
  "仅仅": [["这仅仅是个开始。","Zhè jǐnjǐn shì gè kāishǐ.","This is just the beginning."],["他仅仅用了一个小时就完成了作业。","Tā jǐnjǐn yòng le yígè xiǎoshí jiù wánchéng le zuòyè.","He finished the homework in just one hour."],["这仅仅是误会，没什么大不了的。","Zhè jǐnjǐn shì wùhuì, méi shénme dà bu liǎo de.","This is just a misunderstanding; it is nothing serious."],["成功不仅仅靠运气。","Chénggōng bù jǐnjǐn kào yùnqi.","Success does not rely on luck alone."]],
  "竟然": [["他竟然一个人完成了这项任务。","Tā jìngrán yígè rén wánchéng le zhè xiàng rènwu.","He unexpectedly completed this task all by himself."],["这么难的题，他竟然做出来了。","Zhème nán de tí, tā jìngrán zuò chūlái le.","Such a hard question, and he unexpectedly solved it."],["我们竟然在街上遇到了他。","Wǒmen jìngrán zài jiē shàng yùdào le tā.","We unexpectedly ran into him on the street."],["他竟然不知道这件事。","Tā jìngrán bù zhīdào zhè jiàn shì.","He unexpectedly did not know about this."]],
  "肯定": [["这件事我肯定能做到。","Zhè jiàn shì wǒ kěndìng néng zuò dào.","I am sure I can do this."],["他肯定会同意这个计划的。","Tā kěndìng huì tóngyì zhège jìhuà de.","He will definitely agree to this plan."],["如果你努力，肯定会有进步。","Rúguǒ nǐ nǔlì, kěndìng huì yǒu jìnbù.","If you work hard, you will definitely make progress."],["答案肯定是这个吗？","Dá’àn kěndìng shì zhège ma?","Are you sure the answer is this one?"]],
  "老是": [["他老是忘记带伞。","Tā lǎoshì wàngjì dài sǎn.","He always forgets to bring an umbrella."],["你别老是玩手机，对眼睛不好。","Nǐ bié lǎoshì wán shǒujī, duì yǎnjing bù hǎo.","Do not always play on your phone; it is bad for your eyes."],["她老是说自己没时间。","Tā lǎoshì shuō zìjǐ méi shíjiān.","She always says she has no time."],["这孩子老是不愿意睡觉。","Zhè háizi lǎoshì bù yuànyì shuìjiào.","This child is always unwilling to sleep."]],
  "难道": [["难道你不知道这件事吗？","Nándào nǐ bù zhīdào zhè jiàn shì ma?","Is it possible you do not know about this?"],["难道我们就这样放弃了吗？","Nándào wǒmen jiù zhèyàng fàngqì le ma?","Are we really going to give up like this?"],["这难道不是你的错吗？","Zhè nándào bú shì nǐ de cuò ma?","Isn't this your fault?"],["难道他没有告诉你吗？","Nándào tā méiyǒu gàosu nǐ ma?","Did he really not tell you?"]],
  "嗯": [["嗯，我知道了。","Ng, wǒ zhīdào le.","Mm, I know."],["嗯，这个主意不错。","Ng, zhège zhǔyi búcuò.","Mm, this idea is not bad."],["嗯，你说得对。","Ng, nǐ shuō de duì.","Mm, you are right."],["嗯，我马上就来。","Ng, wǒ mǎshàng jiù lái.","Mm, I will come right away."]],
  "偶尔": [["我偶尔会去那家咖啡馆坐坐。","Wǒ ǒu'ěr huì qù nà jiā kāfēiguǎn zuòzuo.","I occasionally go to that coffee shop to sit for a while."],["他偶尔也会迟到。","Tā ǒu'ěr yě huì chídào.","He occasionally is late too."],["我们偶尔在一起吃饭。","Wǒmen ǒu'ěr zài yìqǐ chīfàn.","We occasionally eat together."],["偶尔听听音乐，可以让心情变好。","Ǒu'ěr tīngting yīnyuè, kěyǐ ràng xīnqíng biàn hǎo.","Listening to music occasionally can make your mood better."]],
  "千万": [["过马路时千万要注意安全。","Guò mǎlù shí qiānwàn yào zhùyì ānquán.","Do be sure to pay attention to safety when crossing the road."],["这件事千万不要告诉别人。","Zhè jiàn shì qiānwàn búyào gàosu biérén.","By all means do not tell anyone about this."],["出门的时候千万别忘了带护照。","Chūmén de shíhou qiānwàn bié wàng le dài hùzhào.","When going out, be sure not to forget your passport."],["你千万不要相信他的话。","Nǐ qiānwàn búyào xiāngxìn tā de huà.","By all means do not believe what he says."]],
  "却": [["他努力了很久，却还是失败了。","Tā nǔlì le hěn jiǔ, què háishi shībài le.","He worked hard for a long time, yet still failed."],["天气很冷，他却只穿了一件衬衫。","Tiānqì hěn lěng, tā què zhǐ chuān le yí jiàn chènshān.","The weather was very cold, yet he only wore a shirt."],["他答应帮我，却一直没有来。","Tā dāying bāng wǒ, què yìzhí méiyǒu lái.","He promised to help me, yet he never came."],["她看起来很年轻，却已经有两个孩子了。","Tā kàn qǐlái hěn niánqīng, què yǐjīng yǒu liǎng gè háizi le.","She looks very young, yet she already has two children."]],
  "确实": [["这个问题确实不容易解决。","Zhège wèntí quèshí bù róngyì jiějué.","This problem is indeed not easy to solve."],["他确实做到了他说的话。","Tā quèshí zuò dào le tā shuō de huà.","He indeed did what he said."],["这家店的味道确实不错。","Zhè jiā diàn de wèidào quèshí búcuò.","This shop’s food is indeed quite good."],["他确实很努力，我们应该学习他。","Tā quèshí hěn nǔlì, wǒmen yīnggāi xuéxí tā.","He is indeed very hardworking; we should learn from him."]],
  "仍然": [["虽然下雨，比赛仍然照常举行。","Suīrán xiàyǔ, bǐsài réngrán zhàocháng jǔxíng.","Although it rained, the match was still held as usual."],["他病得很重，但仍然坚持工作。","Tā bìng de hěn zhòng, dàn réngrán jiānchí gōngzuò.","He was very sick, but still insisted on working."],["这么多年了，他仍然没有改变。","Zhème duō nián le, tā réngrán méiyǒu gǎibiàn.","After so many years, he still has not changed."],["时间过去了，问题仍然存在。","Shíjiān guòqù le, wèntí réngrán cúnzài.","Time has passed, but the problem still exists."]],
  "稍微": [["这件衣服稍微有点儿大。","Zhè jiàn yīfu shāowēi yǒudiǎnr dà.","This piece of clothing is a bit too big."],["请你稍微等一下。","Qǐng nǐ shāowēi děng yíxià.","Please wait a little while."],["他稍微休息了一会儿就接着工作了。","Tā shāowēi xiūxi le yíhuìr jiù jiēzhe gōngzuò le.","He rested for a little while and then continued working."],["这个问题稍微复杂一点儿。","Zhège wèntí shāowēi fùzá yìdiǎnr.","This problem is a little more complicated."]],
  "十分": [["这次活动十分成功。","Zhè cì huódòng shífēn chénggōng.","This activity was very successful."],["他对这个结果十分满意。","Tā duì zhège jiéguǒ shífēn mǎnyì.","He is very satisfied with this result."],["我们十分感谢你的帮助。","Wǒmen shífēn gǎnxiè nǐ de bāngzhù.","We are very grateful for your help."],["这个问题十分重要，请大家重视。","Zhège wèntí shífēn zhòngyào, qǐng dàjiā zhòngshì.","This matter is very important; please everyone pay attention."]],
  "是否": [["我不确定他是否会来。","Wǒ bú quèdìng tā shìfǒu huì lái.","I am not sure whether he will come."],["请你告诉我这样做是否合适。","Qǐng nǐ gàosu wǒ zhèyàng zuò shìfǒu héshì.","Please tell me whether doing this is appropriate."],["我不知道这个办法是否有效。","Wǒ bù zhīdào zhège bànfǎ shìfǒu yǒuxiào.","I do not know whether this method is effective."],["我们还在讨论是否要参加这次活动。","Wǒmen hái zài tǎolùn shìfǒu yào cānjiā zhè cì huódòng.","We are still discussing whether to join this activity."]],
  "首先": [["首先，我要谢谢大家的帮助。","Shǒuxiān, wǒ yào xièxie dàjiā de bāngzhù.","First of all, I want to thank everyone for their help."],["做这件事，首先要做好准备。","Zuò zhè jiàn shì, shǒuxiān yào zuò hǎo zhǔnbèi.","To do this, first of all you must prepare well."],["首先我们讨论一下时间安排。","Shǒuxiān wǒmen tǎolùn yíxià shíjiān ānpái.","First let us discuss the time arrangement."],["首先他自己要先做到，才能要求别人。","Shǒuxiān tā zìjǐ yào xiān zuò dào, cái néng yāoqiú biérén.","First he himself must do it, then he can ask others."]],
  "顺便": [["我去超市的时候，顺便买了点儿水果。","Wǒ qù chāoshì de shíhou, shùnbiàn mǎi le diǎnr shuǐguǒ.","When I went to the supermarket, I conveniently bought some fruit."],["你回来的时候，顺便帮我带杯咖啡吧。","Nǐ huílái de shíhou, shùnbiàn bāng wǒ dài bēi kāfēi ba.","When you come back, please bring me a cup of coffee on the way."],["我们可以顺便去看看老师。","Wǒmen kěyǐ shùnbiàn qù kànkan lǎoshī.","We can conveniently go visit the teacher while at it."],["这次旅行顺便把行李拿回来。","Zhè cì lǚxíng shùnbiàn bǎ xíngli ná huílái.","This trip will also bring the luggage back while at it."]],
  "往往": [["成功的人往往付出了很多努力。","Chénggōng de rén wǎngwǎng fùchū le hěn duō nǔlì.","Successful people often have put in a lot of effort."],["这样的问题往往很难回答。","Zhèyàng de wèntí wǎngwǎng hěn nán huídá.","Such questions are often very hard to answer."],["他往往一大早就起床了。","Tā wǎngwǎng yí dàzǎo jiù qǐchuáng le.","He often gets up early in the morning."],["雨后的空气往往特别新鲜。","Yǔ hòu de kōngqì wǎngwǎng tèbié xīnxiān.","The air after rain is often especially fresh."]],
  "也许": [["他也许今天会来。","Tā yěxǔ jīntiān huì lái.","Maybe he will come today."],["也许明天会下雨。","Yěxǔ míngtiān huì xiàyǔ.","Maybe it will rain tomorrow."],["这件事也许还有别的办法。","Zhè jiàn shì yěxǔ hái yǒu biéde bànfǎ.","Maybe there is another way for this matter."],["也许他在开玩笑，别当真。","Yěxǔ tā zài kāi wánxiào, bié dāngzhēn.","Maybe he is joking; do not take it seriously."]],
  "永远": [["我会永远记住这一天。","Wǒ huì yǒngyuǎn jìzhù zhè yì tiān.","I will always remember this day."],["父母对我们的爱永远不变。","Fùmǔ duì wǒmen de ài yǒngyuǎn bú biàn.","Parents’ love for us never changes."],["这份友谊会永远留在我们心里。","Zhè fèn yǒuyì huì yǒngyuǎn liú zài wǒmen xīnli.","This friendship will stay in our hearts forever."],["我们永远不会忘记你的帮助。","Wǒmen yǒngyuǎn bú huì wàngjì nǐ de bāngzhù.","We will never forget your help."]],
  "尤其": [["我喜欢看中国电影，尤其是喜剧片。","Wǒ xǐhuan kàn Zhōngguó diànyǐng, yóuqí shì xǐjùpiàn.","I like watching Chinese movies, especially comedies."],["这个季节的天气很干燥，尤其是北方。","Zhège jìjié de tiānqì hěn gānzào, yóuqí shì běifāng.","The weather this season is very dry, especially in the north."],["孩子们都很喜欢这位老师，尤其是他的课。","Háizimen dōu hěn xǐhuan zhè wèi lǎoshī, yóuqí shì tā de kè.","The children all like this teacher, especially his classes."],["运动对我们的身体很有好处，尤其是游泳。","Yùndòng duì wǒmen de shēntǐ hěn yǒu hǎochu, yóuqí shì yóuyǒng.","Exercise is very good for our health, especially swimming."]],
  "原来": [["原来这个问题的答案这么简单。","Yuánlái zhège wèntí de dá’àn zhème jiǎndān.","It turns out the answer to this question is so simple."],["原来是你啊，我还以为是别人呢。","Yuánlái shì nǐ a, wǒ hái yǐwéi shì biérén ne.","So it was you; I thought it was someone else."],["原来这里是一家小店，现在变成超市了。","Yuánlái zhèlǐ shì yì jiā xiǎodiàn, xiànzài biànchéng chāoshì le.","This place used to be a small shop; now it has become a supermarket."],["原来他不是不想去，而是没时间。","Yuánlái tā bú shì bù xiǎng qù, ér shì méi shíjiān.","It turns out he did not not want to go, but had no time."]],
  "再次": [["他再次向大家表示了感谢。","Tā zàicì xiàng dàjiā biǎoshì le gǎnxiè.","He once again expressed thanks to everyone."],["这个节目将在周五再次播出。","Zhège jiémù jiāng zài zhōuwǔ zàicì bōchū.","This program will be broadcast again on Friday."],["我们决定再次讨论这个问题。","Wǒmen juédìng zàicì tǎolùn zhège wèntí.","We decided to discuss this problem once again."],["失败之后，他再次站了起来。","Shībài zhīhòu, tā zàicì zhàn le qǐlái.","After failing, he stood up again."]],
  "只好": [["下雨了，我们只好取消这次活动。","Xiàyǔ le, wǒmen zhǐhǎo qǔxiāo zhè cì huódòng.","It rained, so we had no choice but to cancel this activity."],["由于没有车，他只好走路回家。","Yóuyú méiyǒu chē, tā zhǐhǎo zǒulù huí jiā.","Since there was no car, he had no choice but to walk home."],["时间来不及了，我只好打车去。","Shíjiān láibují le, wǒ zhǐhǎo dǎchē qù.","There was not enough time, so I had no choice but to take a taxi."],["没有别的办法，我们只好等下次了。","Méiyǒu biéde bànfǎ, wǒmen zhǐhǎo děng xià cì le.","There was no other way; we had no choice but to wait for next time."]],
  "至少": [["这个工作至少需要三天时间。","Zhège gōngzuò zhìshǎo xūyào sān tiān shíjiān.","This job needs at least three days."],["他至少有一米八高。","Tā zhìshǎo yǒu yì mǐ bā gāo.","He is at least 1.8 meters tall."],["这次活动至少需要二十个人。","Zhè cì huódòng zhìshǎo xūyào èrshí gè rén.","This activity needs at least twenty people."],["每天至少运动半个小时对身体好。","Měitiān zhìshǎo yùndòng bàn gè xiǎoshí duì shēntǐ hǎo.","Exercising at least half an hour every day is good for your health."]],
  "专门": [["他是专门来帮我们解决这个问题的。","Tā shì zhuānmén lái bāng wǒmen jiějué zhège wèntí de.","He came specially to help us solve this problem."],["我专门为孩子做了一顿好吃的。","Wǒ zhuānmén wèi háizi zuò le yí dùn hǎochī de.","I specially made a nice meal for the child."],["这本书是专门介绍中国历史的。","Zhè běn shū shì zhuānmén jièshào Zhōngguó lìshǐ de.","This book is specially to introduce Chinese history."],["我们专门请了一位老师来讲课。","Wǒmen zhuānmén qǐng le yí wèi lǎoshī lái jiǎngkè.","We specially invited a teacher to give a lecture."]],
  "自然": [["这篇作文写得很自然。","Zhè piān zuòwén xiě de hěn zìrán.","This essay is written very naturally."],["我们应该保护自然环境。","Wǒmen yīnggāi bǎohù zìrán huánjìng.","We should protect the natural environment."],["他第一次表演，动作自然，大家都很喜欢。","Tā dì yī cì biǎoyǎn, dòngzuò zìrán, dàjiā dōu hěn xǐhuan.","It was his first performance, and his movements were natural; everyone liked it."],["努力学习，成绩自然会提高。","Nǔlì xuéxí, chéngjì zìrán huì tígāo.","Work hard, and your grades will naturally improve."]],
  "此次": [["此次比赛吸引了很多观众。","Cǐcì bǐsài xīyǐn le hěn duō guānzhòng.","This match attracted a lot of spectators."],["我们此次旅行一共去了五个城市。","Wǒmen cǐcì lǚxíng yígòng qù le wǔ gè chéngshì.","On this trip we visited five cities in total."],["此次活动的目的是帮助有需要的人。","Cǐcì huódòng de mùdì shì bāngzhù yǒu xūyào de rén.","The purpose of this activity is to help those in need."],["他此次的表现让大家都很满意。","Tā cǐcì de biǎoxiàn ràng dàjiā dōu hěn mǎnyì.","His performance this time made everyone satisfied."]],
  "能否": [["你能否帮我一个忙？","Nǐ néngfǒu bāng wǒ yí gè máng?","Can you do me a favor?"],["他能否成功，还需要看他的努力。","Tā néngfǒu chénggōng, hái xūyào kàn tā de nǔlì.","Whether he can succeed still depends on his efforts."],["我们还不确定能否按时完成。","Wǒmen hái bù quèdìng néngfǒu ànshí wánchéng.","We are still not sure whether we can finish on time."],["这个计划能否实现，还要看大家的支持。","Zhège jìhuà néngfǒu shíxiàn, hái yào kàn dàjiā de zhīchí.","Whether this plan can be realized still depends on everyone’s support."]],
  "零下": [["今天的温度是零下十度。","Jīntiān de wēndù shì língxià shí dù.","Today’s temperature is ten degrees below zero."],["北方的冬天常常在零下。","Běifāng de dōngtiān chángcháng zài língxià.","Winter in the north is often below zero."],["零下二三十度的时候，最好不要出门。","Língxià èr sān shí dù de shíhou, zuìhǎo bú yào chūmén.","When it is twenty or thirty below zero, it is best not to go out."],["零下几度的天气，河水都结冰了。","Língxià jǐ dù de tiānqì, héshuǐ dōu jiébīng le.","In weather several degrees below zero, the river water has frozen."]],
  "相反": [["他的想法和我的完全相反。","Tā de xiǎngfǎ hé wǒ de wánquán xiāngfǎn.","His idea is completely opposite to mine."],["天气并没有变冷，相反，变得更暖和了。","Tiānqì bìng méiyǒu biàn lěng, xiāngfǎn, biàn de gèng nuǎnhuo le.","The weather did not get colder; on the contrary, it became warmer."],["他不但没有生气，相反还笑了起来。","Tā búdàn méiyǒu shēngqì, xiāngfǎn hái xiào le qǐlái.","He not only did not get angry, on the contrary he started laughing."],["相反的方向才是对的。","Xiāngfǎn de fāngxiàng cái shì duì de.","The opposite direction is the right one."]],
  "要是": [["要是下雨了，我们就不去了。","Yàoshi xiàyǔ le, wǒmen jiù bú qù le.","If it rains, we will not go."],["要是你有时间，就来我家坐坐吧。","Yàoshi nǐ yǒu shíjiān, jiù lái wǒ jiā zuòzuo ba.","If you have time, come to my home for a visit."],["要是我早知道就好了。","Yàoshi wǒ zǎo zhīdào jiù hǎo le.","If only I had known earlier."],["要是没有你的帮助，我真不知道怎么办。","Yàoshi méiyǒu nǐ de bāngzhù, wǒ zhēn bù zhīdào zěnme bàn.","If it were not for your help, I really do not know what to do."]],
  "各": [["各国都有自己的传统习惯。","Gè guó dōu yǒu zìjǐ de chuántǒng xíguàn.","Each country has its own traditional customs."],["各位同学请安静一下。","Gèwèi tóngxué qǐng ānjìng yíxià.","Dear students, please be quiet for a moment."],["请各位按时到会议室。","Qǐng gèwèi ànshí dào huìyìshì.","Please everyone arrive at the meeting room on time."],["这个地方各有各的特色。","Zhège dìfang gè yǒu gè de tèsè.","Each place has its own characteristics."]],
  "各个": [["各个小组都要派人参加。","Gègè xiǎozǔ dōu yào pài rén cānjiā.","Each group must send someone to participate."],["各个国家的情况不一样。","Gègè guójiā de qíngkuàng bù yíyàng.","The situations of each country are different."],["我们需要了解各个方面的信息。","Wǒmen xūyào liǎojiě gègè fāngmiàn de xìnxī.","We need to understand information from all aspects."],["各个部门要互相配合。","Gègè bùmén yào hùxiāng pèihé.","Each department should cooperate with each other."]],
  "够": [["这些钱够不够？","Zhèxiē qián gòu bú gòu?","Is this money enough or not?"],["时间够了，我们开始吧。","Shíjiān gòu le, wǒmen kāishǐ ba.","Time is enough; let's start."],["这个房间够大了。","Zhège fángjiān gòu dà le.","This room is big enough."],["我一个人就足够了。","Wǒ yígè rén jiù zúgòu le.","I alone am enough."]],
  "光": [["太阳的光照进了房间。","Tàiyáng de guāng zhào jìn le fángjiān.","The sunlight shone into the room."],["别光吃菜，也要多吃点儿饭。","Bié guāng chī cài, yě yào duō chī diǎnr fàn.","Don't just eat vegetables; eat more rice too."],["他只穿了一件衬衫，光着脚。","Tā zhǐ chuān le yí jiàn chènshān, guāng zhe jiǎo.","He only wore a shirt and was barefoot."],["我们不能光说不做。","Wǒmen bù néng guāng shuō bú zuò.","We cannot just talk without doing."]],
  "空": [["这个房间空着，没人住。","Zhège fángjiān kòng zhe, méi rén zhù.","This room is empty; no one lives here."],["他把时间都空出来陪家人。","Tā bǎ shíjiān dōu kòng chūlái péi jiārén.","He made time to spend with his family."],["请把箱子空出来。","Qǐng bǎ xiāngzi kòng chūlái.","Please empty the box."],["他的位子一直是空的。","Tā de wèizi yìzhí shì kōng de.","His seat is always empty."]],
  "实在": [["他这个人很实在，从不骗人。","Tā zhège rén hěn shízai, cóngbù piàn rén.","He is a very honest person and never deceives others."],["我实在太累了，得休息一下。","Wǒ shízài tài lèi le, děi xiūxi yíxià.","I am really too tired; I have to rest."],["这道题实在太难了。","Zhè dào tí shízài tài nán le.","This question is really too difficult."],["他待朋友实在，大家都信得过。","Tā dài péngyou shízai, dàjiā dōu xìndéguò.","He treats friends sincerely; everyone trusts him."]],
  "完全": [["我完全同意你的看法。","Wǒ wánquán tóngyì nǐ de kànfǎ.","I completely agree with your view."],["这件事完全是我的错。","Zhè jiàn shì wánquán shì wǒ de cuò.","This matter is completely my fault."],["这个问题已经完全解决了。","Zhège wèntí yǐjīng wánquán jiějué le.","This problem has been completely solved."],["他完全没有想到会这样。","Tā wánquán méiyǒu xiǎngdào huì zhèyàng.","He never expected it would be like this."]],
  "真正": [["这才是真正的朋友。","Zhè cái shì zhēnzhèng de péngyou.","This is a true friend."],["我想真正了解一下中国文化。","Wǒ xiǎng zhēnzhèng liǎojiě yíxià Zhōngguó wénhuà.","I want to truly understand Chinese culture."],["他真正喜欢的是音乐，不是钱。","Tā zhēnzhèng xǐhuan de shì yīnyuè, bú shì qián.","What he truly likes is music, not money."],["这个问题真正的原因还不清楚。","Zhège wèntí zhēnzhèng de yuányīn hái bù qīngchu.","The real reason for this problem is still unclear."]],
  "及时": [["多亏你及时提醒，我才没有迟到。","Duōkuī nǐ jíshí tíxǐng, wǒ cái méiyǒu chídào.","Thanks to your timely reminder, I was not late."],["出现问题时，要及时解决。","Chūxiàn wèntí shí, yào jíshí jiějué.","When problems arise, they must be solved in time."],["他及时赶到了医院。","Tā jíshí gǎn dào le yīyuàn.","He arrived at the hospital in time."],["这个信息很及时，对我们很有帮助。","Zhège xìnxī hěn jíshí, duì wǒmen hěn yǒu bāngzhù.","This information is very timely and helpful to us."]],
  "基本": [["他已经掌握了基本的汉语知识。","Tā yǐjīng zhǎngwò le jīběn de Hànyǔ zhīshi.","He has already mastered basic Chinese knowledge."],["这个项目基本完成了。","Zhège xiàngmù jīběn wánchéng le.","This project is basically finished."],["这些是基本的要求，大家必须做到。","Zhèxiē shì jīběn de yāoqiú, dàjiā bìxū zuò dào.","These are basic requirements; everyone must meet them."],["这个问题的基本情况我已经了解了。","Zhège wèntí de jīběn qíngkuàng wǒ yǐjīng liǎojiě le.","I have already understood the basic situation of this problem."]],
  "准": [["这个答案准不准？","Zhège dá’àn zhǔn bù zhǔn?","Is this answer accurate or not?"],["看来他今天不会准了。","Kànlái tā jīntiān bú huì zhǔn le.","It seems he won't be on time today."],["他的话一向很准。","Tā de huà yíxiàng hěn zhǔn.","His words have always been accurate."],["这块表走得很准。","Zhè kuài biǎo zǒu de hěn zhǔn.","This watch keeps very accurate time."]],
  "死": [["他养的小鸟突然死了。","Tā yǎng de xiǎoniǎo tūrán sǐ le.","The bird he raised suddenly died."],["我累死了，需要好好休息。","Wǒ lèi sǐ le, xūyào hǎohāo xiūxi.","I am dead tired; I need a good rest."],["他生气得要死。","Tā shēngqì de yào sǐ.","He was extremely angry."],["这棵花快死了，得多浇点儿水。","Zhè kē huā kuài sǐ le, děi duō jiāo diǎnr shuǐ.","This flower is almost dying; it needs more water."]],
  "从此": [["从那以后，他从此不再迟到。","Cóng nà yǐhòu, tā cóngcǐ bú zài chídào.","Ever since then, he never was late again."],["毕业后，我们从此各奔东西。","Bìyè hòu, wǒmen cóngcǐ gè bēn dōngxī.","After graduation, we went our separate ways from then on."],["这次失败以后，他从此更加努力了。","Zhè cì shībài yǐhòu, tā cóngcǐ gèngjiā nǔlì le.","After this failure, he worked even harder from then on."],["我们把那次旅行记在心里，从此难忘。","Wǒmen bǎ nà cì lǚxíng jì zài xīnli, cóngcǐ nánwàng.","We kept that trip in our hearts, unforgettable ever since."]],
  "倒": [["他不小心倒了一杯水。","Tā bù xiǎoxīn dào le yì bēi shuǐ.","He accidentally poured a cup of water."],["他倒是个好人。","Tā dào shì gè hǎorén.","He is actually a good person."],["我倒觉得这个主意不错。","Wǒ dào juéde zhège zhǔyi búcuò.","I actually think this idea is not bad."],["这个消息听起来倒有点儿奇怪。","Zhège xiāoxi tīng qǐlái dào yǒudiǎnr qíguài.","This news sounds a little strange actually."]],
  "基本上": [["这个方案基本上可行。","Zhège fāng’àn jīběnshàng kěxíng.","This plan is basically feasible."],["他的想法我基本上同意。","Tā de xiǎngfǎ wǒ jīběnshàng tóngyì.","I basically agree with his idea."],["这次考试我基本上都答上来了。","Zhè cì kǎoshì wǒ jīběnshàng dōu dá shànglái le.","I basically answered everything in this exam."],["工作基本上已经完成了。","Gōngzuò jīběnshàng yǐjīng wánchéng le.","The work is basically finished."]],
  "加上": [["天气不好，加上路上堵车，我们迟到了。","Tiānqì bù hǎo, jiāshàng lùshang dǔchē, wǒmen chídào le.","The weather was bad, and on top of that there was traffic, so we were late."],["这对组合加上新成员，配合得更好。","Zhè duì zǔhé jiāshàng xīn chéngyuán, pèihé de gèng hǎo.","This team, plus the new members, works together better."],["价格便宜，加上质量也不错，很受欢迎。","Jiàgé piányi, jiāshàng zhìliàng yě búcuò, hěn shòu huānyíng.","The price is low, plus the quality is good, so it is very popular."],["本来工作就多，加上又生病了，他只好请假。","Běnlái gōngzuò jiù duō, jiāshàng yòu shēngbìng le, tā zhǐhǎo qǐngjià.","There was a lot of work, plus he got sick, so he had to take leave."]],
  "将要": [["天气将要变冷了，大家注意保暖。","Tiānqì jiāngyào biàn lěng le, dàjiā zhùyì bǎonuǎn.","The weather is about to get cold; everyone please keep warm."],["飞机将要起飞，请大家系好安全带。","Fēijī jiāngyào qǐfēi, qǐng dàjiā jì hǎo ānquándài.","The plane is about to take off; everyone please fasten your seatbelts."],["新的一年将要开始了。","Xīn de yì nián jiāngyào kāishǐ le.","The new year is about to begin."],["会议将要在这里举行。","Huìyì jiāngyào zài zhèlǐ jǔxíng.","The meeting is about to be held here."]],
  "接着": [["他说完就接着做别的了。","Tā shuō wán jiù jiēzhe zuò biéde le.","After speaking, he went on to do something else."],["请你接着讲下去。","Qǐng nǐ jiēzhe jiǎng xiàqù.","Please continue talking."],["他休息了一会儿，接着又开始工作了。","Tā xiūxi le yíhuìr, jiēzhe yòu kāishǐ gōngzuò le.","He rested for a while, then continued working."],["这场活动接着上次的内容继续。","Zhè chǎng huódòng jiēzhe shàng cì de nèiróng jìxù.","This event continues from the content of last time."]],
  "仅": [["这本词典仅有一千个词。","Zhè běn cídiǎn jǐn yǒu yìqiān gè cí.","This dictionary has only one thousand words."],["他仅用一个小时就完成了工作。","Tā jǐn yòng yígè xiǎoshí jiù wánchéng le gōngzuò.","He finished the work using only one hour."],["这次活动仅限十人参加。","Zhè cì huódòng jǐn xiàn shí rén cānjiā.","This activity is limited to ten participants."],["这仅是开始的一步。","Zhè jǐn shì kāishǐ de yí bù.","This is just a first step."]],
  "就是": [["这就是我昨天说的那本书。","Zhè jiùshì wǒ zuótiān shuō de nà běn shū.","This is exactly the book I talked about yesterday."],["他就是我们班的班长。","Tā jiùshì wǒmen bān de bānzhǎng.","He is precisely our class monitor."],["不管天气怎么样，我就是要去。","Bùguǎn tiānqì zěnmeyàng, wǒ jiùshì yào qù.","No matter what the weather is like, I am just going to go."],["你别担心，就是一个小问题。","Nǐ bié dānxīn, jiùshì yígè xiǎo wèntí.","Do not worry, it is just a small problem."]],
  "另": [["我们改天再约，另外定个时间吧。","Wǒmen gǎitiān zài yuē, lìngwài dìng gè shíjiān ba.","Let us arrange another day; let us set another time."],["另一个人还没来。","Lìng yí gè rén hái méi lái.","The other person has not come yet."],["这里有另外的办法可以试试。","Zhèlǐ yǒu lìngwài de bànfǎ kěyǐ shìshi.","Here there is another method we can try."],["我另找时间和你聊。","Wǒ lìng zhǎo shíjiān hé nǐ liáo.","I will find another time to chat with you."]],
  "乱": [["桌子上太乱了，请收拾一下。","Zhuōzi shàng tài luàn le, qǐng shōushi yíxià.","The desk is too messy; please tidy it up."],["这房间里乱七八糟的，没法工作。","Zhè fángjiān lǐ luànqībāzāo de, méi fǎ gōngzuò.","This room is in total disorder; you cannot work here."],["别乱扔垃圾。","Bié luàn rēng lājī.","Do not throw rubbish around."],["他不小心把文件弄乱了。","Tā bù xiǎoxīn bǎ wénjiàn nòng luàn le.","He accidentally messed up the documents."]],
  "全": [["全班同学都来了。","Quán bān tóngxué dōu lái le.","The whole class came."],["这件事我全知道。","Zhè jiàn shì wǒ quán zhīdào.","I know everything about this."],["这是全公司的决定。","Zhè shì quán gōngsī de juédìng.","This is the whole company’s decision."],["这些书全是他的。","Zhèxiē shū quán shì tā de.","These books are all his."]],
  "全都": [["大家全都同意了。","Dàjiā quándōu tóngyì le.","Everyone all agreed."],["这些苹果全都坏了。","Zhèxiē píngguǒ quándōu huài le.","These apples are all rotten."],["同学们全都到了。","Tóngxuémen quándōu dào le.","The students have all arrived."],["房间里的灯全都亮着。","Fángjiān lǐ de dēng quándōu liàng zhe.","All the lights in the room are on."]],
  "仍": [["他仍坚持自己的想法。","Tā réng jiānchí zìjǐ de xiǎngfǎ.","He still sticks to his own idea."],["天气虽冷，他仍坚持跑步。","Tiānqì suī lěng, tā réng jiānchí pǎobù.","Although the weather is cold, he still insists on running."],["这个问题仍没有解决。","Zhège wèntí réng méiyǒu jiějué.","This problem is still unsolved."],["他仍记得那件事。","Tā réng jìde nà jiàn shì.","He still remembers that matter."]],
  "稍": [["请稍等一会儿。","Qǐng shāo děng yíhuìr.","Please wait a moment."],["这个房间稍小了一点儿。","Zhège fángjiān shāo xiǎo le yìdiǎnr.","This room is slightly smaller."],["他稍作休息又继续工作了。","Tā shāo zuò xiūxi yòu jìxù gōngzuò le.","He rested a bit and continued working."],["请把声音关稍小一点儿。","Qǐng bǎ shēngyīn guān shāo xiǎo yìdiǎnr.","Please turn the volume down a little."]],
  "深": [["这个湖很深，不能随便下水。","Zhège hú hěn shēn, bù néng suíbiàn xiàshuǐ.","This lake is very deep; you cannot just go into the water."],["他对这件事有很深的了解。","Tā duì zhè jiàn shì yǒu hěn shēn de liǎojiě.","He has a deep understanding of this matter."],["夜深了，大家早点儿睡吧。","Yè shēn le, dàjiā zǎo diǎnr shuì ba.","It is late at night; everyone go to sleep early."],["这个问题深深地影响了他。","Zhège wèntí shēnshēn de yǐngxiǎng le tā.","This problem deeply influenced him."]],
  "生": [["这条鱼还是生的，得再煮一会儿。","Zhè tiáo yú háishi shēng de, děi zài zhǔ yíhuìr.","This fish is still raw; it needs to be cooked a bit longer."],["他刚生了一场病，现在好多了。","Tā gāng shēng le yì chǎng bìng, xiànzài hǎo duō le.","He just got sick, and now he is much better."],["请把这些水果生吃。","Qǐng bǎ zhèxiē shuǐguǒ shēng chī.","Please eat these fruits raw."],["这个孩子生得很可爱。","Zhège háizi shēng de hěn kě’ài.","This child was born very cute."]],
  "实际上": [["他表面上很平静，实际上非常紧张。","Tā biǎomiàn shàng hěn píngjìng, shíjì shang fēicháng jǐnzhāng.","He looks calm on the surface, but actually is very nervous."],["这个问题实际上不难，只是看起来复杂。","Zhège wèntí shíjì shang bù nán, zhǐshì kàn qǐlái fùzá.","This problem is actually not hard; it only looks complex."],["实际上，我们还有很多工作要做。","Shíjì shang, wǒmen hái yǒu hěn duō gōngzuò yào zuò.","Actually, we still have a lot of work to do."],["实际上他已经解释了，只是你没注意。","Shíjì shang tā yǐjīng jiěshì le, zhǐshì nǐ méi zhùyì.","Actually he already explained, it is just that you did not notice."]],
  "算": [["这个价钱算便宜了。","Zhège jiàqian suàn piányi le.","This price counts as cheap."],["这件事就算完成了吧。","Zhè jiàn shì jiù suàn wánchéng le ba.","Let us consider this matter done."],["我算了一下，一共要三百块。","Wǒ suàn le yíxià, yígòng yào sānbǎi kuài.","I calculated it; it costs three hundred yuan in total."],["算了吧，别再争了。","Suàn le ba, bié zài zhēng le.","Forget it, stop arguing."]],
  "随便": [["你想吃什么就随便选吧。","Nǐ xiǎng chī shénme jiù suíbiàn xuǎn ba.","Eat whatever you want; choose freely."],["他这个人很随便，不太讲究。","Tā zhège rén hěn suíbiàn, bú tài jiǎngjiu.","He is a casual person, not too particular."],["随便你怎么说，我都不在意。","Suíbiàn nǐ zěnme shuō, wǒ dōu bú zàiyì.","Say what you want; I do not care either way."],["别随便动别人的东西。","Bié suíbiàn dòng biérén de dōngxi.","Do not touch other people’s things casually."]],
  "痛": [["我今天牙很痛，得去看医生。","Wǒ jīntiān yá hěn tòng, děi qù kàn yīshēng.","My tooth hurts a lot today; I have to see a doctor."],["他听到这个消息，心里很痛。","Tā tīngdào zhège xiāoxi, xīnli hěn tòng.","Hearing this news, he felt a lot of pain in his heart."],["跌倒以后，他的腿一直很痛。","Diēdǎo yǐhòu, tā de tuǐ yìzhí hěn tòng.","After he fell, his leg kept hurting."],["这次失败让他很心痛。","Zhè cì shībài ràng tā hěn xīntòng.","This failure made him very heartbroken."]],
  "相互": [["我们之间要相互理解。","Wǒmen zhījiān yào xiānghù lǐjiě.","We should understand each other."],["这两个问题相互有关。","Zhè liǎng gè wèntí xiānghù yǒuguān.","These two problems are interrelated."],["大家相互支持，很快就把事做完了。","Dàjiā xiānghù zhīchí, hěn kuài jiù bǎ shì zuò wán le.","Everyone supported each other and quickly finished the work."],["相互学习可以让人进步得更快。","Xiānghù xuéxí kěyǐ ràng rén jìnbù de gèng kuài.","Learning from each other can make people progress faster."]],
  "已": [["这件事已经讨论过了。","Zhè jiàn shì yǐjīng tǎolùn guo le.","This matter has already been discussed."],["他已走了两个小时。","Tā yǐ zǒu le liǎng gè xiǎoshí.","He has already walked for two hours."],["时间已不早了，我们回去吧。","Shíjiān yǐ bù zǎo le, wǒmen huí qù ba.","It is already late; let us go back."],["这本书已看完了。","Zhè běn shū yǐ kàn wán le.","This book has already been read."]],
  "约": [["我们约好明天下午三点见面。","Wǒmen yuē hǎo míngtiān xiàwǔ sān diǎn jiànmiàn.","We agreed to meet at three tomorrow afternoon."],["他约了几个朋友一起去吃饭。","Tā yuē le jǐ gè péngyou yìqǐ qù chīfàn.","He invited several friends to eat together."],["这个距离约五公里。","Zhège jùlí yuē wǔ gōnglǐ.","This distance is about five kilometers."],["请按约定时间到达。","Qǐng àn yuēdìng shíjiān dàodá.","Please arrive at the agreed time."]],
  "重点": [["今天我们要讲三个重点。","Jīntiān wǒmen yào jiǎng sān gè zhòngdiǎn.","Today we will talk about three key points."],["重点是理解这个句子的意思。","Zhòngdiǎn shì lǐjiě zhège jùzi de yìsi.","The key point is to understand the meaning of this sentence."],["老师把重点内容写在了黑板上。","Lǎoshī bǎ zhòngdiǎn nèiróng xiě zài le hēibǎn shàng.","The teacher wrote the key content on the blackboard."],["这次会议重点讨论了安全问题。","Zhè cì huìyì zhòngdiǎn tǎolùn le ānquán wèntí.","This meeting focused on discussing safety issues."]],
  "自": [["这次活动由我自己来安排。","Zhè cì huódòng yóu wǒ zìjǐ lái ānpái.","I will arrange this activity myself."],["这本书来自北京的一家出版社。","Zhè běn shū láizì Běijīng de yì jiā chūbǎnshè.","This book comes from a publishing house in Beijing."],["这座城市自去年以来变化很大。","Zhè zuò chéngshì zì qùnián yǐlái biànhuà hěn dà.","This city has changed a lot since last year."],["请大家自备铅笔。","Qǐng dàjiā zì bèi qiānbǐ.","Please bring your own pencils."]],
  "不过": [["他很忙，不过还是抽时间来看我们。","Tā hěn máng, búguò háishi chōu shíjiān lái kàn wǒmen.","He is very busy, but still makes time to visit us."],["天气很冷，不过我们还是决定出门。","Tiānqì hěn lěng, búguò wǒmen háishi juédìng chūmén.","The weather is cold, but we still decided to go out."],["我早就想去了，不过一直没有时间。","Wǒ zǎo jiù xiǎng qù le, búguò yìzhí méiyǒu shíjiān.","I have wanted to go for a long time, but I never had time."],["东西很好，不过价格有点儿贵。","Dōngxi hěn hǎo, búguò jiàgé yǒudiǎnr guì.","The things are good, but the price is a bit expensive."]],
  "重": [["这个箱子很重，我搬不动。","Zhège xiāngzi hěn zhòng, wǒ bān bú dòng.","This box is very heavy; I cannot move it."],["请重新抄写一遍。","Qǐng chóngxīn chāoxiě yí biàn.","Please copy it again."],["他重新解释了这个问题。","Tā chóngxīn jiěshì le zhège wèntí.","He explained this problem again."],["这个地方又重建了一次。","Zhège dìfang yòu chóngjiàn le yí cì.","This place was rebuilt once again."]],
  "讨论": [["我们一起来讨论一下这个问题。","Wǒmen yìqǐ lái tǎolùn yíxià zhège wèntí.","Let us discuss this problem together."],["大家讨论了很长时间，也没有得出结果。","Dàjiā tǎolùn le hěn cháng shíjiān, yě méiyǒu déchū jiéguǒ.","Everyone discussed for a long time but did not reach a result."],["老师组织我们讨论环境保护的问题。","Lǎoshī zǔzhī wǒmen tǎolùn huánjìng bǎohù de wèntí.","The teacher organized us to discuss environmental protection."],["这件事还需要再讨论。","Zhè jiàn shì hái xūyào zài tǎolùn.","This matter still needs discussion."]],
  "研究": [["他研究这个问题已经研究了很多年。","Tā yánjiū zhège wèntí yǐjīng yánjiū le hěn duō nián.","He has studied this problem for many years."],["科学家们正在研究一种新的治疗方法。","Kēxuéjiāmen zhèngzài yánjiū yì zhǒng xīn de zhìliáo fāngfǎ.","Scientists are researching a new treatment method."],["我们对这个现象进行了研究。","Wǒmen duì zhège xiànxiàng jìnxíng le yánjiū.","We conducted research on this phenomenon."],["他想研究中国的传统文化。","Tā xiǎng yánjiū Zhōngguó de chuántǒng wénhuà.","He wants to study traditional Chinese culture."]],
  "表示": [["大家对自己的答案表示了同意。","Dàjiā duì zìjǐ de dá’àn biǎoshì le tóngyì.","Everyone expressed agreement with their own answer."],["他对大家的帮助表示感谢。","Tā duì dàjiā de bāngzhù biǎoshì gǎnxiè.","He expressed gratitude for everyone’s help."],["他的表情表示他很高兴。","Tā de biǎoqíng biǎoshì tā hěn gāoxìng.","His expression showed that he was very happy."],["老师表示这次考试不太难。","Lǎoshī biǎoshì zhè cì kǎoshì bú tài nán.","The teacher indicated that this exam is not too hard."]],
  "后悔": [["我后悔没有好好学习。","Wǒ hòuhuǐ méiyǒu hǎohāo xuéxí.","I regret not having studied hard."],["他为自己的错误感到很后悔。","Tā wèi zìjǐ de cuòwù gǎndào hěn hòuhuǐ.","He feels very regretful about his mistake."],["现在后悔已经来不及了。","Xiànzài hòuhuǐ yǐjīng láibují le.","It is too late to regret it now."],["他后悔当初没有接受那个工作。","Tā hòuhuǐ dāngchū méiyǒu jiēshòu nàge gōngzuò.","He regrets not accepting that job back then."]],
  "邀请": [["他邀请我去参加他的生日聚会。","Tā yāoqǐng wǒ qù cānjiā tā de shēngrì jùhuì.","He invited me to his birthday party."],["我们邀请了很多著名的客人。","Wǒmen yāoqǐng le hěn duō zhùmíng de kèrén.","We invited many famous guests."],["她邀请了她的老师来参加婚礼。","Tā yāoqǐng le tā de lǎoshī lái cānjiā hūnlǐ.","She invited her teacher to attend the wedding."],["感谢你的邀请，我一定去。","Gǎnxiè nǐ de yāoqǐng, wǒ yídìng qù.","Thank you for the invitation; I will definitely go."]],
  "建议": [["他建议我们早点儿出发。","Tā jiànyì wǒmen zǎo diǎnr chūfā.","He suggested that we set off early."],["老师建议她多练习口语。","Lǎoshī jiànyì tā duō liànxí kǒuyǔ.","The teacher suggested she practice spoken language more."],["我有一个建议，大家可以听听。","Wǒ yǒu yí gè jiànyì, dàjiā kěyǐ tīngting.","I have a suggestion that everyone can listen to."],["谢谢你给我这么重要的建议。","Xièxie nǐ gěi wǒ zhème zhòngyào de jiànyì.","Thank you for giving me such important advice."]],
  "解释": [["请你解释一下这个词的意思。","Qǐng nǐ jiěshì yíxià zhège cí de yìsi.","Please explain the meaning of this word."],["他耐心地给我解释了这个问题。","Tā nàixīn de gěi wǒ jiěshì le zhège wèntí.","He patiently explained this problem to me."],["老师希望我们能自己解释这个办法。","Lǎoshī xīwàng wǒmen néng zìjǐ jiěshì zhège bànfǎ.","The teacher hopes we can explain this method ourselves."],["他没法解释自己的行为。","Tā méi fǎ jiěshì zìjǐ de xíngwéi.","He could not explain his own behavior."]],
  "决定": [["我们决定明天下午出发。","Wǒmen juédìng míngtiān xiàwǔ chūfā.","We decided to set off tomorrow afternoon."],["他决定去北京工作。","Tā juédìng qù Běijīng gōngzuò.","He decided to work in Beijing."],["这件事我一个人决定不了。","Zhè jiàn shì wǒ yígè rén juédìng bù liǎo.","I alone cannot decide this matter."],["他们商量以后，做了一个重要的决定。","Tāmen shāngliang yǐhòu, zuò le yí gè zhòngyào de juédìng.","After discussing, they made an important decision."]],
  "发现": [["我发现他把书忘在桌子上了。","Wǒ fāxiàn tā bǎ shū wàng zài zhuōzi shàng le.","I noticed that he left his book on the table."],["科学家发现了一种新的动物。","Kēxuéjiā fāxiàn le yì zhǒng xīn de dòngwù.","Scientists discovered a new kind of animal."],["他突然发现自己的钱包不见了。","Tā tūrán fāxiàn zìjǐ de qiánbāo bú jiàn le.","He suddenly discovered his wallet was missing."],["通过观察，他发现了一个规律。","Tōngguò guānchá, tā fāxiàn le yí gè guīlǜ.","Through observation, he found a pattern."]],
  "解决": [["这个问题已经解决了。","Zhège wèntí yǐjīng jiějué le.","This problem has already been solved."],["我们会尽快解决这个困难。","Wǒmen huì jǐnkuài jiějué zhège kùnnan.","We will solve this difficulty as soon as possible."],["他用自己的办法解决了问题。","Tā yòng zìjǐ de bànfǎ jiějué le wèntí.","He solved the problem using his own method."],["请帮忙解决一下这个技术问题。","Qǐng bāngmáng jiějué yíxià zhège jìshù wèntí.","Please help solve this technical problem."]],
  "完成": [["他终于完成了这项任务。","Tā zhōngyú wánchéng le zhè xiàng rènwu.","He finally completed this task."],["这个项目必须在月底前完成。","Zhège xiàngmù bìxū zài yuèdǐ qián wánchéng.","This project must be completed before the end of the month."],["我已经完成了这份报告。","Wǒ yǐjīng wánchéng le zhè fèn bàogào.","I have already finished this report."],["请按时完成作业。","Qǐng ànshí wánchéng zuòyè.","Please finish the homework on time."]],
  "保持": [["请保持安静。","Qǐng bǎochí ānjìng.","Please keep quiet."],["我们要保持健康的生活方式。","Wǒmen yào bǎochí jiànkāng de shēnghuó fāngshì.","We should maintain a healthy lifestyle."],["他一直保持着好心情。","Tā yìzhí bǎochí zhe hǎo xīnqíng.","He always maintains a good mood."],["为了保持联系，我们互相留了电话。","Wèile bǎochí liánxì, wǒmen hùxiāng liú le diànhuà.","To keep in touch, we exchanged phone numbers."]]
};

const functionWordCache = new Map<string, OfflineWordSentence[]>();

function getCuratedFunctionSentences(zh: string): OfflineWordSentence[] {
  const hit = functionWordCache.get(zh);
  if (hit) return hit;
  const raw = FUNCTION_WORD_SENTENCES[zh];
  const list: OfflineWordSentence[] = (raw ?? []).map(([zhText, pinyin, en]) => ({
    zh: zhText,
    pinyin,
    en,
    curated: true,
  }));
  functionWordCache.set(zh, list);
  return list;
}


type WordRole =
  | 'interjection'
  | 'classifier'
  | 'numeral'
  | 'preposition'
  | 'conjunction'
  | 'adverb'
  | 'pronoun'
  | 'adjective'
  | 'verb'
  | 'noun'
  | 'general';

/**
 * Some HSK 4 vocabulary entries are listed with an unusual POS tag (e.g. 头痛
 * is tagged "adjective" even though it is a noun; 打招呼 has no POS at all).
 * These lookups correct the most common misclassifications so the generated
 * sentences remain grammatically sound.
 */
const ROLE_OVERRIDES: Record<string, WordRole> = {
  啊: "interjection",
  打招呼: "verb",
  零下: "general",
  能否: "general",
  十字路口: "noun",
  此次: "adverb",
  开玩笑: "verb",
  头痛: "noun",
  头疼: "noun",
  准时: "adverb",
  按时: "adverb",
  从来: "adverb",
  终于: "adverb",
  已经: "adverb",
  一直: "adverb",
  马上: "adverb",
  立刻: "adverb",
  忽然: "adverb",
  突然: "adverb",
  渐渐: "adverb",
  逐渐: "adverb",
  顺便: "adverb",
  赶快: "adverb",
  只好: "adverb",
  只有: "adverb",
  至少: "adverb",
  大概: "adverb",
  的确: "adverb",
  几乎: "adverb",
  恐怕: "adverb",
  千万不要: "adverb",
  千万: "adverb",
  仍然: "adverb",
  始终: "adverb",
  曾经: "adverb",
  不时: "adverb",
  不断: "adverb",
  不住: "adverb",
  陆续: "adverb",
  纷纷: "adverb",
  故意: "adverb",
  专门: "adverb",
  特意: "adverb",
  随便: "adverb",
  算了: "adverb",
  正好: "adverb",
  差不多: "adverb",
  一再: "adverb",
  一一: "adverb",
  一同: "adverb",
  互相: "adverb",
  分别: "adverb",
  亲自: "adverb",
  独自: "adverb",
  共同: "adverb",
  至今: "adverb",
  究竟: "adverb",
  到底: "adverb",
  差点儿: "adverb",
  好在: "adverb",
  何必: "adverb",
  未必: "adverb",
  简直: "adverb",
  硬: "adverb",
};

/** Classifiers / measure-word entries in the HSK list. */
const CLASSIFIER_WORDS = new Set([
  '倍', '部', '场', '道', '等', '队', '顿', '份', '幅', '公里', '管', '棵', '克',
  '两', '列', '秒', '排', '篇', '片', '期', '千克', '摄氏度', '身', '首', '台',
  '趟', '通', '项', '夜', '组', '座', '层', '支', '只', '间', '套', '张', '双',
  '批', '串', '束', '堂', '剂', '副', '面',
]);

/**
 * Dual-tagged entries that are really function words in everyday HSK4 usage
 * (副词/连词/介词), even though the source POS list also includes a verb/noun.
 * For these, preferring the function-word role gives much more natural frames.
 */
const FUNCTION_WORD_ONLY_DUAL = new Set([
  '并', '不过', '不光', '不仅', '并且', '即使', '既然', '哪怕', '无论', '不管',
  '此外', '然而', '因此', '于是', '否则', '甚至', '另外', '反而', '同时', '再说',
  '结果', '由于', '随着', '通过', '按照', '关于', '对于', '当', '等到', '连', '由',
  '与', '作为', '趁', '按', '将', '就', '就是', '算是', '光', '够', '倒', '空',
  '死', '准', '自然', '正好', '专门', '实在', '完全', '永远', '原来', '真正',
  '及时', '基本', '根本', '实际上', '恐怕', '肯定', '究竟', '到底', '万一',
  '说不定', '未必', '何必', '好在', '看来', '毕竟', '难道', '竟然', '居然',
  '难免', '幸亏', '偏偏', '简直', '几乎', , '接连', '赶紧', '赶快',
]);

function detectRole(word: HskVocabWord): WordRole {
  const zh = word.simplified;
  const override = ROLE_OVERRIDES[zh];
  if (override) return override;

  const pos = word.pos ?? [];
  const meaningText = (word.meanings ?? []).join('; ').toLowerCase();

  // Measure words are usually tagged "classifier" or described as "measure word".
  if (pos.includes('classifier') || CLASSIFIER_WORDS.has(zh) || /measure word/.test(meaningText)) {
    return 'classifier';
  }

  // Interjections are unambiguous.
  if (pos.includes('interjection')) return 'interjection';

  // 的/地/得-like particles are not really any of the major classes.
  if (pos.includes('particle') || pos.includes('suffix')) return 'general';

  // Prepositions (including 将/由/由于/对于 ...).
  if (pos.includes('preposition') && !pos.includes('verb')) return 'preposition';

  // Conjunctions, but only when they are not primarily verbs/nouns (e.g. 并 is both).
  if (pos.includes('conjunction') && !pos.includes('verb') && !pos.includes('noun')) {
    return 'conjunction';
  }

  // Adverbs (但 并 等 dual-tagged words are handled by override or by POS fallback).
  if (pos.includes('adverb') && !pos.includes('verb') && !pos.includes('noun') && !pos.includes('adjective')) {
    return 'adverb';
  }

  // Some dual-tagged adverb/verb, conjunction/noun etc. entries are primarily
  // function words whose verb/noun reading is marginal (e.g. 并, 就, 干). For
  // those we prefer the function-word role only when the curated sentences will
  // supply the natural usage; otherwise we follow the dominant POS below.
  if (FUNCTION_WORD_ONLY_DUAL.has(zh)) {
    if (pos.includes('conjunction')) return 'conjunction';
    if (pos.includes('preposition')) return 'preposition';
    if (pos.includes('adverb')) return 'adverb';
  }

  if (pos.includes('pronoun')) return 'pronoun';
  if (pos.includes('numeral')) return 'numeral';

  // Verb-first fallback for words whose first meaning is "to ...".
  if (pos.includes('verb')) return 'verb';
  if (pos.includes('adjective')) return 'adjective';
  if (pos.includes('noun')) return 'noun';

  // Last-resort POS inference from the English gloss.
  if (/^to\s/.test(meaningText)) return 'verb';
  return 'general';
}

function cleanMeaning(word: HskVocabWord): string {
  const first = word.meanings?.[0] ?? word.simplified;
  return first.split(',')[0].trim().replace(/^to\s+/i, '');
}

function framesForRole(role: WordRole): SentenceFrame[] {
  switch (role) {
    case 'interjection':
      return INTERJECTION_FRAMES;
    case 'classifier':
      return CLASSIFIER_FRAMES;
    case 'preposition':
      return PREPOSITION_FRAMES;
    case 'conjunction':
      return CONJUNCTION_FRAMES;
    case 'adverb':
      return ADVERB_FRAMES;
    case 'adjective':
      return ADJ_FRAMES;
    case 'verb':
      return VERB_FRAMES;
    case 'noun':
      return NOUN_FRAMES;
    default:
      return GENERAL_FRAMES;
  }
}

const cache = new Map<number, OfflineWordSentence[]>();

export function getSentencesForWord(word: HskVocabWord): OfflineWordSentence[] {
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

  // 1. Pin any curated HSK 4 sentences first (these take priority and use the
  //    full, human-written pinyin / translation).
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

  // 2. Also include any HSK 4 sentence that happens to contain this word so the
  //    word can be seen in a genuinely natural context.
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

  // 2b. Curated sentences for function words / irregular entries. Those read
  //     far more naturally than any frame, so they are laid on top of whatever
  //     the generic frames produce.
  for (const item of getCuratedFunctionSentences(word.simplified)) {
    pushUnique(item);
  }

  // 3. Add unique sentences from role-matched frames. For each role we add the
  //    primary frames first; if the word has a second, compatible role (e.g.
  //    a word tagged noun+verb) we add a few frames from that role as well so
  //    the list stays varied and the word gets both usages.
  //
  //    For function words that already have curated sentences we don't generate
  //    frame-based sentences at all: the generic frames pattern-match badly for
  //    function words, and the curated set is already the natural usage.

  const curatedWordCount = getCuratedFunctionSentences(word.simplified).length;
  if (curatedWordCount >= 2) {
    // Fill the rest of the list with a couple of general "word learning" lines.
    for (let i = 0; i < 2; i++) {
      const frame = GENERAL_FRAMES[(i + word.id) % GENERAL_FRAMES.length];
      pushUnique({
        zh: frame.zh(word.simplified),
        pinyin: frame.py(word.pinyin),
        en: frame.en((word.meanings?.[0] ?? word.simplified).split(',')[0].trim()),
      });
    }
    cache.set(word.id, result);
    return result;
  }

  const primaryRole = detectRole(word);
  const primaryFrames = framesForRole(primaryRole);
  const primaryMeaning = cleanMeaning(word);
  const rawMeaning = (word.meanings?.[0] ?? word.simplified).split(',')[0].trim();

  const roleFrameUsage = (frames: SentenceFrame[], isPrimary: boolean, offset: number) => {
    for (let i = 0; i < frames.length; i++) {
      const fIdx = (i + offset) % frames.length;
      const frame = frames[fIdx];
      const meaningToUse = isPrimary && primaryRole === 'verb' ? primaryMeaning : rawMeaning;
      pushUnique({
        zh: frame.zh(word.simplified),
        pinyin: frame.py(word.pinyin),
        en: frame.en(meaningToUse),
      });
    }
  };

  roleFrameUsage(primaryFrames, true, word.id);

  // 4. If the word has multiple POS tags, add a handful of frames for the
  //    secondary role as additional variety.
  const pos = word.pos ?? [];
  const secondaryRoles: WordRole[] = [];
  if (pos.includes('noun') && primaryRole !== 'noun') secondaryRoles.push('noun');
  if (pos.includes('verb') && primaryRole !== 'verb') secondaryRoles.push('verb');
  if (pos.includes('adjective') && primaryRole !== 'adjective') secondaryRoles.push('adjective');

  for (const role of secondaryRoles) {
    const frames = framesForRole(role);
    // Only take 3 extra sentences per secondary role to keep the list focused.
    for (let i = 0; i < Math.min(3, frames.length); i++) {
      const frame = frames[(i + word.id) % frames.length];
      pushUnique({
        zh: frame.zh(word.simplified),
        pinyin: frame.py(word.pinyin),
        en: frame.en(rawMeaning),
      });
    }
  }

  // 5. Always finish with a couple of general "word-learning" frames so the
  //    list never looks empty and there is always a fallback for unusual words.
  for (let i = 0; i < Math.min(2, GENERAL_FRAMES.length); i++) {
    const frame = GENERAL_FRAMES[(i + word.id) % GENERAL_FRAMES.length];
    pushUnique({
      zh: frame.zh(word.simplified),
      pinyin: frame.py(word.pinyin),
      en: frame.en(rawMeaning),
    });
  }

  cache.set(word.id, result);
  return result;
}
