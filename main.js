// 主程序文件 - 串联游戏逻辑、UI交互，实现完整的游戏流程
// 根据模拟游戏生成规则.md 实现（修复版 v2）

// =========================================
// 1. 游戏主循环
// =========================================

let gameState = null;
let currentPreMatchData = null;
let currentMatchResult = null;
let currentPostMatchData = null;
let currentScoreA = 0; // 当前比分A
let currentScoreB = 0; // 当前比分B
let currentRound = 0; // 当前轮次（0, 1, 2）
let currentMatchInRound = 0; // 当前轮次中的比赛（0=中国队比赛，1=同组另一场）

// 游戏入口
function startGame() {
  // 初始化游戏
  gameState = initGame();

  // 显示退赛事件
  renderScreen(renderWithdrawalEvent(gameState));

  // 绑定继续按钮事件
  setTimeout(() => {
    const continueBtn = document.getElementById('continue-btn');
    if (continueBtn) {
      continueBtn.addEventListener('click', function() {
        startGroupStage();
      });
    }
  }, 100);
}

// 开始小组赛
function startGroupStage() {
  gameState.currentStage = "group";
  currentRound = 0;

  // 开始第一轮比赛
  startNextRound();
}

// 开始下一轮比赛
function startNextRound() {
  if (currentRound < 3) {
    // 还有轮次
    currentMatchInRound = 0;

    // 显示本轮比赛信息
    const roundInfo = getRoundInfo(currentRound);
    renderScreen(renderRoundStartScreen(currentRound + 1, roundInfo));

    // 绑定开始比赛按钮
    setTimeout(() => {
      const startRoundBtn = document.getElementById('start-round-btn');
      if (startRoundBtn) {
        startRoundBtn.addEventListener('click', function() {
          // 开始本轮第一场比赛（中国队比赛）
          startMatchInRound(0);
        });
      }
    }, 100);
  } else {
    // 小组赛结束，进入淘汰赛
    startKnockoutStage();
  }
}

// 获取轮次信息
function getRoundInfo(round) {
  const opponents = gameState.chinaOpponents;
  const group = gameState.chinaGroup;
  const teams = groupsData[group].filter(team => team !== gameState.withdrawalTeam);

  // 确定本轮两场比赛
  let match1, match2;

  if (round === 0) {
    // 第1轮：中国 vs opponents[0]，同时 opponents[1] vs opponents[2]
    match1 = { teamA: "中国", teamB: opponents[0] };
    match2 = { teamA: opponents[1], teamB: opponents[2] };
  } else if (round === 1) {
    // 第2轮：中国 vs opponents[1]，同时 opponents[0] vs opponents[2]
    match1 = { teamA: "中国", teamB: opponents[1] };
    match2 = { teamA: opponents[0], teamB: opponents[2] };
  } else {
    // 第3轮：中国 vs opponents[2]，同时 opponents[0] vs opponents[1]
    match1 = { teamA: "中国", teamB: opponents[2] };
    match2 = { teamA: opponents[0], teamB: opponents[1] };
  }

  return { match1, match2 };
}

// 开始本轮中的一场比赛
function startMatchInRound(matchIndex) {
  const roundInfo = getRoundInfo(currentRound);

  if (matchIndex === 0) {
    // 中国队比赛
    const match = roundInfo.match1;

    // 显示赛前选择界面
    currentPreMatchData = preMatchSimulation(gameState, match.teamB);
    renderScreen(renderPreMatchScreen(match.teamB, currentPreMatchData));

    // 绑定赛前选择事件
    setTimeout(() => {
      bindPreMatchEvents(matchIndex);
    }, 100);
  } else {
    // 同组另一场比赛（自动模拟）
    const match = roundInfo.match2;
    simulateOtherMatch(match.teamA, match.teamB, () => {
      // 两场比赛都结束，更新积分榜
      updateStandingsAndShowRoundEnd();
    });
  }
}

// 模拟同组其他比赛
function simulateOtherMatch(teamA, teamB, callback) {
  // 模拟比赛
  const result = simulateMatch(teamA, teamB);

  // 更新积分榜
  updateGroupStandings(gameState, gameState.chinaGroup, teamA, teamB, result.scoreA, result.scoreB);

  // 记录比赛
  gameState.groupResults[gameState.chinaGroup].matches.push({
    teamA: teamA,
    teamB: teamB,
    scoreA: result.scoreA,
    scoreB: result.scoreB
  });

  // 显示比赛结果（显示两场比赛）
  renderScreen(renderOtherMatchScreen(teamA, teamB, result, currentMatchResult));

  // 延迟后回调
  setTimeout(callback, 3000);
}

// 开始比赛（玩家选择赛前策略后）
function startMatch(selectedOptionId, matchIndex) {
  let opponent;

  // 根据当前阶段确定对手
  if (gameState.currentStage === "group") {
    // 小组赛
    const roundInfo = getRoundInfo(currentRound);
    const match = matchIndex === 0 ? roundInfo.match1 : roundInfo.match2;
    opponent = match.teamB;
  } else if (gameState.currentStage === "knockout") {
    // 淘汰赛
    const bracket = gameState.knockoutBracket;
    const match = bracket.find(m => m.teamA === "中国" || m.teamB === "中国");
    opponent = match.teamA === "中国" ? match.teamB : match.teamA;
  }

  // 获取赛前选择结果
  const preMatchResult = currentPreMatchData.selectOption(selectedOptionId);

  // 模拟比赛
  currentMatchResult = simulateMatch("中国", opponent, preMatchResult);

  // 重置当前比分
  currentScoreA = 0;
  currentScoreB = 0;

  // 显示比赛中界面（从0-0开始）
  renderScreen(renderMatchScreen(0, 0, currentMatchResult.events, 0, 5));

  // 自动播放关键机会
  setTimeout(() => {
    playMatchOpportunities(matchIndex);
  }, 1000);
}

// 播放比赛关键机会
function playMatchOpportunities(matchIndex) {
  let currentOpportunity = 0;
  const totalOpportunities = 5;

  function playNext() {
    if (currentOpportunity < totalOpportunities) {
      // 获取当前事件
      const event = currentMatchResult.events[currentOpportunity];

      // 根据事件更新比分
      let goalTeam = null;
      if (event.type === "goal") {
        if (event.team === "中国") {
          currentScoreA++;
        } else {
          currentScoreB++;
        }
        goalTeam = event.team;

        // 显示进球动画
        showGoalAnimation(event.team);
      } else if (event.type === "funny" || event.type === "card" || event.type === "injury") {
        // 显示搞笑/红黄牌/伤病事件
        showFunnyEventAnimation(event.description);

        // 检查是否有进球效果
        if (event.effect) {
          if (event.effect.teamA && event.effect.teamA > 0) {
            currentScoreA += event.effect.teamA;
            goalTeam = "中国";
          }
          if (event.effect.teamB && event.effect.teamB > 0) {
            currentScoreB += event.effect.teamB;
            goalTeam = event.teamB || "对手";
          }
        }
      }

      // 如果有进球，显示进球动画
      if (goalTeam && event.type !== "goal") {
        showGoalAnimation(goalTeam);
      }

      currentOpportunity++;

      // 更新界面（显示当前比分）
      renderScreen(renderMatchScreen(currentScoreA, currentScoreB, currentMatchResult.events, currentOpportunity, totalOpportunities));

      // 显示玩家决策界面（100%触发）
      setTimeout(() => {
        showPlayerDecision(currentOpportunity, totalOpportunities, playNext);
      }, 1500);
    } else {
      // 比赛结束
      setTimeout(() => {
        if (gameState.currentStage === "group") {
          // 小组赛：更新积分榜
          const roundInfo = getRoundInfo(currentRound);
          const match = roundInfo.match1;
          updateGroupStandings(gameState, gameState.chinaGroup, match.teamA, match.teamB, currentMatchResult.scoreA, currentMatchResult.scoreB);

          // 记录比赛
          gameState.groupResults[gameState.chinaGroup].matches.push({
            teamA: match.teamA,
            teamB: match.teamB,
            scoreA: currentMatchResult.scoreA,
            scoreB: currentMatchResult.scoreB
          });

          // 继续下一场比赛（同组另一场）
          if (matchIndex === 0) {
            startMatchInRound(1);
          } else {
            // 两场比赛都结束，更新积分榜并显示轮次结束界面
            updateStandingsAndShowRoundEnd();
          }
        } else if (gameState.currentStage === "knockout") {
          // 淘汰赛：更新淘汰赛对阵表
          const bracket = gameState.knockoutBracket;
          const matchIndex2 = bracket.findIndex(m => m.teamA === "中国" || m.teamB === "中国");

          if (matchIndex2 !== -1) {
            // 中国队赢了，更新对阵表
            if (currentMatchResult.scoreA > currentMatchResult.scoreB) {
              bracket[matchIndex2].winner = "中国";
            } else {
              // 中国队输了，找到获胜者
              const match = bracket[matchIndex2];
              const winner = match.teamA === "中国" ? match.teamB : match.teamA;
              bracket[matchIndex2].winner = winner;
            }

            // 记录中国队战绩
            gameState.chinaPath.push(`32强赛${currentMatchResult.scoreA > currentMatchResult.scoreB ? '获胜' : '失利'}`);

            // 显示赛后界面
            showKnockoutPostMatchScreen();
          }
        }
      }, 1000);
    }
  }

  // 开始播放
  setTimeout(playNext, 500);
}

// 显示淘汰赛赛后界面
function showKnockoutPostMatchScreen() {
  const result = currentMatchResult;
  const isWin = result.scoreA > result.scoreB;

  renderScreen(`
    <div class="knockout-post-match">
      <h2>🏆 淘汰赛比赛结束！</h2>
      <div class="match-result">
        <p class="score">最终比分：中国 ${result.scoreA} - ${result.scoreB} ${result.teamB}</p>
        <p class="result">${isWin ? '🎉 中国队获胜！晋级下一轮！' : '😢 中国队被淘汰...'}</p>
      </div>
      <button id="next-btn" class="btn-next-match">继续</button>
    </div>
  `);

  setTimeout(() => {
    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', function() {
        if (isWin) {
          // 中国队晋级，更新对阵表
          updateKnockoutBracket(result.teamB, "中国");

          // 继续下一场淘汰赛
          gameState.knockoutRound++;
          startNextKnockoutMatch();
        } else {
          // 中国队被淘汰，显示结局
          showEndingScreen();
        }
      });
    }
  }, 100);
}

// 显示结局画面（统一函数）
function showEndingScreen() {
  const ending = determineEnding(gameState);
  renderScreen(renderEndingScreen(ending));

  // 绑定重新开始按钮事件
  setTimeout(() => {
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
      restartBtn.addEventListener('click', function() {
        // 刷新页面重新开始
        location.reload();
      });
    }
  }, 100);
}

// 更新淘汰赛对阵表（将败者替换为胜者）
function updateKnockoutBracket(loser, winner) {
  // 避免小组赛同组对手过早相遇（临时方案）
  const chinaGroupOpponents = gameState.chinaOpponents; // 中国队小组赛对手

  // 获取剩余晋级球队
  let remainingTeams = gameState.knockoutTeams
    .map(t => t.team)
    .filter(t => t !== "中国" && t !== loser);

  // 如果是决赛前的轮次，排除小组赛对手
  if (gameState.knockoutRound < 5) { // 5=决赛
    const validOpponents = remainingTeams.filter(t => !chinaGroupOpponents.includes(t));
    // 如果有有效的对手（非小组赛对手），从它们中选择
    if (validOpponents.length > 0) {
      remainingTeams = validOpponents;
    }
    // 如果没有有效对手（理论上不应该发生），则允许对阵小组赛对手
  }

  // 随机选一个对手
  const nextOpponent = remainingTeams[Math.floor(Math.random() * remainingTeams.length)];

  // 更新对阵表
  gameState.knockoutBracket = [{
    teamA: "中国",
    teamB: nextOpponent,
    round: gameState.knockoutRound + 1
  }];
}

// 显示玩家决策界面（100%触发）
function showPlayerDecision(currentOpportunity, totalOpportunities, callback) {
  const scenarios = [
    {
      condition: () => currentScoreA > currentScoreB,
      description: "中国队领先！如何保持优势？",
      choices: [
        { text: "全力防守", effect: "防守加强，但进攻减弱" },
        { text: "继续进攻", effect: "可能扩大比分，也可能被扳平" }
      ]
    },
    {
      condition: () => currentScoreA < currentScoreB,
      description: "中国队落后！如何扭转局面？",
      choices: [
        { text: "换人搏命", effect: "进攻加强，但防守减弱" },
        { text: "稳扎稳打", effect: "寻找反击机会" }
      ]
    },
    {
      condition: () => currentScoreA === currentScoreB,
      description: "比分胶着！如何打破僵局？",
      choices: [
        { text: "加强中场", effect: "控制比赛节奏" },
        { text: "长传冲吊", effect: "简单粗暴，但可能失误" }
      ]
    },
    {
      condition: () => currentOpportunity >= 3,
      description: "比赛进入关键时刻！队员体力下降！",
      choices: [
        { text: "激励队员", effect: "士气+20%，但可能抽筋" },
        { text: "换下队员", effect: "新人上场，默契度下降" }
      ]
    }
  ];

  // 选择合适的场景
  let scenario = scenarios.find(s => s.condition());
  if (!scenario) {
    scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
  }

  // 渲染决策界面
  const decisionHtml = `
    <div class="player-decision">
      <h3>⏰ 关键时刻！请10秒内做出选择！</h3>
      <p class="decision-description">${scenario.description}</p>
      <div class="decision-choices">
        ${scenario.choices.map((choice, index) => `
          <button class="decision-btn" data-choice="${index}">${choice.text}</button>
        `).join('')}
      </div>
      <div class="decision-timer">剩余时间：<span id="timer">10</span>秒</div>
    </div>
  `;

  // 显示决策界面
  const app = document.getElementById('app');
  const decisionDiv = document.createElement('div');
  decisionDiv.id = 'player-decision-overlay';
  decisionDiv.innerHTML = decisionHtml;
  app.appendChild(decisionDiv);

  // 倒计时
  let timeLeft = 10;
  let selectedChoiceIndex = null;
  let timerInterval = setInterval(() => {
    timeLeft--;
    const timerEl = document.getElementById('timer');
    if (timerEl) {
      timerEl.textContent = timeLeft;
    }
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      // 时间到，如果玩家已选择则使用选择，否则随机选择
      if (selectedChoiceIndex !== null) {
        handlePlayerDecision(selectedChoiceIndex, scenario, callback);
      } else {
        const randomChoice = Math.floor(Math.random() * scenario.choices.length);
        handlePlayerDecision(randomChoice, scenario, callback);
      }
    }
  }, 1000);

  // 绑定选择事件
  const decisionBtns = document.querySelectorAll('.decision-btn');
  decisionBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      // 移除其他按钮的选中状态
      decisionBtns.forEach(b => b.classList.remove('selected'));

      // 选中当前按钮
      btn.classList.add('selected');
      selectedChoiceIndex = index;

      // 弹出选择确认弹窗（倒计时继续）
      showChoiceConfirmPopup(scenario.choices[index], timeLeft, timerInterval, () => {
        // 确认选择
        clearInterval(timerInterval);
        handlePlayerDecision(index, scenario, callback);
      }, () => {
        // 取消选择
        btn.classList.remove('selected');
        selectedChoiceIndex = null;
      });
    });
  });
}

// 显示选择确认弹窗（倒计时继续）
function showChoiceConfirmPopup(choice, timeLeft, timerInterval, onConfirm, onCancel) {
  const popupHtml = `
    <div class="choice-confirm-popup" id="choice-confirm-popup">
      <div class="popup-content">
        <h4>你选择了：${choice.text}</h4>
        <p>效果：${choice.effect}</p>
        <div class="popup-timer">剩余时间：<span id="popup-timer">${timeLeft}</span>秒</div>
        <div class="popup-buttons">
          <button class="popup-confirm-btn" id="popup-confirm-btn">确定</button>
          <button class="popup-cancel-btn" id="popup-cancel-btn">取消选择</button>
        </div>
      </div>
    </div>
  `;

  const app = document.getElementById('app');
  const popupDiv = document.createElement('div');
  popupDiv.id = 'choice-confirm-overlay';
  popupDiv.innerHTML = popupHtml;
  app.appendChild(popupDiv);

  // 更新弹窗倒计时（与主倒计时同步）- 更频繁的同步
  const popupTimerInterval = setInterval(() => {
    const popupTimerEl = document.getElementById('popup-timer');
    const mainTimerEl = document.getElementById('timer');
    if (popupTimerEl && mainTimerEl) {
      // 直接同步主倒计时的时间
      popupTimerEl.textContent = mainTimerEl.textContent;
    }
  }, 100); // 更频繁地同步（每100ms）

  // 绑定确定按钮
  setTimeout(() => {
    const confirmBtn = document.getElementById('popup-confirm-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        clearInterval(popupTimerInterval);
        closeChoiceConfirmPopup();
        onConfirm();
      });
    }

    // 绑定取消按钮
    const cancelBtn = document.getElementById('popup-cancel-btn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        clearInterval(popupTimerInterval);
        closeChoiceConfirmPopup();
        onCancel();
      });
    }
  }, 100);
}

// 关闭选择确认弹窗
function closeChoiceConfirmPopup() {
  const popupOverlay = document.getElementById('choice-confirm-overlay');
  if (popupOverlay) {
    popupOverlay.remove();
  }
}

// 处理玩家决策
function handlePlayerDecision(choiceIndex, scenario, callback) {
  // 移除决策界面
  const decisionOverlay = document.getElementById('player-decision-overlay');
  if (decisionOverlay) {
    decisionOverlay.remove();
  }

  // 应用选择效果（不显示额外弹窗）
  console.log(`玩家选择了：${scenario.choices[choiceIndex].text}，效果：${scenario.choices[choiceIndex].effect}`);

  // 继续下一个关键机会
  callback();
}

// 更新积分榜并显示轮次结束界面
function updateStandingsAndShowRoundEnd() {
  // 生成赛后数据
  currentPostMatchData = postMatchSimulation(gameState, { result: currentMatchResult });

  // 显示轮次结束界面（包含实时更新的积分榜）
  renderScreen(renderRoundEndScreen(currentRound + 1, currentPostMatchData));

  // 绑定事件
  setTimeout(() => {
    const nextRoundBtn = document.getElementById('next-round-btn');
    if (nextRoundBtn) {
      nextRoundBtn.addEventListener('click', function() {
        currentRound++;
        startNextRound();
      });
    }
  }, 100);
}

// 显示赛后界面
function showPostMatch() {
  const opponent = gameState.chinaOpponents[gameState.currentMatch];

  // 生成赛后数据
  currentPostMatchData = postMatchSimulation(gameState, { result: currentMatchResult });

  // 显示赛后界面
  renderScreen(renderPostMatchScreen(currentMatchResult, currentPostMatchData));

  // 绑定赛后事件
  setTimeout(() => {
    bindPostMatchEvents();
  }, 100);

  // 更新当前比赛场次
  gameState.currentMatch++;
}

// 下一场比赛
function nextMatch() {
  startNextMatch();
}

// 开始淘汰赛
function startKnockoutStage() {
  gameState.currentStage = "knockout";
  gameState.knockoutRound = 0; // 0=32强, 1=16强, 2=8强, 3=半决赛, 4=季军赛, 5=决赛

  // 确定晋级球队
  determineAllKnockoutTeams();

  // 显示淘汰赛开始界面
  renderScreen(renderKnockoutStartScreen());

  setTimeout(() => {
    const startBtn = document.getElementById('start-knockout-btn');
    if (startBtn) {
      startBtn.addEventListener('click', function() {
        startNextKnockoutMatch();
      });
    }
  }, 100);
}

// 确定所有小组的晋级球队
function determineAllKnockoutTeams() {
  const qualifiedTeams = [];

  // 每个小组前两名直接晋级
  for (const group in gameState.groupResults) {
    const standings = gameState.groupResults[group].standings;
    qualifiedTeams.push({ team: standings[0].team, group: group, position: 1 });
    qualifiedTeams.push({ team: standings[1].team, group: group, position: 2 });
  }

  // 成绩最好的8个第三名也晋级
  const thirdPlaces = [];
  for (const group in gameState.groupResults) {
    const standings = gameState.groupResults[group].standings;
    thirdPlaces.push({
      team: standings[2].team,
      group: group,
      position: 3,
      points: standings[2].points,
      goalDifference: standings[2].goalDifference,
      goalsFor: standings[2].goalsFor
    });
  }
  // 按积分、净胜球、进球数排序
  thirdPlaces.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
    return b.goalsFor - a.goalsFor;
  });
  for (let i = 0; i < 8; i++) {
    qualifiedTeams.push(thirdPlaces[i]);
  }

  // 保存到游戏状态
  gameState.knockoutTeams = qualifiedTeams;

  // 生成32强对阵表（简化：按小组排名对阵）
  gameState.knockoutBracket = generateKnockoutBracket(qualifiedTeams);
}

// 生成淘汰赛对阵表
function generateKnockoutBracket(teams) {
  // 避免小组赛同组对手过早相遇（临时方案）
  const chinaGroupOpponents = gameState.chinaOpponents; // 中国队小组赛对手

  // 简单方法：随机配对，如果中国队在首轮遇到小组赛对手，则重新随机
  // 最多尝试100次
  for (let attempt = 0; attempt < 100; attempt++) {
    const shuffled = [...teams].sort(() => Math.random() - 0.5);
    const bracket = [];

    let valid = true;
    for (let i = 0; i < shuffled.length; i += 2) {
      const teamA = shuffled[i].team;
      const teamB = shuffled[i + 1].team;

      // 检查是否是中国队 vs 小组赛对手（决赛前不允许）
      // 注意：这里只检查首轮（32强），后续轮次由updateKnockoutBracket处理
      if ((teamA === "中国" && chinaGroupOpponents.includes(teamB)) ||
          (teamB === "中国" && chinaGroupOpponents.includes(teamA))) {
        valid = false;
        break;
      }

      bracket.push({
        teamA: teamA,
        teamB: teamB,
        round: 0 // 32强
      });
    }

    if (valid) {
      return bracket;
    }
  }

  // 如果100次都失败（理论上不可能），返回随机对阵
  const shuffled = [...teams].sort(() => Math.random() - 0.5);
  const bracket = [];
  for (let i = 0; i < shuffled.length; i += 2) {
    bracket.push({
      teamA: shuffled[i].team,
      teamB: shuffled[i + 1].team,
      round: 0
    });
  }
  return bracket;
}

// 开始下一场淘汰赛
function startNextKnockoutMatch() {
  const bracket = gameState.knockoutBracket;
  const roundNames = ["32强赛", "16强赛", "8强赛", "半决赛", "季军赛", "决赛"];

  // 检查中国队是否还在比赛中
  const chinaMatch = bracket.find(m => m.teamA === "中国" || m.teamB === "中国");

  if (chinaMatch) {
    // 中国队还在比赛中
    const opponent = chinaMatch.teamA === "中国" ? chinaMatch.teamB : chinaMatch.teamA;
    const roundName = roundNames[gameState.knockoutRound] || "淘汰赛";
    showKnockoutMatchScreen(opponent, roundName);
  } else {
    // 中国队已被淘汰，显示结局
    showEndingScreen();
  }
}

// 显示淘汰赛比赛界面
function showKnockoutMatchScreen(opponent, roundName) {
  // 显示赛前选择界面
  currentPreMatchData = preMatchSimulation(gameState, opponent);
  renderScreen(renderPreMatchScreen(opponent, currentPreMatchData));

  // 绑定赛前选择事件
  setTimeout(() => {
    bindPreMatchEvents(0);
  }, 100);
}

// 模拟淘汰赛轮次
function simulateKnockoutRound(round) {
  // 简化：随机选出晋级球队
  const bracket = gameState.knockoutBracket;
  const nextRound = [];

  for (let i = 0; i < bracket.length; i += 2) {
    const match1 = bracket[i];
    const match2 = bracket[i + 1];

    // 模拟比赛（简化：根据实力随机）
    const winner1 = simulateKnockoutMatch(match1.teamA, match1.teamB);
    const winner2 = simulateKnockoutMatch(match2.teamA, match2.teamB);

    nextRound.push({ teamA: winner1, teamB: winner2 });
  }

  // 更新对阵表
  gameState.knockoutBracket = nextRound;
  gameState.knockoutRound++;

  // 继续下一场
  if (nextRound.find(m => m.teamA === "中国" || m.teamB === "中国")) {
    startNextKnockoutMatch();
  } else {
    // 中国队被淘汰
    showEndingScreen();
  }
}

// 模拟淘汰赛单场比赛
function simulateKnockoutMatch(teamA, teamB) {
  // 简化：根据实力随机决定胜者
  const teamAData = teamA === "中国" ? chinaTeam : teamsData[teamA];
  const teamBData = teamsData[teamB];

  // 如果有一方是中国队，增加一些戏剧性
  if (teamA === "中国") {
    return Math.random() < 0.3 ? "中国" : teamB;
  } else if (teamB === "中国") {
    return Math.random() < 0.3 ? teamA : "中国";
  }

  // 否则根据实力决定
  const teamAStrength = teamAData.strength;
  const teamBStrength = teamBData.strength;
  return teamAStrength >= teamBStrength ? teamA : teamB;
}

// 渲染淘汰赛开始界面
function renderKnockoutStartScreen() {
  return `
    <div class="knockout-start-screen">
      <h2>🏆 淘汰赛开始！🏆</h2>
      <p>中国队成功从小组赛出线！</p>
      <p>接下来的淘汰赛将是一场定胜负！</p>
      <div class="qualified-teams">
        <h3>晋级球队（${gameState.knockoutTeams.length}支）</h3>
        <p>包括：每个小组前两名（24支）+ 成绩最好的8个第三名</p>
      </div>
      <button id="start-knockout-btn" class="btn-start">开始32强赛</button>
    </div>
  `;
}

// =========================================
// 2. 渲染屏幕
// =========================================

function renderScreen(html) {
  const app = document.getElementById('app');
  if (app) {
    app.innerHTML = html;
  } else {
    // 如果app元素不存在，创建一个
    const newApp = document.createElement('div');
    newApp.id = 'app';
    newApp.innerHTML = html;
    document.body.appendChild(newApp);
  }
}

// 渲染轮次开始界面
function renderRoundStartScreen(roundNumber, roundInfo) {
  return `
    <div class="round-start-screen">
      <h2>⚽ 第${roundNumber}轮比赛开始！</h2>
      <div class="round-matches">
        <p class="match">${roundInfo.match1.teamA} vs ${roundInfo.match1.teamB}</p>
        <p class="match">${roundInfo.match2.teamA} vs ${roundInfo.match2.teamB}</p>
      </div>
      <p class="instruction">两场比赛将同时进行！</p>
      <button id="start-round-btn" class="btn-start">开始本轮比赛</button>
    </div>
  `;
}

// 渲染同组其他比赛界面（显示两场比赛结果）
function renderOtherMatchScreen(teamA, teamB, result, currentMatchResult = null) {
  // 获取本轮两场比赛的结果
  const roundInfo = getRoundInfo(currentRound);
  const match1Result = gameState.groupResults[gameState.chinaGroup].matches
    .find(m => (m.teamA === roundInfo.match1.teamA && m.teamB === roundInfo.match1.teamB) ||
                (m.teamA === roundInfo.match1.teamB && m.teamB === roundInfo.match1.teamA));
  const match2Result = gameState.groupResults[gameState.chinaGroup].matches
    .find(m => (m.teamA === roundInfo.match2.teamA && m.teamB === roundInfo.match2.teamB) ||
                (m.teamA === roundInfo.match2.teamB && m.teamB === roundInfo.match2.teamA));
  
  return `
    <div class="other-match-screen">
      <h2>📊 第${currentRound + 1}轮比赛结果</h2>
      <div class="round-results">
        <div class="match-result-card">
          <h3>${roundInfo.match1.teamA} vs ${roundInfo.match1.teamB}</h3>
          <p class="score">${match1Result ? `${match1Result.scoreA} - ${match1Result.scoreB}` : '进行中...'}</p>
        </div>
        <div class="match-result-card">
          <h3>${roundInfo.match2.teamA} vs ${roundInfo.match2.teamB}</h3>
          <p class="score">${match2Result ? `${match2Result.scoreA} - ${match2Result.scoreB}` : '进行中...'}</p>
        </div>
      </div>
      <div class="match-result">
        <p class="score">刚刚结束：${teamA} ${result.scoreA} - ${result.scoreB} ${teamB}</p>
        <p class="winner">
          ${result.scoreA > result.scoreB ? `🎉 ${teamA} 获胜！` :
            result.scoreA < result.scoreB ? `🎉 ${teamB} 获胜！` : "🤝 平局！"}
        </p>
      </div>
      <p class="instruction">正在更新积分榜...</p>
    </div>
  `;
}

// 渲染轮次结束界面
function renderRoundEndScreen(roundNumber, postMatchData) {
  return `
    <div class="round-end-screen">
      <h2>🏁 第${roundNumber}轮比赛结束！</h2>
      <div class="group-standings">
        <h3>📊 Group ${postMatchData.chinaPosition} 积分榜：</h3>
        <table>
          <thead>
            <tr>
              <th>排名</th>
              <th>球队</th>
              <th>场次</th>
              <th>胜</th>
              <th>平</th>
              <th>负</th>
              <th>进球</th>
              <th>失球</th>
              <th>积分</th>
            </tr>
          </thead>
          <tbody>
            ${postMatchData.standings.map((team, index) => `
              <tr class="${team.team === '中国' ? 'china-row' : ''}">
                <td>${index + 1}</td>
                <td>${team.team}</td>
                <td>${team.played}</td>
                <td>${team.won}</td>
                <td>${team.drawn}</td>
                <td>${team.lost}</td>
                <td>${team.goalsFor}</td>
                <td>${team.goalsAgainst}</td>
                <td>${team.points}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <button id="next-round-btn" class="btn-next-match">下一轮比赛</button>
    </div>
  `;
}

// =========================================
// 3. 事件绑定
// =========================================

function bindPreMatchEvents(matchIndex) {
  const options = document.querySelectorAll('.pre-match-option');
  let selectedOptionId = null;

  options.forEach(option => {
    option.addEventListener('click', function() {
      // 如果当前选项已经选中，则取消选择
      if (this.classList.contains('selected')) {
        this.classList.remove('selected');
        selectedOptionId = null;

        // 隐藏选中信息
        const infoEl = document.getElementById('selected-option-info');
        if (infoEl) infoEl.style.display = 'none';
      } else {
        // 移除其他选项的选中状态
        options.forEach(opt => opt.classList.remove('selected'));

        // 选中当前选项
        this.classList.add('selected');
        selectedOptionId = this.dataset.optionId;

        // 显示选中信息
        const optionData = preMatchOptions.find(opt => opt.id === selectedOptionId);
        if (optionData) {
          const nameEl = document.getElementById('selected-option-name');
          const mediaEl = document.getElementById('selected-option-media');
          const infoEl = document.getElementById('selected-option-info');

          if (nameEl) nameEl.textContent = optionData.name;
          if (mediaEl) mediaEl.textContent = optionData.funnyMedia;
          if (infoEl) infoEl.style.display = 'block';
        }
      }
    });
  });

  // 确认选择按钮
  setTimeout(() => {
    const confirmBtn = document.getElementById('confirm-btn');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', function() {
        if (selectedOptionId) {
          // 开始比赛
          startMatch(selectedOptionId, matchIndex);
        } else {
          alert('请先选择一个策略！');
        }
      });
    }
  }, 100);
}

function bindMatchEvents() {
  // 比赛中不需要玩家干预，自动播放
}

function bindPostMatchEvents() {
  setTimeout(() => {
    const nextMatchBtn = document.getElementById('next-match-btn');
    if (nextMatchBtn) {
      nextMatchBtn.addEventListener('click', function() {
        nextMatch();
      });
    }
  }, 100);
}

// =========================================
// 4. 动画效果
// =========================================

function showFunnyEventAnimation(eventText) {
  const animation = document.createElement('div');
  animation.className = 'funny-event-animation';
  animation.textContent = eventText;
  document.body.appendChild(animation);

  setTimeout(() => {
    animation.remove();
  }, 3000);
}

function showGoalAnimation(team) {
  const animation = document.createElement('div');
  animation.className = 'goal-animation';
  animation.textContent = team + ' 进球啦！🎉';
  document.body.appendChild(animation);

  setTimeout(() => {
    animation.remove();
  }, 2000);
}

// =========================================
// 5. 初始化
// =========================================

// 页面加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', function() {
  // 显示开始界面
  renderScreen(renderStartScreen());

  // 绑定开始按钮事件
  setTimeout(() => {
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
      startBtn.addEventListener('click', function() {
        startGame();
      });
    }
  }, 100);
});
