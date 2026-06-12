// 主程序
(function() {
    'use strict';
    
    // 初始化游戏
    const gameLogic = new GameLogic();
    const gameUI = new GameUI(gameLogic);
    
    let currentPhase = 'start';
    let currentMatchIndex = 0;
    let isKnockout = false;
    
    // 开始游戏
    function startGame() {
        const story = gameLogic.initGame();
        gameUI.showStory(story.title, story.text, true);
        currentPhase = 'withdrawal';
        
        gameUI.startBtn.style.display = 'none';
        gameUI.nextBtn.style.display = 'inline-block';
    }
    
    // 下一步
    function nextStep() {
        gameUI.nextBtn.style.display = 'none';
        
        if (currentPhase === 'withdrawal') {
            // 退赛事件后，进入小组赛赛前准备
            startPreMatchChoices();
        } else if (currentPhase === 'preMatch') {
            // 赛前准备完成，开始比赛
            playMatch();
        } else if (currentPhase === 'matchResult') {
            // 比赛结束，检查是否还有比赛
            if (!isKnockout) {
                checkNextGroupMatch();
            } else {
                checkNextKnockoutMatch();
            }
        } else if (currentPhase === 'advancement') {
            // 小组赛晋级，进入淘汰赛
            startKnockoutStage();
        }
    }
    
    // 开始赛前选择（简化为一个选择）
    function startPreMatchChoices() {
        currentPhase = 'preMatch';
        
        let choiceData;
        if (!isKnockout) {
            // 小组赛
            choiceData = gameLogic.getPreMatchChoices(currentMatchIndex);
        } else {
            // 淘汰赛
            const knockoutInfo = gameLogic.getKnockoutOpponent();
            choiceData = gameLogic.getKnockoutChoices(knockoutInfo.stage);
            choiceData.opponent = knockoutInfo.opponent;
            choiceData.stage = knockoutInfo.stage;
        }
        
        gameUI.showChoices(choiceData.title, choiceData.choices, (choice, index) => {
            // 应用选择效果
            gameLogic.applyChoiceEffect(choice);
            
            // 显示选择结果
            gameUI.showStory(
                '选择确认',
                `<p>${choice.result_text}</p>${gameUI.showAttributes()}`,
                true
            );
            
            // 设置下一步回调
            gameUI.nextBtn.onclick = () => {
                gameUI.nextBtn.onclick = nextStep;
                playMatch();
            };
        });
    }
    
    // 进行比赛
    function playMatch() {
        currentPhase = 'match';
        
        let opponent;
        let stage = null;
        
        if (!isKnockout) {
            // 小组赛
            opponent = gameLogic.gameState.groupOpponents[currentMatchIndex];
        } else {
            // 淘汰赛
            const knockoutInfo = gameLogic.getKnockoutOpponent();
            opponent = knockoutInfo.opponent;
            stage = knockoutInfo.stage;
        }
        
        // 模拟比赛
        const matchResult = gameLogic.simulateMatch(opponent, isKnockout);
        matchResult.isKnockout = isKnockout;
        if (stage) matchResult.stage = stage;
        
        // 显示比赛
        gameUI.showMatch(matchResult);
        
        // 设置下一步回调
        gameUI.nextBtn.onclick = () => {
            gameUI.nextBtn.onclick = nextStep;
            showMatchResult(matchResult);
        };
    }
    
    // 显示比赛结果
    function showMatchResult(matchResult) {
        currentPhase = 'matchResult';
        gameUI.showMatchResult(matchResult);
    }
    
    // 检查下一场小组赛
    function checkNextGroupMatch() {
        currentMatchIndex++;
        
        if (currentMatchIndex < gameLogic.gameState.groupOpponents.length) {
            // 还有下一场小组赛
            startPreMatchChoices();
        } else {
            // 小组赛结束，检查晋级
            checkGroupStageAdvancement();
        }
    }
    
    // 检查下一场淘汰赛
    function checkNextKnockoutMatch() {
        // 处理淘汰赛结果
        const lastMatch = gameLogic.gameState.matches[gameLogic.gameState.matches.length - 1];
        const result = gameLogic.processKnockoutResult(lastMatch);
        
        if (result.type === 'advance') {
            // 晋级，准备下一场淘汰赛
            const message = GameData.knockoutMessages[Math.floor(Math.random() * GameData.knockoutMessages.length)];
            gameUI.showStory(
                `晋级${result.stage}！`,
                `${message}\n\n准备好迎接下一场比赛！`,
                true
            );
            currentPhase = 'advancement';
            
            // 设置下一步回调
            gameUI.nextBtn.onclick = () => {
                gameUI.nextBtn.onclick = nextStep;
                startPreMatchChoices();
            };
        } else if (result.type === 'champion') {
            // 夺冠
            gameUI.showEnding(GameData.endings.champion);
            currentPhase = 'end';
        } else {
            // 被淘汰，显示结局
            showEnding();
        }
    }
    
    // 检查小组赛晋级
    function checkGroupStageAdvancement() {
        currentPhase = 'advancement';
        const advancement = gameLogic.checkGroupStageAdvancement();
        
        if (advancement.advanced) {
            // 晋级淘汰赛
            const message = GameData.advancementMessages[Math.floor(Math.random() * GameData.advancementMessages.length)];
            gameUI.showStory('晋级淘汰赛！', message, true);
            
            // 设置下一步回调
            gameUI.nextBtn.onclick = () => {
                gameUI.nextBtn.onclick = nextStep;
                startKnockoutStage();
            };
        } else {
            // 被淘汰，显示结局
            showEnding();
        }
    }
    
    // 开始淘汰赛阶段
    function startKnockoutStage() {
        isKnockout = true;
        currentPhase = 'preMatch';
        
        // 显示淘汰赛开始消息
        gameUI.showStory(
            '淘汰赛开始！',
            '小组赛结束了！你们居然晋级了！\n\n现在进入淘汰赛阶段，一场定胜负！\n\n准备好创造奇迹了吗？',
            true
        );
        
        // 设置下一步回调
        gameUI.nextBtn.onclick = () => {
            gameUI.nextBtn.onclick = nextStep;
            startPreMatchChoices();
        };
    }
    
    // 显示结局
    function showEnding() {
        currentPhase = 'end';
        const ending = gameLogic.getEnding();
        gameUI.showEnding(ending);
    }
    
    // 重新开始
    function restartGame() {
        currentPhase = 'start';
        currentMatchIndex = 0;
        isKnockout = false;
        
        gameUI.restartBtn.style.display = 'none';
        gameUI.startBtn.style.display = 'inline-block';
        
        gameUI.showStory(
            '2026世界杯：中国男足的奇迹之旅',
            '欢迎来到2026年世界杯！\n\n作为中国男足的主教练，你将带领球队创造奇迹（或者笑话）！\n\n点击"开始游戏"开始你的世界杯之旅！',
            false
        );
    }
    
    // 绑定按钮事件
    gameUI.startBtn.onclick = startGame;
    gameUI.nextBtn.onclick = nextStep;
    gameUI.restartBtn.onclick = restartGame;
    
    // 显示初始界面
    gameUI.showStory(
        '2026世界杯：中国男足的奇迹之旅',
        '欢迎来到2026年世界杯！\n\n作为中国男足的主教练，你将带领球队创造奇迹（或者笑话）！\n\n点击"开始游戏"开始你的世界杯之旅！',
        false
    );
    
    // 添加一些搞笑的初始化提示
    console.log('%c🏆 2026世界杯游戏已加载！', 'font-size: 20px; color: #667eea; font-weight: bold;');
    console.log('%c🎉 准备好带领中国队创造奇迹了吗？', 'font-size: 14px; color: #f5576c;');
    console.log('%c💡 提示：运气也是实力的一部分！', 'font-size: 12px; color: #88d8a8;');
})();
