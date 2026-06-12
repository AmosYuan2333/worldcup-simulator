// 游戏逻辑文件 - 实现关键机会抽签机制和比赛模拟
// 根据模拟游戏生成规则.md 实现（修复版）

// ==========================================
// 1. 游戏状态管理
// ==========================================

class GameState {
  constructor() {
    this.withdrawalTeam = null; // 退赛球队
    this.withdrawalReason = null; // 退赛理由
    this.chinaGroup = null; // 中国队所在小组
    this.chinaOpponents = []; // 中国队的对手
    this.currentStage = "start"; // 当前阶段：start, group, knockout, end
    this.currentMatch = 0; // 当前比赛场次
    this.groupResults = {}; // 小组赛结果
    this.knockoutResults = []; // 淘汰赛结果
    this.chinaPath = []; // 中国队的战绩
  }
}

// ==========================================
// 2. 游戏初始化
// ==========================================

function initGame() {
  const gameState = new GameState();

  // 随机选择退赛球队
  const randomIndex = Math.floor(Math.random() * withdrawalReasons.length);
  gameState.withdrawalTeam = withdrawalReasons[randomIndex].team;
  gameState.withdrawalReason = withdrawalReasons[randomIndex].reason;

  // 确定中国队所在小组
  for (const group in groupsData) {
    if (groupsData[group].includes(gameState.withdrawalTeam)) {
      gameState.chinaGroup = group;
      gameState.chinaOpponents = groupsData[group].filter(team => team !== gameState.withdrawalTeam);
      break;
    }
  }

  // 初始化小组结果
  for (const group in groupsData) {
    gameState.groupResults[group] = {
      matches: [],
      standings: groupsData[group].map(team => ({
        team: team === gameState.withdrawalTeam ? "中国" : team,
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0
      }))
    };
  }

  return gameState;
}

// ==========================================
// 3. 赛前模拟（规则2）
// ==========================================

function preMatchSimulation(gameState, opponent) {
  // 返回赛前选项供玩家选择
  return {
    opponent: opponent,
    options: preMatchOptions,
    selectOption: function(optionId) {
      // 玩家选择选项后，计算胜率加成（不告知玩家）
      const option = preMatchOptions.find(opt => opt.id === optionId);
      const opponentStrength = teamsData[opponent].strength;

      // 计算胜率加成
      let bonus = {};
      for (let strength = 1; strength <= 5; strength++) {
        const min = option.bonus[strength][0];
        const max = option.bonus[strength][1];
        bonus[strength] = min + Math.random() * (max - min);
      }

      // 特殊效果
      let specialEffect = null;
      if (option.special) {
        if (option.special.probability && Math.random() < option.special.probability) {
          specialEffect = option.special.effect;
          bonus[opponentStrength] += option.special.bonusAdd;
        }
        if (option.special.penaltyBonus) {
          specialEffect = { penaltyBonus: option.special.penaltyBonus };
        }
      }

      return {
        option: option,
        bonus: bonus,
        specialEffect: specialEffect,
        funnyDescription: option.funnyDescription,
        funnyMedia: option.funnyMedia
      };
    }
  };
}

// ==========================================
// 4. 赛中模拟 - 关键机会抽签机制（规则3）
// ==========================================

function simulateMatch(teamA, teamB, preMatchResult = null) {
  // 获取球队数据
  const teamAData = teamA === "中国" ? chinaTeam : teamsData[teamA];
  const teamBData = teamsData[teamB];

  // 计算基础胜率
  const teamAWinRate = teamAData.winRates[teamBData.strength - 1]; // 面对teamB实力等级的胜率
  const teamBWinRate = teamBData.winRates[teamAData.strength - 1]; // 面对teamA实力等级的胜率

  // 加上赛前选择加成
  let adjustedWinRateA = teamAWinRate;
  let adjustedWinRateB = teamBWinRate;

  if (preMatchResult) {
    const opponentStrength = teamBData.strength;
    adjustedWinRateA += (preMatchResult.bonus[opponentStrength] || 0) / 100;
    adjustedWinRateB -= (preMatchResult.bonus[opponentStrength] || 0) / 100;
  }

  // 确保胜率在合理范围内
  adjustedWinRateA = Math.max(0.01, Math.min(0.99, adjustedWinRateA));
  adjustedWinRateB = Math.max(0.01, Math.min(0.99, adjustedWinRateB));

  // 关键机会抽签
  const keyOpportunities = 5; // 预设5次关键机会
  let scoreA = 0;
  let scoreB = 0;
  const events = [];

  for (let i = 0; i < keyOpportunities; i++) {
    // 抽签
    const drawA = Math.random() < adjustedWinRateA;
    const drawB = Math.random() < adjustedWinRateB;

    // 判定结果
    let event = null;
    if (drawA && !drawB) {
      scoreA++;
      event = {
        type: "goal",
        team: teamA,
        description: teamA + " 进球！",
        minute: 15 + i * 15 + Math.floor(Math.random() * 10)
      };
    } else if (!drawA && drawB) {
      scoreB++;
      event = {
        type: "goal",
        team: teamB,
        description: teamB + " 进球！",
        minute: 15 + i * 15 + Math.floor(Math.random() * 10)
      };
    } else {
      event = {
        type: "nothing",
        description: "双方都有机会，但都没把握住",
        minute: 15 + i * 15 + Math.floor(Math.random() * 10)
      };
    }

    events.push(event);

    // 触发搞笑事件（小概率）
    if (Math.random() < 0.2) {
      const funnyEvents = matchEvents.filter(e => e.type === "funny");
      if (funnyEvents.length > 0) {
        const funnyEvent = funnyEvents[Math.floor(Math.random() * funnyEvents.length)];
        if (funnyEvent) {
          events.push({
            type: "funny",
            description: funnyEvent.description,
            effect: funnyEvent.effect
          });

          // 应用搞笑事件效果（确保为整数）
          if (funnyEvent.effect.teamA) {
            scoreA += Math.round(funnyEvent.effect.teamA);
          }
          if (funnyEvent.effect.teamB) {
            scoreB += Math.round(funnyEvent.effect.teamB);
          }
        }
      }
    }
  }

  // 确保比分不为负，且为整数
  scoreA = Math.max(0, Math.round(scoreA));
  scoreB = Math.max(0, Math.round(scoreB));

  return {
    teamA: teamA,
    teamB: teamB,
    scoreA: scoreA,
    scoreB: scoreB,
    events: events,
    winRateA: teamAWinRate,
    winRateB: teamBWinRate,
    adjustedWinRateA: adjustedWinRateA,
    adjustedWinRateB: adjustedWinRateB
  };
}

// ==========================================
// 5. 小组赛模拟
// ==========================================

function simulateGroupStage(gameState) {
  const group = gameState.chinaGroup;
  const opponents = gameState.chinaOpponents;
  const results = [];

  // 模拟中国队的比赛
  for (let i = 0; i < opponents.length; i++) {
    const opponent = opponents[i];

    // 赛前模拟
    const preMatch = preMatchSimulation(gameState, opponent);

    // 玩家选择（这里简化为随机选择，实际应该由UI处理）
    const randomOption = preMatch.options[Math.floor(Math.random() * preMatch.options.length)];
    const preMatchResult = preMatch.selectOption(randomOption.id);

    // 赛中模拟
    const matchResult = simulateMatch("中国", opponent, preMatchResult);

    results.push({
      match: i + 1,
      opponent: opponent,
      result: matchResult,
      preMatchOption: randomOption.name
    });

    // 更新小组积分榜
    updateGroupStandings(gameState, group, "中国", opponent, matchResult.scoreA, matchResult.scoreB);
  }

  // 同步模拟其他比赛
  simulateOtherGroupMatches(gameState, group);

  return results;
}

function updateGroupStandings(gameState, group, teamA, teamB, scoreA, scoreB) {
  const standings = gameState.groupResults[group].standings;

  // 找到两支球队在积分榜中的索引
  const indexA = standings.findIndex(s => s.team === teamA);
  const indexB = standings.findIndex(s => s.team === teamB);

  // 更新比赛场次
  standings[indexA].played++;
  standings[indexB].played++;

  // 更新进球数和失球数
  standings[indexA].goalsFor += scoreA;
  standings[indexA].goalsAgainst += scoreB;
  standings[indexB].goalsFor += scoreB;
  standings[indexB].goalsAgainst += scoreA;

  // 更新胜负和平局
  if (scoreA > scoreB) {
    standings[indexA].won++;
    standings[indexB].lost++;
  } else if (scoreA < scoreB) {
    standings[indexA].lost++;
    standings[indexB].won++;
  } else {
    standings[indexA].drawn++;
    standings[indexB].drawn++;
  }

  // 更新积分（赢球3分，平局1分，输球0分）
  standings[indexA].points = standings[indexA].won * 3 + standings[indexA].drawn;
  standings[indexB].points = standings[indexB].won * 3 + standings[indexB].drawn;

  // 更新净胜球
  standings.forEach(team => {
    team.goalDifference = team.goalsFor - team.goalsAgainst;
  });

  // 排序（按积分、净胜球、进球数）
  standings.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });
}

function simulateOtherGroupMatches(gameState, group) {
  const teams = groupsData[group].filter(team => team !== gameState.withdrawalTeam);
  const standings = gameState.groupResults[group].standings;

  // 模拟除了中国队之外的其他比赛
  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      const teamA = teams[i];
      const teamB = teams[j];

      // 检查这场比赛是否已经模拟过
      const alreadyPlayed = gameState.groupResults[group].matches.some(m =>
        (m.teamA === teamA && m.teamB === teamB) ||
        (m.teamA === teamB && m.teamB === teamA)
      );

      if (!alreadyPlayed) {
        // 模拟比赛
        const result = simulateMatch(teamA, teamB);

        // 更新积分榜
        updateGroupStandings(gameState, group, teamA, teamB, result.scoreA, result.scoreB);

        // 记录比赛
        gameState.groupResults[group].matches.push({
          teamA: teamA,
          teamB: teamB,
          scoreA: result.scoreA,
          scoreB: result.scoreB
        });
      }
    }
  }
}

// ==========================================
// 6. 淘汰赛模拟（修复版）
// ==========================================

function simulateKnockoutStage(gameState) {
  // 确定32强对阵
  const knockoutTeams = determineKnockoutTeams(gameState);
  
  // 只模拟中国队的淘汰赛（简化版）
  const chinaKnockoutPath = [];
  let currentOpponent = null;
  
  // 找到中国队第一轮的对手
  for (let i = 0; i < knockoutTeams.length; i += 2) {
    if (knockoutTeams[i].team === "中国") {
      currentOpponent = knockoutTeams[i + 1].team;
      break;
    } else if (knockoutTeams[i + 1].team === "中国") {
      currentOpponent = knockoutTeams[i].team;
      break;
    }
  }

  return {
    roundOf32: [{ teamA: "中国", teamB: currentOpponent, result: { winner: "中国" } }],
    roundOf16: [],
    quarterFinals: [],
    semiFinals: [],
    thirdPlace: null,
    final: null
  };
}

function determineKnockoutTeams(gameState) {
  const qualifiedTeams = [];

  // 每个小组前两名直接晋级
  for (const group in gameState.groupResults) {
    const standings = gameState.groupResults[group].standings;
    qualifiedTeams.push({ team: standings[0].team, group: group, position: 1 });
    qualifiedTeams.push({ team: standings[1].team, group: group, position: 2 });
  }

  // 成绩最好的8个第三名也晋级（简化：随机选8个第三名）
  const thirdPlaces = [];
  for (const group in gameState.groupResults) {
    const standings = gameState.groupResults[group].standings;
    thirdPlaces.push({ team: standings[2].team, group: group, position: 3, points: standings[2].points });
  }
  thirdPlaces.sort((a, b) => b.points - a.points);
  for (let i = 0; i < 8; i++) {
    qualifiedTeams.push(thirdPlaces[i]);
  }

  return qualifiedTeams;
}

// ==========================================
// 7. 赛后模拟
// ==========================================

function postMatchSimulation(gameState, matchResult) {
  // 生成赛后评论
  let comment = "";
  if (matchResult.result.scoreA > matchResult.result.scoreB) {
    comment = postMatchComments.win[Math.floor(Math.random() * postMatchComments.win.length)];
  } else if (matchResult.result.scoreA < matchResult.result.scoreB) {
    comment = postMatchComments.lose[Math.floor(Math.random() * postMatchComments.lose.length)];
  } else {
    comment = postMatchComments.draw[Math.floor(Math.random() * postMatchComments.draw.length)];
  }

  // 返回赛后信息
  return {
    comment: comment,
    standings: gameState.groupResults[gameState.chinaGroup].standings,
    chinaPosition: gameState.groupResults[gameState.chinaGroup].standings.findIndex(s => s.team === "中国") + 1
  };
}

// ==========================================
// 8. 结局判定
// ==========================================

function determineEnding(gameState) {
  // 根据中国队的最终成绩，判定结局
  const chinaPath = gameState.chinaPath;

  if (chinaPath.includes("冠军")) {
    return endings.find(e => e.id === "perfect");
  } else if (chinaPath.includes("4强") || chinaPath.includes("8强")) {
    return endings.find(e => e.id === "good");
  } else if (chinaPath.includes("16强") || chinaPath.includes("32强")) {
    return endings.find(e => e.id === "normal");
  } else if (chinaPath.includes("小组赛")) {
    return endings.find(e => e.id === "bad");
  } else {
    return endings.find(e => e.id === "funny");
  }
}
