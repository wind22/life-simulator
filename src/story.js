// The story is a directed graph. Replaying a choice after loading a save
// always produces the same result, including conditional scenes.
const chapters = ['青春序曲', '各自盛开', '柴米与玫瑰', '风雨过后', '拾花创业', '我的主场', '此生如愿']

const friend = { name: '苏梨', role: '闺蜜', detail: '睡在你上铺的姑娘，手机里存着你每一次突发奇想。' }
const suitor = { name: '高不帅', role: '追求者', detail: '花市老板的儿子。个子很高，笑起来只露一颗虎牙。' }
const boyfriend = { ...suitor, role: '男友', detail: '把第一次约会的电影票，夹在了你的紫色笔记本里。' }
const husband = { ...suitor, role: '丈夫', detail: '婚礼上，他答应每年都送你一捧亲手扎的花。' }
const daughter = { name: '高苗苗', role: '女儿', detail: '小名豆苗。第一次开口喊的不是妈妈，是「花花」。' }
const ex = { ...suitor, role: '前夫', detail: '财产风波后，你们只在商量女儿的事时联系。' }
const colleague = { name: '芳姨', role: '环卫师傅', detail: '带你跑第一趟早班的人，闭着眼也能画出花市地图。' }
const partner = { ...friend, role: '合伙人', detail: '把下铺的室友变成了合伙人，管账比当年查寝还严。' }
const mentor = { name: '唐岚', role: '导师', detail: '植物学教授，教你把每次失败都写进实验记录。' }
const admirers = [
  ['陆川', '摄影师', '总在你笑得最开心时按下快门。'],
  ['许澈', '钢琴家', '为你写的第一首曲子叫《小满》。'],
  ['程野', '潜水教练', '想带你去看夜里发光的海。'],
  ['乔安', '甜品师', '记得你喜欢的玫瑰蛋糕要少放糖。'],
  ['沈星', '插画师', '有一本只画你背影的速写本。'],
]
function sweetheart(index, age) {
  const [name, job, detail] = admirers[index]
  return { name, role: '恋人', detail: `相识时${age}岁，${job}。${detail}` }
}

export function initialGame() {
  return {
    id: 'intro', chapterNumber: 1, age: 20, job: '大学生',
    money: 3000, mood: 85, health: 90, skill: 60,
    contacts: [{ ...friend }],
  }
}

function page(chapter, art, title, text, ...choices) {
  return { chapter: chapters[chapter - 1], art, title, text, choices }
}
function ending(art, title, text) {
  return page(7, art, title, text)
}
// Deltas are ordered like the four indicators in the game header.
function option(icon, label, next, years, [money, mood, health, skill], changes = {}) {
  return { icon, label, next, years, money, mood, health, skill, changes }
}
const sanitation = option('sprout', '穿上橙马甲，做环卫工', 'street', 1, [6000, 5, -4, 5],
  { job: '环卫工', contacts: [colleague] })
const meet = option('letter', '答应高不帅的约会邀请', 'date', 1, [-80, 8, 2, 0], { contacts: [suitor] })
const studio = option('diary', '接下苏梨的插画订单', 'studio', 1, [8000, 4, -3, 7], { job: '插画师' })
const flowerShop = option('sprout', '在老街开一家小花店', 'littleShop', 6, [240000, 18, 9, 9], { job: '花店老板' })
const artClass = option('book', '给街坊们开一间画室', 'artClass', 8, [340000, 20, 8, 10], { job: '美术老师' })
const plantClass = option('book', '带孩子们上植物课', 'teacher', 8, [300000, 19, 6, 10], { job: '自然课老师' })

const story = {
  intro: page(1, 'campus', '毕业前的抉择', '毕业季悄然而至，面对充满未知的未来，\n你打算如何迈出第一步？',
    option('case', '投递简历，开始职场生活', 'jobs', 1, [-200, 2, -1, 3], { job: '应届毕业生' }),
    option('books', '继续深造，准备考研', 'study', 1, [-1200, -6, -4, 10]),
    option('letter', '接受邀约，赴一场约会', 'date', 0, [-80, 8, 1, 0], { contacts: [suitor] }),
  ),
  jobs: page(1, 'campus', '第一份工作', '毕业照刚拍完，三份录用通知同时亮起。苏梨凑过来，等你揭晓答案。',
    option('case', '去广告公司做设计师', 'design', 1, [18000, 1, -6, 9], { job: '设计师' }),
    option('book', '去研究所当科研助理', 'lab', 1, [9000, 5, -2, 10], { job: '科研助理', contacts: [mentor] }),
    sanitation,
  ),
  study: page(1, 'campus', '录取通知书', '你考上了植物学研究生！同一天，设计公司和一位老同学也发来了邀请。',
    option('sprout', '跟唐教授研究鲜花保鲜', 'lab', 2, [12000, 10, -4, 15], { job: '研究生', contacts: [mentor] }),
    option('case', '放弃入学，投身设计', 'design', 1, [18000, 3, -6, 7], { job: '设计师' }),
    meet,
  ),
  design: page(2, 'work', '被抹去的署名', '你画的花市海报一夜走红。到了颁奖那天，台上站的却是主管。',
    option('diary', '带上草稿，要求补署名', 'studio', 1, [26000, 10, -2, 9], { job: '插画师' }),
    option('crown', '换家公司，亲自带团队', 'director', 8, [760000, 10, -8, 20], { job: '创意总监' }),
    meet,
  ),
  lab: page(2, 'work', '第七天的玫瑰', '实验室的玫瑰撑过了第七天。唐教授问你，想把这瓶保鲜液带去哪里？',
    option('sprout', '到花市，救活滞销的花', 'flowers', 1, [18000, 8, -2, 8], { job: '研发员' }),
    option('books', '留下读博，继续做实验', 'phd', 4, [48000, 3, -5, 14], { job: '植物学博士' }),
    meet,
  ),
  phd: page(2, 'work', '温室外的世界', '博士答辩那天，唐教授把温室钥匙交给了你。身后的小学生们踮着脚往里看。',
    option('star', '留下来，建种子库', 'scientist', 35, [1670000, 18, 5, 10], { job: '植物学家' }),
    plantClass,
    option('sprout', '带着保鲜专利去创业', 'flowers', 1, [100000, 8, -4, 8], { job: '研发员' }),
  ),
  date: page(2, 'campus', '他叫高不帅', '花艺课后，高不帅捧着一束歪歪扭扭的花，红着脸说：「花是我扎的，喜欢你也是真的。」',
    option('heart', '牵起他的手，谈场恋爱', 'proposal', 2, [20000, 12, 3, 4], { job: '花艺师', contacts: [boyfriend] }),
    option('diary', '答应他，约好一起记账', 'proposal', 2, [32000, 7, 2, 7], { job: '花艺师', ledger: true, contacts: [boyfriend] }),
    option('case', '只做朋友，去接插画单', 'studio', 2, [18000, 4, -2, 10],
      { job: '插画师', contacts: [{ ...suitor, role: '朋友', detail: '那束花没送出去，你却成了他的花店海报设计师。' }] }),
  ),
  proposal: page(2, 'work', '藏在花里的戒指', '相恋两周年，你在花店找到一枚戒指。高不帅守在门外，紧张得忘了进来。',
    option('heart', '嫁给他，合开夫妻花店', 'baby', 2, [48000, 10, -4, 6], { job: '花店店主', contacts: [husband, daughter] }),
    option('book', '签好婚前协议，再领证', 'baby', 2, [56000, 6, -3, 8], { job: '花艺师', ledger: true, contacts: [husband, daughter] }),
    option('case', '退回戒指，去追插画梦', 'studio', 1, [12000, -10, 2, 7],
      { job: '插画师', contacts: [{ ...suitor, role: '前男友', detail: '你们曾经很相爱，后来选择了不同的方向。' }] }),
  ),
  baby: page(3, 'home', '两个人变成三个', '女儿苗苗出生了。凌晨三点，奶瓶和花店的订单一起摆在你面前。',
    option('heart', '暂别花店，在家带娃', 'divorce', 4, [16000, 5, -8, 3], { job: '全职妈妈' }),
    option('people', '夫妻轮班，边带娃边工作', 'divorce', 4, [86000, 6, -5, 9], { job: '花店店主' }),
    option('books', '请他带娃，自己学财会', 'divorce', 4, [48000, 3, -2, 12], { job: '会计', ledger: true }),
  ),
  divorce: page(3, 'home', '凭什么净身出户', '高不帅要离婚。花店被他悄悄卖掉，房子也只写了他的名字。他说你一分钱都没出。',
    option('book', '查清流水，争回应得的', 'winter', 1, [0, -42, -12, 6], { job: '待业中', balance: 860, claim: true, contacts: [ex] }),
    option('diary', '请苏梨作证，争取调解', 'winter', 1, [0, -32, -6, 4], { job: '待业中', balance: 8200, contacts: [ex] }),
    option('case', '先搬走，重新找工作', 'winter', 1, [0, -36, -8, 2], { job: '待业中', balance: 1800, contacts: [ex] }),
  ),
  winter: s => page(4, 'home', '出租屋里的冬天',
    s.claim
      ? '积蓄都投进了房子，官司还没结。卡里只剩八百六，苗苗却把唯一的热包子分给了你。'
      : '离婚后，你带着苗苗搬进出租屋。房租快到期了，你得尽快找份活干。',
    sanitation,
    studio,
    option('people', '和苏梨合伙摆花摊', 'market', 1, [9000, 12, -5, 8], { job: '摊主', contacts: [partner] }),
  ),
  street: page(4, 'street', '凌晨四点的花市', '你和芳姨扫完了半条街。垃圾桶旁，昨夜婚礼留下的玫瑰还沾着水珠。',
    option('heart', '挑出好花，扎一束试试', 'flowers', 1, [8200, 14, -2, 6]),
    option('diary', '画一条更省力的清扫路线', 'station', 2, [22000, 7, 6, 8], { job: '环卫班长' }),
    option('book', '去学校办旧花再生课', 'station', 2, [19000, 12, 3, 9], { job: '环卫宣讲员' }),
  ),
  station: page(4, 'street', '花市的新规矩', '站里采纳了你的建议，鲜花和杂物分开收。每天能少运两车垃圾，站长请你挑新岗位。',
    option('sprout', '承包旧花回收业务', 'flowers', 1, [32000, 10, -3, 8], { job: '回收专员' }),
    option('crown', '竞选站长，推进街区改造', 'cleanCity', 7, [275000, 16, 5, 12], { job: '环卫站长' }),
    plantClass,
  ),
  studio: page(4, 'work', '第一张支票', '苏梨把你画的花市做成了明信片，三天就卖光了。婚庆公司也找上门来。',
    option('letter', '把旧花做成婚礼请柬', 'flowers', 1, [16000, 10, 0, 9]),
    artClass,
    option('star', '带着作品去参加国际展', 'director', 6, [490000, 20, -3, 11], { job: '艺术总监' }),
  ),
  flowers: s => page(5, s.job === '环卫工' ? 'street' : 'work', '被丢掉的生意',
    '一车旧花做成的花礼，不到午饭就卖光了。第二天一早，花市老板们排队来送花。',
    s.money >= 100000
      ? option('case', '盘下店面，创办「满枝」', 'business', 1, [-80000, 12, 0, 8], { job: '创始人' })
      : option('case', '租下店面，创办「满枝」', 'business', 1, [-8000, 10, -4, 6], { job: '创始人' }),
    option('people', '拉苏梨入股，开网店', 'business', 1, [-3600, 15, 3, 7], { job: '联合创始人', contacts: [partner], online: true }),
    option('coin', '摆摊试水，攒点启动金', 'market', 1, [38000, 9, -3, 7], { job: '摊主' }),
  ),
  market: page(5, 'work', '花摊前的长队', '周五傍晚，最后一束也卖掉了。排在队尾的酒店经理递来一张名片。',
    option('case', '谈下酒店订单，创办满枝', 'business', 1, [50000, 8, -5, 8], { job: '创始人' }),
    flowerShop,
    plantClass,
  ),
  business: s => page(5, 'work', '不敢接的大单',
    s.online
      ? '满枝网店冲上热榜，一夜涌进三千单！苏梨盯着打印机里吐不完的小票，愣住了。'
      : '满枝开业不久，全城婚博会就订了三千份花礼。可店里连十把剪刀都凑不齐。',
    option('people', '召集街坊，按件分红', 'fame', 5, [3800000, 18, 10, 12], { job: '董事长' }),
    s.skill >= 90 && s.health >= 65
      ? option('star', '自己带队，挑战极限', 'fame', 2, [5200000, 10, -9, 14], { job: '总经理' })
      : option('star', '自己带队，挑战极限', 'storm', 2, [-8000, -17, -8, 4], { job: '总经理' }),
    flowerShop,
  ),
  storm: page(5, 'work', '凌晨两点的灯', '连续几晚没睡，团队还是没赶上交货。赔掉八千元，你坐在空荡荡的花店里。',
    option('people', '请苏梨重整团队，再出发', 'fame', 7, [3000000, 25, 15, 14], { job: '董事长', contacts: [partner] }),
    flowerShop,
    artClass,
  ),
  fame: page(6, 'boss', '女老板的桃花运', '满枝开遍全国。庆功宴上，五位二十多岁的帅哥向你告白，都愿意和你一起生活。',
    option('heart', '我全都要！养五位帅哥', 'cruise', 1, [-600000, 18, 6, 1],
      { contacts: admirers.map((_, i) => sweetheart(i, 24 + i)) }),
    option('letter', '只牵摄影师陆川的手', 'oneLove', 12, [6500000, 15, 8, 4], { contacts: [sweetheart(0, 24)] }),
    option('crown', '享受单身，投资女性创业', 'fund', 15, [9200000, 16, 8, 8], { job: '投资人' }),
  ),
  cruise: page(6, 'boss', '六个人的假期', '五位恋人排好做饭和洗碗的值日表，把行李箱推到你面前。第一站，听你的！',
    option('crown', '包下游艇，环游世界', 'perfect', 40, [18000000, 20, 6, 8], { job: '退休董事长' }),
    option('sprout', '去海边，盖六人的家', 'island', 30, [7600000, 17, 8, 6], { job: '民宿老板' }),
    option('music', '回老街办一场玫瑰舞会', 'dance', 35, [10000000, 18, 7, 8], { job: '退休董事长' }),
  ),

  perfect: s => ending('boss', '小满，大圆满', s.contacts.some(c => c.name === daughter.name)
    ? '你养着五位帅气恋人，坐游艇看遍了世界。晚年，苗苗问你这辈子最得意的事。你笑了：「那年，我捡起了第一朵玫瑰。」'
    : '五位恋人陪你看遍了世界。白发苍苍时，六个人还在争谁来洗碗。你在旅行日记的最后一页写下「此生，大圆满」。'),
  island: ending('boss', '海风里的六把椅子', '海边小院开成了民宿。五位恋人负责掌勺、弹琴、潜水、画画和拍照，你负责每天挑一朵花，别在自己耳边。'),
  dance: ending('boss', '玫瑰不散场', '老街的舞会办了三十五届。你和五位恋人跳完最后一支舞，才发现街边卖花的小姑娘们，已经成了下一代女老板。'),
  oneLove: ending('boss', '镜头里的春天', '陆川为你拍了整整十二年。影展上最受欢迎的那张，是你穿着旧围裙，抱着第一家花店的招牌笑得直不起腰。'),
  fund: ending('boss', '一百个她', '第一百位受资助的女老板寄来一双手套。她说创业那天冷得握不住笔，你把自己的手套给了她。你忽然想起年轻时的自己。'),
  littleShop: ending('work', '巷口有花', '老街的人都知道，打烊前十分钟能在你这里领一束花。六年过去，你有了自己的小店、一只猫和从不加班的周末。'),
  teacher: ending('work', '种下一个春天', '从一盆豆芽开始，你带着学生种出了一座屋顶花园。多年后，第一届学生带着自己的孩子回来，认出了他们种的树。'),
  artClass: ending('work', '画室的灯', '每到放学，你的画室总会挤满孩子。墙上挂着第一幅花市插画，那时的你还没想到，自己会这么喜欢当老师。'),
  director: ending('boss', '这次写我的名字', '国际设计展上，那条熟悉的花市小巷铺满整面墙。作品下方，你把自己的名字和团队每位成员的名字印得一样大。'),
  scientist: ending('work', '留给明天的种子', '你和唐教授攒下了三千多种植物的种子。退休那天，你把温室钥匙交给了一个紧张得手心冒汗的姑娘。'),
  cleanCity: ending('street', '清晨的城市', '你当上了站长。新电车上路那天，芳姨终于赶得及回家吃早饭。七年里，你让这座城市的每条街都多了一处工人休息站。'),
}

function currentPage(state) {
  const entry = story[state.id]
  return typeof entry === 'function' ? entry(state) : entry
}

const courtOutcomes = {
  flowers: '旧花做的花礼也有了回头客。是时候创业了。',
  station: '站里采纳了你的建议，还请你挑个新岗位。',
  business: '满枝刚开业，就接到三千份花礼的大单。',
  littleShop: '你在老街开了一间小花店。每到打烊前十分钟，街坊们都会来领你送的花。',
  teacher: '你带孩子们种出了一座屋顶花园。最先结果的番茄是苗苗种的，她把第一颗留给了你。',
  artClass: '你把家搬到了画室楼上。每到放学，苗苗和小伙伴们都会跑来学画画。',
  director: '你带着苗苗去看自己的国际设计展。她在一整面墙的画里，一眼认出了你们曾经住过的巷子。',
}

export function scene(state) {
  const { choices, chapter, ...content } = currentPage(state)
  if (state.payout) {
    const result = state.ledger ? '凭当年的账本，你打赢官司，追回四十万！' : '官司赢了，你追回了十万元！'
    content.text = result + courtOutcomes[state.id]
  }
  const prefix = choices.length ? `第${'一二三四五六'[state.chapterNumber - 1]}章` : '终章'
  return { ...content, chapter: `${prefix} · ${chapter}`, choices: choices.map(({ label, icon }) => ({ label, icon })) }
}

const clamp = value => Math.min(100, Math.max(0, value))

export function choose(state, index) {
  const choice = currentPage(state).choices[index]
  if (!choice) return state
  const { next, years, money, health, mood, skill, changes } = choice
  const { contacts = [], balance, ...fields } = changes
  const people = new Map(state.contacts.map(person => [person.name, person]))
  for (const person of contacts) people.set(person.name, { ...person })

  // The court payout arrives once the player has an income again.
  const payout = state.claim && state.id !== 'winter' ? (state.ledger ? 400000 : 100000) : 0
  const updated = {
    ...state, ...fields,
    id: next,
    age: state.age + years,
    money: Math.max(0, balance ?? (state.money + money + payout)),
    health: clamp(state.health + health),
    mood: clamp(state.mood + mood),
    skill: clamp(state.skill + skill),
    contacts: [...people.values()],
    claim: payout ? false : !!(fields.claim ?? state.claim),
    payout,
  }
  // Careers that bypass the marriage chapter still get sequential numbers.
  if (currentPage(state).chapter !== currentPage(updated).chapter) updated.chapterNumber++
  return updated
}
