import fs from 'fs';

const j = JSON.parse(fs.readFileSync('_curated_function_words.json', 'utf8'));

const data = {
  '倍': [
    ['今年他家的收入增加了一倍。', 'Jīnnián tā jiā de shōurù zēngjiā le yí bèi.', 'This year his family income doubled.'],
    ['这个箱子比那个重两倍。', 'Zhège xiāngzi bǐ nàge zhòng liǎng bèi.', 'This box is twice as heavy as that one.'],
    ['这栋楼比那栋楼高出三倍。', 'Zhè dòng lóu bǐ nà dòng lóu gāo chū sān bèi.', 'This building is three times taller than that one.'],
    ['他的速度比我快了不止一倍。', 'Tā de sùdù bǐ wǒ kuài le bùzhǐ yí bèi.', 'His speed is more than twice as fast as mine.'],
  ],
  '部': [
    ['这部电话是办公室的。', 'Zhè bù diànhuà shì bàngōngshì de.', 'This telephone is for the office.'],
    ['我看过这部精彩的电影。', 'Wǒ kàn guo zhè bù jīngcǎi de diànyǐng.', 'I have seen this wonderful movie.'],
    ['这部长篇小说非常有名。', 'Zhè bù chángpiān xiǎoshuō fēicháng yǒumíng.', 'This full-length novel is very famous.'],
    ['他分到了公司的一个新部门。', 'Tā fēn dào le gōngsī de yígè xīn bùmén.', 'He was assigned to a new department of the company.'],
  ],
  '场': [
    ['昨天有一场精彩的比赛。', 'Zuótiān yǒu yì chǎng jīngcǎi de bǐsài.', 'There was a wonderful match yesterday.'],
    ['这是一场非常重要的会议。', 'Zhè shì yì chǎng fēicháng zhòngyào de huìyì.', 'This is a very important meeting.'],
    ['我们看了一场电影，很有意思。', 'Wǒmen kàn le yì chǎng diànyǐng, hěn yǒu yìsi.', 'We watched a movie; it was very interesting.'],
    ['这场雨下得真大。', 'Zhè chǎng yǔ xià de zhēn dà.', 'This rain is really heavy.'],
  ],
  '道': [
    ['这道题我不太会做。', 'Zhè dào tí wǒ bú tài huì zuò.', 'I am not very good at doing this problem.'],
    ['前面有一条很宽的道路。', 'Qiánmian yǒu yì tiáo hěn kuān de dàolù.', 'There is a very wide road ahead.'],
    ['门口有两道门要检查。', 'Ménkǒu yǒu liǎng dào mén yào jiǎnchá.', 'There are two doors to check at the entrance.'],
    ['请你介绍几个简单的方法。', 'Qǐng nǐ jièshào jǐ gè jiǎndān de fāngfǎ.', 'Please introduce a few simple methods.'],
  ],
  '等': [
    ['书包里装着书、笔等东西。', 'Shūbāo lǐ zhuāng zhe shū, bǐ děng dōngxi.', 'The schoolbag holds things like books and pens.'],
    ['我们买了苹果、香蕉等水果。', 'Wǒmen mǎi le píngguǒ, xiāngjiāo děng shuǐguǒ.', 'We bought fruits like apples and bananas.'],
    ['这次活动需要水、面包等用品。', 'Zhè cì huódòng xūyào shuǐ, miànbāo děng yòngpǐn.', 'This activity needs things like water and bread.'],
    ['你会说英语、日语等语言吗？', 'Nǐ huì shuō Yīngyǔ, Rìyǔ děng yǔyán ma?', 'Can you speak languages like English and Japanese?'],
  ],
  '队': [
    ['我们学校的排球队得了第一名。', 'Wǒmen xuéxiào de páiqiúduì dé le dì yī míng.', 'Our school volleyball team won first place.'],
    ['这支足球队很有实力。', 'Zhè zhī zúqiúduì hěn yǒu shílì.', 'This football team is very capable.'],
    ['请大家排成一队，不要插队。', 'Qǐng dàjiā páichéng yí duì, búyào chāduì.', 'Please line up in one team, do not cut in line.'],
    ['队员们正在认真训练。', 'Duìyuánmen zhèngzài rènzhēn xùnliàn.', 'The team members are training carefully.'],
  ],
  '顿': [
    ['我们中午吃了一顿午饭。', 'Wǒmen zhōngwǔ chī le yí dùn wǔfàn.', 'We had a lunch at noon.'],
    ['他今天被老师批评了一顿。', 'Tā jīntiān bèi lǎoshī pīpíng le yí dùn.', 'He was criticized by the teacher today.'],
    ['这顿饭吃得非常开心。', 'Zhè dùn fàn chī de fēicháng kāixīn.', 'This meal was very enjoyable.'],
    ['妈妈做了一顿丰盛的晚饭。', 'Māma zuò le yí dùn fēngshèng de wǎnfàn.', 'Mom made a sumptuous dinner.'],
  ],
  '份': [
    ['我买了三份报纸。', 'Wǒ mǎi le sān fèn bàozhǐ.', 'I bought three newspapers.'],
    ['请给我一份菜单。', 'Qǐng gěi wǒ yí fèn càidān.', 'Please give me a menu.'],
    ['这份文件很重要，请保存好。', 'Zhè fèn wénjiàn hěn zhòngyào, qǐng bǎocún hǎo.', 'This document is very important; please keep it well.'],
    ['他送给我一份精美的礼物。', 'Tā sòng gěi wǒ yí fèn jīngměi de lǐwù.', 'He gave me a beautiful gift.'],
  ],
  '幅': [
    ['墙上挂着一幅漂亮的画。', 'Qiáng shàng guà zhe yì fú piàoliang de huà.', 'A beautiful painting is hanging on the wall.'],
    ['这幅画是一位年轻画家画的。', 'Zhè fú huà shì yí wèi niánqīng huàjiā huà de.', 'This painting was painted by a young painter.'],
    ['她拍了几幅风景照片。', 'Tā pāi le jǐ fú fēngjǐng zhàopiàn.', 'She took several landscape photos.'],
    ['我买了两幅中国地图。', 'Wǒ mǎi le liǎng fú Zhōngguó dìtú.', 'I bought two maps of China.'],
  ],
  '公里': [
    ['从北京到上海有一千多公里。', 'Cóng Běijīng dào Shànghǎi yǒu yìqiān duō gōnglǐ.', 'It is over a thousand kilometers from Beijing to Shanghai.'],
    ['他每天跑步五公里。', 'Tā měitiān pǎobù wǔ gōnglǐ.', 'He runs five kilometers every day.'],
    ['这里离学校只有两公里。', 'Zhèlǐ lí xuéxiào zhǐyǒu liǎng gōnglǐ.', 'This place is only two kilometers from the school.'],
    ['这座桥长一千米。', 'Zhè zuò qiáo cháng yìqiān mǐ.', 'This bridge is one thousand meters long.'],
  ],
  '管': [
    ['这件事你别管了。', 'Zhè jiàn shì nǐ bié guǎn le.', 'Do not worry about this matter.'],
    ['他负责管理这个部门。', 'Tā fùzé guǎnlǐ zhège bùmén.', 'He is in charge of managing this department.'],
    ['小孩的事由妈妈管。', 'Xiǎohái de shì yóu māma guǎn.', 'The child is taken care of by the mother.'],
    ['你别管我，我自己能行。', 'Nǐ bié guǎn wǒ, wǒ zìjǐ néng xíng.', 'Do not bother about me; I can manage myself.'],
  ],
  '棵': [
    ['院子里种了三棵树。', 'Yuànzi lǐ zhòng le sān kē shù.', 'Three trees were planted in the yard.'],
    ['这棵大树有一百多年了。', 'Zhè kē dà shù yǒu yìbǎi duō nián le.', 'This big tree is over one hundred years old.'],
    ['路边有很多棵小树。', 'Lùbiān yǒu hěn duō kē xiǎoshù.', 'There are many little trees by the roadside.'],
    ['我买了一棵圣诞树。', 'Wǒ mǎi le yì kē shèngdànshù.', 'I bought a Christmas tree.'],
  ],
  '克': [
    ['这袋糖有一百克。', 'Zhè dài táng yǒu yìbǎi kè.', 'This bag of sugar weighs one hundred grams.'],
    ['请给我称两百克牛肉。', 'Qǐng gěi wǒ chēng liǎngbǎi kè niúròu.', 'Please weigh two hundred grams of beef for me.'],
    ['这种茶一克要好几块钱。', 'Zhè zhǒng chá yì kè yào hǎo jǐ kuài qián.', 'This tea costs several yuan per gram.'],
    ['一克到底有多重？', 'Yì kè dàodǐ yǒu duō zhòng?', 'How heavy is one gram exactly?'],
  ],
  '两': [
    ['我买了两辆车。', 'Wǒ mǎi le liǎng liàng chē.', 'I bought two cars.'],
    ['他家养了三条狗。', 'Tā jiā yǎng le sān tiáo gǒu.', 'His family keeps three dogs.'],
    ['这匹马跑得很快。', 'Zhè pǐ mǎ pǎo de hěn kuài.', 'This horse runs very fast.'],
    ['他有两套房子。', 'Tā yǒu liǎng tào fángzi.', 'He has two houses.'],
  ],
  '列': [
    ['这是一列从北京开往上海的火车。', 'Zhè shì yí liè cóng Běijīng kāi wǎng Shànghǎi de huǒchē.', 'This is a train from Beijing to Shanghai.'],
    ['请把名字列在表格里。', 'Qǐng bǎ míngzi liè zài biǎogé lǐ.', 'Please list the names in the form.'],
    ['老师把内容列成了几个要点。', 'Lǎoshī bǎ nèiróng lièchéng le jǐ gè yàodiǎn.', 'The teacher listed the content as several key points.'],
    ['一列火车正在进站。', 'Yí liè huǒchē zhèngzài jìnzhàn.', 'A train is pulling into the station.'],
  ],
  '秒': [
    ['请给我十秒钟的时间。', 'Qǐng gěi wǒ shí miǎozhōng de shíjiān.', 'Please give me ten seconds of time.'],
    ['他一百米跑了十二秒。', 'Tā yìbǎi mǐ pǎo le shí èr miǎo.', 'He ran one hundred meters in twelve seconds.'],
    ['请再等几秒钟。', 'Qǐng zài děng jǐ miǎozhōng.', 'Please wait a few more seconds.'],
    ['时间过得真快，一转眼就是几秒。', 'Shíjiān guò de zhēn kuài, yì zhuǎnyǎn jiù shì jǐ miǎo.', 'Time flies so fast; a blink is already a few seconds.'],
  ],
  '排': [
    ['我们坐在第一排。', 'Wǒmen zuò zài dì yī pái.', 'We sit in the first row.'],
    ['请把椅子排好。', 'Qǐng bǎ yǐzi pái hǎo.', 'Please line up the chairs.'],
    ['教室里的桌椅排得很整齐。', 'Jiàoshì lǐ de zhuōyǐ pái de hěn zhěngqí.', 'The desks and chairs in the classroom are lined up neatly.'],
    ['前面有一排高大的树。', 'Qiánmian yǒu yì pái gāodà de shù.', 'There is a row of tall trees ahead.'],
  ],
  '篇': [
    ['我写了一篇作文。', 'Wǒ xiě le yì piān zuòwén.', 'I wrote an essay.'],
    ['这篇文章很有意思。', 'Zhè piān wénzhāng hěn yǒu yìsi.', 'This article is very interesting.'],
    ['他一口气读了三篇课文。', 'Tā yìkǒuqì dú le sān piān kèwén.', 'He read three lessons in one go.'],
    ['老师让我们写一篇日记。', 'Lǎoshī ràng wǒmen xiě yì piān rìjì.', 'The teacher asked us to write a diary entry.'],
  ],
  '片': [
    ['我想吃一片面包。', 'Wǒ xiǎng chī yí piàn miànbāo.', 'I want to eat a slice of bread.'],
    ['前面是一片美丽的海滩。', 'Qiánmian shì yí piàn měilì de hǎitān.', 'Ahead is a beautiful beach.'],
    ['请吃两片药。', 'Qǐng chī liǎng piàn yào.', 'Please take two tablets of medicine.'],
    ['天上飘着一片白云。', 'Tiānshàng piāo zhe yí piàn báiyún.', 'A white cloud is floating in the sky.'],
  ],
  '期': [
    ['这本杂志是这一期的。', 'Zhè běn zázhì shì zhè yì qī de.', 'This magazine is from this issue.'],
    ['我们将举行一期的培训课。', 'Wǒmen jiāng jǔxíng yì qī de péixùnkè.', 'We will hold one session of training classes.'],
    ['他的病已经到了晚期。', 'Tā de bìng yǐjīng dào le wǎnqī.', 'His illness has already reached the late stage.'],
    ['这一期节目很有意义。', 'Zhè yì qī jiémù hěn yǒu yìyì.', 'This episode of the program is very meaningful.'],
  ],
  '千克': [
    ['这个箱子有五千克重。', 'Zhège xiāngzi yǒu wǔ qiānkè zhòng.', 'This box weighs five kilograms.'],
    ['我买了一千克苹果。', 'Wǒ mǎi le yì qiānkè píngguǒ.', 'I bought one kilogram of apples.'],
    ['他每天要搬两千克的货物。', 'Tā měitiān yào bān liǎng qiānkè de huòwù.', 'He has to carry two kilograms of goods every day.'],
    ['一千克等于多少斤？', 'Yì qiānkè děngyú duōshao jīn?', 'How many jin does one kilogram equal?'],
  ],
  '摄氏度': [
    ['今天的温度是二十摄氏度。', 'Jīntiān de wēndù shì èrshí shèshìdù.', 'Today the temperature is twenty degrees Celsius.'],
    ['这个季节平均气温只有十摄氏度。', 'Zhège jìjié píngjūn qìwēn zhǐyǒu shí shèshìdù.', 'This season the average temperature is only ten degrees Celsius.'],
    ['水在一百摄氏度时沸腾。', 'Shuǐ zài yìbǎi shèshìdù shí fèiténg.', 'Water boils at one hundred degrees Celsius.'],
    ['屋里比外面高了五摄氏度。', 'Wūlǐ bǐ wàimian gāo le wǔ shèshìdù.', 'Inside it is five degrees Celsius warmer than outside.'],
  ],
  '身': [
    ['他穿上了一身新衣服。', 'Tā chuānshàng le yì shēn xīn yīfu.', 'He put on a new set of clothes.'],
    ['他累得出了一身汗。', 'Tā lèi de chū le yì shēn hàn.', 'He was so tired that he was covered in sweat.'],
    ['他一身都是泥，看起来很脏。', 'Tā yì shēn dōu shì ní, kàn qǐlái hěn zāng.', 'He was covered in mud and looked very dirty.'],
    ['这位老师一身正气，很受人尊敬。', 'Zhè wèi lǎoshī yì shēn zhèngqì, hěn shòu rén zūnjìng.', 'This teacher is full of integrity and is respected.'],
  ],
  '首': [
    ['我最喜欢这首歌曲。', 'Wǒ zuì xǐhuan zhè shǒu gēqǔ.', 'I like this song best.'],
    ['他写了一首很美的诗。', 'Tā xiě le yì shǒu hěn měi de shī.', 'He wrote a very beautiful poem.'],
    ['这首歌我听了无数遍。', 'Zhè shǒu gē wǒ tīng le wúshù biàn.', 'I have listened to this song countless times.'],
    ['她唱了一首英语歌。', 'Tā chàng le yì shǒu Yīngyǔ gē.', 'She sang an English song.'],
  ],
  '台': [
    ['这台电脑是我的。', 'Zhè tái diànnǎo shì wǒ de.', 'This computer is mine.'],
    ['我家新买了一台电视。', 'Wǒ jiā xīn mǎi le yì tái diànshì.', 'My family bought a new television.'],
    ['这台机器出了点儿问题。', 'Zhè tái jīqì chū le diǎnr wèntí.', 'This machine has a problem.'],
    ['桌子上放着一台录音机。', 'Zhuōzi shàng fàng zhe yì tái lùyīnjī.', 'A recorder is placed on the table.'],
  ],
  '趟': [
    ['我去了一趟超市。', 'Wǒ qù le yí tàng chāoshì.', 'I made a trip to the supermarket.'],
    ['他今天跑了好几趟医院。', 'Tā jīntiān pǎo le hǎo jǐ tàng yīyuàn.', 'He made several trips to the hospital today.'],
    ['这次旅行我们一共去了三趟。', 'Zhè cì lǚxíng wǒmen yígòng qù le sān tàng.', 'We went three times in total on this trip.'],
    ['请你帮我跑一趟邮局。', 'Qǐng nǐ bāng wǒ pǎo yí tàng yóujú.', 'Please make a trip to the post office for me.'],
  ],
  '通': [
    ['我给他打了一通电话。', 'Wǒ gěi tā dǎ le yì tōng diànhuà.', 'I made a phone call to him.'],
    ['这门课我已经听了两通。', 'Zhè mén kè wǒ yǐjīng tīng le liǎng tōng.', 'I have attended this class twice.'],
    ['老师讲了一通，大家都明白了。', 'Lǎoshī jiǎng le yì tōng, dàjiā dōu míngbai le.', 'The teacher explained for a round and everyone understood.'],
    ['他发了一通脾气。', 'Tā fā le yì tōng píqi.', 'He threw a tantrum.'],
  ],
  '项': [
    ['这是我们今年的一个重要项目。', 'Zhè shì wǒmen jīnnián de yígè zhòngyào xiàngmù.', 'This is an important project for us this year.'],
    ['他一个人完成了三项任务。', 'Tā yígè rén wánchéng le sān xiàng rènwu.', 'He alone completed three tasks.'],
    ['这次比赛共有五个项目。', 'Zhè cì bǐsài gòng yǒu wǔ gè xiàngmù.', 'This competition has five events in total.'],
    ['这项规定从下周开始实行。', 'Zhè xiàng guīdìng cóng xià zhōu kāishǐ shíxíng.', 'This regulation takes effect starting next week.'],
  ],
  '夜': [
    ['他昨天一夜没睡。', 'Tā zuótiān yí yè méi shuì.', 'He did not sleep all night yesterday.'],
    ['我们在酒店住了两夜。', 'Wǒmen zài jiǔdiàn zhù le liǎng yè.', 'We stayed two nights at the hotel.'],
    ['昨天晚上他看了一夜的书。', 'Zuótiān wǎnshang tā kàn le yí yè de shū.', 'Last night he read books all night.'],
    ['那是一个安静的夜晚。', 'Nà shì yígè ānjìng de yèwǎn.', 'That was a quiet night.'],
  ],
  '组': [
    ['我们班分成四个小组。', 'Wǒmen bān fēnchéng sì gè xiǎozǔ.', 'Our class is divided into four groups.'],
    ['第一组的同学先去。', 'Dì yī zǔ de tóngxué xiān qù.', 'The students in the first group go first.'],
    ['老师把学生分成了三组。', 'Lǎoshī bǎ xuésheng fēnchéng le sān zǔ.', 'The teacher divided the students into three groups.'],
    ['这一组的数据比较准确。', 'Zhè yì zǔ de shùjù bǐjiào zhǔnquè.', 'The data of this group is relatively accurate.'],
  ],
  '座': [
    ['这座大楼很高。', 'Zhè zuò dàlóu hěn gāo.', 'This building is very tall.'],
    ['山上有一座古老的庙。', 'Shān shàng yǒu yí zuò gǔlǎo de miào.', 'There is an ancient temple on the mountain.'],
    ['这座城市非常美丽。', 'Zhè zuò chéngshì fēicháng měilì.', 'This city is very beautiful.'],
    ['前面有一座小桥。', 'Qiánmian yǒu yí zuò xiǎoqiáo.', 'There is a small bridge ahead.'],
  ],
};

for (const [k, v] of Object.entries(data)) j[k] = v;

fs.writeFileSync('_curated_function_words.json', JSON.stringify(j, null, 2));
console.log('curated keys', Object.keys(j).length);
