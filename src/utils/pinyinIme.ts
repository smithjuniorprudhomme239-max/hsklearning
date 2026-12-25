import hsk4VocabRaw from '../data/hsk4Vocab.json';
import { HSK4_SENTENCES } from '../data/hsk4Sentences';
import { HSK4_STORIES } from '../data/hsk4Stories';
import { HSK4_WRITING_PROMPTS } from '../data/hsk4WritingPrompts';
import { HskVocabWord } from '../types/hsk';

const TONE_MAP: Record<string, string> = {
  ā: 'a', á: 'a', ǎ: 'a', à: 'a',
  ē: 'e', é: 'e', ě: 'e', è: 'e',
  ī: 'i', í: 'i', ǐ: 'i', ì: 'i',
  ō: 'o', ó: 'o', ǒ: 'o', ò: 'o',
  ū: 'u', ú: 'u', ǔ: 'u', ù: 'u',
  ǖ: 'v', ǘ: 'v', ǚ: 'v', ǜ: 'v', ü: 'v',
};

export function normalizePinyinKey(raw: string): string {
  return raw
    .toLowerCase()
    .split('')
    .map((ch) => TONE_MAP[ch] ?? ch)
    .join('')
    .replace(/[^a-z]/g, '');
}

const PINYIN_SYLLABLES = new Set(
  ('a ai an ang ao ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ' +
    'ca cai can cang cao ce cen ceng cha chai chan chang chao che chen cheng chi chong chou ' +
    'chu chua chuai chuan chuang chui chun chuo ci cong cou cu cuan cui cun cuo ' +
    'da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo ' +
    'e ei en eng er fa fan fang fei fen feng fo fou fu ' +
    'ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ' +
    'ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ' +
    'ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ' +
    'ka kai kan kang kao ke ken keng kong kou ku kua kuai kuan kuang kui kun kuo ' +
    'la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu long lou lu luan lun luo lv lve ' +
    'ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu ' +
    'na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nuan nun nuo nv nve ' +
    'o ou pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu ' +
    'qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ' +
    'ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo ' +
    'sa sai san sang sao se sen seng sha shai shan shang shao she shei shen sheng shi shou ' +
    'shu shua shuai shuan shuang shui shun shuo si song sou su suan sui sun suo ' +
    'ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo ' +
    'wa wai wan wang wei wen weng wo wu ' +
    'xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ' +
    'ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun ' +
    'za zai zan zang zao ze zei zen zeng zha zhai zhan zhang zhao zhe zhei zhen zheng zhi ' +
    'zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo zi zong zou zu zuan zui zun zuo ' +
    'n m hm hng ng').split(' ')
);

function splitIntoSyllables(raw: string): string[] {
  const text = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ü/g, 'v')
    .replace(/[^a-z]/g, '');
  const n = text.length;
  const best: Array<{ count: number; parts: string[] } | null> = Array(n + 1).fill(null);
  best[n] = { count: 0, parts: [] };

  for (let i = n - 1; i >= 0; i--) {
    for (let j = i + 1; j <= n; j++) {
      const syllable = text.slice(i, j);
      const rest = best[j];
      if (!rest || !PINYIN_SYLLABLES.has(syllable)) continue;
      const current = best[i];
      if (!current || rest.count + 1 < current.count) {
        best[i] = { count: rest.count + 1, parts: [syllable, ...rest.parts] };
      }
    }
  }

  return best[0]?.parts ?? [];
}

type PinyinAdder = (key: string, value: string, prioritize?: boolean) => void;

function indexAnnotatedText(zh: string, pinyin: string, addEntry: PinyinAdder): void {
  const characters = Array.from(zh).filter((ch) => /[\u4e00-\u9fff]/.test(ch));
  const tokens = pinyin.match(/[A-Za-z\u00c0-\u024f]+/g) ?? [];
  let charIndex = 0;

  for (const token of tokens) {
    const syllables = splitIntoSyllables(token);
    if (syllables.length === 0 || charIndex + syllables.length > characters.length) return;

    let phraseKey = '';
    let phraseChars = '';
    for (let i = 0; i < syllables.length; i++) {
      const syllable = syllables[i];
      const character = characters[charIndex + i];
      addEntry(syllable, character);
      if (syllable.includes('v')) addEntry(syllable.replace(/v/g, 'u'), character);
      phraseKey += syllable;
      phraseChars += character;
    }
    if (syllables.length > 1) {
      addEntry(phraseKey, phraseChars);
      if (phraseKey.includes('v')) addEntry(phraseKey.replace(/v/g, 'u'), phraseChars);
    }
    charIndex += syllables.length;
  }
}

// High-frequency HSK 1-3 characters & phrases so full sentences can be typed smoothly
const CORE_PINYIN_ENTRIES: Array<[string, string[]]> = [
  ['wo', ['我', '握', '窝']],
  ['women', ['我们']],
  ['ni', ['你', '泥', '拟']],
  ['nimen', ['你们']],
  ['ta', ['他', '她', '它']],
  ['tamen', ['他们', '她们', '它们']],
  ['de', ['的', '得', '地']],
  ['le', ['了', '乐']],
  ['ma', ['吗', '妈', '马', '嘛']],
  ['ne', ['呢']],
  ['ba', ['吧', '把', '爸', '八']],
  ['shi', ['是', '十', '时', '事', '市', '试', '室']],
  ['bu', ['不', '步', '部', '布']],
  ['mei', ['没', '每', '美', '妹']],
  ['meiyou', ['没有']],
  ['you', ['有', '又', '右', '由', '友']],
  ['zai', ['在', '再', '载']],
  ['hen', ['很', '恨']],
  ['tai', ['太', '台', '态']],
  ['dou', ['都', '豆', '斗']],
  ['ye', ['也', '夜', '页', '业']],
  ['hai', ['还', '海', '孩', '害']],
  ['haishi', ['还是']],
  ['jiu', ['就', '九', '久', '旧', '酒']],
  ['cai', ['才', '菜', '猜', '财']],
  ['yijing', ['已经']],
  ['zhengzai', ['正在']],
  ['hui', ['会', '回', '汇']],
  ['neng', ['能']],
  ['keyi', ['可以']],
  ['yao', ['要', '药', '咬']],
  ['xiang', ['想', '像', '向', '响', '香', '象']],
  ['xihuan', ['喜欢']],
  ['ai', ['爱', '矮']],
  ['shuo', ['说']],
  ['shuohua', ['说话']],
  ['ting', ['听', '停', '厅']],
  ['tingdao', ['听到']],
  ['kan', ['看', '砍']],
  ['kandao', ['看到']],
  ['du', ['读', '度', '堵', '肚']],
  ['xie', ['写', '些', '谢', '鞋']],
  ['zuo', ['做', '作', '坐', '左', '座']],
  ['qu', ['去', '区', '趣', '取']],
  ['lai', ['来']],
  ['huiyi', ['会议']],
  ['mingtian', ['明天']],
  ['jintian', ['今天']],
  ['zuotian', ['昨天']],
  ['qunian', ['去年']],
  ['xianzai', ['现在']],
  ['shijian', ['时间']],
  ['shihou', ['时候']],
  ['zaoshang', ['早上']],
  ['shangwu', ['上午']],
  ['zhongwu', ['中午']],
  ['xiawu', ['下午']],
  ['wanshang', ['晚上']],
  ['tian', ['天', '甜', '填']],
  ['nian', ['年', '念']],
  ['yue', ['月', '越', '约']],
  ['ri', ['日']],
  ['hao', ['好', '号']],
  ['haole', ['好了']],
  ['da', ['大', '打', '答']],
  ['xiao', ['小', '笑', '校']],
  ['duo', ['多']],
  ['shao', ['少', '烧']],
  ['ren', ['人', '认']],
  ['men', ['们', '门', '闷']],
  ['ge', ['个', '哥', '歌', '各']],
  ['gege', ['哥哥']],
  ['jiejie', ['姐姐']],
  ['didi', ['弟弟']],
  ['meimei', ['妹妹']],
  ['baba', ['爸爸']],
  ['mama', ['妈妈']],
  ['yeye', ['爷爷']],
  ['nainai', ['奶奶']],
  ['laoshi', ['老师']],
  ['xuesheng', ['学生']],
  ['tongxue', ['同学']],
  ['pengyou', ['朋友']],
  ['zhongguo', ['中国']],
  ['zhongwen', ['中文']],
  ['hanyu', ['汉语']],
  ['beijing', ['北京']],
  ['shanghai', ['上海']],
  ['xuexiao', ['学校']],
  ['gongsi', ['公司']],
  ['gongzuo', ['工作']],
  ['xuexi', ['学习']],
  ['dianhua', ['电话']],
  ['diannao', ['电脑']],
  ['dianying', ['电影']],
  ['ditie', ['地铁']],
  ['chuzuche', ['出租车']],
  ['jichang', ['机场']],
  ['fandian', ['饭店']],
  ['canting', ['餐厅']],
  ['fangjian', ['房间']],
  ['jia', ['家', '加', '假']],
  ['shui', ['水', '谁', '睡']],
  ['chi', ['吃']],
  ['chifan', ['吃饭']],
  ['he', ['和', '喝', '河']],
  ['zhe', ['这', '着']],
  ['zheli', ['这里']],
  ['zhege', ['这个']],
  ['na', ['那', '哪', '拿']],
  ['nali', ['那里', '哪里']],
  ['nage', ['那个', '哪个']],
  ['shenme', ['什么']],
  ['zenme', ['怎么']],
  ['zenmeyang', ['怎么样']],
  ['weishenme', ['为什么']],
  ['yinwei', ['因为']],
  ['suoyi', ['所以']],
  ['danshi', ['但是']],
  ['keshi', ['可是']],
  ['ruguo', ['如果']],
  ['suiran', ['虽然']],
  ['ranhou', ['然后']],
  ['yihou', ['以后']],
  ['yiqian', ['以前']],
  ['yiqi', ['一起']],
  ['yixia', ['一下']],
  ['yidian', ['一点']],
  ['yiding', ['一定']],
  ['yige', ['一个']],
  ['yibian', ['一遍', '一边']],
  ['yi', ['一', '以', '已', '意', '衣', '医']],
  ['er', ['二', '儿', '而']],
  ['san', ['三', '散']],
  ['si', ['四', '死', '思', '司']],
  ['wu', ['五', '午', '物', '无', '务']],
  ['liu', ['六', '流', '留']],
  ['qi', ['七', '起', '期', '气', '骑']],
  ['ba', ['八', '吧', '把', '爸']],
  ['jiu', ['九', '就', '久', '旧']],
  ['shi', ['十', '是', '时', '事']],
  ['bai', ['百', '白', '摆']],
  ['qian', ['千', '前', '钱']],
  ['wan', ['万', '晚', '完', '玩', '碗']],
  ['qing', ['请', '清', '情', '晴', '轻']],
  ['qingwen', ['请问']],
  ['xiexie', ['谢谢']],
  ['duibuqi', ['对不起']],
  ['meiguanxi', ['没关系']],
  ['buhaoyisi', ['不好意思']],
  ['putonghua', ['普通话']],
  ['kaoshi', ['考试']],
  ['wenti', ['问题']],
  ['fenshu', ['分数']],
  ['fenzhong', ['分钟']],
  ['xiaoshi', ['小时']],
  ['xuyao', ['需要']],
  ['zhuyi', ['注意']],
  ['zhunbei', ['准备']],
  ['kaishi', ['开始']],
  ['jieshu', ['结束']],
  ['mingbai', ['明白']],
  ['zhidao', ['知道']],
  ['renshi', ['认识']],
  ['juede', ['觉得']],
  ['xiwang', ['希望']],
  ['bangzhu', ['帮助']],
  ['zhaogu', ['照顾']],
  ['fujin', ['附近']],
  ['limian', ['里面']],
  ['waimian', ['外面']],
  ['shangmian', ['上面']],
  ['xiamian', ['下面']],
  ['zuibian', ['嘴边']],
  ['li', ['里', '离', '理', '力', '礼']],
  ['shang', ['上', '商', '伤']],
  ['xia', ['下', '夏', '吓']],
  ['zhong', ['中', '重', '种', '钟']],
  ['wai', ['外']],
  ['qian', ['前', '钱', '千']],
  ['hou', ['后', '候']],
  ['dui', ['对', '队']],
  ['cuo', ['错']],
  ['kuai', ['快', '块', '筷']],
  ['kuaizi', ['筷子']],
  ['man', ['慢', '满']],
  ['xin', ['新', '心', '信', '辛']],
  ['lao', ['老', '劳']],
  ['gao', ['高', '告']],
  ['chang', ['长', '常', '场', '唱', '尝']],
  ['duan', ['短', '段']],
  ['yuan', ['远', '员', '圆', '元', '院']],
  ['jin', ['近', '进', '紧', '今', '金']],
  ['nan', ['难', '男', '南']],
  ['rongyi', ['容易']],
  ['jiandan', ['简单']],
  ['feichang', ['非常']],
  ['tebie', ['特别']],
  ['bijiao', ['比较']],
  ['zui', ['最', '嘴']],
  ['geng', ['更']],
  ['zhen', ['真', '阵']],
  ['gangcai', ['刚才']],
  ['zuijin', ['最近']],
  ['zong', ['总']],
  ['jingchang', ['经常']],
  ['meitian', ['每天']],
  ['mei', ['每', '没', '美']],
  ['suoyou', ['所有']],
  ['dajia', ['大家']],
  ['bieren', ['别人']],
  ['ziji', ['自己']],
  ['xiang', ['想', '向', '像']],
  ['gei', ['给']],
  ['rang', ['让']],
  ['ba', ['把', '吧', '爸']],
  ['bei', ['被', '北', '杯', '背']],
  ['cong', ['从']],
  ['dao', ['到', '道', '倒']],
  ['wang', ['往', '忘', '网', '望']],
  ['li', ['离', '里', '理']],
  ['gen', ['跟']],
  ['bi', ['比', '笔', '必', '毕']],
  ['de', ['的', '得', '地']],
  ['zhe', ['着', '这']],
  ['guo', ['过', '国', '果']],
  ['ma', ['吗', '妈', '马']],
  ['ba', ['吧']],
  ['ne', ['呢']],
  ['a', ['啊', '阿']],
  ['ya', ['呀']],
  // Characters that appear in HSK 4 sentences / stories / writing prompts
  ['lin', ['临']],
  ['jie', ['介', '节', '接', '街', '姐', '借', '解', '界']],
  ['xiu', ['休', '修', '秀']],
  ['jue', ['决', '绝', '觉', '角', '脚']],
  ['ji', ['几', '机', '记', '计', '级', '极', '即', '急', '挤', '季', '寄', '技', '继']],
  ['nu', ['努', '怒']],
  ['hua', ['化', '话', '画', '花', '华', '划']],
  ['ban', ['半', '班', '办', '板', '版', '般']],
  ['ka', ['卡']],
  ['shi', ['史', '使', '始', '士', '示', '世', '式', '适', '释']],
  ['qi', ['启', '其', '奇', '齐', '器', '气', '汽']],
  ['ku', ['哭', '苦', '库', '裤']],
  ['jian', ['坚', '间', '见', '件', '建', '简', '检', '减', '健', '践', '键', '荐']],
  ['jing', ['境', '静', '京', '经', '精', '睛', '景', '警', '竟', '净']],
  ['yi', ['姨', '宜', '疑', '移', '易', '益', '义', '议']],
  ['feng', ['封', '风', '丰', '疯', '峰', '逢']],
  ['zhan', ['展', '站', '占', '战', '沾']],
  ['dai', ['带', '代', '待', '袋', '戴', '贷']],
  ['chuang', ['床', '窗', '创']],
  ['lu', ['录', '路', '陆', '露', '绿', '旅', '虑']],
  ['mang', ['忙', '盲']],
  ['guan', ['惯', '关', '观', '管', '馆', '官', '冠']],
  ['huo', ['或', '活', '火', '货', '获', '伙']],
  ['ze', ['择', '则', '责', '泽']],
  ['tiao', ['挑', '条', '跳', '调']],
  ['miao', ['描', '秒', '妙', '苗']],
  ['fu', ['服', '夫', '福', '副', '富', '负', '父', '付', '复', '附']],
  ['wei', ['未', '为', '位', '味', '围', '委', '卫', '危']],
  ['li', ['李', '立', '例', '利', '历', '厉', '力']],
  ['zhuo', ['桌', '捉']],
  ['lou', ['楼', '漏']],
  ['xin', ['欣', '新', '心', '信', '辛']],
  ['yin', ['音', '因', '银', '引', '印', '阴']],
  ['sha', ['沙', '杀', '傻']],
  ['yuan', ['源', '原', '员', '圆', '元', '院', '远', '愿']],
  ['che', ['车', '澈']],
  ['lian', ['炼', '连', '练', '脸', '联', '恋']],
  ['chuan', ['穿', '船', '传']],
  ['di', ['第', '地', '低', '底', '弟', '帝']],
  ['zhi', ['织', '只', '知', '直', '指', '纸', '支', '枝', '职', '止', '治', '志', '质']],
  ['shao', ['绍', '少', '烧', '稍']],
  ['lv', ['绿', '律', '旅', '虑']],
  ['yan', ['言', '眼', '严', '研', '烟', '盐', '演', '颜']],
  ['jiang', ['讲', '将', '江', '奖', '降', '酱']],
  ['su', ['诉', '素', '速', '塑', '宿']],
  ['gai', ['该', '改', '盖', '概']],
  ['huang', ['谎', '黄', '慌', '皇']],
  ['gui', ['贵', '规', '归', '鬼', '柜']],
  ['shang', ['赏', '上', '商', '伤']],
  ['zou', ['走', '奏']],
  ['pao', ['跑', '炮', '泡']],
  ['yun', ['运', '云', '允']],
  ['shu', ['述', '书', '数', '树', '输', '熟', '属']],
  ['xuan', ['选', '宣', '宣', '旋']],
  ['tou', ['透', '头', '投']],
  ['zao', ['造', '早', '澡', '遭', '灶']],
  ['yu', ['遇', '雨', '语', '育', '预', '鱼', '与', '于', '余']],
  ['bi', ['避', '比', '笔', '必', '毕', '鼻', '彼']],
  ['duan', ['锻', '短', '段', '断']],
  ['ling', ['领', '零', '另', '令', '灵']],
  ['hei', ['黑', '嘿']],
];

function buildPinyinMap(): Map<string, string[]> {
  const map = new Map<string, string[]>();

  const addEntry = (key: string, value: string, prioritize = false) => {
    if (!key || !value) return;
    const existing = map.get(key) ?? [];
    if (existing.includes(value)) return;
    if (prioritize) {
      map.set(key, [value, ...existing]);
    } else {
      map.set(key, [...existing, value]);
    }
  };

  // 1. Add core high-frequency HSK 1-3 entries first
  for (const [py, chars] of CORE_PINYIN_ENTRIES) {
    for (const ch of chars) {
      addEntry(py, ch);
    }
  }

  // 2. Index all 1,000 New HSK 4 vocabulary words (whole words and single characters)
  const hsk4Vocab = hsk4VocabRaw as HskVocabWord[];
  for (const item of hsk4Vocab) {
    const fullKey = normalizePinyinKey(item.pinyin);
    addEntry(fullKey, item.simplified);
    // Also support 'u' instead of 'v' for convenience (e.g. lu vs lv)
    if (fullKey.includes('v')) {
      addEntry(fullKey.replace(/v/g, 'u'), item.simplified);
    }
    indexAnnotatedText(item.simplified, item.pinyin, addEntry);
  }

  // 3. Index words & syllables from our HSK 4 sentences so every sentence can be typed seamlessly
  for (const sent of HSK4_SENTENCES) {
    const wordKey = normalizePinyinKey(sent.wordPinyin);
    addEntry(wordKey, sent.word, true);
    indexAnnotatedText(sent.word, sent.wordPinyin, addEntry);
    indexAnnotatedText(sent.sentence, sent.sentencePinyin, addEntry);
  }

  // 4. Index stories and writing prompts, including phrases like "yibian" -> 一边
  for (const story of HSK4_STORIES) {
    for (const sentence of story.sentences) {
      indexAnnotatedText(sentence.zh, sentence.pinyin, addEntry);
    }
  }
  for (const prompt of HSK4_WRITING_PROMPTS) {
    for (const target of prompt.targetWords) {
      addEntry(normalizePinyinKey(target.pinyin), target.zh, true);
      indexAnnotatedText(target.zh, target.pinyin, addEntry);
    }
  }

  return map;
}

const PINYIN_MAP = buildPinyinMap();

export interface PinyinCandidate {
  zh: string;
  meaning?: string;
}

const CORE_MEANINGS: Record<string, string> = {
  '我': 'I, me', '你': 'you', '他': 'he, him', '她': 'she, her', '它': 'it',
  '我们': 'we, us', '你们': 'you (plural)', '他们': 'they, them',
  '的': 'of, possessive', '了': 'completed action', '吗': 'question particle', '呢': 'question particle',
  '是': 'to be', '在': 'at, in', '有': 'to have', '不': 'not', '没': 'not have',
  '人': 'person', '大': 'big', '小': 'small', '好': 'good', '很': 'very',
  '中国': 'China', '中文': 'Chinese', '老师': 'teacher', '学生': 'student',
  '今天': 'today', '明天': 'tomorrow', '昨天': 'yesterday', '现在': 'now',
  '喜欢': 'to like', '学习': 'to study', '工作': 'work, to work', '吃': 'to eat',
  '喝': 'to drink', '看': 'to see, to read', '说': 'to speak', '听': 'to listen',
  '写': 'to write', '去': 'to go', '来': 'to come', '做': 'to do', '家': 'home, family',
  '学校': 'school', '朋友': 'friend', '水': 'water', '饭': 'meal, rice', '茶': 'tea',
  '车': 'car, vehicle', '书': 'book', '一': 'one', '二': 'two', '三': 'three',
  '这': 'this', '那': 'that', '什么': 'what', '怎么': 'how', '为什么': 'why',
  '一遍': 'once, one time', '一边': 'while, on the one hand',
  '成': 'to become, to succeed', '城': 'city', '乘': 'to ride',
  '澈': 'clear', '握': 'to hold', '窝': 'nest', '按': 'to press, according to',
  '时': 'time', '照': 'according to, to shine',
};

function shortMeaning(raw: string): string {
  const first = raw.split(/[,;；，]/)[0].trim();
  return first.length > 30 ? `${first.slice(0, 29)}…` : first;
}

function buildMeaningMap(): Map<string, string> {
  const map = new Map<string, string>();
  for (const [zh, en] of Object.entries(CORE_MEANINGS)) {
    map.set(zh, shortMeaning(en));
  }
  for (const item of hsk4VocabRaw as HskVocabWord[]) {
    if (item.meanings?.[0]) map.set(item.simplified, shortMeaning(item.meanings[0]));
  }
  for (const sent of HSK4_SENTENCES) {
    if (sent.wordMeaning) map.set(sent.word, shortMeaning(sent.wordMeaning));
  }
  for (const prompt of HSK4_WRITING_PROMPTS) {
    for (const target of prompt.targetWords) {
      if (target.en) map.set(target.zh, shortMeaning(target.en));
    }
  }
  return map;
}

const MEANING_MAP = buildMeaningMap();

function collectCandidateZh(key: string, exact: string[]): string[] {
  if (exact.length >= 7) return exact.slice(0, 7);

  // Prefix matches so typing e.g. "anp" shows "安排" right away
  const prefixMatches: string[] = [...exact];
  for (const [k, vals] of PINYIN_MAP.entries()) {
    if (k.startsWith(key) && k !== key) {
      for (const v of vals) {
        if (!prefixMatches.includes(v)) {
          prefixMatches.push(v);
          if (prefixMatches.length >= 7) return prefixMatches;
        }
      }
    }
  }

  return prefixMatches;
}

export function lookupPinyinCandidateDetails(buffer: string): PinyinCandidate[] {
  const key = buffer.toLowerCase().replace(/[^a-z]/g, '');
  if (!key) return [];
  return collectCandidateZh(key, PINYIN_MAP.get(key) ?? []).map((zh) => {
    const meaning = MEANING_MAP.get(zh);
    return meaning ? { zh, meaning } : { zh };
  });
}

export function lookupPinyinCandidates(buffer: string): string[] {
  return lookupPinyinCandidateDetails(buffer).map((c) => c.zh);
}
