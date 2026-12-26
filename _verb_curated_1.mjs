import fs from 'fs';

const j = JSON.parse(fs.readFileSync('_curated_function_words.json', 'utf8'));

const data = {
  '讨论': [
    ['我们一起来讨论一下这个问题。', 'Wǒmen yìqǐ lái tǎolùn yíxià zhège wèntí.', 'Let us discuss this problem together.'],
    ['大家讨论了很长时间，也没有得出结果。', 'Dàjiā tǎolùn le hěn cháng shíjiān, yě méiyǒu déchū jiéguǒ.', 'Everyone discussed for a long time but did not reach a result.'],
    ['老师组织我们讨论环境保护的问题。', 'Lǎoshī zǔzhī wǒmen tǎolùn huánjìng bǎohù de wèntí.', 'The teacher organized us to discuss environmental protection.'],
    ['这件事还需要再讨论。', 'Zhè jiàn shì hái xūyào zài tǎolùn.', 'This matter still needs discussion.'],
  ],
  '研究': [
    ['他研究这个问题已经研究了很多年。', 'Tā yánjiū zhège wèntí yǐjīng yánjiū le hěn duō nián.', 'He has studied this problem for many years.'],
    ['科学家们正在研究一种新的治疗方法。', 'Kēxuéjiāmen zhèngzài yánjiū yì zhǒng xīn de zhìliáo fāngfǎ.', 'Scientists are researching a new treatment method.'],
    ['我们对这个现象进行了研究。', 'Wǒmen duì zhège xiànxiàng jìnxíng le yánjiū.', 'We conducted research on this phenomenon.'],
    ['他想研究中国的传统文化。', 'Tā xiǎng yánjiū Zhōngguó de chuántǒng wénhuà.', 'He wants to study traditional Chinese culture.'],
  ],
  '表示': [
    ['大家对自己的答案表示了同意。', 'Dàjiā duì zìjǐ de dá’àn biǎoshì le tóngyì.', 'Everyone expressed agreement with their own answer.'],
    ['他对大家的帮助表示感谢。', 'Tā duì dàjiā de bāngzhù biǎoshì gǎnxiè.', 'He expressed gratitude for everyone’s help.'],
    ['他的表情表示他很高兴。', 'Tā de biǎoqíng biǎoshì tā hěn gāoxìng.', 'His expression showed that he was very happy.'],
    ['老师表示这次考试不太难。', 'Lǎoshī biǎoshì zhè cì kǎoshì bú tài nán.', 'The teacher indicated that this exam is not too hard.'],
  ],
  '后悔': [
    ['我后悔没有好好学习。', 'Wǒ hòuhuǐ méiyǒu hǎohāo xuéxí.', 'I regret not having studied hard.'],
    ['他为自己的错误感到很后悔。', 'Tā wèi zìjǐ de cuòwù gǎndào hěn hòuhuǐ.', 'He feels very regretful about his mistake.'],
    ['现在后悔已经来不及了。', 'Xiànzài hòuhuǐ yǐjīng láibují le.', 'It is too late to regret it now.'],
    ['他后悔当初没有接受那个工作。', 'Tā hòuhuǐ dāngchū méiyǒu jiēshòu nàge gōngzuò.', 'He regrets not accepting that job back then.'],
  ],
  '邀请': [
    ['他邀请我去参加他的生日聚会。', 'Tā yāoqǐng wǒ qù cānjiā tā de shēngrì jùhuì.', 'He invited me to his birthday party.'],
    ['我们邀请了很多著名的客人。', 'Wǒmen yāoqǐng le hěn duō zhùmíng de kèrén.', 'We invited many famous guests.'],
    ['她邀请了她的老师来参加婚礼。', 'Tā yāoqǐng le tā de lǎoshī lái cānjiā hūnlǐ.', 'She invited her teacher to attend the wedding.'],
    ['感谢你的邀请，我一定去。', 'Gǎnxiè nǐ de yāoqǐng, wǒ yídìng qù.', 'Thank you for the invitation; I will definitely go.'],
  ],
  '建议': [
    ['他建议我们早点儿出发。', 'Tā jiànyì wǒmen zǎo diǎnr chūfā.', 'He suggested that we set off early.'],
    ['老师建议她多练习口语。', 'Lǎoshī jiànyì tā duō liànxí kǒuyǔ.', 'The teacher suggested she practice spoken language more.'],
    ['我有一个建议，大家可以听听。', 'Wǒ yǒu yí gè jiànyì, dàjiā kěyǐ tīngting.', 'I have a suggestion that everyone can listen to.'],
    ['谢谢你给我这么重要的建议。', 'Xièxie nǐ gěi wǒ zhème zhòngyào de jiànyì.', 'Thank you for giving me such important advice.'],
  ],
  '解释': [
    ['请你解释一下这个词的意思。', 'Qǐng nǐ jiěshì yíxià zhège cí de yìsi.', 'Please explain the meaning of this word.'],
    ['他耐心地给我解释了这个问题。', 'Tā nàixīn de gěi wǒ jiěshì le zhège wèntí.', 'He patiently explained this problem to me.'],
    ['老师希望我们能自己解释这个办法。', 'Lǎoshī xīwàng wǒmen néng zìjǐ jiěshì zhège bànfǎ.', 'The teacher hopes we can explain this method ourselves.'],
    ['他没法解释自己的行为。', 'Tā méi fǎ jiěshì zìjǐ de xíngwéi.', 'He could not explain his own behavior.'],
  ],
  '决定': [
    ['我们决定明天下午出发。', 'Wǒmen juédìng míngtiān xiàwǔ chūfā.', 'We decided to set off tomorrow afternoon.'],
    ['他决定去北京工作。', 'Tā juédìng qù Běijīng gōngzuò.', 'He decided to work in Beijing.'],
    ['这件事我一个人决定不了。', 'Zhè jiàn shì wǒ yígè rén juédìng bù liǎo.', 'I alone cannot decide this matter.'],
    ['他们商量以后，做了一个重要的决定。', 'Tāmen shāngliang yǐhòu, zuò le yí gè zhòngyào de juédìng.', 'After discussing, they made an important decision.'],
  ],
  '发现': [
    ['我发现他把书忘在桌子上了。', 'Wǒ fāxiàn tā bǎ shū wàng zài zhuōzi shàng le.', 'I noticed that he left his book on the table.'],
    ['科学家发现了一种新的动物。', 'Kēxuéjiā fāxiàn le yì zhǒng xīn de dòngwù.', 'Scientists discovered a new kind of animal.'],
    ['他突然发现自己的钱包不见了。', 'Tā tūrán fāxiàn zìjǐ de qiánbāo bú jiàn le.', 'He suddenly discovered his wallet was missing.'],
    ['通过观察，他发现了一个规律。', 'Tōngguò guānchá, tā fāxiàn le yí gè guīlǜ.', 'Through observation, he found a pattern.'],
  ],
  '解决': [
    ['这个问题已经解决了。', 'Zhège wèntí yǐjīng jiějué le.', 'This problem has already been solved.'],
    ['我们会尽快解决这个困难。', 'Wǒmen huì jǐnkuài jiějué zhège kùnnan.', 'We will solve this difficulty as soon as possible.'],
    ['他用自己的办法解决了问题。', 'Tā yòng zìjǐ de bànfǎ jiějué le wèntí.', 'He solved the problem using his own method.'],
    ['请帮忙解决一下这个技术问题。', 'Qǐng bāngmáng jiějué yíxià zhège jìshù wèntí.', 'Please help solve this technical problem.'],
  ],
  '完成': [
    ['他终于完成了这项任务。', 'Tā zhōngyú wánchéng le zhè xiàng rènwu.', 'He finally completed this task.'],
    ['这个项目必须在月底前完成。', 'Zhège xiàngmù bìxū zài yuèdǐ qián wánchéng.', 'This project must be completed before the end of the month.'],
    ['我已经完成了这份报告。', 'Wǒ yǐjīng wánchéng le zhè fèn bàogào.', 'I have already finished this report.'],
    ['请按时完成作业。', 'Qǐng ànshí wánchéng zuòyè.', 'Please finish the homework on time.'],
  ],
  '保持': [
    ['请保持安静。', 'Qǐng bǎochí ānjìng.', 'Please keep quiet.'],
    ['我们要保持健康的生活方式。', 'Wǒmen yào bǎochí jiànkāng de shēnghuó fāngshì.', 'We should maintain a healthy lifestyle.'],
    ['他一直保持着好心情。', 'Tā yìzhí bǎochí zhe hǎo xīnqíng.', 'He always maintains a good mood.'],
    ['为了保持联系，我们互相留了电话。', 'Wèile bǎochí liánxì, wǒmen hùxiāng liú le diànhuà.', 'To keep in touch, we exchanged phone numbers.'],
  ],
};

for (const [k, v] of Object.entries(data)) if (!j[k]) j[k] = v;

fs.writeFileSync('_curated_function_words.json', JSON.stringify(j, null, 2));
console.log('total', Object.keys(j).length);
