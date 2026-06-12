// 游戏UI交互
class GameUI {
    constructor(gameLogic) {
        this.logic = gameLogic;
        this.storyPanel = document.getElementById('story-text');
        this.choicePanel = document.getElementById('choice-panel');
        this.choiceTitle = document.getElementById('choice-title');
        this.choicesContainer = document.getElementById('choices-container');
        this.matchPanel = document.getElementById('match-panel');
        this.matchTitle = document.getElementById('match-title');
        this.matchStatus = document.getElementById('match-status');
        this.matchEvents = document.getElementById('match-events');
        this.matchResult = document.getElementById('match-result');
        this.progressPanel = document.getElementById('progress-panel');
        this.progressInfo = document.getElementById('progress-info');
        this.teamStatus = document.getElementById('team-status');
        
        this.startBtn = document.getElementById('start-btn');
        this.nextBtn = document.getElementById('next-btn');
        this.restartBtn = document.getElementById('restart-btn');
    }

    // 显示故事文本
    showStory(title, text, showNextBtn = true) {
        this.hideAllPanels();
        
        this.storyPanel.innerHTML = `<h2>${title}</h2><p>${text}</p>`;
        this.storyPanel.style.display = 'block';
        this.storyPanel.classList.add('fade-in');
        
        if (showNextBtn) {
            this.nextBtn.style.display = 'inline-block';
        }
        
        this.updateProgress();
    }

    // 显示选择（简化为一个选择）
    showChoices(title, choices, callback) {
        this.hideAllPanels();
        
        this.choiceTitle.textContent = title;
        this.choicesContainer.innerHTML = '';
        
        choices.forEach((choice, index) => {
            const btn = document.createElement('button');
            btn.className = 'choice-btn';
            btn.innerHTML = `<strong>${choice.text}</strong><br><small>${choice.description}</small>`;
            btn.onclick = () => {
                callback(choice, index);
            };
            this.choicesContainer.appendChild(btn);
        });
        
        this.choicePanel.style.display = 'block';
        this.choicePanel.classList.add('fade-in');
        
        this.updateProgress();
    }

    // 显示比赛
    showMatch(matchData) {
        this.hideAllPanels();
        
        const stageText = matchData.isKnockout ? `（${matchData.stage}）` : '';
        this.matchTitle.textContent = `比赛：${matchData.opponent} vs 中国 ${stageText}`;
        this.matchStatus.innerHTML = `<div class="emoji-large">⚽</div><p>比赛开始！</p>`;
        this.matchEvents.innerHTML = '';
        this.matchResult.innerHTML = '';
        
        this.matchPanel.style.display = 'block';
        this.matchPanel.classList.add('fade-in');
        
        // 模拟比赛过程
        this.animateMatch(matchData);
        
        this.updateProgress();
    }

    // 动画显示比赛过程
    animateMatch(matchData) {
        let eventIndex = 0;
        
        const showNextEvent = () => {
            if (eventIndex < matchData.events.length) {
                const event = matchData.events[eventIndex];
                const eventDiv = document.createElement('div');
                eventDiv.className = 'match-event fade-in';
                eventDiv.innerHTML = `<strong>事件${eventIndex + 1}:</strong> ${event.text}<br><em>选择：${event.choice}</em>`;
                this.matchEvents.appendChild(eventDiv);
                this.matchEvents.scrollTop = this.matchEvents.scrollHeight;
                
                eventIndex++;
                setTimeout(showNextEvent, 1500);
            } else {
                // 显示比赛结果
                this.showMatchResult(matchData);
            }
        };
        
        setTimeout(showNextEvent, 1000);
    }

    // 显示比赛结果
    showMatchResult(matchData) {
        const resultClass = matchData.result === 'win' ? 'result-win' : 
                          matchData.result === 'lose' ? 'result-lose' : 'result-draw';
        
        const resultText = matchData.result === 'win' ? '胜利！' :
                         matchData.result === 'lose' ? '失败...' : '平局';
        
        this.matchStatus.innerHTML = `
            <div class="emoji-large">${matchData.result === 'win' ? '🎉' : matchData.result === 'lose' ? '😢' : '🤝'}</div>
            <h3>最终比分</h3>
            <p style="font-size: 36px;">中国 ${matchData.playerScore} : ${matchData.opponentScore} ${matchData.opponent}</p>
        `;
        
        const randomResult = GameData.matchResults[matchData.result][Math.floor(Math.random() * GameData.matchResults[matchData.result].length)];
        
        this.matchResult.className = resultClass;
        this.matchResult.innerHTML = `
            <h3>${resultText}</h3>
            <p>${randomResult}</p>
        `;
        
        this.nextBtn.style.display = 'inline-block';
        
        this.updateProgress();
    }

    // 显示晋级消息
    showAdvancement(message) {
        this.hideAllPanels();
        
        this.storyPanel.innerHTML = `
            <h2>🎉 晋级啦！</h2>
            <div class="emoji-large">⬆️</div>
            <p>${message}</p>
        `;
        this.storyPanel.style.display = 'block';
        this.storyPanel.classList.add('fade-in');
        
        this.nextBtn.style.display = 'inline-block';
        
        this.updateProgress();
    }

    // 显示淘汰赛结果
    showKnockoutResult(result) {
        if (result.type === 'advance') {
            const message = GameData.knockoutMessages[Math.floor(Math.random() * GameData.knockoutMessages.length)];
            this.showStory(
                `进入${result.stage}！`,
                `${message}\n\n准备好迎接下一场比赛！`,
                true
            );
        } else if (result.type === 'champion') {
            // 夺冠，直接显示结局
            this.showEnding(GameData.endings.champion);
        }
    }

    // 显示结局
    showEnding(ending) {
        this.hideAllPanels();
        
        this.storyPanel.innerHTML = `
            <h2>${ending.title}</h2>
            <div class="emoji-large">🏆</div>
            <p style="white-space: pre-line;">${ending.description}</p>
        `;
        this.storyPanel.style.display = 'block';
        this.storyPanel.classList.add('fade-in');
        
        this.restartBtn.style.display = 'inline-block';
        this.nextBtn.style.display = 'none';
        
        this.updateProgress();
    }

    // 更新进度
    updateProgress() {
        const progress = this.logic.getProgressInfo();
        
        let progressText = '';
        let statusText = '';
        
        if (progress.stage === 'start') {
            progressText = '游戏未开始';
        } else if (progress.stage === 'withdrawal') {
            progressText = '退赛事件已发生，准备参赛';
        } else if (progress.stage === 'groupStage') {
            progressText = `小组赛：${progress.matchesPlayed}/${progress.totalGroupMatches} 场`;
            statusText = `
                <p>积分：${progress.results.points} | 胜：${progress.results.wins} 平：${progress.results.draws} 负：${progress.results.losses}</p>
                <p>进球：${progress.results.goalsFor} | 失球：${progress.results.goalsAgainst} | 净胜球：${progress.results.goalsFor - progress.results.goalsAgainst}</p>
            `;
        } else if (progress.stage === 'knockout') {
            const stageNames = ['', '32强', '16强', '八强', '四强', '决赛'];
            progressText = `淘汰赛：${stageNames[progress.knockoutStage]}阶段`;
        } else if (progress.stage === 'end') {
            progressText = '比赛结束';
        }
        
        this.progressInfo.textContent = progressText;
        this.teamStatus.innerHTML = statusText || '准备中...';
        
        this.progressPanel.style.display = 'block';
    }

    // 隐藏所有面板
    hideAllPanels() {
        this.storyPanel.style.display = 'none';
        this.choicePanel.style.display = 'none';
        this.matchPanel.style.display = 'none';
        
        this.nextBtn.style.display = 'none';
    }

    // 显示按钮
    showBtn(btnType) {
        if (btnType === 'start') {
            this.startBtn.style.display = 'inline-block';
            this.nextBtn.style.display = 'none';
            this.restartBtn.style.display = 'none';
        } else if (btnType === 'next') {
            this.nextBtn.style.display = 'inline-block';
        } else if (btnType === 'restart') {
            this.restartBtn.style.display = 'inline-block';
            this.nextBtn.style.display = 'none';
        }
    }

    // 添加属性显示
    showAttributes() {
        const attrs = this.logic.gameState.attributes;
        const attrText = `
            <p>攻击力：${attrs.attack} | 防守力：${attrs.defense}</p>
            <p>士气：${attrs.morale} | 体能：${attrs.stamina} | 运气：${attrs.luck}</p>
        `;
        return attrText;
    }
}
