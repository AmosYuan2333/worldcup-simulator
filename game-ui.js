// 游戏UI文件 - 负责界面显示和用户交互
// 根据模拟游戏生成规则.md 实现（修复版）

// ==========================================
// 1. UI渲染函数
// ==========================================

// 显示游戏开始界面
function renderStartScreen() {
  return `
    <div class="start-screen">
      <h1>🏆 2026年世界杯模拟器 🏆</h1>
      <h2>—— 中国男足的奇迹之旅 ——</h2>
      <div class="game-description">
        <p>诙谐搞笑 · 滑稽幽默 · 黑色幽默</p>
        <p>作为中国男足主教练，带领球队征战2026年美加墨世界杯！</p>
      </div>
      <button id="start-btn" class="btn-start">开始游戏</button>
    </div>
  `;
}

// 显示退赛事件
function renderWithdrawalEvent(gameState) {
  return `
    <div class="withdrawal-event">
      <h2>💥 突发新闻！</h2>
      <div class="event-content">
        <p class="team-name">${gameState.withdrawalTeam}</p>
        <p class="reason">退赛理由：${gameState.withdrawalReason}</p>
        <p class="consequence">中国男足替补入选！</p>
      </div>
      <div class="china-group">
        <p>中国队被分配到 <strong>Group ${gameState.chinaGroup}</strong></p>
        <p>同组对手：${gameState.chinaOpponents.join("、")}</p>
      </div>
      <button id="continue-btn" class="btn-continue">继续</button>
    </div>
  `;
}

// 显示赛前选择界面
function renderPreMatchScreen(opponent, preMatchData) {
  let optionsHtml = "";
  preMatchData.options.forEach(option => {
    optionsHtml += `
      <div class="pre-match-option" data-option-id="${option.id}">
        <h3>${option.name}</h3>
        <p class="tactic">战术：${option.tactic}</p>
        <p class="media">媒体：${option.media}</p>
        <p class="target">适用：${option.target}</p>
        <p class="funny-desc">${option.funnyDescription}</p>
      </div>
    `;
  });

  return `
    <div class="pre-match-screen">
      <h2>⚽ 赛前准备：中国 vs ${opponent}</h2>
      <p class="instruction">请选择一个赛前策略（选项效果不告知玩家）：</p>
      <div class="options-container">
        ${optionsHtml}
      </div>
      <div class="selected-option" id="selected-option-info" style="display:none;">
        <p>已选择：<span id="selected-option-name"></span></p>
        <p class="funny-media" id="selected-option-media"></p>
        <button id="confirm-btn" class="btn-confirm">确认选择</button>
      </div>
    </div>
  `;
}

// 显示比赛中界面（动态比分）
function renderMatchScreen(scoreA, scoreB, events, currentOpportunity, totalOpportunities) {
  let eventsHtml = "";
  
  // 只显示已经发生事件
  for (let i = 0; i < currentOpportunity; i++) {
    if (events[i]) {
      const event = events[i];
      let eventClass = "";
      let eventText = "";

      if (event.type === "goal") {
        eventClass = "event-goal";
        eventText = `⚽ ${event.minute}' ${event.description}`;
      } else if (event.type === "nothing") {
        eventClass = "event-nothing";
        eventText = `😅 ${event.minute}' ${event.description}`;
      } else if (event.type === "funny") {
        eventClass = "event-funny";
        eventText = `😂 ${event.description}`;
      }

      eventsHtml += `<div class="match-event ${eventClass}">${eventText}</div>`;
    }
  }

  return `
    <div class="match-screen">
      <h2>⚽ 比赛中：中国 ${scoreA} - ${scoreB} ${currentMatchResult ? currentMatchResult.teamB : ''}</h2>
      <div class="match-info">
        <p>关键机会：${currentOpportunity}/${totalOpportunities}</p>
        <div class="scoreboard">
          <span class="team-a">中国 ${scoreA}</span>
          <span class="vs">vs</span>
          <span class="team-b">${currentMatchResult ? currentMatchResult.teamB : ''} ${scoreB}</span>
        </div>
      </div>
      <div class="match-events">
        <h3>比赛事件：</h3>
        ${eventsHtml}
      </div>
    </div>
  `;
}

// 显示赛后界面
function renderPostMatchScreen(matchResult, postMatchData) {
  return `
    <div class="post-match-screen">
      <h2>🏁 比赛结束</h2>
      <div class="match-result">
        <p class="score">最终比分：中国 ${matchResult.scoreA} - ${matchResult.scoreB} ${matchResult.teamB}</p>
        <p class="winner">
          ${matchResult.scoreA > matchResult.scoreB ? "🎉 中国队获胜！" :
            matchResult.scoreA < matchResult.scoreB ? "😢 中国队失利..." : "🤝 平局！"}
        </p>
      </div>
      <div class="post-match-comment">
        <p>${postMatchData.comment}</p>
      </div>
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
      <div class="next-match-info">
        <p>中国队目前排在小组第 <strong>${postMatchData.chinaPosition}</strong> 位</p>
        <p>${postMatchData.chinaPosition <= 2 ? "🎯 出线形势良好！" : "⚠️ 出线形势严峻！"}</p>
      </div>
      <button id="next-match-btn" class="btn-next-match">下一场比赛</button>
    </div>
  `;
}

// 显示结局界面
function renderEndingScreen(ending) {
  return `
    <div class="ending-screen">
      <h2>🏆 游戏结束 🏆</h2>
      <div class="ending-content">
        <h3>${ending.name}</h3>
        <p class="ending-description">${ending.description}</p>
      </div>
      <button id="restart-btn" class="btn-restart">重新开始</button>
    </div>
  `;
}

// ==========================================
// 2. UI交互函数（已在main.js中定义）
// ==========================================

// 绑定赛前选择事件
function bindPreMatchEvents() {
  const options = document.querySelectorAll('.pre-match-option');
  let selectedOptionId = null;

  options.forEach(option => {
    option.addEventListener('click', function() {
      // 移除其他选项的选中状态
      options.forEach(opt => opt.classList.remove('selected'));

      // 选中当前选项
      this.classList.add('selected');
      selectedOptionId = this.dataset.optionId;

      // 显示选中信息
      const optionData = preMatchOptions.find(opt => opt.id === selectedOptionId);
      document.getElementById('selected-option-name').textContent = optionData.name;
      document.getElementById('selected-option-media').textContent = optionData.funnyMedia;
      document.getElementById('selected-option-info').style.display = 'block';
    });
  });

  // 确认选择按钮
  document.getElementById('confirm-btn').addEventListener('click', function() {
    if (selectedOptionId) {
      // 触发比赛模拟
      startMatch(selectedOptionId);
    } else {
      alert('请先选择一个策略！');
    }
  });
}

// 绑定比赛中事件
function bindMatchEvents() {
  // 比赛中不需要玩家干预，自动播放
}

// 绑定赛后事件
function bindPostMatchEvents() {
  document.getElementById('next-match-btn').addEventListener('click', function() {
    // 进行下一场比赛或进入淘汰赛
    nextMatch();
  });
}
