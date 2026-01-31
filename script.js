// 艾宾浩斯遗忘曲线算法实现
class EbbinghausCurve {
    constructor() {
        // 艾宾浩斯遗忘曲线的时间间隔（天）
        this.intervals = {
            // 新卡片学习间隔
            new: [0, 1, 2, 4, 7, 15, 30, 60, 120],
            // 根据难度调整的间隔倍数
            difficultyMultipliers: {
                1: 2.5,  // 简单 - 间隔更长
                2: 1.5,  // 正常
                3: 1.0,  // 困难 - 间隔更短
                4: 0.5   // 忘记 - 大幅缩短间隔
            }
        };
    }

    // 计算下次复习时间
    calculateNextReview(card, difficulty) {
        const now = new Date();
        let nextInterval;
        
        if (card.isNew) {
            // 新卡片的首次复习计划
            nextInterval = this.intervals.new[Math.min(card.reviewCount, this.intervals.new.length - 1)];
        } else {
            // 已有卡片根据上次间隔和难度调整
            const lastInterval = card.interval || 1;
            const multiplier = this.intervals.difficultyMultipliers[difficulty];
            nextInterval = Math.max(1, Math.round(lastInterval * multiplier));
            
            // 限制最大间隔为365天
            nextInterval = Math.min(nextInterval, 365);
        }

        // 计算下次复习日期
        const nextReviewDate = new Date(now.getTime() + (nextInterval * 24 * 60 * 60 * 1000));
        
        return {
            interval: nextInterval,
            nextReviewDate: nextReviewDate,
            nextReviewTimestamp: nextReviewDate.getTime()
        };
    }

    // 判断卡片是否需要复习
    isDueForReview(card) {
        const now = new Date().getTime();
        const reviewTime = card.nextReviewTimestamp || 0;
        return now >= reviewTime;
    }

    // 更新卡片学习状态
    updateCardProgress(card, difficulty) {
        const reviewInfo = this.calculateNextReview(card, difficulty);
        
        // 更新卡片信息
        card.lastReviewDate = new Date();
        card.reviewCount = (card.reviewCount || 0) + 1;
        card.interval = reviewInfo.interval;
        card.nextReviewDate = reviewInfo.nextReviewDate;
        card.nextReviewTimestamp = reviewInfo.nextReviewTimestamp;
        card.isNew = false;
        
        // 根据复习次数和间隔判断掌握程度
        if (card.reviewCount >= 8 && card.interval >= 30) {
            card.status = 'mastered';
        } else if (card.reviewCount >= 3) {
            card.status = 'review';
        } else {
            card.status = 'learning';
        }

        return card;
    }
}

// 卡片管理系统
class CardManager {
    constructor() {
        this.cards = [];
        this.ebbinghaus = new EbbinghausCurve();
        this.currentCardIndex = -1;
        this.todayReviewQueue = [];
        this.initializeFromStorage();
    }

    // 从本地存储初始化数据
    initializeFromStorage() {
        const storedCards = localStorage.getItem('flashcards');
        if (storedCards) {
            try {
                this.cards = JSON.parse(storedCards);
                this.updateTodayReviewQueue();
            } catch (error) {
                console.error('Error loading cards from storage:', error);
                this.cards = [];
            }
        }
    }

    // 保存到本地存储
    saveToStorage() {
        localStorage.setItem('flashcards', JSON.stringify(this.cards));
    }

    // 添加新卡片
    addCard(front, back, category = '默认') {
        const newCard = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            front: front,
            back: back,
            category: category,
            createdDate: new Date(),
            lastReviewDate: null,
            nextReviewDate: new Date(), // 立即可复习
            nextReviewTimestamp: new Date().getTime(),
            reviewCount: 0,
            interval: 0,
            difficulty: null,
            isNew: true,
            status: 'new' // new, learning, review, mastered
        };

        this.cards.push(newCard);
        this.updateTodayReviewQueue();
        this.saveToStorage();
        return newCard;
    }

    // 批量添加卡片
    addCardsBatch(cardsData) {
        const newCards = cardsData.map(data => ({
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9) + Math.random(),
            front: data.front,
            back: data.back,
            category: data.category || '默认',
            createdDate: new Date(),
            lastReviewDate: null,
            nextReviewDate: new Date(),
            nextReviewTimestamp: new Date().getTime(),
            reviewCount: 0,
            interval: 0,
            difficulty: null,
            isNew: true,
            status: 'new'
        }));

        this.cards.push(...newCards);
        this.updateTodayReviewQueue();
        this.saveToStorage();
        return newCards;
    }

    // 更新今日复习队列
    updateTodayReviewQueue() {
        this.todayReviewQueue = this.cards.filter(card => 
            this.ebbinghaus.isDueForReview(card)
        );
    }

    // 获取下一张待复习卡片
    getNextCard() {
        if (this.todayReviewQueue.length === 0) {
            return null;
        }
        
        this.currentCardIndex = (this.currentCardIndex + 1) % this.todayReviewQueue.length;
        return this.todayReviewQueue[this.currentCardIndex];
    }

    // 处理卡片复习结果
    reviewCard(cardId, difficulty) {
        const card = this.cards.find(c => c.id === cardId);
        if (!card) return false;

        // 更新卡片进度
        this.ebbinghaus.updateCardProgress(card, difficulty);
        
        // 保存更改
        this.saveToStorage();
        
        // 更新复习队列
        this.updateTodayReviewQueue();
        
        return true;
    }

    // 删除卡片
    deleteCard(cardId) {
        const index = this.cards.findIndex(c => c.id === cardId);
        if (index !== -1) {
            this.cards.splice(index, 1);
            this.updateTodayReviewQueue();
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // 编辑卡片
    editCard(cardId, updates) {
        const card = this.cards.find(c => c.id === cardId);
        if (card) {
            Object.assign(card, updates);
            this.saveToStorage();
            return true;
        }
        return false;
    }

    // 获取统计信息
    getStatistics() {
        const now = new Date();
        const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const todayEnd = todayStart + 24 * 60 * 60 * 1000;

        const stats = {
            total: this.cards.length,
            new: this.cards.filter(c => c.status === 'new').length,
            learning: this.cards.filter(c => c.status === 'learning').length,
            review: this.cards.filter(c => c.status === 'review').length,
            mastered: this.cards.filter(c => c.status === 'mastered').length,
            todayReview: this.todayReviewQueue.length,
            todayNew: this.cards.filter(c => c.createdDate.getTime() >= todayStart && c.createdDate.getTime() < todayEnd).length,
            todayCompleted: this.cards.filter(c => 
                c.lastReviewDate && 
                c.lastReviewDate.getTime() >= todayStart && 
                c.lastReviewDate.getTime() < todayEnd
            ).length
        };

        return stats;
    }

    // 获取分类列表
    getCategories() {
        const categories = [...new Set(this.cards.map(c => c.category))];
        return categories.filter(Boolean);
    }

    // 搜索卡片
    searchCards(query, category = '', status = '') {
        let filtered = this.cards;

        if (query) {
            const lowerQuery = query.toLowerCase();
            filtered = filtered.filter(card => 
                card.front.toLowerCase().includes(lowerQuery) ||
                card.back.toLowerCase().includes(lowerQuery)
            );
        }

        if (category) {
            filtered = filtered.filter(card => card.category === category);
        }

        if (status) {
            filtered = filtered.filter(card => card.status === status);
        }

        return filtered;
    }

    // 获取复习历史
    getReviewHistory(days = 7) {
        const now = new Date();
        const history = [];

        for (let i = 0; i < days; i++) {
            const date = new Date(now.getTime() - (i * 24 * 60 * 60 * 1000));
            const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
            const dayEnd = dayStart + 24 * 60 * 60 * 1000;

            const dayReviews = this.cards.filter(card =>
                card.lastReviewDate &&
                card.lastReviewDate.getTime() >= dayStart &&
                card.lastReviewDate.getTime() < dayEnd
            );

            history.unshift({
                date: date.toISOString().split('T')[0],
                count: dayReviews.length
            });
        }

        return history;
    }
}

// UI控制器
class UIController {
    constructor() {
        this.cardManager = new CardManager();
        this.currentCard = null;
        this.isShowingAnswer = false;
        this.initializeEventListeners();
        this.updateStatistics();
        this.loadTodayReview();
    }

    initializeEventListeners() {
        // Tab切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // 复习控制
        document.getElementById('showAnswer')?.addEventListener('click', () => {
            this.showAnswer();
        });

        document.querySelectorAll('.btn-difficulty').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const difficulty = parseInt(e.target.dataset.difficulty);
                this.submitReview(difficulty);
            });
        });

        // 添加卡片表单
        document.getElementById('addCardForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addCard();
        });

        // 批量导入
        document.getElementById('batchImport')?.addEventListener('click', () => {
            this.batchImport();
        });

        // 搜索和筛选
        document.getElementById('searchInput')?.addEventListener('input', () => {
            this.filterCards();
        });

        document.getElementById('categoryFilter')?.addEventListener('change', () => {
            this.filterCards();
        });

        document.getElementById('statusFilter')?.addEventListener('change', () => {
            this.filterCards();
        });
    }

    // 切换标签页
    switchTab(tabName) {
        // 更新标签按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // 更新标签内容显示
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === tabName);
        });

        // 根据标签页更新内容
        if (tabName === 'review') {
            this.loadTodayReview();
        } else if (tabName === 'manage') {
            this.loadManageCards();
            this.updateCategoryFilter();
        } else if (tabName === 'stats') {
            this.updateStatistics();
            this.updateReviewHistory();
        }
    }

    // 加载今日复习卡片
    loadTodayReview() {
        const card = this.cardManager.getNextCard();
        
        if (!card) {
            this.showNoCardsMessage();
            return;
        }

        this.currentCard = card;
        this.isShowingAnswer = false;
        this.displayCard(card);
    }

    // 显示卡片
    displayCard(card) {
        const container = document.getElementById('cardContainer');
        container.innerHTML = `
            <div class="card" id="currentCard">
                <div class="card-front">
                    ${card.category ? `<div class="card-category">${card.category}</div>` : ''}
                    <div class="card-content">${this.escapeHtml(card.front)}</div>
                    <div class="card-progress">复习次数: ${card.reviewCount}</div>
                </div>
                <div class="card-back" style="display: none;">
                    <div class="card-content">${this.escapeHtml(card.back)}</div>
                </div>
            </div>
        `;

        document.getElementById('showAnswer').style.display = 'inline-block';
        document.getElementById('difficultyButtons').style.display = 'none';
    }

    // 显示答案
    showAnswer() {
        if (!this.currentCard) return;

        const card = document.getElementById('currentCard');
        const front = card.querySelector('.card-front');
        const back = card.querySelector('.card-back');

        front.style.display = 'none';
        back.style.display = 'flex';

        document.getElementById('showAnswer').style.display = 'none';
        document.getElementById('difficultyButtons').style.display = 'flex';
    }

    // 提交复习结果
    submitReview(difficulty) {
        if (!this.currentCard) return;

        this.cardManager.reviewCard(this.currentCard.id, difficulty);
        this.showToast(`卡片已标记为${this.getDifficultyText(difficulty)}`);
        this.loadTodayReview();
    }

    // 获取难度文本
    getDifficultyText(difficulty) {
        const texts = {
            1: '简单',
            2: '正常',
            3: '困难',
            4: '忘记'
        };
        return texts[difficulty] || '未知';
    }

    // 显示无卡片消息
    showNoCardsMessage() {
        const container = document.getElementById('cardContainer');
        container.innerHTML = `
            <div class="welcome-message">
                <h2>🎉 今日复习已完成！</h2>
                <p>恭喜您完成了今天的复习计划</p>
                <p>您可以添加新卡片或明天继续复习</p>
            </div>
        `;

        document.getElementById('showAnswer').style.display = 'none';
        document.getElementById('difficultyButtons').style.display = 'none';
    }

    // 添加卡片
    addCard() {
        const front = document.getElementById('frontInput').value.trim();
        const back = document.getElementById('backInput').value.trim();
        const category = document.getElementById('categoryInput').value.trim() || '默认';

        if (!front || !back) {
            this.showToast('请填写卡片内容', 'error');
            return;
        }

        this.cardManager.addCard(front, back, category);
        this.showToast('卡片添加成功！');
        
        // 清空表单
        document.getElementById('addCardForm').reset();
        this.updateStatistics();
    }

    // 批量导入
    batchImport() {
        const input = document.getElementById('batchInput').value.trim();
        if (!input) {
            this.showToast('请输入导入内容', 'error');
            return;
        }

        try {
            const lines = input.split('\n').filter(line => line.trim());
            const cards = [];

            for (const line of lines) {
                const parts = line.split('|');
                if (parts.length >= 2) {
                    const front = parts[0].trim();
                    const back = parts[1].trim();
                    if (front && back) {
                        cards.push({ front, back });
                    }
                }
            }

            if (cards.length > 0) {
                this.cardManager.addCardsBatch(cards);
                this.showToast(`成功导入 ${cards.length} 张卡片`);
                document.getElementById('batchInput').value = '';
                this.updateStatistics();
            } else {
                this.showToast('未找到有效的卡片格式', 'error');
            }
        } catch (error) {
            this.showToast('导入失败，请检查格式', 'error');
        }
    }

    // 加载管理界面卡片
    loadManageCards() {
        const container = document.getElementById('cardsList');
        const cards = this.cardManager.searchCards(
            document.getElementById('searchInput')?.value || '',
            document.getElementById('categoryFilter')?.value || '',
            document.getElementById('statusFilter')?.value || ''
        );

        container.innerHTML = cards.map(card => `
            <div class="card-item">
                <div class="card-item-content">
                    <div class="card-item-front">${this.escapeHtml(card.front)}</div>
                    <div class="card-item-back">${this.escapeHtml(card.back)}</div>
                    <div class="card-item-meta">
                        <span class="card-item-category">${card.category}</span>
                        <span class="card-item-status">${this.getStatusText(card.status)}</span>
                        <span class="card-item-next">下次复习: ${this.formatDate(card.nextReviewDate)}</span>
                    </div>
                </div>
                <div class="card-item-actions">
                    <button class="btn btn-small btn-danger" onclick="uiController.deleteCard('${card.id}')">删除</button>
                </div>
            </div>
        `).join('');
    }

    // 筛选卡片
    filterCards() {
        this.loadManageCards();
    }

    // 更新分类筛选器
    updateCategoryFilter() {
        const select = document.getElementById('categoryFilter');
        const categories = this.cardManager.getCategories();
        
        select.innerHTML = '<option value="">所有分类</option>' +
            categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');
    }

    // 删除卡片
    deleteCard(cardId) {
        if (confirm('确定要删除这张卡片吗？')) {
            this.cardManager.deleteCard(cardId);
            this.showToast('卡片已删除');
            this.loadManageCards();
            this.updateStatistics();
        }
    }

    // 更新统计信息
    updateStatistics() {
        const stats = this.cardManager.getStatistics();
        
        // 更新头部统计
        document.getElementById('todayCount').textContent = stats.todayReview;
        document.getElementById('totalCount').textContent = stats.total;
        document.getElementById('masteredCount').textContent = stats.mastered;

        // 更新统计页面
        document.getElementById('statTotal').textContent = stats.total;
        document.getElementById('statNew').textContent = stats.new;
        document.getElementById('statLearning').textContent = stats.learning;
        document.getElementById('statMastered').textContent = stats.mastered;
        document.getElementById('statTodayReview').textContent = stats.todayReview;
        document.getElementById('statTodayCompleted').textContent = stats.todayCompleted;
        document.getElementById('statTodayNew').textContent = stats.todayNew;
    }

    // 更新复习历史
    updateReviewHistory() {
        const history = this.cardManager.getReviewHistory(7);
        const container = document.getElementById('reviewHistory');
        
        container.innerHTML = history.map(item => `
            <div class="review-history-item">
                ${item.date}: ${item.count} 次复习
            </div>
        `).join('');

        // 更新图表
        this.updateProgressChart(history);
    }

    // 更新进度图表
    updateProgressChart(history) {
        const canvas = document.getElementById('progressChart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width = canvas.offsetWidth;
        const height = canvas.height = 300;

        // 简单的柱状图
        const padding = 40;
        const barWidth = (width - padding * 2) / history.length;
        const maxValue = Math.max(...history.map(h => h.count), 1);

        ctx.clearRect(0, 0, width, height);

        // 绘制坐标轴
        ctx.strokeStyle = '#ddd';
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.stroke();

        // 绘制柱状图
        history.forEach((item, index) => {
            const barHeight = (item.count / maxValue) * (height - padding * 2);
            const x = padding + index * barWidth + barWidth * 0.2;
            const y = height - padding - barHeight;
            const w = barWidth * 0.6;

            ctx.fillStyle = '#667eea';
            ctx.fillRect(x, y, w, barHeight);

            // 显示数值
            ctx.fillStyle = '#333';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(item.count, x + w / 2, y - 5);

            // 显示日期
            ctx.save();
            ctx.translate(x + w / 2, height - padding + 15);
            ctx.rotate(-Math.PI / 6);
            ctx.fillText(item.date.slice(5), 0, 0);
            ctx.restore();
        });
    }

    // 工具方法
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    formatDate(date) {
        if (!date) return '未知';
        const d = new Date(date);
        return `${d.getMonth() + 1}/${d.getDate()}`;
    }

    getStatusText(status) {
        const texts = {
            new: '新建',
            learning: '学习中',
            review: '复习中',
            mastered: '已掌握'
        };
        return texts[status] || status;
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        
        if (type === 'error') {
            toast.style.background = 'rgba(220, 53, 69, 0.9)';
        }

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// 初始化应用
let uiController;

document.addEventListener('DOMContentLoaded', () => {
    uiController = new UIController();
    console.log('艾宾浩斯记忆卡片应用已启动');
});