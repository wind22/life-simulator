// All effects, including random rolls, happen on choice. Inspecting an event
// or restoring the same month from disk must never change the next outcome.
function result(s, text, delta = {}, flags = {}) {
  for (const [key, change] of Object.entries(delta)) {
    const next = s[key] + change
    s[key] = key === 'money' ? next : Math.max(0, Math.min(100, next))
  }
  Object.assign(s.flags, flags)
  return text
}

function option(icon, label, outcome, delta, flags) {
  const run = typeof outcome === 'function' ? outcome : s => result(s, outcome, delta, flags)
  return { icon, label, run }
}

function stories(s, add, follow) {
  const { flags: f, turn: t, age } = s

  if (age <= 35) {
    add('tea', '苏梨的凉茶铺', '苏梨想接下妈妈的凉茶铺，缺了最后一笔押金。她把一杯多冰少糖的凉茶推到你面前。',
      option('coin', '借给她1200元', '苏梨写好借条，约定三个月后还钱。', { money: -1200, mood: 4 }, { lifeTea: 'loan', lifeTeaDue: t + 3 }),
      option('people', '帮她搬家腾出押金', '你俩把她的家当塞进了店铺阁楼。她答应攒够钱时请你吃顿好的。', { health: -3, skill: 2 }, { lifeTea: 'friend', lifeTeaDue: t + 3 }),
      option('letter', '替她找个便宜摊位', '菜市场同意免一个月摊租。你们第一次学会了怎么砍价。', { skill: 3 }))
  }
  if (f.lifeTeaDue <= t) {
    const loan = f.lifeTea === 'loan'
    follow('tea-storm', '卷帘门下的水', loan
      ? '到了还钱的日子。暴雨灌进凉茶铺，苏梨抱着收款盒，问你能不能再宽限几个月。'
      : '说好请客的那天，凉茶铺被暴雨淹了。苏梨站在齐膝的水里，问你还能不能开张。',
      option('sprout', '借厨房，改送瓶装茶', '你负责送茶，苏梨负责熬茶。第一趟就收到了回头单。', { money: 360, skill: 3, health: -3 }, { lifeTeaSaved: true, lifeTeaSale: t + 12 }),
      loan
        ? option('coin', '按约收回1200元', '她如数还了钱，收起了打算送你的钥匙。', { money: 1200, mood: -6 })
        : option('heart', '陪她收拾，劝她歇业', '你们坐在马路牙子上吃完一整盒融化的冰淇淋。', { mood: 5, health: -1 }))
  }
  if (f.lifeTeaSale <= t) {
    const repayment = f.lifeTea === 'loan' ? 1200 : 0
    follow('tea-sale', '凉茶铺一周年', '苏梨的瓶装凉茶进了超市。她把当初的账一笔笔结清，另包了个鼓鼓的红包，写着「救命恩人」。',
      option('coin', '收红包，跟她碰杯', '你拿到' + (repayment + 5000) + '元。她说她最穷的那天，没想到会有今天。', { money: repayment + 5000, mood: 9 }),
      option('book', '拿应得的，换她教配方', '当年的账清了，你也能闭着眼配出那杯多冰少糖。', { money: repayment, skill: 8, mood: 6 }, { lifeTeaRecipe: true }))
  }

  if (age < 45) {
    add('negative', '旧城的底片', '拆迁前一晚，老照相馆的师傅守着几箱无人认领的底片。墙上的样片里有个抱着你的年轻女人。',
      option('diary', '帮忙扫描，找出妈妈', '一千多张照片。你给每张编了号，还发现妈妈年轻时也染过蓝头发。', { skill: 3, health: -3 }, { lifeFilm: 'archive', lifeFilmDue: t + 5 }),
      option('coin', '花300元买下相机', '师傅教你调光圈，多送了你一卷旧街的胶片。', { money: -300, mood: 5 }, { lifeFilm: 'camera', lifeFilmDue: t + 5 }),
      option('letter', '把样片寄回家', '妈妈打来电话，第一句话是「这发型好看吧？」', { mood: 8 }))
  }
  if (f.lifeFilmDue <= t) {
    const archive = f.lifeFilm === 'archive'
    follow('film', '镜头里的老邻居', archive
      ? '纪录片导演来买你整理的照片。邻居们还不知道，他们小时候的模样要被挂到商场大屏上了。'
      : '你拿旧相机拍的街景火了。商场想买一张特写做海报，照片里的阿姨却嫌自己笑得不好看。',
      option('people', '逐家上门，征求同意', '愿意出镜的人聚到巷口，又拍了一张大合照。', { money: 800, mood: 6, health: -2 }, { lifeScreening: t + 18 }),
      option('case', '交付匿名版，拿制作费', '你用窗台的花盆和搪瓷杯替代了人像，收下制作费。', { money: archive ? 2600 : 1800, skill: 3 }),
      option('book', '送给社区资料馆', '馆长按你的编排摆了一整面照片墙。', { skill: 4, mood: 6 }))
  }
  if (f.lifeScreening <= t) {
    follow('screening', '露天首映礼', '新商场开张。银幕上，小巷里的人又聚在了一起。导演问你要不要随片巡展三个月。',
      option('case', '带着电影跑十座城', '三十场问答结束，嗓子哑了，钱包也鼓了。', { money: 9200, health: -6, skill: 4 }, { lifeFilmmaker: true }),
      option('people', '留下来开周末放映会', '旧邻居们各搬一把小板凳，把消失的巷子拼了回来。', { mood: 15, skill: 3 }, { lifeCinema: true }))
  }

  if (age < 30) {
    add('future', '写给十年后', '邮局门外有个绿色信箱，能把信寄到十年之后。苏梨递过来一张明信片，你想问自己什么？',
      option('coin', '「还在为房租发愁吗？」', '你把手头的余额也写进了信里。', { mood: 2 }, { lifePost: 'rent', lifePostDue: t + 120, lifeFirstCash: s.money }),
      option('music', '「你还唱歌吗？」', '你画了几颗音符，留了一行给未来的自己。', { mood: 4 }, { lifePost: 'sing', lifePostDue: t + 120 }))
  }
  if (f.lifePostDue <= t) {
    const rent = f.lifePost === 'rent'
    const better = f.homeowner || s.money - s.finance.debt > f.lifeFirstCash + 20000
    follow('future-reply', '十年前的笔迹', rent
      ? (better ? '十年前你信里最大的愿望是交得起房租。你笑着笑着，眼泪掉在了那个歪歪扭扭的「租」字上。'
        : '「还在为房租发愁吗？」十年前的你问得好认真。你把账本推到一边，重新拿起笔。')
      : '你收到十年前的明信片，试着哼了哼上面的音符。原来这首歌，你记得每一句。',
      option('diary', '写下这些年的得失', '写到第五页，你终于肯承认自己一路走得不容易。', { skill: 4, mood: 8 }),
      option('music', '约苏梨去唱通宵', '你们唱破了音，笑岔了气，好像这十年只有一个晚上。', { mood: 18, health: -3 }))
  }

  if (age >= 25 && age < 65) {
    add('night-school', '夜校最后一盏灯', '社区夜校缺一名代课老师。门口卖豆花的阿姨问，报了班，能不能学会自己看懂合同？',
      option('book', '每周三晚教她识字', '教室里的学生从一个变成十个。你重新学会了把话说简单。', { health: -2, skill: 3 }, { lifeNight: 'teach', lifeNightDue: t + 6 }),
      option('coin', '出500元添置大字书', '阿姨在扉页上一笔一画写下了你的名字。', { money: -500, mood: 8 }, { lifeNight: 'books', lifeNightDue: t + 6 }),
      option('heart', '帮她读完手头这份', '你们发现摊位租金多算了一周。她给你多舀了一勺糖。', { mood: 5 }))
  }
  if (f.lifeNightDue <= t) {
    follow('night-reunion', '豆花摊的请柬', '夜校结业了。卖豆花的阿姨读懂了整张合同，还把被多收的摊位费要了回来。她想办一所新夜校。',
      option('case', '申请社区资助做教材', '你拿到了教材编写费。每一课都是一道生活里的难题。', { money: f.lifeNight === 'teach' ? 3600 : 1800, skill: 4 }),
      option('people', '接力，把课堂开进菜场', '讲台旁摆了一口豆花锅。从此周三晚上，菜场灯火通明。', { mood: 12, skill: 5 }, { lifeTeacher: true }))
  }

  if (age >= 48 && age < 72) {
    add('choir', '榕树下缺个女高音', '买菜路过老榕树，一群头发花白的人拉住你。合唱团刚好缺一个能唱高音的人。',
      option('music', '清清嗓子，唱两句', '你唱错了一小节，旁边的大姐悄悄跟你换了位置。', { mood: 5, health: 2 }, { lifeChoir: 'voice', lifeChoirDue: t + 4 }),
      option('diary', '拍下排练，剪成短片', '连买菜的小贩都来讨录像，想给外地的女儿看看。', { skill: 4 }, { lifeChoir: 'film', lifeChoirDue: t + 4 }))
  }
  if (f.lifeChoirDue <= t) {
    follow('choir-final', '一张远方的邀请函', '榕树合唱团被邀请去海边艺术节。组委会只管食宿，火车票要自己买。有人这辈子还没看过海。',
      option('sprout', '花680元一起看海', '你们站在海边唱到日落，风把每个人的头发吹得乱糟糟。', { money: -680, mood: 16, health: 5 }, { lifeSea: true }),
      option('case', '留守后方，剪辑花絮', '电视台买下了花絮，片尾字幕里有你。', { money: f.lifeChoir === 'film' ? 3000 : 1000, skill: 3 }))
  }
}

function young(s, add) {
  if (s.age > 27) return
  add('desk', '二手书里的现金', '你在旧书摊买的《高等数学》里夹着500元，扉页上写着一个电话号码和一句「别再挂科」。',
    option('letter', '打过去问问', '电话那头的女孩说这是妈妈塞的生活费。她请你吃了顿火锅。', { mood: 8, health: 2 }),
    option('coin', '留作应急钱', '你把钱压在自己的书下。那几个字看着格外扎眼。', { money: 500, mood: -5 }))
  add('stage', '救场十分钟', '校园音乐节的主唱堵在路上。主持人看见你跟着哼歌，隔着人群把话筒递了过来。',
    option('music', '上台，赌一把', (p, rand) => rand() < (p.skill + 15) / 110
      ? result(p, '副歌一响，全场都跟着你唱。社团给了你一笔演出费。', { mood: 13, money: 800, skill: 2 }, { lifeSinger: true })
      : result(p, '你在第一句就破了音。还好台下的苏梨比你跑调得更远。', { mood: -4, skill: 4 })),
    option('people', '让主持人带全场合唱', '三百个人一起唱错了最后一句。', { mood: 6, skill: 1 }))
  add('exam', '最后一排的座位', '你在图书馆占到了最后一个带插座的位置。桌上有张字条，列着一份自学清单。',
    option('books', '照着清单啃到闭馆', '原来最难的是打开第一页。你抄了整整十页笔记。', { skill: 5, health: -3 }),
    option('sprout', '去湖边读一本闲书', '你把鞋脱在长椅底下，睡了一个没有闹钟的午觉。', { health: 5, mood: 4 }))
  add('rent-box', '纸箱里的一周', '合租室友把整间屋子堆满了快递盒。她说，帮她打包七天，酬劳现结。',
    option('case', '接活，挣900元', '你闭着眼都会扯胶带了，肩膀也酸得抬不起来。', { money: 900, health: -4 }),
    option('diary', '帮她重排打包流程', '你画了一张动线图，纸箱终于腾出了过道。', { skill: 3, mood: 3 }))
  add('holiday', '回家还是留下', '假期车票只剩一张，餐厅却开出三倍工钱。妈妈发来照片，家里已经晒好了你爱吃的鱼干。',
    option('heart', '花240元坐车回家', '站台上，妈妈背着一个比你行李箱还大的包。', { money: -240, mood: 12, health: 3 }),
    option('coin', '留下来挣1500元', '你在后厨吃了碗面。过了零点，妈妈还在等你的视频。', { money: 1500, health: -4, mood: -3 }))
  add('course', '一份奖学金', '青年创作营只剩一个全奖名额。最后一轮要当众讲述自己最狼狈的一天。',
    option('diary', '讲到自己都笑出来', '评委也笑了。奖学金和一封亲笔信一起送到你手里。', { money: 1000, skill: 3, mood: -3 }),
    option('sprout', '守住秘密，旁听课程', '你挨着窗户坐下，记住了一句「也可以只写给自己看」。', { mood: 5, skill: 2 }))
  add('bike', '最后一辆单车', '苏梨和你一起错过了末班车。路口只剩一辆共享单车，她明早六点要起床。',
    option('sprout', '让她骑，自己走回去', '你绕湖走了两公里，意外看见了流星。', { health: 4, mood: 3 }),
    option('coin', '花68元一起打车', '你们在车后排把心事说开了。', { money: -68, mood: 9 }))
}

function everyday(s, add) {
  add('cake', '蛋糕上的名字', '外卖送错了蛋糕。奶油上写着「恭喜小满，终于自由」，楼下刚好有个同名的姑娘。',
    option('heart', '去楼下替她庆祝', '她刚刚辞职。两个人一人一把叉子，坐在台阶上把蛋糕吃光了。', { mood: 9 }),
    option('letter', '送回去，附一张贺卡', '她是位插画师，回赠了你一套画材。', { skill: 3, mood: 2 }))
  add('piano', '凌晨的钢琴声', '连续第五晚，楼上的钢琴卡在同一小节。电梯里贴出一张道歉信，孩子下周就要考试。',
    option('book', '约定晚上九点后停练', '从那以后你睡得好极了。门把手上多了一串手折的小星星。', { health: 7, mood: 2 }),
    option('music', '去听听那段难住他的曲子', '你用筷子帮忙打拍子。他弹完最后一小节，站起来向你鞠了个躬。', { skill: 3, mood: 5, health: -1 }))
  add('garden', '一盆快枯的栀子', '垃圾桶旁有盆栀子花，花盆上还留着去年的生日卡。几片叶子已经完全卷了起来。',
    option('sprout', '抱回去，换土修根', '新叶子从最底下钻了出来。你每天起床都会先去看它。', { mood: 7, skill: 2 }, { lifeGarden: true }),
    option('diary', '画下来做成明信片', '旧书店愿意代售，第一批稿费到手。', { money: 320, skill: 2 }))
  if (s.flags.lifeGarden || s.flags.sweeper) {
    add('roof', '天台花园', '旧楼天台准备改花园。邻居们拿着两袋种子来找你，一袋是番茄，一袋是玫瑰。',
      option('sprout', '种菜，大家一起分', '你吃了整整一个月自己种的番茄，省下一笔菜钱。', { health: 6, money: 350 }),
      option('heart', '种花，留给夜班的人', '凌晨五点，第一束玫瑰被放到了值班室的玻璃杯里。', { mood: 11, skill: 2 }))
  }
  add('pet', '猫躲在引擎盖下', '楼下车主急得团团转，一只橘猫在车底喵喵叫。你蹲下去，发现它脖子上挂着一块小铜牌。',
    option('people', '联系失主，等她来接', '失主跑掉了一只鞋，非要塞给你三百元谢礼。', { money: 300, mood: 4 }),
    option('heart', '帮忙送到救助站', '你和救助站的小猫们玩到关门。晚饭时收到主人报平安的消息。', { mood: 10 }))
  add('picnic', '无人认领的野餐', '朋友们一个接一个取消了周末的野餐。保温袋里还装着给六个人准备的三明治。',
    option('people', '送给守门的大爷们', '他们抢着给你讲这条街几十年前的故事。', { mood: 5, skill: 2 }),
    option('sprout', '一个人沿河骑到终点', '晚霞落在水面上，你把最后一份三明治也吃完了。', { health: 7, mood: 3 }))
  add('theatre', '谢幕后的空座', '暴雨把你困在剧院门口。演员们正对着空荡荡的观众席彩排，售票员说今晚可以免费进场。',
    option('music', '当唯一的观众', '谢幕时，十几个人郑重地朝你一个人鞠躬。', { mood: 12 }),
    option('case', '帮忙整理道具', '散场后你领了临时工钱，还学会了一手舞台机关。', { money: 460, skill: 2, health: -2 }))
  add('bridge', '桥下的画摊', '画像摊的姑娘去看急诊，拜托你暂时守摊。排在第一位的顾客已经摆好了姿势。',
    option('diary', '试着画一张收钱', (p, rand) => p.skill >= 70 || rand() < .4
      ? result(p, '一口气画了八张。摊主回来后，和你平分了收入。', { money: 960, skill: 2 })
      : result(p, '顾客说画像比家里的狗还像狗。你赔着笑把钱退了。', { skill: 3, mood: -3 })),
    option('letter', '留下预约，帮她排时间', '摊主送你一张手绘肖像。上面的你看起来很从容。', { mood: 6, skill: 1 }))
  add('ferry', '大雾停航', '渡口临时停航。小旅馆只剩一间带窗的房，候船大厅却要亮一整夜的灯。',
    option('sprout', '花260元住一晚', '天亮前，海鸥在窗边叫醒了你。', { money: -260, health: 10, mood: 4 }),
    option('diary', '留在大厅写游记', '稿子在天亮时写完，旅行周刊买下了它。', { money: 900, health: -5, skill: 2 }))
  add('swim', '躺在水面上', '游泳馆的体验券今天过期。教练说第一课只学一件事，松开池边那只手。',
    option('sprout', '试着仰漂', '水托住了你，肩膀很久没有这么放松。', { health: 8 }),
    option('people', '拉苏梨一起来', '你们比赛憋气，谁都没撑过十秒就笑出了声。', { mood: 9, health: 3 }))
  add('lost', '无人接听的手机', '捡到的手机每隔几分钟就响一次闹钟，屏幕上写着「记得来接小玉」。',
    option('people', '去派出所等失主', '一个满头大汗的爸爸赶来了。你第一次见有人把感谢信写在作业本上。', { mood: 10 }),
    option('case', '交给车站，赶去兼职', '失物处回电说手机已经领走。你也赶上了兼职打卡。', { money: 580, health: -2 }))
  add('grandma', '和奶奶同款的碗', '旧货铺窗台摆着一只公鸡碗，碗沿缺了一角，像极了小时候奶奶给你盛面用的那只。',
    option('heart', '花90元带回家', '你煮了碗鸡蛋面，特地多放了一勺葱。', { money: -90, mood: 9 }),
    option('book', '请老板教你辨认瓷器', '老板从柜底搬出两摞碗，一直讲到太阳落山。', { skill: 4 }))
  add('wedding', '缺席的伴娘', '老同学的伴娘临时赶不来。她问你愿不愿意穿上那件粉色裙子，站在她身边。',
    option('heart', '花600元赶去婚礼', '她抱着你哭花了妆。摄影师把那张照片也洗了出来。', { money: -600, mood: 14 }),
    option('music', '录一段跑调的祝歌', '全场的笑声从手机里传出来，新娘把你那段歌设成了铃声。', { mood: 6 }))
  add('umbrella', '二十四把伞', '台风夜，小区义工在门口喊人。还有二十四个等在地铁站的人没带伞，雨越下越大。',
    option('people', '帮忙轮流送伞', '回家时鞋里全是水，门把手上挂着邻居送来的热汤。', { health: -2, mood: 9 }),
    option('id', '在群里安排顺路接送', '二十分钟后，名单上最后一个名字也被划掉了。', { skill: 3, mood: 3 }))
  add('radio', '电台最后一夜', '常听的深夜电台要停播了。主持人把最后一小时交给了听众，居然接通了你的电话。',
    option('heart', '谢谢陪你熬夜的人', '楼下便利店也在放这个台。你听见店员隔着窗喊「不用谢」。', { mood: 12 }),
    option('music', '临场唱一段', '节目组把你的歌剪进了片尾。第二天，手机里全是熟人的留言。', { mood: 5, skill: 3 }, { lifeSinger: true }))
  add('mural', '被刷白的墙', '童年的涂鸦墙被刷成了白色。社区征集新图案，你有一晚上时间交稿。',
    option('diary', '熬夜画出记忆里的街', (p, rand) => p.skill >= 75 || rand() < .35
      ? result(p, '稿子入选。你在墙角给小时候的自己留了一扇门。', { money: 3200, health: -4, mood: 6 })
      : result(p, '稿子没入选，但那些小店的名字你全记起来了。', { health: -3, skill: 5 })),
    option('sprout', '给孩子们留一片空白', '他们第一天就画上了一整座恐龙公园。', { mood: 8 }))
  add('recipe', '半页手写菜单', '厨房抽屉里翻出半张旧菜谱，最关键的一段被油浸透了。苏梨自告奋勇来试菜。',
    option('book', '花150元试到味道对', '第五锅刚揭盖，苏梨就说「是这个味儿！」', { money: -150, skill: 4, mood: 5 }),
    option('sprout', '就地取材，做个新口味', '两个人分完了一大碗热汤，菜谱的背面添了两行新字。', { health: 5, mood: 3 }))
  add('ticket', '两张车票的距离', '车站的屏幕闪出一班去海边的特价车。往返加住宿只要480元。你上一次看海是什么时候？',
    option('sprout', '花480元去看日出', '鞋里全是沙子。你在海边睡了这几个月最踏实的一觉。', { money: -480, mood: 12, health: 5 }, { lifeSea: true }),
    option('diary', '随手坐一班城内公交', '终点站的芦苇荡也有海浪的声音。', { mood: 5, health: 2 }))
  if (s.money >= 2000) {
    add('auction', '没开过的旧箱子', '旧货市场拍卖最后一箱唱片。没人能提前看品相。老板敲了敲桌子，起拍价800元。',
      option('coin', '出800元碰运气', (p, rand) => rand() < .28
        ? result(p, '里面有张绝版首压唱片。转手后净赚3500元！', { money: 3500, mood: 6 })
        : result(p, '箱底全受了潮。能听的几张，倒都是你喜欢的老歌。', { money: -800, mood: 3 })),
      option('music', '听完店里那首歌就走', '你记下歌名，给自己做了一张散步歌单。', { mood: 5 }))
    add('magic', '被截走的奖金', '一条短信说你拍的照片得了万元大奖，要你先交900元领奖手续费。来电的人把你的名字念得很准。',
      option('id', '查证主办方，提醒群友', '主办方已经发了辟谣公告。楼下阿姨看到你的消息，及时停下了转账。', { skill: 4, mood: 4 }),
      option('coin', '先交900元领奖', '转账后对方再没回过消息。你报了案，记住了这个教训。', { money: -900, mood: -6, skill: 2 }))
  }
  if (s.flags.lifeTeaRecipe) {
    add('tea-return', '那杯多冰少糖', '美食节评委一口就尝出了你做的凉茶。电视台要录一期节目，邀请你带一个人上台。',
      option('people', '当然是苏梨', '你们在镜头前碰杯，轻车熟路地平分了通告费。', { money: 4200, mood: 12 }),
      option('heart', '请发明配方的苏妈妈', '她第一次对着镜头说出了自己的名字。节目播出那天，整条街都在转发。', { mood: 16, skill: 6 }))
  }
  if (s.flags.lifeSinger) {
    add('song', '录音棚的红灯', '听过你唱歌的制作人发来一段旋律。曲谱最上面空着一行，等你填词。',
      option('music', '签一首广告歌', '你的声音出现在了每一班早高峰的地铁上。', { money: 3800, health: -3 }),
      option('book', '写一首自己的歌', '在每一句歌词里，你都认出了某一年的自己。', { skill: 5, mood: 9 }))
  }
}

function later(s, add) {
  if (s.age >= 28 && s.age < 50) {
    add('schoolmate', '同学群里的价目表', '同学聚会定在城里最贵的酒店，人均1600元。有人私信问你，要不要一起找个理由请假。',
      option('coin', '花1600元去赴宴', '你认出了当年的同桌。聊起第一份工作，她给你推荐了几本好书。', { money: -1600, skill: 6, mood: 6 }),
      option('heart', '约老同学吃碗路边粉', '你们从摊主开火聊到他收摊。她终于敢说自己最近过得不太好。', { mood: 9 }))
    add('dad', '爸学会了网购', '爸爸网购回来五双一模一样的鞋，又怕你笑话他，悄悄把它们藏在床底。',
      option('id', '陪他一双双退货', '爸爸学会了看订单。你也学会了慢一点说话。', { mood: 6, skill: 2 }),
      option('people', '送给社区合唱队', '五位大叔穿着同款皮鞋走上舞台，爸爸站在最中间。', { mood: 10 }))
    add('mom', '她也想去上学', '妈妈把成人美术班的报名表折了三次。她盯着学费那一栏说，买菜的钱都够用好久了。',
      option('diary', '送她一学期，花900元', '第一幅作品寄到了。画上是十八岁的你，头发上别着一颗星。', { money: -900, mood: 15 }, { lifePainting: true }),
      option('people', '陪她去公园跟人写生', '你们交换了速写本，才发现一直在偷偷画对方。', { skill: 3, mood: 6 }))
    add('dispute', '突然多出的亲戚', '老屋要拆了。多年没露面的表哥拿出一张模糊的收据，说当年修屋顶的钱该连本带利还给他。',
      option('book', '翻箱倒柜找账本', '老账本最后一行写着「已结清」。你顺手帮长辈整理了半辈子的票据。', { skill: 5, mood: -3 }),
      option('people', '请当年的工匠来喝茶', '师傅还记得修屋顶那天。表哥听到一半就红着脸告辞了。', { mood: 6, skill: 2 }))
    add('firstroom', '回到第一间出租屋', '中介带你去看朋友想租的房子。推开门，当年你在墙上画的那道身高线竟然还在。',
      option('diary', '写篇文章，投给城市周刊', '编辑把题目改成了《一平方米的春天》，稿费隔天到账。', { money: 1600, skill: 3 }),
      option('heart', '给下个房客留盆花', '你在窗台边站了一会儿，想起了第一次独自过年的晚上。', { mood: 10 }))
  }
  if (s.age >= 38) {
    add('thirty', '春游没去成的地方', '小学班长翻出当年取消的春游计划。她说，这一次不用家长签字了。',
      option('sprout', '背上水壶去爬山', '山顶的风吹乱了队形。拍照时，大家还是按当年的个头排队。', { health: 6, mood: 7 }),
      option('diary', '在山脚画一张新地图', '你给膝盖不好的同学画了一条无台阶的路。', { skill: 3, mood: 6 }))
    add('repair', '修表师傅的条件', '手表停在四点零五分。巷口的修表师傅不肯收钱，倒想请你教他用手机给孙女剪视频。',
      option('id', '互相学一门手艺', '你学会了换电池。他给孙女做了一条会唱歌的生日短片。', { skill: 5 }),
      option('music', '合拍一部修表短片', '短片结尾只剩滴答声。师傅把第一条好评念给你听。', { mood: 9, skill: 2 }))
    add('bench', '长椅的另一半', '河堤的长椅空了一半。常坐那儿下棋的大叔说，老搭档搬走以后，棋盘都快落灰了。',
      option('book', '坐下跟他学棋', '三局全输。临走时，你开始惦记第四局了。', { skill: 4, mood: 2 }),
      option('people', '在社区办场棋赛', '比赛凑齐了八桌。最后一桌最热闹，两位老搭档隔着手机下。', { mood: 12, health: -1 }))
  }
  if (s.age >= 55) {
    add('red', '一头红发', '理发师问你想怎么处理新长出来的白头发。镜子旁边那张酒红色的样卡，你已经看了好几眼。',
      option('crown', '花380元染酒红色', '玻璃橱窗映出一个很神气的女人。你忍不住转身又看了一眼。', { money: -380, mood: 12 }),
      option('sprout', '剪短，让它自然地白', '洗完头只用了三分钟。你决定以后把省下的时间用来散步。', { health: 5, mood: 4 }))
    add('stairs', '老楼加装电梯', '老楼加装电梯，住一楼的邻居担心采光。大伙推举你做调解员。',
      option('book', '带着图纸去问设计师', '电梯换了朝向，楼道里留住了下午那束光。', { skill: 5, mood: 3 }),
      option('people', '请他们去隔壁楼试乘', '体验结束，一楼的邻居主动提议在门口装扶手。', { mood: 8, health: 3 }))
    add('train', '一路慢到终点', '苏梨想坐绿皮火车去看雪。她在语音里认真地说「这回咱俩都不要再等有空了」。',
      option('sprout', '花2400元，买两张票', '清晨，窗外的树一棵棵白了。你们把相机放下，安静地看了好久。', { money: -2400, mood: 17, health: 4 }),
      option('heart', '在家乡也等一场雪', '初雪那天你们出门走了整整两小时，围巾上结满了霜。', { health: 5, mood: 6 }))
    add('letters', '旧柜子里的情书', '搬动旧柜子时掉出一沓信。你读了半天才反应过来，原来爸妈年轻时也吵过这么多次架。',
      option('diary', '按日期装订成册', '信纸由薄变厚，称呼从全名变成了「孩子她妈」。', { mood: 12 }),
      option('letter', '抄下喜欢的几句', '其中一句你抄了两遍。「明年梨树开花，我们还在那里见。」', { skill: 3, mood: 5 }))
    add('classroom', '一节反过来的课', '老年大学请你给年轻人讲一节课。前排的小姑娘举起手问，人生有标准答案吗？',
      option('book', '讲一件自己做错的事', '下课后，学生们排队来告诉你那些没敢写在简历上的故事。', { mood: 9, skill: 3 }),
      option('case', '演示谋生的看家本领', '掌声不断，教务处送来了一份讲师津贴。', { money: 2200, skill: 2 }))
    add('bird', '窗台上的空巢', '一窝燕子终于飞走了。你站在窗前，突然不知道明天清晨该做什么。',
      option('sprout', '报名清晨观鸟队', '除了燕子，原来楼下的小公园还住着二十七种鸟。', { health: 7, skill: 3 }),
      option('diary', '把它们画成一本绘本', '社区图书馆给绘本腾出了最矮的一层书架。', { skill: 4, mood: 7 }))
  }
  if (s.age >= 68) {
    add('oldkey', '最后一串钥匙', '清理抽屉时，你找到一串锈迹斑斑的钥匙。有几把，连门都已经不存在了。',
      option('heart', '每把配上一个故事', '翻到最后一页，才发现自己住过这么多地方。', { mood: 14, skill: 2 }),
      option('sprout', '送去回炉，换一个风铃', '晚风一吹，所有的家门好像同时打开了。', { health: 4, mood: 8 }))
    add('record', '给十八岁的小满', '社区口述历史的志愿者按下录音键，问你最想对十八岁的自己说一句什么。',
      option('heart', '「你可以再任性一点」', '说完这句话，你决定今天晚饭先吃甜点。', { mood: 15 }),
      option('sprout', '「别总舍不得休息」', '你关了闹钟，在阳台上晒足了一个下午的太阳。', { health: 10 }))
  }
}

// Safety-net encounters may return in another year if the player needs them.
// Ordinary stories keep stable IDs and only happen once in a lifetime.
function difficultMonths(s, add) {
  if (s.health < 42) {
    add('fatigue-' + s.age, '身体按下暂停键', '才走了两层楼，你就不得不停下来喘口气。楼道里那把折叠椅，今天终于派上了用场。',
      option('heart', '花480元做检查休养', '你把每条注意事项抄在冰箱贴上，终于肯早点睡了。', { money: -480, health: 20, mood: 3 }),
      option('sprout', '取消应酬，留几天休息', '睁眼时阳光已经照到了床尾。', { health: 12, mood: 4 }))
  }
  if (s.mood < 35) {
    add('phone-' + s.age, '屏幕上亮起的名字', '苏梨发来一张空椅子的照片。「老地方。你不用说话，我可以自己讲两小时。」',
      option('people', '坐到她旁边', '她真的讲了两小时。临走时你终于笑了一次。', { mood: 18 }),
      option('diary', '回封长信，早些睡', '她回了一枚小太阳。你把手机反扣在床头。', { mood: 9, health: 7 }))
  }
  if (s.money < 1100 || s.finance.debt > s.money + 8000) {
    add('bills-' + s.age, '余额不足', '你在收银台前放回了半袋东西。公告板上正好贴着两张临时招工单。',
      option('case', '去仓库清点，挣1800元', '几夜下来，你连梦里都在数纸箱。钱到账了。', { money: 1800, health: -6, mood: -2 }),
      option('book', '替小店记账，挣800元', '你发现一笔被忘记的押金。老板结了工资，还请你吃了顿饭。', { money: 800, skill: 2 }))
  }
}

// These branches remember how the protagonist got here, even if she has
// since left that job or sold her company.
function turningPoints(s, add, follow) {
  const f = s.flags
  if (f.divorced) {
    add('reset', '撕碎的婚纱照', '搬家师傅从床底拖出一张旧婚纱照。想起当年守在照相馆门口等样片的自己，你突然有点舍不得。',
      option('diary', '花320元，改成单人照', '相框换成了木色。你第一次注意到，当年的自己笑得那么漂亮。', { money: -320, mood: 14 }),
      option('sprout', '留下相框，做成干花画', '你把旧花瓣排成了一条向海延伸的小路。', { skill: 4, mood: 6 }))
    if (f.lawsuitWon) {
      add('helpdesk', '对面那把椅子', '一位准备离婚的姑娘在法院外认出了你。她随身带着一只塞满收据的塑料袋，拉链都合不上。',
        option('book', '陪她把票据整理到天亮', '三百张收据，排出了她在店里干过的每一个月。', { health: -4, skill: 6, mood: 6 }, { lifeWitness: true }),
        option('letter', '介绍给当年的律师', '她回信说律师接了案子。你终于敢再走一次那条路了。', { mood: 10 }))
    }
  }
  if (f.sweeper && s.career?.title !== '环卫工') {
    add('street-date', '五点钟的早餐店', '旧同事约你去吃早饭。豆浆店涨价了，四点半下早班的人却还把凳子留给了你。',
      option('heart', '花600元预付一批早餐', '老板在墙上挂了块小木牌。「穿橙马甲，今早这一餐有人请。」', { money: -600, mood: 12 }),
      option('diary', '给他们画一张歇脚地图', '地图传到了三个街区。大家又在上面添了八处能接热水的地方。', { skill: 4, mood: 5 }))
  }
  if (f.five) {
    add('gossip', '被裁掉的第六个人', '海边合照只剩五个男人，你被裁出了画面。照片配文说他们为你争风吃醋，点击量冲到了十万。',
      option('people', '征得同意，放出原图', '他们争的究竟是什么？六张嘴给了同一个答案，最后一块芒果蛋糕。', { mood: 12 }),
      option('id', '要求撤图，保留隐私', '你们一起整理证据，文章下架。手机终于安静下来。', { skill: 5, health: 3 }))
  }
  if (s.love?.child && s.turn - s.love.child.born >= 15 * 12) {
    add('ticket-home', '苗苗的单程票', '苗苗拿到外地夏校的录取信，却只买了一张去程的车票。她想在回家前，靠自己攒到返程的路费。',
      option('book', '一起设计一份赚钱计划', '她替小店画了几张招贴画。回程时，行李里还多出一双给你的鞋。', { skill: 4, mood: 5 }),
      option('heart', '给她留1000元应急', '她回来的时候把钱封进一个红包，写着「下次换我送你出门」。', { money: -1000, mood: 13 }))
  }
  if (s.age >= 32 && s.age < 60 && s.money >= 30000) {
    add('courtyard', '一张分家协议', '外婆留下的小院要出售了。舅舅说，只要你放弃对阁楼的份额，今天就能先拿两万元。纸上偏偏少了阁楼的面积。',
      option('coin', '拿两万，签字离场', '钱到得很快。几年没往来的亲戚们，也都松了口气。', { money: 20000, mood: -7 }),
      option('diary', '花3000元请人复核', '你收好复印件。独立测绘需要两个月，有人开始催你退出。', { money: -3000, mood: -5 }, { lifeYardDue: s.turn + 2 }),
      option('people', '把份额让给照顾外婆的小姨', '小姨拿出一盒外婆留给你的纽扣。最底下藏着一颗金色的小星星。', { mood: 15, skill: 2 }))
  }
  if (f.lifeYardDue <= s.turn) {
    follow('attic', '阁楼的真相', '测绘结果出来了，阁楼连着一间小铺！舅舅加价到四万，要求你在家族群里撤回所有质疑。',
      option('coin', '收四万，今天结清', '钱到你的卡上了。那张图纸，你一直没舍得扔。', { money: 40000, mood: -5 }),
      option('book', '坚持公开账目，分担风险', (p, rand) => p.skill >= 80 || rand() < .5
        ? result(p, '完整账册里还有十年的租金。你分到了八万元，小姨也拿到了她的那份。', { money: 80000, health: -5, mood: 9 }, { lifeYardWon: true })
        : result(p, '店铺还有维修欠款。折算完你只拿到一万五，但每个人都拿到了一样的明细。', { money: 15000, health: -3, skill: 5 })))
  }
  if (s.money >= 150000 || s.biz?.listed) {
    add('interview', '有价码的专访', '记者想写你从低谷翻身的故事，愿付两万元。读到最后才发现，稿子里所有帮过你的女人都变成了「神秘贵人」。',
      option('case', '要求改稿，接受报酬减半', '一万元稿费到账。苏梨把刊着自己大名的那页贴在了冰箱上。', { money: 10000, mood: 8, skill: 2 }),
      option('coin', '保留原稿，拿两万元', '文章登上热榜。苏梨看完只问了一句「我当年不是坐你旁边吗？」', { money: 20000, mood: -12 }),
      option('book', '拒绝采访，自己写回忆录', '你慢慢写出那些熟悉的名字，想把第一本送给苏梨。', { skill: 5, health: -3 }, { lifeBookDue: s.turn + 8 }))
  }
  if (f.lifeBookDue <= s.turn) {
    follow('book', '再版的条件', '回忆录的小样寄到了。出版社开出五万元买断改编权。另一家只肯按销量分成，一本书能拿五元。',
      option('coin', '签买断，落袋五万', '五万元到账。你寄出的第一本书，扉页写着「给我的上铺」。', { money: 50000, mood: 7 }),
      option('diary', '保留版权，按销量结算', (p, rand) => {
        const copies = Math.round((p.skill + p.mood) * (5 + rand() * 110))
        return result(p, '首印卖出' + copies + '本，你分到' + copies * 5 + '元。', { money: copies * 5, mood: 8 }, { lifeAuthor: true })
      }))
  }
  if (s.age >= 60 && s.money >= 60000) {
    add('grant', '十八岁的申请表', '母校寄来一摞助学申请表。最上面那个姑娘只写了两行字，「学费能自己挣，我想留点时间上课。」',
      option('books', '出12000元替她交学费', '一学期后，她寄来第一张成绩单，背面是四点起床的兼职日程表。', { money: -12000, mood: 17 }, { lifeGrant: true }),
      option('people', '帮她安排有薪实习', '你和老朋友打了几十通电话，最后收到一张工牌的照片。', { mood: 9, skill: 3, health: -2 }))
  }
}

// Keep fresh discoveries for players who skip whole seasons. A milestone
// remains available after its birthday, even when a family event took priority.
function milestones(s, add) {
  const after = (age, ...args) => { if (s.age >= age) add(...args) }
  const f = s.flags
  after(30, 'kilometre', '三十公里挑战', '有人提议每过十岁跑一次和年龄相同的公里数。可以一整个月慢慢攒，报名表正好传到你面前。',
    option('sprout', '清晨出发，每天一公里', '终点没有奖牌。你倒是记住了沿途每一家早餐店开门的时间。', { health: 9, mood: 4 }, { lifeRunner: true }),
    option('people', '在终点开个补给摊', '热茶和饭团抢手得出奇。你卖到最后，自己只剩半个。', { money: 1400, health: -2 }))
  after(33, 'seeds', '一封没有字的信', '信封里装着七粒种子。曾经的邻居想保存快要失传的老品种，找人接力种下去。',
    option('sprout', '领养种子，记下花期', '第七只花盆开出了一朵极淡的粉色小花。你把新种子分成了两包。', { skill: 5, mood: 6 }, { lifeSeeds: true }),
    option('book', '替大家整理种植档案', '你顺着邮戳画出一张种子的迁徙图。杂志社买下了发表权。', { money: 1900, skill: 2 }))
  after(36, 'forty-days', '四十天不用手机', '杂志征集四十天不用智能手机的体验者。报酬6000元，条件是全程只靠纸笔和一部老人机。',
    option('case', '接下挑战，赚6000元', '绕了好几回远路，约人也总错过。交稿那天，你默写出了所有好友的电话号码。', { mood: -9, money: 6000, skill: 3 }),
    option('heart', '只在晚饭后关机', '晚饭后多出来的一小时，足够绕着公园走两圈。', { health: 8, mood: 4 }))
  after(40, 'river', '被填上的小河', '小时候摸鱼的小河要重开了。社区来征集河岸设计稿，有人要建停车场，有人想种树。',
    option('diary', '画一条能跑步的林荫道', f.lifeRunner ? '你用跑步积累的经验拿下了设计奖，树下还有一排能系鞋带的矮凳。' : '路通了。开跑那天，你特地绕着小河走了两圈。', { money: f.lifeRunner ? 5600 : 0, health: 6, skill: 2 }),
    option('people', '保留一处能摆摊的空地', '多年不见的旧邻居又聚回来了。远远就能听见卖桂花糕的吆喝声。', { mood: 12 }))
  after(43, 'second-name', '第二个名字', '旧日记里掉出一枚印章，刻着你小时候给自己取的笔名。这名字还能用来做些什么？',
    option('book', '用笔名开设烦恼信箱', '收到的第一封信问，怎样才能活得不像别人。你想了很久才回信。', { skill: 5, mood: 3 }, { lifeLetters: true }),
    option('diary', '匿名投稿，写下这些年', '稿费汇到了真名底下。编辑仍然不知道作者长什么样。', { money: 3600, skill: 2 }))
  after(46, 'return-seeds', '玻璃房的邀请', f.lifeSeeds
    ? '当年那七粒种子，竟在异地长成了一片花海。植物园请你来给新品种取名。'
    : '植物园开放了第一间市民温室。门口的牌子上写着「欢迎带走一种从没见过的植物」。',
    option('sprout', '种在回家的必经之路', '春天来了，你的脚步在同一个地方停下了整整三十次。', { health: 5, mood: f.lifeSeeds ? 14 : 6 }),
    option('book', '帮植物园写解说词', '你把花期写成了等车的时刻表。小朋友照着它去找花，每一站都到了。', { money: f.lifeSeeds ? 5800 : 2000, skill: 4 }))
  after(49, 'record-shop', '最后一家音像店', '音像店清仓。还没来得及标价的盒子里，竟有一盘你年轻时学校文艺汇演的录像带。',
    option('music', '花800元修复旧录像', '画面不太清楚，可台下那个笑得最大声的人，你一下就认出来了。', { money: -800, mood: 14 }),
    option('people', '召集同学重新演一遍', '前奏一响，脚竟然还记得当年的舞步。', { health: 7, mood: 4 }))
  after(52, 'radio-mail', '一封迟到的回信', f.lifeLetters
    ? '一个曾给烦恼信箱写过信的女孩找到了你。她现在是一档电台节目的主持人，想让你做一期嘉宾。'
    : '老同学在电台做了档新节目，主题叫「五十岁以后还有多少第一次」。她把第一个问题留给你。',
    option('music', '去直播间回答听众来信', '热线响了一整晚。节目散场后，你在出租车里听完了重播。', { money: f.lifeLetters ? 6600 : 2300, health: -3, skill: 3 }),
    option('heart', '请她来家里，边做饭边录', '电台里留下了一段热油浇在小葱上的声音，听着就让人踏实。', { mood: 11, skill: 3 }))
  after(55, 'minute', '一分钟的海浪', '医院志愿者征集让人安心的声音，给长期住院的人听。你翻开手机里积攒了几十年的录音。',
    option('music', '选一段最喜欢的海浪', f.lifeSea ? '那次看海的录音里，除了海鸥还有你的笑声。病人说这一段最好听。' : '有人从病房寄来了一幅画，画的是他想象中海的样子。', { mood: f.lifeSea ? 16 : 10 }),
    option('sprout', '去山里录一段虫鸣', '你在草地上等到了第一声蝉叫，顺手关掉了闹钟。', { health: 8, mood: 4 }))
  after(58, 'hands', '手上的地图', '一个年轻摄影师想拍一组手的照片。她说，手比脸更会讲故事。你慢慢摊开掌心。',
    option('diary', '让她拍下最深的那道茧', f.sweeper ? '你示范了当年握扫帚的姿势。照片题目叫《第一班车之前》。' : '照片旁边有一行小字。「这一双手，养活了一个人的梦想。」', { money: 2000, mood: f.sweeper ? 12 : 5 }),
    option('book', '换过相机，也给她拍一张', '你教她摆姿势，她教你调光圈。墙上挂出了两代人的手。', { skill: 4, mood: 7 }))
  after(61, 'roommates', '再当一次室友', '苏梨想租一间乡下小屋，和你像当年那样合住一个月。她说自己现在不敢爬上铺了。',
    option('people', '花2600元赴约', '两张单人床并排摆着，说话不用再对着床板。你们一聊就聊到了天亮。', { money: -2600, mood: 18, health: 6 }),
    option('heart', '让她来家里住一周', '你们用一周时间做完了当年宿舍不许开火做的菜。', { health: 4, mood: 9 }))
  after(64, 'shoes', '鞋底的三千里', '修鞋铺里摆着一双满是补丁的登山鞋。主人在旁边留言，愿意给任何想徒步的人当向导。',
    option('sprout', '从家门口的绿道走起', '你们慢慢走完了第一条古道，找到了三座消失在导航里的石桥。', { health: 9, mood: 6 }),
    option('diary', '替向导口述一本游记', '印刷厂寄来样书。扉页画着一双看起来还能走很远的旧鞋。', { money: 4200, skill: 4 }))
  after(67, 'open-house', '旧校舍开放日', '母校准备拆掉旧校舍。教室里摆着粉笔，黑板上留下了最后一道作文题「我的理想」。',
    option('diary', '填上自己已经做到的事', '你一条一条写下去，写到黑板不够用。', { mood: 16 }),
    option('book', '写下未来要学的本领', '第二天你就去上了第一节课。坐在旁边的新同学刚满十八岁。', { skill: 7, mood: 5 }))
  after(70, 'hour-bank', '存进一小时', '街道开办互助站。今天帮别人一小时，以后就能换回别人陪伴你的一小时。',
    option('people', '帮邻居接送孩子', '每天的放学铃一响，就有人一路叫着小满跑向你。', { health: 6, mood: 8 }, { lifeHour: true }),
    option('book', '给新来的志愿者上课', '你把一路踩过的坑都写进了小册子。工作人员发来一笔讲课费。', { skill: 4, money: 3000 }))
  after(73, 'lanterns', '七十三盏灯', '社区给老住户办了一场灯会。每走过一个路口，就能认出一盏按旧店招牌做的花灯。',
    option('heart', '在人群里找那间凉茶铺', f.lifeTeaSaved ? '灯下写着你的名字。苏梨还记得，第一趟送凉茶的人是你。' : '甜中带苦的味道从巷口飘出来，你又要了一杯多冰少糖。', { mood: f.lifeTeaSaved ? 19 : 10 }),
    option('music', '和年轻人走完巡游全程', '你在终点接过了花灯。身后的锣鼓声，听起来像一场新的开始。', { health: 7, mood: 7 }))
  after(76, 'portrait', '今天拍张照片', f.lifeHour
    ? '互助站来了个熟面孔。你接送过的孩子长大了，今天想还给你一小时，为你拍张肖像。'
    : '照相馆推出了七十岁以上免费拍肖像的活动。摄影师问你，最喜欢自己哪个年纪的样子？',
    option('star', '就是今天，笑一个', '照片送来的时候，你给自己腾出了客厅最亮的那面墙。', { mood: 18 }),
    option('sprout', '去常走的路上，边走边拍', '你们沿着河走了一小时。最好看的那张，是回头招手的瞬间。', { health: 8, mood: 8 }))
  after(79, 'pen', '还有一页', '旧手账只剩下空白的最后一页。窗外又开学了，有个别着星星发卡的姑娘拖着行李箱，从你楼下走过。',
    option('diary', '写下自己最骄傲的事', '你在最后一行签下名字。一笔一画，还是十八岁录取通知书上的那个林小满。', { mood: 20 }),
    option('heart', '留白，出门走走', '风把空白页吹得哗哗响。你关上门，追上姑娘，帮她指了去学校的路。', { mood: 12, health: 8 }))
}

export function lifeEvents(s) {
  const events = []
  const offer = priority => (id, title, text, ...choices) => {
    events.push({ id: 'life-' + id, title, text, priority, choices })
  }
  const add = offer(false)
  stories(s, add, offer(true))
  turningPoints(s, add, offer(true))
  milestones(s, add)
  young(s, add)
  everyday(s, add)
  later(s, add)
  difficultMonths(s, add)
  return events
}
