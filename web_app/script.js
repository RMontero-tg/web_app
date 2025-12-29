class WheelApp {
    constructor() {
        this.tg = window.Telegram.WebApp;
        this.user = null;
        this.prizes = [];
        this.initData = this.tg.initData;
        this.initDataUnsafe = this.tg.initDataUnsafe;
        this.init();
    }

    init() {
        // Инициализация Telegram Web App
        this.tg.expand();
        this.tg.MainButton.hide();
        this.tg.BackButton.hide();
        
        // Установка цветов темы
        this.tg.setHeaderColor('#667eea');
        this.tg.setBackgroundColor('#667eea');
        
        // Проверяем авторизацию через initData
        this.checkTelegramAuth();
        
        // Загрузка данных пользователя
        this.loadUserData();
        
        // Обработка кнопки "Назад"
        this.tg.BackButton.onClick(() => {
            this.showGame();
        });
        
        // Показываем информацию о пользователе если есть
        if (this.initDataUnsafe.user) {
            this.displayTelegramUserInfo();
        }
    }

    checkTelegramAuth() {
        // Если пользователь уже авторизован через Telegram Web App
        if (this.initDataUnsafe.user) {
            console.log('Telegram user detected:', this.initDataUnsafe.user);
            this.telegramAuth();
        }
    }

    async telegramAuth() {
        try {
            const response = await this.sendDataToBot('auth_with_telegram', {
                initData: this.initData
            });
            
            if (response.status === 'success') {
                this.user = response.user;
                this.updateUI();
                this.showGame();
            }
        } catch (error) {
            console.error('Telegram auth error:', error);
        }
    }

    async loadUserData() {
        try {
            // Проверяем токен из URL
            const urlParams = new URLSearchParams(window.location.search);
            const token = urlParams.get('token');
            
            if (token) {
                // Пытаемся авторизоваться по токену
                const authResponse = await this.sendDataToBot('auth_with_token', { token });
                if (authResponse.status === 'success') {
                    this.user = authResponse.user;
                }
            }
            
            // Загружаем данные пользователя
            const response = await this.sendDataToBot('get_user');
            
            if (response.status === 'success') {
                if (!this.user) {
                    this.user = response.user;
                }
                this.updateUI();
                
                // Показываем соответствующий экран
                if (this.user.is_authorized) {
                    this.showGame();
                } else {
                    this.showAuth();
                }
            }
        } catch (error) {
            console.error('Error loading user data:', error);
            this.showAuth();
        }
    }

    async sendDataToBot(action, data = {}) {
        return new Promise((resolve, reject) => {
            // Отправляем данные через Telegram Web App
            this.tg.sendData(JSON.stringify({
                action,
                ...data,
                timestamp: Date.now()
            }));
            
            // В реальном приложении нужно настроить получение ответа
            // Здесь используем эмуляцию
            setTimeout(() => {
                // Эмулируем успешный ответ
                if (action === 'get_user') {
                    resolve({
                        status: 'success',
                        user: this.user || {
                            id: this.initDataUnsafe.user?.id || 0,
                            is_authorized: false,
                            spins_today: 0,
                            daily_spins: 3,
                            total_spins: 0,
                            prizes_count: 0
                        }
                    });
                } else {
                    resolve({ status: 'success', message: 'OK' });
                }
            }, 500);
        });
    }

    displayTelegramUserInfo() {
        const user = this.initDataUnsafe.user;
        const userInfoDiv = document.getElementById('telegramUserInfo');
        
        if (userInfoDiv && user) {
            userInfoDiv.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px; padding: 10px; background: #f0f0f0; border-radius: 10px; margin-bottom: 15px;">
                    ${user.photo_url ? 
                        `<img src="${user.photo_url}" style="width: 40px; height: 40px; border-radius: 50%;">` : 
                        `<div style="width: 40px; height: 40px; background: #667eea; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-size: 20px;">👤</div>`
                    }
                    <div>
                        <strong>${user.first_name || ''} ${user.last_name || ''}</strong>
                        ${user.username ? `<div>@${user.username}</div>` : ''}
                    </div>
                </div>
            `;
        }
    }

    updateUI() {
        if (this.user) {
            // Обновляем счетчик спинов
            const spinsElement = document.getElementById('spinsCount');
            const spinsTodayElement = document.getElementById('spinsToday');
            
            if (spinsElement) {
                spinsElement.textContent = `Спинов: ${this.user.spins_today || 0}/${this.user.daily_spins || 3}`;
            }
            
            if (spinsTodayElement) {
                spinsTodayElement.textContent = `${this.user.spins_today || 0}/${this.user.daily_spins || 3}`;
            }
            
            // Обновляем счетчик призов
            const totalPrizesElement = document.getElementById('totalPrizes');
            if (totalPrizesElement) {
                totalPrizesElement.textContent = this.user.prizes_count || 0;
            }
            
            // Показываем информацию о Telegram пользователе
            const telegramInfo = document.getElementById('telegramInfo');
            if (telegramInfo && this.user.username) {
                telegramInfo.innerHTML = `
                    <div style="text-align: center; margin: 15px 0;">
                        <div style="font-size: 48px; margin-bottom: 10px;">✅</div>
                        <h3>Авторизован как</h3>
                        <p style="color: #667eea; font-weight: bold;">
                            @${this.user.username}
                        </p>
                        ${this.user.first_name ? `<p>${this.user.first_name} ${this.user.last_name || ''}</p>` : ''}
                    </div>
                `;
            }
        }
    }

    showAuth() {
        document.getElementById('authScreen').classList.remove('hidden');
        document.getElementById('gameScreen').classList.add('hidden');
        document.getElementById('prizesScreen').classList.add('hidden');
        this.tg.BackButton.hide();
        
        // Если есть данные Telegram пользователя, показываем их
        if (this.initDataUnsafe.user) {
            this.displayTelegramUserInfo();
        }
    }

    showGame() {
        document.getElementById('authScreen').classList.add('hidden');
        document.getElementById('gameScreen').classList.remove('hidden');
        document.getElementById('prizesScreen').classList.add('hidden');
        this.tg.BackButton.hide();
        this.initWheel();
    }

    showPrizes() {
        document.getElementById('authScreen').classList.add('hidden');
        document.getElementById('gameScreen').classList.add('hidden');
        document.getElementById('prizesScreen').classList.remove('hidden');
        this.tg.BackButton.show();
        this.loadPrizes();
    }

    async loadPrizes() {
        if (!this.user || !this.user.prizes) return;
        
        const prizesList = document.getElementById('prizesList');
        prizesList.innerHTML = '<p>Загрузка призов...</p>';
        
        // Здесь должен быть запрос к боту за призами
        // В демо-режиме покажем примерные данные
        const demoPrizes = [
            { id: 1, name: "Telegram Premium", type: "premium", won_at: new Date().toISOString(), claimed: false },
            { id: 2, name: "100 Telegram Stars", type: "stars", won_at: new Date().toISOString(), claimed: true }
        ];
        
        prizesList.innerHTML = '';
        
        demoPrizes.forEach(prize => {
            const prizeElement = document.createElement('div');
            prizeElement.className = 'prize-item';
            
            const date = new Date(prize.won_at).toLocaleDateString('ru-RU');
            const claimed = prize.claimed ? '✅ Получен' : '⏳ Ожидает';
            
            prizeElement.innerHTML = `
                <h3>${prize.name}</h3>
                <span class="prize-type">${prize.type.toUpperCase()}</span>
                <p class="prize-date">${date}</p>
                <p>Статус: ${claimed}</p>
                ${!prize.claimed ? `
                    <button onclick="app.claimPrize(${prize.id})" class="btn-claim">
                        🎁 Получить приз
                    </button>
                ` : ''}
            `;
            
            prizesList.appendChild(prizeElement);
        });
    }

    async claimPrize(prizeId) {
        try {
            const response = await this.sendDataToBot('claim_prize', { prize_id: prizeId });
            
            if (response.status === 'success') {
                alert(response.message);
                if (response.claim_code) {
                    alert(`Код для получения: ${response.claim_code}`);
                }
                this.loadPrizes();
            } else {
                alert(response.message);
            }
        } catch (error) {
            console.error('Error claiming prize:', error);
            alert('Ошибка при получении приза');
        }
    }

    showResult(prize) {
        const modal = document.getElementById('resultModal');
        const resultDiv = document.getElementById('prizeResult');
        
        resultDiv.innerHTML = `
            <div class="prize-icon">${this.getPrizeIcon(prize.type)}</div>
            <h3>${prize.name}</h3>
            <p>Тип: ${prize.type.toUpperCase()}</p>
            <p>🎉 Вы выиграли ценный приз Telegram!</p>
            ${prize.claim_code ? `
                <p>Код для получения:</p>
                <div class="claim-code">${prize.claim_code}</div>
            ` : ''}
        `;
        
        modal.classList.remove('hidden');
    }

    getPrizeIcon(type) {
        const icons = {
            'premium': '👑',
            'stars': '⭐',
            'sticker': '🎨',
            'emoji': '😀',
            'feature': '⚙️',
            'badge': '🏆'
        };
        return icons[type] || '🎁';
    }

    closeModal() {
        document.getElementById('resultModal').classList.add('hidden');
    }

    showProfile() {
        const modal = document.getElementById('profileModal');
        const profileDiv = document.getElementById('profileInfo');
        
        if (this.user) {
            profileDiv.innerHTML = `
                <div style="text-align: center; padding: 20px;">
                    <div style="font-size: 48px; margin-bottom: 15px;">👤</div>
                    <h3 style="color: #667eea; margin-bottom: 10px;">Мой профиль Telegram</h3>
                    
                    ${this.user.username ? `
                        <p><strong>Username:</strong> @${this.user.username}</p>
                    ` : ''}
                    
                    ${this.user.first_name ? `
                        <p><strong>Имя:</strong> ${this.user.first_name}</p>
                    ` : ''}
                    
                    ${this.user.last_name ? `
                        <p><strong>Фамилия:</strong> ${this.user.last_name}</p>
                    ` : ''}
                    
                    <p><strong>ID:</strong> ${this.user.id}</p>
                    <p><strong>Спинов сегодня:</strong> ${this.user.spins_today}/${this.user.daily_spins}</p>
                    <p><strong>Всего спинов:</strong> ${this.user.total_spins || 0}</p>
                    <p><strong>Призов:</strong> ${this.user.prizes_count || 0}</p>
                    
                    <p style="margin-top: 20px; color: #666; font-size: 12px;">
                        Авторизация: ${this.user.is_authorized ? '✅' : '❌'}
                    </p>
                </div>
            `;
        }
        
        modal.classList.remove('hidden');
    }

    closeProfile() {
        document.getElementById('profileModal').classList.add('hidden');
    }

    initWheel() {
        if (typeof initWheel === 'function') {
            initWheel();
        }
    }
}

// Глобальный экземпляр приложения
window.app = new WheelApp();

// Глобальные функции
window.submitAuth = async function() {
    // Для демо - просто авторизуем
    app.user = {
        id: app.initDataUnsafe.user?.id || Math.floor(Math.random() * 10000),
        username: app.initDataUnsafe.user?.username || 'demo_user',
        first_name: app.initDataUnsafe.user?.first_name || 'Демо',
        is_authorized: true,
        spins_today: 0,
        daily_spins: 3,
        total_spins: 0,
        prizes_count: 0
    };
    
    app.updateUI();
    app.showGame();
};

window.spinWheel = async function() {
    if (!app.user || !app.user.is_authorized) {
        app.showAuth();
        return;
    }
    
    if (app.user.spins_today >= app.user.daily_spins) {
        alert('Вы исчерпали лимит спинов на сегодня');
        return;
    }
    
    // Анимация вращения рулетки
    if (typeof spinAnimation === 'function') {
        const prizeIndex = spinAnimation();
        
        setTimeout(async () => {
            try {
                const response = await app.sendDataToBot('spin');
                
                if (response.status === 'success') {
                    app.user = response.user;
                    app.updateUI();
                    app.showResult(response.prize);
                } else {
                    alert(response.message);
                }
            } catch (error) {
                console.error('Spin error:', error);
                alert('Ошибка при вращении рулетки');
            }
        }, 2000);
    }
};