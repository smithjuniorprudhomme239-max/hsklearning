import fs from 'fs';

const j = JSON.parse(fs.readFileSync('_curated_function_words.json', 'utf8'));

const data = {
  '从此': [
    ['从那以后，他从此不再迟到。', 'Cóng nà yǐhòu, tā cóngcǐ bú zài chídào.', 'Ever since then, he never was late again.'],
    ['毕业后，我们从此各奔东西。', 'Bìyè hòu, wǒmen cóngcǐ gè bēn dōngxī.', 'After graduation, we went our separate ways from then on.'],
    ['这次失败以后，他从此更加努力了。', 'Zhè cì shībài yǐhòu, tā cóngcǐ gèngjiā nǔlì le.', 'After this failure, he worked even harder from then on.'],
    ['我们把那次旅行记在心里，从此难忘。', 'Wǒmen bǎ nà cì lǚxíng jì zài xīnli, cóngcǐ nánwàng.', 'We kept that trip in our hearts, unforgettable ever since.'],
  ],
  '倒': [
    ['他不小心倒了一杯水。', 'Tā bù xiǎoxīn dào le yì bēi shuǐ.', 'He accidentally poured a cup of water.'],
    ['他倒是个好人。', 'Tā dào shì gè hǎorén.', 'He is actually a good person.'],
    ['我倒觉得这个主意不错。', 'Wǒ dào juéde zhège zhǔyi búcuò.', 'I actually think this idea is not bad.'],
    ['这个消息听起来倒有点儿奇怪。', 'Zhège xiāoxi tīng qǐlái dào yǒudiǎnr qíguài.', 'This news sounds a little strange actually.'],
  ],
  '基本上': [
    ['这个方案基本上可行。', 'Zhège fāng’àn jīběnshàng kěxíng.', 'This plan is basically feasible.'],
    ['他的想法我基本上同意。', 'Tā de xiǎngfǎ wǒ jīběnshàng tóngyì.', 'I basically agree with his idea.'],
    ['这次考试我基本上都答上来了。', 'Zhè cì kǎoshì wǒ jīběnshàng dōu dá shànglái le.', 'I basically answered everything in this exam.'],
    ['工作基本上已经完成了。', 'Gōngzuò jīběnshàng yǐjīng wánchéng le.', 'The work is basically finished.'],
  ],
  '加上': [
    ['天气不好，加上路上堵车，我们迟到了。', 'Tiānqì bù hǎo, jiāshàng lùshang dǔchē, wǒmen chídào le.', 'The weather was bad, and on top of that there was traffic, so we were late.'],
    ['这对组合加上新成员，配合得更好。', 'Zhè duì zǔhé jiāshàng xīn chéngyuán, pèihé de gèng hǎo.', 'This team, plus the new members, works together better.'],
    ['价格便宜，加上质量也不错，很受欢迎。', 'Jiàgé piányi, jiāshàng zhìliàng yě búcuò, hěn shòu huānyíng.', 'The price is low, plus the quality is good, so it is very popular.'],
    ['本来工作就多，加上又生病了，他只好请假。', 'Běnlái gōngzuò jiù duō, jiāshàng yòu shēngbìng le, tā zhǐhǎo qǐngjià.', 'There was a lot of work, plus he got sick, so he had to take leave.'],
  ],
  '将要': [
    ['天气将要变冷了，大家注意保暖。', 'Tiānqì jiāngyào biàn lěng le, dàjiā zhùyì bǎonuǎn.', 'The weather is about to get cold; everyone please keep warm.'],
    ['飞机将要起飞，请大家系好安全带。', 'Fēijī jiāngyào qǐfēi, qǐng dàjiā jì hǎo ānquándài.', 'The plane is about to take off; everyone please fasten your seatbelts.'],
    ['新的一年将要开始了。', 'Xīn de yì nián jiāngyào kāishǐ le.', 'The new year is about to begin.'],
    ['会议将要在这里举行。', 'Huìyì jiāngyào zài zhèlǐ jǔxíng.', 'The meeting is about to be held here.'],
  ],
  '接着': [
    ['他说完就接着做别的了。', 'Tā shuō wán jiù jiēzhe zuò biéde le.', 'After speaking, he went on to do something else.'],
    ['请你接着讲下去。', 'Qǐng nǐ jiēzhe jiǎng xiàqù.', 'Please continue talking.'],
    ['他休息了一会儿，接着又开始工作了。', 'Tā xiūxi le yíhuìr, jiēzhe yòu kāishǐ gōngzuò le.', 'He rested for a while, then continued working.'],
    ['这场活动接着上次的内容继续。', 'Zhè chǎng huódòng jiēzhe shàng cì de nèiróng jìxù.', 'This event continues from the content of last time.'],
  ],
  '仅': [
    ['这本词典仅有一千个词。', 'Zhè běn cídiǎn jǐn yǒu yìqiān gè cí.', 'This dictionary has only one thousand words.'],
    ['他仅用一个小时就完成了工作。', 'Tā jǐn yòng yígè xiǎoshí jiù wánchéng le gōngzuò.', 'He finished the work using only one hour.'],
    ['这次活动仅限十人参加。', 'Zhè cì huódòng jǐn xiàn shí rén cānjiā.', 'This activity is limited to ten participants.'],
    ['这仅是开始的一步。', 'Zhè jǐn shì kāishǐ de yí bù.', 'This is just a first step.'],
  ],
  '就是': [
    ['这就是我昨天说的那本书。', 'Zhè jiùshì wǒ zuótiān shuō de nà běn shū.', 'This is exactly the book I talked about yesterday.'],
    ['他就是我们班的班长。', 'Tā jiùshì wǒmen bān de bānzhǎng.', 'He is precisely our class monitor.'],
    ['不管天气怎么样，我就是要去。', 'Bùguǎn tiānqì zěnmeyàng, wǒ jiùshì yào qù.', 'No matter what the weather is like, I am just going to go.'],
    ['你别担心，就是一个小问题。', 'Nǐ bié dānxīn, jiùshì yígè xiǎo wèntí.', 'Do not worry, it is just a small problem.'],
  ],
  '另': [
    ['我们改天再约，另外定个时间吧。', 'Wǒmen gǎitiān zài yuē, lìngwài dìng gè shíjiān ba.', 'Let us arrange another day; let us set another time.'],
    ['另一个人还没来。', 'Lìng yí gè rén hái méi lái.', 'The other person has not come yet.'],
    ['这里有另外的办法可以试试。', 'Zhèlǐ yǒu lìngwài de bànfǎ kěyǐ shìshi.', 'Here there is another method we can try.'],
    ['我另找时间和你聊。', 'Wǒ lìng zhǎo shíjiān hé nǐ liáo.', 'I will find another time to chat with you.'],
  ],
  '乱': [
    ['桌子上太乱了，请收拾一下。', 'Zhuōzi shàng tài luàn le, qǐng shōushi yíxià.', 'The desk is too messy; please tidy it up.'],
    ['这房间里乱七八糟的，没法工作。', 'Zhè fángjiān lǐ luànqībāzāo de, méi fǎ gōngzuò.', 'This room is in total disorder; you cannot work here.'],
    ['别乱扔垃圾。', 'Bié luàn rēng lājī.', 'Do not throw rubbish around.'],
    ['他不小心把文件弄乱了。', 'Tā bù xiǎoxīn bǎ wénjiàn nòng luàn le.', 'He accidentally messed up the documents.'],
  ],
  '全': [
    ['全班同学都来了。', 'Quán bān tóngxué dōu lái le.', 'The whole class came.'],
    ['这件事我全知道。', 'Zhè jiàn shì wǒ quán zhīdào.', 'I know everything about this.'],
    ['这是全公司的决定。', 'Zhè shì quán gōngsī de juédìng.', 'This is the whole company’s decision.'],
    ['这些书全是他的。', 'Zhèxiē shū quán shì tā de.', 'These books are all his.'],
  ],
  '全都': [
    ['大家全都同意了。', 'Dàjiā quándōu tóngyì le.', 'Everyone all agreed.'],
    ['这些苹果全都坏了。', 'Zhèxiē píngguǒ quándōu huài le.', 'These apples are all rotten.'],
    ['同学们全都到了。', 'Tóngxuémen quándōu dào le.', 'The students have all arrived.'],
    ['房间里的灯全都亮着。', 'Fángjiān lǐ de dēng quándōu liàng zhe.', 'All the lights in the room are on.'],
  ],
  '仍': [
    ['他仍坚持自己的想法。', 'Tā réng jiānchí zìjǐ de xiǎngfǎ.', 'He still sticks to his own idea.'],
    ['天气虽冷，他仍坚持跑步。', 'Tiānqì suī lěng, tā réng jiānchí pǎobù.', 'Although the weather is cold, he still insists on running.'],
    ['这个问题仍没有解决。', 'Zhège wèntí réng méiyǒu jiějué.', 'This problem is still unsolved.'],
    ['他仍记得那件事。', 'Tā réng jìde nà jiàn shì.', 'He still remembers that matter.'],
  ],
  '稍': [
    ['请稍等一会儿。', 'Qǐng shāo děng yíhuìr.', 'Please wait a moment.'],
    ['这个房间稍小了一点儿。', 'Zhège fángjiān shāo xiǎo le yìdiǎnr.', 'This room is slightly smaller.'],
    ['他稍作休息又继续工作了。', 'Tā shāo zuò xiūxi yòu jìxù gōngzuò le.', 'He rested a bit and continued working.'],
    ['请把声音关稍小一点儿。', 'Qǐng bǎ shēngyīn guān shāo xiǎo yìdiǎnr.', 'Please turn the volume down a little.'],
  ],
  '深': [
    ['这个湖很深，不能随便下水。', 'Zhège hú hěn shēn, bù néng suíbiàn xiàshuǐ.', 'This lake is very deep; you cannot just go into the water.'],
    ['他对这件事有很深的了解。', 'Tā duì zhè jiàn shì yǒu hěn shēn de liǎojiě.', 'He has a deep understanding of this matter.'],
    ['夜深了，大家早点儿睡吧。', 'Yè shēn le, dàjiā zǎo diǎnr shuì ba.', 'It is late at night; everyone go to sleep early.'],
    ['这个问题深深地影响了他。', 'Zhège wèntí shēnshēn de yǐngxiǎng le tā.', 'This problem deeply influenced him.'],
  ],
  '生': [
    ['这条鱼还是生的，得再煮一会儿。', 'Zhè tiáo yú háishi shēng de, děi zài zhǔ yíhuìr.', 'This fish is still raw; it needs to be cooked a bit longer.'],
    ['他刚生了一场病，现在好多了。', 'Tā gāng shēng le yì chǎng bìng, xiànzài hǎo duō le.', 'He just got sick, and now he is much better.'],
    ['请把这些水果生吃。', 'Qǐng bǎ zhèxiē shuǐguǒ shēng chī.', 'Please eat these fruits raw.'],
    ['这个孩子生得很可爱。', 'Zhège háizi shēng de hěn kě’ài.', 'This child was born very cute.'],
  ],
  '实际上': [
    ['他表面上很平静，实际上非常紧张。', 'Tā biǎomiàn shàng hěn píngjìng, shíjì shang fēicháng jǐnzhāng.', 'He looks calm on the surface, but actually is very nervous.'],
    ['这个问题实际上不难，只是看起来复杂。', 'Zhège wèntí shíjì shang bù nán, zhǐshì kàn qǐlái fùzá.', 'This problem is actually not hard; it only looks complex.'],
    ['实际上，我们还有很多工作要做。', 'Shíjì shang, wǒmen hái yǒu hěn duō gōngzuò yào zuò.', 'Actually, we still have a lot of work to do.'],
    ['实际上他已经解释了，只是你没注意。', 'Shíjì shang tā yǐjīng jiěshì le, zhǐshì nǐ méi zhùyì.', 'Actually he already explained, it is just that you did not notice.'],
  ],
  '算': [
    ['这个价钱算便宜了。', 'Zhège jiàqian suàn piányi le.', 'This price counts as cheap.'],
    ['这件事就算完成了吧。', 'Zhè jiàn shì jiù suàn wánchéng le ba.', 'Let us consider this matter done.'],
    ['我算了一下，一共要三百块。', 'Wǒ suàn le yíxià, yígòng yào sānbǎi kuài.', 'I calculated it; it costs three hundred yuan in total.'],
    ['算了吧，别再争了。', 'Suàn le ba, bié zài zhēng le.', 'Forget it, stop arguing.'],
  ],
  '随便': [
    ['你想吃什么就随便选吧。', 'Nǐ xiǎng chī shénme jiù suíbiàn xuǎn ba.', 'Eat whatever you want; choose freely.'],
    ['他这个人很随便，不太讲究。', 'Tā zhège rén hěn suíbiàn, bú tài jiǎngjiu.', 'He is a casual person, not too particular.'],
    ['随便你怎么说，我都不在意。', 'Suíbiàn nǐ zěnme shuō, wǒ dōu bú zàiyì.', 'Say what you want; I do not care either way.'],
    ['别随便动别人的东西。', 'Bié suíbiàn dòng biérén de dōngxi.', 'Do not touch other people’s things casually.'],
  ],
  '痛': [
    ['我今天牙很痛，得去看医生。', 'Wǒ jīntiān yá hěn tòng, děi qù kàn yīshēng.', 'My tooth hurts a lot today; I have to see a doctor.'],
    ['他听到这个消息，心里很痛。', 'Tā tīngdào zhège xiāoxi, xīnli hěn tòng.', 'Hearing this news, he felt a lot of pain in his heart.'],
    ['跌倒以后，他的腿一直很痛。', 'Diēdǎo yǐhòu, tā de tuǐ yìzhí hěn tòng.', 'After he fell, his leg kept hurting.'],
    ['这次失败让他很心痛。', 'Zhè cì shībài ràng tā hěn xīntòng.', 'This failure made him very heartbroken.'],
  ],
  '相互': [
    ['我们之间要相互理解。', 'Wǒmen zhījiān yào xiānghù lǐjiě.', 'We should understand each other.'],
    ['这两个问题相互有关。', 'Zhè liǎng gè wèntí xiānghù yǒuguān.', 'These two problems are interrelated.'],
    ['大家相互支持，很快就把事做完了。', 'Dàjiā xiānghù zhīchí, hěn kuài jiù bǎ shì zuò wán le.', 'Everyone supported each other and quickly finished the work.'],
    ['相互学习可以让人进步得更快。', 'Xiānghù xuéxí kěyǐ ràng rén jìnbù de gèng kuài.', 'Learning from each other can make people progress faster.'],
  ],
  '已': [
    ['这件事已经讨论过了。', 'Zhè jiàn shì yǐjīng tǎolùn guo le.', 'This matter has already been discussed.'],
    ['他已走了两个小时。', 'Tā yǐ zǒu le liǎng gè xiǎoshí.', 'He has already walked for two hours.'],
    ['时间已不早了，我们回去吧。', 'Shíjiān yǐ bù zǎo le, wǒmen huí qù ba.', 'It is already late; let us go back.'],
    ['这本书已看完了。', 'Zhè běn shū yǐ kàn wán le.', 'This book has already been read.'],
  ],
  '约': [
    ['我们约好明天下午三点见面。', 'Wǒmen yuē hǎo míngtiān xiàwǔ sān diǎn jiànmiàn.', 'We agreed to meet at three tomorrow afternoon.'],
    ['他约了几个朋友一起去吃饭。', 'Tā yuē le jǐ gè péngyou yìqǐ qù chīfàn.', 'He invited several friends to eat together.'],
    ['这个距离约五公里。', 'Zhège jùlí yuē wǔ gōnglǐ.', 'This distance is about five kilometers.'],
    ['请按约定时间到达。', 'Qǐng àn yuēdìng shíjiān dàodá.', 'Please arrive at the agreed time.'],
  ],
  '重点': [
    ['今天我们要讲三个重点。', 'Jīntiān wǒmen yào jiǎng sān gè zhòngdiǎn.', 'Today we will talk about three key points.'],
    ['重点是理解这个句子的意思。', 'Zhòngdiǎn shì lǐjiě zhège jùzi de yìsi.', 'The key point is to understand the meaning of this sentence.'],
    ['老师把重点内容写在了黑板上。', 'Lǎoshī bǎ zhòngdiǎn nèiróng xiě zài le hēibǎn shàng.', 'The teacher wrote the key content on the blackboard.'],
    ['这次会议重点讨论了安全问题。', 'Zhè cì huìyì zhòngdiǎn tǎolùn le ānquán wèntí.', 'This meeting focused on discussing safety issues.'],
  ],
  '自': [
    ['这次活动由我自己来安排。', 'Zhè cì huódòng yóu wǒ zìjǐ lái ānpái.', 'I will arrange this activity myself.'],
    ['这本书来自北京的一家出版社。', 'Zhè běn shū láizì Běijīng de yì jiā chūbǎnshè.', 'This book comes from a publishing house in Beijing.'],
    ['这座城市自去年以来变化很大。', 'Zhè zuò chéngshì zì qùnián yǐlái biànhuà hěn dà.', 'This city has changed a lot since last year.'],
    ['请大家自备铅笔。', 'Qǐng dàjiā zì bèi qiānbǐ.', 'Please bring your own pencils.'],
  ],
  '不过': [
    ['他很忙，不过还是抽时间来看我们。', 'Tā hěn máng, búguò háishi chōu shíjiān lái kàn wǒmen.', 'He is very busy, but still makes time to visit us.'],
    ['天气很冷，不过我们还是决定出门。', 'Tiānqì hěn lěng, búguò wǒmen háishi juédìng chūmén.', 'The weather is cold, but we still decided to go out.'],
    ['我早就想去了，不过一直没有时间。', 'Wǒ zǎo jiù xiǎng qù le, búguò yìzhí méiyǒu shíjiān.', 'I have wanted to go for a long time, but I never had time.'],
    ['东西很好，不过价格有点儿贵。', 'Dōngxi hěn hǎo, búguò jiàgé yǒudiǎnr guì.', 'The things are good, but the price is a bit expensive.'],
  ],
  '重': [
    ['这个箱子很重，我搬不动。', 'Zhège xiāngzi hěn zhòng, wǒ bān bú dòng.', 'This box is very heavy; I cannot move it.'],
    ['请重新抄写一遍。', 'Qǐng chóngxīn chāoxiě yí biàn.', 'Please copy it again.'],
    ['他重新解释了这个问题。', 'Tā chóngxīn jiěshì le zhège wèntí.', 'He explained this problem again.'],
    ['这个地方又重建了一次。', 'Zhège dìfang yòu chóngjiàn le yí cì.', 'This place was rebuilt once again.'],
  ],
};

for (const [k, v] of Object.entries(data)) if (!j[k]) j[k] = v;

fs.writeFileSync('_curated_function_words.json', JSON.stringify(j, null, 2));
console.log('total', Object.keys(j).length);
