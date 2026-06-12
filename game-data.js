// 游戏数据文件 - 根据2026世界杯球队资料和模拟游戏生成规则
// 创建日期：2026-06-12

// ============================================
// 1. 球队数据（48支球队）
// ============================================

const teamsData = {
  // Group A
  "墨西哥": { group: "A", isHost: true, strength: 4, winRates: [0.95, 0.75, 0.60, 0.50, 0.30], star: "圣地亚哥·希门尼斯", description: "中北美霸主，主场作战优势明显" },
  "南非": { group: "A", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "非洲传统球队，但近年实力下滑" },
  "韩国": { group: "A", isHost: false, strength: 4, winRates: [0.90, 0.70, 0.55, 0.45, 0.25], star: "孙兴慜、金敏在", description: "亚洲顶尖球队，孙兴慜领衔" },
  "捷克": { group: "A", isHost: false, strength: 4, winRates: [0.90, 0.70, 0.55, 0.45, 0.25], star: "帕特里克·希克", description: "欧洲中游强队，战术纪律严明" },

  // Group B
  "加拿大": { group: "B", isHost: true, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "阿方索·戴维斯、乔纳森·戴维", description: "东道主，年轻有活力" },
  "波黑": { group: "B", isHost: false, strength: 2, winRates: [0.75, 0.45, 0.30, 0.20, 0.10], star: "埃丁·哲科", description: "东欧球队，身体对抗强" },
  "卡塔尔": { group: "B", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "阿克拉姆·阿菲夫", description: "2022年世界杯东道主" },
  "瑞士": { group: "B", isHost: false, strength: 4, winRates: [0.90, 0.70, 0.55, 0.45, 0.25], star: "格拉尼特·扎卡", description: "欧洲稳定球队，擅长防守反击" },

  // Group C
  "巴西": { group: "C", isHost: false, strength: 5, winRates: [0.99, 0.85, 0.75, 0.65, 0.55], star: "内马尔、维尼修斯", description: "足球王国，五星巴西" },
  "摩洛哥": { group: "C", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "哈基姆·齐耶赫", description: "2022年世界杯四强，爆冷专业户" },
  "海地": { group: "C", isHost: false, strength: 1, winRates: [0.30, 0.10, 0.05, 0.03, 0.01], star: "未知球星", description: "加勒比海球队，实力有限" },
  "苏格兰": { group: "C", isHost: false, strength: 2, winRates: [0.75, 0.45, 0.30, 0.20, 0.10], star: "安德鲁·罗伯逊", description: "英伦三岛球队，拼抢积极" },

  // Group D
  "美国": { group: "D", isHost: true, strength: 4, winRates: [0.90, 0.70, 0.55, 0.45, 0.25], star: "克里斯蒂安·普利西奇", description: "东道主，年轻有天赋" },
  "巴拉圭": { group: "D", isHost: false, strength: 3, winRates: [0.80, 0.60, 0.45, 0.30, 0.15], star: "未知球星", description: "南美球队，作风硬朗" },
  "澳大利亚": { group: "D", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "马修·莱基", description: "大洋洲霸主，身体对抗强" },
  "土耳其": { group: "D", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "哈坎·恰尔汗奥卢", description: "西亚技术流，具备爆冷能力" },

  // Group E
  "德国": { group: "E", isHost: false, strength: 5, winRates: [0.98, 0.80, 0.70, 0.60, 0.50], star: "约书亚·基米希", description: "四星德国，战术严谨" },
  "库拉索": { group: "E", isHost: false, strength: 1, winRates: [0.25, 0.08, 0.04, 0.02, 0.01], star: "未知球星", description: "小岛球队，实力有限" },
  "科特迪瓦": { group: "E", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "塞巴斯蒂安·阿莱", description: "非洲大象，身体强壮" },
  "厄瓜多尔": { group: "E", isHost: false, strength: 2, winRates: [0.75, 0.45, 0.30, 0.20, 0.10], star: "恩纳·瓦伦西亚", description: "南美球队，高原主场优势" },

  // Group F
  "荷兰": { group: "F", isHost: false, strength: 5, winRates: [0.98, 0.80, 0.70, 0.60, 0.50], star: "维吉尔·范迪克", description: "无冕之王，全攻全守" },
  "日本": { group: "F", isHost: false, strength: 4, winRates: [0.90, 0.70, 0.55, 0.45, 0.25], star: "久保建英、三笘薰", description: "亚洲技术流代表" },
  "瑞典": { group: "F", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "亚历山大·伊萨克", description: "北欧球队，身体强壮" },
  "突尼斯": { group: "F", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "北非球队，防守反击" },

  // Group G
  "比利时": { group: "G", isHost: false, strength: 4, winRates: [0.95, 0.75, 0.60, 0.50, 0.30], star: "凯文·德布劳内", description: "欧洲红魔，黄金一代" },
  "埃及": { group: "G", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "穆罕默德·萨拉赫", description: "法老军团，依赖萨拉赫" },
  "伊朗": { group: "G", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "迈赫迪·塔雷米", description: "波斯铁骑，身体对抗强" },
  "新西兰": { group: "G", isHost: false, strength: 1, winRates: [0.35, 0.12, 0.06, 0.03, 0.01], star: "克里斯·伍德", description: "大洋洲球队，实力有限" },

  // Group H
  "西班牙": { group: "H", isHost: false, strength: 5, winRates: [0.98, 0.80, 0.70, 0.60, 0.50], star: "佩德里、加维", description: "传控足球代表，年轻有天赋" },
  "佛得角": { group: "H", isHost: false, strength: 1, winRates: [0.25, 0.08, 0.04, 0.02, 0.01], star: "未知球星", description: "非洲岛国球队，实力有限" },
  "沙特阿拉伯": { group: "H", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "西亚球队，2022年曾爆冷" },
  "乌拉圭": { group: "H", isHost: false, strength: 4, winRates: [0.90, 0.70, 0.55, 0.45, 0.25], star: "达尔文·努涅斯", description: "南美传统强队，作风硬朗" },

  // Group I (死亡之组)
  "法国": { group: "I", isHost: false, strength: 5, winRates: [0.99, 0.85, 0.75, 0.65, 0.55], star: "基利安·姆巴佩", description: "卫冕冠军（2018），夺冠最大热门" },
  "塞内加尔": { group: "I", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "萨迪奥·马内", description: "非洲冠军，具备爆冷能力" },
  "挪威": { group: "I", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "埃尔林·哈兰德", description: "北欧新星，哈兰德领衔" },
  "伊拉克": { group: "I", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "西亚球队，拼搏精神强" },

  // Group J
  "阿根廷": { group: "J", isHost: false, strength: 5, winRates: [0.99, 0.85, 0.75, 0.65, 0.55], star: "利昂内尔·梅西", description: "卫冕冠军（2022），梅西最后一舞？" },
  "阿尔及利亚": { group: "J", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "北非球队，技术流" },
  "奥地利": { group: "J", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "大卫·阿拉巴", description: "中欧球队，战术纪律严明" },
  "约旦": { group: "J", isHost: false, strength: 1, winRates: [0.30, 0.10, 0.05, 0.03, 0.01], star: "未知球星", description: "西亚球队，实力有限" },

  // Group K
  "葡萄牙": { group: "K", isHost: false, strength: 5, winRates: [0.98, 0.80, 0.70, 0.60, 0.50], star: "克里斯蒂亚诺·罗纳尔多", description: "欧洲强队，C罗最后一舞？" },
  "刚果民主共和国": { group: "K", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "非洲球队，身体强壮" },
  "乌兹别克斯坦": { group: "K", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "中亚球队，防守稳固" },
  "哥伦比亚": { group: "K", isHost: false, strength: 3, winRates: [0.85, 0.65, 0.50, 0.35, 0.20], star: "未知球星", description: "南美球队，技术流" },

  // Group L
  "英格兰": { group: "L", isHost: false, strength: 5, winRates: [0.98, 0.80, 0.70, 0.60, 0.50], star: "哈里·凯恩", description: "三狮军团，年轻有天赋" },
  "克罗地亚": { group: "L", isHost: false, strength: 4, winRates: [0.90, 0.70, 0.55, 0.45, 0.25], star: "卢卡·莫德里奇", description: "格子军团，2018年亚军" },
  "加纳": { group: "L", isHost: false, strength: 2, winRates: [0.70, 0.40, 0.25, 0.15, 0.05], star: "未知球星", description: "非洲球队，拼抢积极" },
  "巴拿马": { group: "L", isHost: false, strength: 1, winRates: [0.30, 0.10, 0.05, 0.03, 0.01], star: "未知球星", description: "中北美球队，实力有限" }
};

// 中国队数据（替补入选）
const chinaTeam = {
  name: "中国",
  strength: 2, // 全村希望
  winRates: [0.40, 0.15, 0.08, 0.05, 0.02], // 面对等级1-5的胜率
  star: "武磊、未知新星",
  description: "中国男足，奇迹制造者？"
};

// ============================================
// 2. 退赛球队和搞笑理由
// ============================================

const withdrawalReasons = [
  { team: "法国", reason: "发现足球是冒牌货，要求使用正宗法国足球" },
  { team: "巴西", reason: "签证被错误送到巴西（南美洲），全队迷路" },
  { team: "德国", reason: "战术板被狗狗咬碎，无法制定战术" },
  { team: "西班牙", reason: "全队沉迷弗拉门戈舞，忘记比赛" },
  { team: "葡萄牙", reason: "C罗要求独家代言权，否则退赛" },
  { team: "比利时", reason: "薯条供应不足，全队罢工" },
  { team: "荷兰", reason: "全队去种郁金香了" },
  { team: "墨西哥", reason: "墨西哥球迷太热情，把对手吓跑了" },
  { team: "美国", reason: "发现世界杯不在美国举办，拒绝参赛" },
  { team: "加拿大", reason: "全队去滑冰了" },
  { team: "阿根廷", reason: "梅西说要退役，全队心态崩了" }
];

// ============================================
// 3. 赛前选择选项
// ============================================

const preMatchOptions = [
  {
    id: "defense",
    name: "🛡️ 铁桶阵+低调言论",
    tactic: "摆大巴，防守反击",
    media: "谦虚低调，减少压力",
    target: "面对强队",
    bonus: { 1: [0, 5], 2: [5, 10], 3: [10, 20], 4: [20, 35], 5: [30, 50] }, // [min, max] 面对等级1-5的胜率提升
    funnyDescription: "全队练习缩在禁区，连球童都参与防守",
    funnyMedia: "赛前采访：'我们就是来凑数的，能输少点就不错了'"
  },
  {
    id: "attack",
    name: "⚔️ 全攻全守+放狠话",
    tactic: "全力进攻，高压逼抢",
    media: "放狠话，心理战",
    target: "面对弱队和同级球队",
    bonus: { 1: [20, 30], 2: [15, 25], 3: [10, 20], 4: [5, 10], 5: [0, 5] },
    funnyDescription: "全队观看《少林足球》，学习如何一脚定江山",
    funnyMedia: "赛前采访：'我们要踢出美丽足球，进他个10-0！'"
  },
  {
    id: "trick",
    name: "🎭 迷惑战术+搞怪路线",
    tactic: "随机变换阵型",
    media: "搞怪行为，扰乱对手",
    target: "任意场景，增加趣味性",
    bonus: { 1: [0, 30], 2: [0, 25], 3: [0, 20], 4: [0, 15], 5: [0, 10] }, // 随机范围
    funnyDescription: "让球员穿拖鞋训练，对手以为我们在练气功",
    funnyMedia: "赛前采访：'我们的战术是——没有战术'",
    special: { probability: 0.2, effect: "对手被我们的搞怪行为搞懵了，心态崩了", bonusAdd: 30 }
  },
  {
    id: "psychology",
    name: "🧘 心理战+练心态",
    tactic: "重点练点球、定位球",
    media: "心理辅导，团队建设",
    target: "关键比赛（淘汰赛、生死战）",
    bonus: { 1: [10, 15], 2: [8, 12], 3: [6, 10], 4: [4, 8], 5: [2, 5] },
    funnyDescription: "请来少林寺高僧为球员开光",
    funnyMedia: "赛前采访：'我们已经做好了最坏的打算——点球大战'",
    special: { penaltyBonus: 0.3, extraTimeBonus: 0.5 } // 点球大战胜率+30%，加时赛体能消耗-50%
  }
];

// ============================================
// 4. 赛中事件（搞笑事件）
// ============================================

const matchEvents = [
  // 搞笑事件（影响进球数，必须为整数）
  { type: "funny", probability: 0.2, description: "对手守门员突然被看台上的美女吸引，中国队轻松破门", effect: { teamA: 1, teamB: 0 } },
  { type: "funny", probability: 0.15, description: "中国队球员突然内急，裁判允许他先去上厕所", effect: { delay: 5 } }, // 延迟5分钟
  { type: "funny", probability: 0.18, description: "现场观众集体喊'加油'，对手心态崩了，乌龙球！", effect: { teamA: 1, teamB: 0 } },
  { type: "funny", probability: 0.12, description: "球被一只突然闯入的流浪狗叼走，比赛中断10分钟", effect: { delay: 10 } },
  { type: "funny", probability: 0.1, description: "中国队球员鞋带开了，弯腰系鞋带时意外挡住了对手的射门", effect: { teamA: 0, teamB: 0 } },

  // 红黄牌事件（影响进球数，必须为整数）
  { type: "card", probability: 0.15, description: "中国队球员吃黄牌，防守出现漏洞", effect: { teamA: 0, teamB: 1 } }, // 对手可能进球
  { type: "card", probability: 0.08, description: "对手球员吃红牌下场，中国队多一人优势", effect: { teamA: 1, teamB: 0 } }, // 中国队可能进球

  // 伤病事件（影响进球数，必须为整数）
  { type: "injury", probability: 0.1, description: "中国队主力球员受伤下场，防守变弱", effect: { teamA: 0, teamB: 1 } }, // 对手可能进球
  { type: "injury", probability: 0.06, description: "对手主力球员受伤下场，中国队机会来了", effect: { teamA: 1, teamB: 0 } }, // 中国队可能进球

  // 关键机会事件（正常）
  { type: "keyOpportunity", probability: 1.0, description: "关键机会！" } // 这个一定会触发，用于关键机会抽签
];

// ============================================
// 5. 赛后评论（搞笑）
// ============================================

const postMatchComments = {
  win: [
    "中国队赢了！全国人民激动得把电视机都砸了！",
    "奇迹！中国队创造了历史！",
    "球迷们涌上街头庆祝，交通瘫痪了！",
    "对手教练赛后表示：'这是中国队给我们上的最宝贵的一课'"
  ],
  lose: [
    "虽败犹荣，中国队输得很有艺术感",
    "中国队虽败犹荣，赢得了尊重",
    "球迷表示：'至少比国足平时踢得好'",
    "对手表示：'赢中国队压力很大，他们太不可预测了'"
  ],
  draw: [
    "平局！中国队创造了历史——第一次在世界杯上拿到平局！",
    "平局也是胜利！中国队展现了顽强的斗志",
    "球迷表示：'平局可以接受，至少没输'",
    "媒体标题：'中国队：我们是一只沉睡的雄狮'"
  ]
};

// ============================================
// 6. 结局
// ============================================

const endings = [
  {
    id: "perfect",
    name: "完美结局",
    condition: "中国队夺冠",
    description: "中国队夺得2026年世界杯冠军！全国人民沸腾了！总统亲自接见，球员们成了民族英雄！"
  },
  {
    id: "good",
    name: "好结局",
    condition: "中国队进入4强或8强",
    description: "中国队创造了历史最好成绩！虽然没能夺冠，但已经赢得了全世界的尊重！"
  },
  {
    id: "normal",
    name: "普通结局",
    condition: "中国队小组赛出线但淘汰赛首轮出局",
    description: "中国队小组赛出线了！虽然淘汰赛首轮出局，但已经超越了所有人的预期！"
  },
  {
    id: "bad",
    name: "坏结局",
    condition: "中国队小组赛未出线",
    description: "中国队小组赛未能出线...但球迷们表示：'至少我们参与了世界杯'"
  },
  {
    id: "funny",
    name: "搞笑结局",
    condition: "中国队虽然输了，但赢得了全场最佳气氛奖",
    description: "中国队虽然没能走得很远，但凭借搞笑的表现赢得了全场最佳气氛奖！球迷们表示：'这是我们看过最有趣的世界杯'"
  }
];

// ============================================
// 7. 分组数据
// ============================================

const groupsData = {
  "A": ["墨西哥", "南非", "韩国", "捷克"],
  "B": ["加拿大", "波黑", "卡塔尔", "瑞士"],
  "C": ["巴西", "摩洛哥", "海地", "苏格兰"],
  "D": ["美国", "巴拉圭", "澳大利亚", "土耳其"],
  "E": ["德国", "库拉索", "科特迪瓦", "厄瓜多尔"],
  "F": ["荷兰", "日本", "瑞典", "突尼斯"],
  "G": ["比利时", "埃及", "伊朗", "新西兰"],
  "H": ["西班牙", "佛得角", "沙特阿拉伯", "乌拉圭"],
  "I": ["法国", "塞内加尔", "挪威", "伊拉克"],
  "J": ["阿根廷", "阿尔及利亚", "奥地利", "约旦"],
  "K": ["葡萄牙", "刚果民主共和国", "乌兹别克斯坦", "哥伦比亚"],
  "L": ["英格兰", "克罗地亚", "加纳", "巴拿马"]
};
