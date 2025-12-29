// Дополнительные функции для авторизации

// Проверка валидности Ethereum адреса
function isValidEthereumAddress(address) {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
}

// Проверка валидности email
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Сохранение данных в localStorage (для демо)
function saveUserDataLocally(data) {
    try {
        localStorage.setItem('wheel_user_data', JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        return false;
    }
}

// Загрузка данных из localStorage
function loadUserDataLocally() {
    try {
        const data = localStorage.getItem('wheel_user_data');
        return data ? JSON.parse(data) : null;
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return null;
    }
}

// Генерация случайного ID пользователя (для демо)
function generateUserId() {
    return 'user_' + Math.random().toString(36).substr(2, 9);
}

// Проверка поддержки Web3 (MetaMask и т.д.)
async function checkWeb3Support() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            // Запрос доступа к аккаунтам
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            return accounts[0];
        } catch (error) {
            console.error('Error connecting to wallet:', error);
            return null;
        }
    }
    return null;
}

// Подключение кошелька через Web3
async function connectWallet() {
    const address = await checkWeb3Support();
    if (address) {
        document.getElementById('wallet').value = address;
        return address;
    }
    
    // Если Web3 не доступен, показываем инструкцию
    alert('Установите MetaMask или другой Web3 кошелёк');
    return null;
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Добавляем кнопку подключения кошелька
    const walletInput = document.getElementById('wallet');
    if (walletInput) {
        const connectButton = document.createElement('button');
        connectButton.textContent = 'Подключить кошелёк';
        connectButton.type = 'button';
        connectButton.style.cssText = `
            margin-top: 5px;
            padding: 8px 15px;
            background: #f1c40f;
            color: #333;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
        `;
        connectButton.onclick = async () => {
            const address = await connectWallet();
            if (address) {
                walletInput.value = address;
            }
        };
        
        walletInput.parentNode.appendChild(connectButton);
    }
    
    // Загружаем сохраненные данные (для демо)
    const savedData = loadUserDataLocally();
    if (savedData) {
        if (savedData.wallet) {
            document.getElementById('wallet').value = savedData.wallet;
        }
        if (savedData.email) {
            document.getElementById('email').value = savedData.email;
        }
    }
});