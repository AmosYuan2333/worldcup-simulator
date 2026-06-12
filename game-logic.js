// 游戏逻辑
class GameLogic {
    constructor() {
        this.gameState = {
            currentStage: 'start', // start, withdrawal, groupStage, knockout, end
            playerTeam: '中国',
            group: null,
            groupOpponents: [],
            currentMatch: 0,
            matches: [],
            knockoutStage: 0, // 0: not started, 1: Round of 32, 2: Round of 16, 3: Quarter-final, 4: Semi-final, 5: Final
            results: {
                wins: 0,
                draws: 0,
                losses: 0,
                goalsFor: 0,
                goalsAgainst: 0,
                points: 0
            },
            choices: {
                preMatch: null
            },
            attributes: {
                attack: 50,
                defense: 50,
                morale: 50,
                stamina: 50,
                luck: 50
            },
            withdrawalTeam: null,
            withdrawalReason: null,
            storyHistory: []
        };
    }

    // 初始化游戏
    initGame() {
        this.gameState = {
            currentStage: 'withdrawal',
            playerTeam: '中国',
            group: null,
            groupOpponents: [],
            currentMatch: 0,
            matches: [],
            knockoutStage: 0,
            results: {
                wins: 0,
                draws: 0,
                losses: 0,
                goalsFor: 0,
                goalsAgainst: 0,
                points: 0
            },
            choices: {
                preMatch: null
            },
            attributes: {
                attack: 50,
                defense: 50,
                morale: 50,
                stamina: 50,
                luck: 50
            },
            withdrawalTeam: null,
            withdrawalReason: null,
            storyHistory: []
        };

        // 随机选择退赛球队
        this.generateWithdrawal();
        
        return this.getWithdrawalStory();
    }

    // 生成退赛事件
    generateWithdrawal() {
        const withdrawal = GameData.withdrawalReasons[Math.floor(Math.random() * GameData.withdrawalReasons.length)];
        this.gameState.withdrawalTeam = withdrawal.team;
        this.gameState.withdrawalReason = withdrawal;

        // 找到该队所在的小组
        for (let group in GameData.groups) {
            if (GameData.groups[group].includes(withdrawal.team)) {
                this.gameState.group = group;
                this.gameState.groupOpponents = GameData.groups[group].filter(team => team !== withdrawal.team);
                // 中国队替换退赛球队
                GameData.groups[group][GameData.groups[group].indexOf(withdrawal.team)] = '中国';
                break;
            }
        }
    }

    // 获取退赛剧情
    getWithdrawalStory() {
        const withdrawal = this.gameState.withdrawalReason;
        return {
            title: "突发新闻！有球队退赛了！",
            text: `就在2026年世界杯开幕前一周，<span class="highlight">${withdrawal.team}</span>队突然宣布退赛！\n\n原因令人啼笑皆非：\n${withdrawal.reason}\n\n${withdrawal.funny_detail}\n\n国际足联紧急召开会议，决定让<span class="highlight">中国队</span>替补参赛！\n\n作为主教练，你现在要带领中国队征战世界杯！\n\n你们被分在<span class="highlight">${this.gameState.group}组</span>，同组对手有：${this.gameState.groupOpponents.join('、')}`,
            choices: null
        };
    }

    // 获取赛前选择（简化为一个选择）
    getPreMatchChoices(matchIndex) {
        const opponent = this.gameState.groupOpponents[matchIndex];
        this.gameState.currentMatch = matchIndex;
        
        return {
            title: `赛前准备：对阵${opponent}`,
            text: `你们即将对阵<span class="highlight">${opponent}</span>。作为主教练，你需要做出战术和心态的选择：`,
            choices: GameData.preMatchChoices
        };
    }

    // 获取淘汰赛赛前选择
    getKnockoutChoices(stage) {
        return {
            title: `淘汰赛准备：${stage}`,
            text: `这是<span class="highlight">${stage}</span>！作为主教练，你需要做出关键选择：`,
            choices: GameData.preMatchChoices
        };
    }

    // 应用选择效果
    applyChoiceEffect(choice) {
        if (choice.effect) {
            for (let attr in choice.effect) {
                if (this.gameState.attributes[attr] !== undefined) {
                    this.gameState.attributes[attr] += choice.effect[attr];
                    // 确保属性在0-100范围内
                    this.gameState.attributes[attr] = Math.max(0, Math.min(100, this.gameState.attributes[attr]));
                }
            }
        }
    }

    // 模拟比赛（修复逻辑，让比分更合理）
    simulateMatch(opponent, isKnockout = false) {
        const opponentStrength = this.getTeamStrength(opponent);
        const playerStrength = this.calculateTeamStrength();

        let events = [];
        let playerScore = 0;
        let opponentScore = 0;

        // 根据实力计算基础进球数（更合理的算法）
        // 实力越强，进球期望越高
        const playerExpectedGoals = this.calculateExpectedGoals(playerStrength, opponentStrength, false);
        const opponentExpectedGoals = this.calculateExpectedGoals(opponentStrength, playerStrength, true);

        // 生成实际进球数（泊松分布近似）
        playerScore = this.generateGoals(playerExpectedGoals);
        opponentScore = this.generateGoals(opponentExpectedGoals);

        // 生成赛中事件（事件可能改变比分）
        const numEvents = 4 + Math.floor(Math.random() * 3);
        for (let i = 0; i < numEvents; i++) {
            const event = GameData.matchEvents[Math.floor(Math.random() * GameData.matchEvents.length)];
            const choice = event.choices[Math.floor(Math.random() * event.choices.length)];
            
            events.push({
                text: event.text,
                choice: choice.text,
                effect: choice.effect
            });

            // 应用事件效果
            if (choice.effect) {
                if (choice.effect.score_chance) {
                    if (Math.random() * 100 < choice.effect.score_chance) {
                        playerScore++;
                    }
                }
                if (choice.effect.goals_conceded) {
                    opponentScore += choice.effect.goals_conceded;
                }
                // 点球事件
                if (choice.effect.penalty === 'take') {
                    if (Math.random() < 0.75) { // 75%点球命中率
                        playerScore++;
                    }
                }
            }
        }

        // 确保淘汰赛必须分胜负（如果平局，加时赛或点球）
        if (isKnockout && playerScore === opponentScore) {
            const extraTimeResult = this.simulateExtraTime();
            playerScore += extraTimeResult.player;
            opponentScore += extraTimeResult.opponent;
        }

        // 限制最大比分（避免不合理的大比分）
        playerScore = Math.min(playerScore, 7);
        opponentScore = Math.min(opponentScore, 7);

        // 更新比赛结果
        const matchResult = {
            opponent: opponent,
            playerScore: playerScore,
            opponentScore: opponentScore,
            events: events,
            isKnockout: isKnockout,
            result: playerScore > opponentScore ? 'win' : (playerScore === opponentScore ? 'draw' : 'lose')
        };

        this.gameState.matches.push(matchResult);

        // 更新总积分（小组赛才计算积分）
        if (!isKnockout) {
            if (playerScore > opponentScore) {
                this.gameState.results.wins++;
                this.gameState.results.points += 3;
            } else if (playerScore === opponentScore) {
                this.gameState.results.draws++;
                this.gameState.results.points += 1;
            } else {
                this.gameState.results.losses++;
            }

            this.gameState.results.goalsFor += playerScore;
            this.gameState.results.goalsAgainst += opponentScore;
        }

        return matchResult;
    }

    // 计算期望进球数
    calculateExpectedGoals(attackStrength, defenseStrength, isOpponent) {
        // 基础进球率
        let baseRate = attackStrength / 100 * 2.5; // 最强攻击大概2.5球
        
        // 防守影响
        let defenseFactor = 1 - (defenseStrength / 200); // 防守减少进球
        
        // 中国队加成（让中国队更容易进球）
        if (!isOpponent) {
            baseRate *= 1.2; // 20%加成
            // 运气加成
            if (this.gameState.attributes.luck > 60) {
                baseRate *= 1.1;
            }
        }

        return baseRate * defenseFactor;
    }

    // 生成进球数（泊松分布近似）
    generateGoals(expected) {
        // 简单的泊松分布近似
        let L = Math.exp(-expected);
        let p = 1.0;
        let k = 0;

        do {
            k++;
            p *= Math.random();
        } while (p > L);

        return k - 1;
    }

    // 模拟加时赛
    simulateExtraTime() {
        // 加时赛30分钟，进球概率降低
        const playerExtra = Math.random() < 0.15 ? 1 : 0; // 15%几率进球
        const opponentExtra = Math.random() < 0.15 ? 1 : 0;

        if (playerExtra !== opponentExtra) {
            return { player: playerExtra, opponent: opponentExtra };
        }

        // 还是平局，点球大战
        return this.simulatePenaltyShootout();
    }

    // 模拟点球大战（中国队有优势）
    simulatePenaltyShootout() {
        const luckBonus = this.gameState.attributes.luck / 100; // 运气越高，胜率越高
        const winProbability = 0.5 + luckBonus * 0.3; // 最高80%胜率

        if (Math.random() < winProbability) {
            return { player: 1, opponent: 0 }; // 中国队赢点球
        } else {
            return { player: 0, opponent: 1 }; // 对手赢点球
        }
    }

    // 获取球队实力（虚构的）
    getTeamStrength(teamName) {
        const strongTeams = ['法国', '巴西', '阿根廷', '德国', '西班牙', '英格兰', '意大利', '荷兰', '葡萄牙', '比利时'];
        const mediumTeams = ['克罗地亚', '丹麦', '瑞士', '塞尔维亚', '波兰', '奥地利', '匈牙利', '罗马尼亚', '塞内加尔', '摩洛哥', '尼日利亚', '埃及', '日本', '韩国', '伊朗', '美国', '墨西哥', '乌拉圭', '哥伦比亚', '智利'];
        
        if (strongTeams.includes(teamName)) return 80 + Math.floor(Math.random() * 15);
        if (mediumTeams.includes(teamName)) return 55 + Math.floor(Math.random() * 25);
        return 35 + Math.floor(Math.random() * 30); // 弱队
    }

    // 计算玩家球队实力
    calculateTeamStrength() {
        const base = 35; // 中国队基础实力（稍微提高）
        const { attack, defense, morale, stamina, luck } = this.gameState.attributes;
        const avg = (attack + defense + morale + stamina + luck) / 5;
        return Math.floor(base + (avg / 100) * 45); // 35-80范围
    }

    // 检查是否晋级（小组赛）
    checkGroupStageAdvancement() {
        const groupSize = this.gameState.groupOpponents.length;
        const matchesPlayed = this.gameState.matches.filter(m => !m.isKnockout).length;
        
        if (matchesPlayed < groupSize) {
            return { advanced: false, reason: 'groupStage' };
        }

        // 2026年世界杯新赛制：小组前两名 + 8个最好的小组第三晋级
        // 简化：只要积分>=2分就能晋级（很宽松）
        const advanced = this.gameState.results.points >= 2 || this.gameState.results.wins > 0;
        
        if (advanced) {
            this.gameState.currentStage = 'knockout';
            this.gameState.knockoutStage = 1; // Round of 32
            return { advanced: true, reason: 'advanced' };
        } else {
            this.gameState.currentStage = 'end';
            return { advanced: false, reason: 'eliminated' };
        }
    }

    // 获取淘汰赛对手（安排弱队）
    getKnockoutOpponent() {
        const stageIndex = this.gameState.knockoutStage - 1;
        if (stageIndex >= GameData.knockoutOpponents.length) {
            return null; // 没有对手了，比赛结束
        }

        const stageData = GameData.knockoutOpponents[stageIndex];
        // 随机选择一个较弱的对手
        const opponent = stageData.opponents[Math.floor(Math.random() * stageData.opponents.length)];
        
        return {
            stage: stageData.stage,
            opponent: opponent
        };
    }

    // 处理淘汰赛结果
    processKnockoutResult(matchResult) {
        if (matchResult.result === 'win') {
            // 赢了，进入下一轮
            this.gameState.knockoutStage++;
            
            if (this.gameState.knockoutStage > 5) {
                // 赢了决赛，夺冠！
                this.gameState.currentStage = 'end';
                return { type: 'champion' };
            }
            
            return { type: 'advance', stage: GameData.knockoutOpponents[this.gameState.knockoutStage - 1].stage };
        } else {
            // 输了，比赛结束
            this.gameState.currentStage = 'end';
            return { type: 'eliminated', stage: GameData.knockoutOpponents[this.gameState.knockoutStage - 1].stage };
        }
    }

    // 获取结局
    getEnding() {
        const { wins, draws, losses, points } = this.gameState.results;
        const knockoutStage = this.gameState.knockoutStage;
        
        // 根据淘汰赛阶段返回结局
        if (knockoutStage > 5) {
            return GameData.endings.champion; // 冠军
        } else if (knockoutStage === 5) {
            return GameData.endings.runner_up; // 亚军
        } else if (knockoutStage === 4) {
            return GameData.endings.semi_final; // 四强
        } else if (knockoutStage === 3) {
            return GameData.endings.quarter_final; // 八强
        } else if (knockoutStage === 2) {
            return GameData.endings.round_of_16; // 十六强
        } else if (points > 0 || wins > 0) {
            return GameData.endings.group_stage; // 小组赛出局
        } else if (this.gameState.attributes.luck > 70) {
            return GameData.endings.funny; // 搞笑结局
        } else {
            return {
                title: "坏结局：一场没赢 💔",
                description: `中国队三战全败，一球没进，丢了${this.gameState.results.goalsAgainst}个球...\n\n但球员们表示：'我们学到了很多东西！'\n\n记者问：'学到了什么？'\n球员：'学到了世界杯的草皮真的很软...'\n\n回国后，教练辞职，球员们回到俱乐部继续踢中超。`
            };
        }
    }

    // 获取进度信息
    getProgressInfo() {
        const groupMatches = this.gameState.matches.filter(m => !m.isKnockout).length;
        const groupTotal = this.gameState.groupOpponents.length;
        
        return {
            stage: this.gameState.currentStage,
            knockoutStage: this.gameState.knockoutStage,
            matchesPlayed: groupMatches,
            totalGroupMatches: groupTotal,
            results: this.gameState.results,
            attributes: this.gameState.attributes
        };
    }
}
