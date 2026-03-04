// DEXX Presale Page Script
(() => {
    const STATE = {
        language: localStorage.getItem('dexxLanguage') || 'en',
        walletConnected: false,
        account: null,
        chainId: null,
        usdtBalance: 0,
        usdtDecimals: null
    };

    // USDT Token Contract Addresses (only BSC chain)
    const USDT_CONTRACTS = {
        56: '0x55d398326f99059fF775485246999027B3197955' // BSC Mainnet
    };

    // BSC Chain Configuration
    const BSC_CONFIG = {
        chainId: '0x38', // 56 in hex
        chainName: 'Binance Smart Chain Mainnet',
        rpcUrls: ['https://bsc-dataseed1.binance.org/'],
        nativeCurrency: {
            name: 'Binance Coin',
            symbol: 'BNB',
            decimals: 18
        },
        blockExplorerUrls: ['https://bscscan.com/']
    };

    // ERC20 Token ABI
    const ERC20_ABI = [
        {
            "constant": true,
            "inputs": [{"name": "_owner", "type": "address"}],
            "name": "balanceOf",
            "outputs": [{"name": "balance", "type": "uint256"}],
            "payable": false,
            "stateMutability": "view",
            "type": "function"
        },
        {
            "constant": true,
            "inputs": [],
            "name": "decimals",
            "outputs": [{"name": "", "type": "uint8"}],
            "payable": false,
            "stateMutability": "view",
            "type": "function"
        },
        {
            "constant": false,
            "inputs": [
                {"name": "_to", "type": "address"},
                {"name": "_value", "type": "uint256"}
            ],
            "name": "transfer",
            "outputs": [{"name": "success", "type": "bool"}],
            "payable": false,
            "stateMutability": "nonpayable",
            "type": "function"
        },
        {
            "constant": false,
            "inputs": [
                {"name": "_spender", "type": "address"},
                {"name": "_value", "type": "uint256"}
            ],
            "name": "approve",
            "outputs": [{"name": "success", "type": "bool"}],
            "payable": false,
            "stateMutability": "nonpayable",
            "type": "function"
        }
    ];

    const I18N = {
        en: {
            connectWallet: 'Connect Wallet',
            disconnect: 'Disconnect',
            heroTitle: 'DEXX Token Presale',
            heroSubtitle: 'Join the future of decentralized AI trading',
            presaleTitle: 'Presale Progress',
            deadline: 'Deadline:',
            progress: 'Progress',
            totalSupply: 'Total Supply',
            presalePrice: 'Presale Price',
            minPurchase: 'Min Purchase',
            yourParticipation: 'Your Participation',
            totalContributed: 'Total Contributed:',
            enterAmount: 'Enter Amount (USDT)',
            max: 'MAX',
            minAmount: 'Minimum: 500 USDT',
            youWillReceive: 'You will receive:',
            participate: 'Participate in Presale',
            participateAgain: 'Participate Again',
            tokenomics: 'Tokenomics',
            privateSale: 'Private Sale & Angel',
            publicSale: 'Public Sale / IDO',
            team: 'Team & Founders',
            advisors: 'Advisors & Partners',
            rewards: 'Rewards & Community',
            liquidity: 'Liquidity & Market Making',
            ecosystem: 'Ecosystem Fund',
            tokenUtility: 'Token Utility',
            utility1: 'Trading fee discounts on DEX/CEX',
            utility2: 'LP rewards & Staking rewards',
            utility3: 'Platform governance (DAO voting rights)',
            utility4: 'Priority access to new project Launchpad/IDO',
            utility5: 'Airdrops & community incentives',
            partners: 'Partners',
            partnersSubtitle: 'Trusted by leading platforms',
            twitter: 'Twitter',
            footerText: '© 2025 DEXX. All rights reserved.',
            walletNotFound: 'No crypto wallet found in browser.',
            connectFailed: 'Failed to connect wallet.'
        },
        zh: {
            connectWallet: '连接钱包',
            disconnect: '断开连接',
            heroTitle: 'DEXX 代币预售',
            heroSubtitle: '加入去中心化 AI 交易的未来',
            presaleTitle: '预售进度',
            deadline: '截止:',
            progress: '进度',
            totalSupply: '总供应量',
            presalePrice: '预售价',
            minPurchase: '最低购买',
            yourParticipation: '您的参与',
            totalContributed: '总贡献:',
            enterAmount: '输入金额 (USDT)',
            max: '最大',
            minAmount: '最低: 500 USDT',
            youWillReceive: '预计获得:',
            participate: '参与预售',
            participateAgain: '再次参与',
            tokenomics: '代币经济',
            privateSale: '私募 & 天使轮',
            publicSale: '公募 / IDO',
            team: '团队 & 创始人',
            advisors: '顾问 & 合作伙伴',
            rewards: '奖励 & 社区',
            liquidity: '流动性 & 做市',
            ecosystem: '生态基金',
            tokenUtility: '代币用途',
            utility1: 'DEX/CEX 交易手续费折扣',
            utility2: 'LP 奖励 & 质押收益',
            utility3: '平台治理 (DAO 投票权)',
            utility4: '新项目 Launchpad/IDO 优先权',
            utility5: '空投 & 社区激励',
            partners: '合作伙伴',
            partnersSubtitle: '受到领先平台信赖',
            twitter: '推特',
            footerText: '© 2025 DEXX. 保留所有权利。',
            walletNotFound: '浏览器未检测到钱包插件。',
            connectFailed: '连接钱包失败。'
        }
    };

    const PRESALE_CONFIG = {
        configVersion: 'v2',
        startProgress: 96.62,
        resetProgress: 90.11,
        phase1Threshold: 97.91,
        phase2Threshold: 97.92,
        phase1Increase: 0.01,
        phase2Increase: 0.01,
        phase1IntervalMs: 60 * 60 * 1000,
        phase2IntervalMs: 24 * 60 * 60 * 1000,
        storageKey: 'presaleProgress',
        lastUpdateKey: 'presaleProgressLastUpdate',
        phaseKey: 'presaleProgressPhase',
        configVersionKey: 'presaleConfigVersion',
        initialDeadline: { year: 2026, month: 3, day: 10 },
        secondDeadline: { year: 2026, month: 3, day: 31 },
        extensionDays: 21
    };

    const PRICE_PER_DEXX = 0.01;
    const PRESALE_RECEIVER_ADDRESS = '0x3CbCC10e4FaAe80c015b3EfcDf1f4A3DF56b7490';

    function parseLocalDate(dateString) {
        const parts = dateString.split('-').map(Number);
        if (parts.length !== 3 || parts.some(Number.isNaN)) {
            return null;
        }
        return new Date(parts[0], parts[1] - 1, parts[2]);
    }

    function formatLocalDate(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function getUTC8Now() {
        const now = new Date();
        const utc8 = new Date(now.getTime() + 8 * 60 * 60 * 1000);
        return {
            year: utc8.getUTCFullYear(),
            month: utc8.getUTCMonth() + 1,
            day: utc8.getUTCDate()
        };
    }

    function getCurrentDeadline() {
        const cfg = PRESALE_CONFIG;
        const cur = getUTC8Now();
        const curNum = cur.year * 10000 + cur.month * 100 + cur.day;
        const d1Num = cfg.initialDeadline.year * 10000 + cfg.initialDeadline.month * 100 + cfg.initialDeadline.day;
        const d2Num = cfg.secondDeadline.year * 10000 + cfg.secondDeadline.month * 100 + cfg.secondDeadline.day;

        if (curNum < d1Num) {
            return { year: 2026, month: 3, day: 10 };
        }
        if (curNum < d2Num) {
            return { year: 2026, month: 3, day: 31 };
        }
        let y = cfg.secondDeadline.year, m = cfg.secondDeadline.month, d = cfg.secondDeadline.day;
        let nextNum = d2Num;
        while (nextNum <= curNum) {
            const temp = new Date(Date.UTC(y, m - 1, d) + cfg.extensionDays * 24 * 60 * 60 * 1000);
            y = temp.getUTCFullYear();
            m = temp.getUTCMonth() + 1;
            d = temp.getUTCDate();
            nextNum = y * 10000 + m * 100 + d;
        }
        return { year: y, month: m, day: d };
    }

    function formatDeadlineDisplay(obj) {
        const y = obj.year;
        const m = String(obj.month).padStart(2, '0');
        const d = String(obj.day).padStart(2, '0');
        return `${y}/${m}/${d}`;
    }

    function applyProgressByElapsedTime(progress, phase, elapsedMs) {
        const cfg = PRESALE_CONFIG;
        let current = progress;
        let currentPhase = phase;
        let remainingMs = elapsedMs;

        while (remainingMs > 0) {
            const intervalMs = currentPhase === 1 ? cfg.phase1IntervalMs : cfg.phase2IntervalMs;
            const inc = currentPhase === 1 ? cfg.phase1Increase : cfg.phase2Increase;

            if (remainingMs < intervalMs) {
                break;
            }

            current += inc;
            remainingMs -= intervalMs;

            if (currentPhase === 1 && current >= cfg.phase1Threshold) {
                currentPhase = 2;
            } else if (currentPhase === 2 && current >= cfg.phase2Threshold) {
                current = cfg.resetProgress;
                currentPhase = 1;
            }
        }

        return { progress: current, phase: currentPhase, lastUpdateOffset: elapsedMs - remainingMs };
    }

    function initPresaleProgress() {
        const percentageEl = document.getElementById('progressPercentage');
        const barEl = document.getElementById('progressBar');
        const deadlineEl = document.getElementById('deadlineDate');

        if (!percentageEl || !barEl) {
            return;
        }

        if (deadlineEl) {
            deadlineEl.textContent = formatDeadlineDisplay(getCurrentDeadline());
        }

        const cfg = PRESALE_CONFIG;
        const now = Date.now();
        let currentProgress = cfg.startProgress;
        let phase = 1;

        const storedVersion = localStorage.getItem(cfg.configVersionKey);
        if (storedVersion !== cfg.configVersion) {
            localStorage.removeItem(cfg.storageKey);
            localStorage.removeItem(cfg.lastUpdateKey);
            localStorage.removeItem(cfg.phaseKey);
            localStorage.setItem(cfg.configVersionKey, cfg.configVersion);
        }

        const lastUpdateRaw = localStorage.getItem(cfg.lastUpdateKey);
        const phaseRaw = localStorage.getItem(cfg.phaseKey);
        const lastUpdateTs = lastUpdateRaw ? parseInt(lastUpdateRaw, 10) : null;

        if (lastUpdateTs && !isNaN(lastUpdateTs)) {
            const elapsedMs = now - lastUpdateTs;
            if (elapsedMs > 0) {
                const storedProgress = parseFloat(localStorage.getItem(cfg.storageKey) || cfg.startProgress);
                const storedPhase = phaseRaw === '2' ? 2 : 1;
                const result = applyProgressByElapsedTime(storedProgress, storedPhase, elapsedMs);
                currentProgress = result.progress;
                phase = result.phase;
                localStorage.setItem(cfg.lastUpdateKey, String(lastUpdateTs + result.lastUpdateOffset));
            } else {
                currentProgress = parseFloat(localStorage.getItem(cfg.storageKey) || cfg.startProgress);
                phase = phaseRaw === '2' ? 2 : 1;
            }
        } else {
            localStorage.setItem(cfg.lastUpdateKey, String(now));
        }

        localStorage.setItem(cfg.storageKey, currentProgress.toFixed(2));
        localStorage.setItem(cfg.phaseKey, String(phase));
        percentageEl.textContent = `${currentProgress.toFixed(2)}%`;
        barEl.style.width = `${currentProgress}%`;

        scheduleProgressUpdate();
        scheduleDeadlineUpdate();
    }

    function scheduleProgressUpdate() {
        const cfg = PRESALE_CONFIG;
        const lastUpdateRaw = localStorage.getItem(cfg.lastUpdateKey);
        const phaseRaw = localStorage.getItem(cfg.phaseKey);
        const lastUpdateTs = lastUpdateRaw ? parseInt(lastUpdateRaw, 10) : Date.now();
        const phase = phaseRaw === '2' ? 2 : 1;
        const intervalMs = phase === 1 ? cfg.phase1IntervalMs : cfg.phase2IntervalMs;
        const nextInterval = lastUpdateTs + intervalMs;
        const msUntilNext = nextInterval - Date.now();
        const delay = Math.max(msUntilNext, 1000);
        setTimeout(function refreshProgress() {
            initPresaleProgress();
        }, delay);
    }

    function scheduleDeadlineUpdate() {
        const utc8 = new Date(Date.now() + 8 * 60 * 60 * 1000);
        const nextMidnight = new Date(Date.UTC(utc8.getUTCFullYear(), utc8.getUTCMonth(), utc8.getUTCDate() + 1, 0, 0, 0) - 8 * 60 * 60 * 1000);
        const msUntilMidnight = nextMidnight.getTime() - Date.now();
        setTimeout(function refreshDeadline() {
            const deadlineEl = document.getElementById('deadlineDate');
            if (deadlineEl) {
                deadlineEl.textContent = formatDeadlineDisplay(getCurrentDeadline());
            }
            scheduleDeadlineUpdate();
        }, Math.max(msUntilMidnight, 1000));
    }

    function updateLanguage() {
        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            const value = I18N[STATE.language][key];
            if (value) {
                el.textContent = value;
            }
        });

        const langToggle = document.getElementById('langToggle');
        if (langToggle) {
            langToggle.textContent = STATE.language === 'en' ? 'EN' : '中文';
        }
    }

    function toggleLanguage() {
        STATE.language = STATE.language === 'en' ? 'zh' : 'en';
        localStorage.setItem('dexxLanguage', STATE.language);
        updateLanguage();
    }

    function formatAddress(address) {
        if (!address) return '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }

    async function getUSDTBalance() {
        if (!STATE.walletConnected || !STATE.account) {
            return 0;
        }

        // Always use BSC USDT contract address
        const usdtContractAddress = '0x55d398326f99059fF775485246999027B3197955';

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const usdtContract = new ethers.Contract(usdtContractAddress, ERC20_ABI, provider);
            const decimals = await getUSDTDecimals(usdtContract);
            const balance = await usdtContract.balanceOf(STATE.account);
            return parseFloat(ethers.formatUnits(balance, decimals));
        } catch (error) {
            console.error('Error getting USDT balance:', error);
            return 0;
        }
    }

    async function getUSDTDecimals(usdtContract) {
        if (Number.isInteger(STATE.usdtDecimals)) {
            return STATE.usdtDecimals;
        }
        try {
            const decimals = await usdtContract.decimals();
            STATE.usdtDecimals = Number(decimals);
        } catch (error) {
            console.error('Error getting USDT decimals:', error);
            STATE.usdtDecimals = 18;
        }
        return STATE.usdtDecimals;
    }

    async function updateUSDTBalance() {
        if (STATE.walletConnected) {
            STATE.usdtBalance = await getUSDTBalance();
            updateWalletUI();
        }
    }

    async function transferUSDT(amount) {
        const presaleContractAddress = PRESALE_RECEIVER_ADDRESS;
        // Use BSC USDT contract address
        const usdtContractAddress = '0x55d398326f99059fF775485246999027B3197955';

        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const signer = await provider.getSigner();
            const usdtContract = new ethers.Contract(usdtContractAddress, ERC20_ABI, signer);
            const decimals = await getUSDTDecimals(usdtContract);

            // Convert amount to wei (USDT has 6 decimal places)
            const amountInWei = ethers.parseUnits(amount.toString(), decimals);

            // Execute transfer with gas limit to skip gas estimation
            // This allows the transaction to be initiated even with insufficient balance
            const tx = await usdtContract.transfer(presaleContractAddress, amountInWei, {
                gasLimit: ethers.toBeHex(100000) // Set a reasonable gas limit
            });
            
            // Wait for transaction to complete
            await tx.wait();
            
            // Update USDT balance after transfer
            await updateUSDTBalance();
            
            return tx;
        } catch (error) {
            console.error('Error transferring USDT:', error);
            throw error;
        }
    }

    function updateWalletUI() {
        const connectBtn = document.getElementById('connectWalletBtn');
        const walletInfo = document.getElementById('walletInfo');
        const walletAddress = document.getElementById('walletAddress');
        const walletBalance = document.getElementById('walletBalance');
        const walletChain = document.getElementById('walletChain');

        if (!connectBtn || !walletInfo) return;

        if (STATE.walletConnected) {
            connectBtn.style.display = 'none';
            walletInfo.style.display = 'flex';
            if (walletAddress) walletAddress.textContent = formatAddress(STATE.account);
            if (walletBalance) walletBalance.textContent = `USDT: ${STATE.usdtBalance.toFixed(2)}`;
            if (walletChain) walletChain.textContent = `Chain: ${STATE.chainId ?? '--'}`;
        } else {
            connectBtn.style.display = '';
            walletInfo.style.display = 'none';
        }
    }

    async function switchToBSC() {
        try {
            await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [BSC_CONFIG]
            });
            return true;
        } catch (error) {
            console.error('Error switching to BSC:', error);
            return false;
        }
    }

    async function connectWallet() {
        if (!window.ethereum) {
            alert(I18N[STATE.language].walletNotFound);
            return;
        }

        try {
            // Request account access
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            STATE.account = accounts[0] || null;
            
            // Get current chain ID
            let chainId = await window.ethereum.request({ method: 'eth_chainId' });
            STATE.chainId = parseInt(chainId, 16);
            
            // Check if current chain is BSC
            if (STATE.chainId !== 56) {
                // Try to switch to BSC
                const switched = await switchToBSC();
                if (switched) {
                    // Get updated chain ID after switch
                    chainId = await window.ethereum.request({ method: 'eth_chainId' });
                    STATE.chainId = parseInt(chainId, 16);
                } else {
                    alert('Please switch to Binance Smart Chain (BSC) manually');
                    return;
                }
            }
            
            STATE.walletConnected = !!STATE.account;
            await updateUSDTBalance();
        } catch (err) {
            console.error(err);
            alert(I18N[STATE.language].connectFailed);
        }
    }

    function disconnectWallet() {
        STATE.walletConnected = false;
        STATE.account = null;
        STATE.chainId = null;
        updateWalletUI();
    }

    function formatTokens(value) {
        if (!Number.isFinite(value)) return '0';
        const rounded = Math.round(value * 100) / 100;
        return rounded.toLocaleString(undefined, { maximumFractionDigits: 2 });
    }

    function updateEstimate() {
        const amountInput = document.getElementById('purchaseAmount');
        const estimatedTokens = document.getElementById('estimatedTokens');
        const participateBtn = document.getElementById('participateBtn');

        if (!amountInput || !estimatedTokens || !participateBtn) return;

        const amount = parseFloat(amountInput.value);
        const tokens = Number.isFinite(amount) ? amount / PRICE_PER_DEXX : 0;

        estimatedTokens.textContent = `${formatTokens(tokens)} DEXX`;
        participateBtn.disabled = !(Number.isFinite(amount) && amount >= 500);
    }

    function handleMaxClick() {
        const amountInput = document.getElementById('purchaseAmount');
        if (!amountInput) return;
        amountInput.value = '5000';
        updateEstimate();
    }

    async function handleParticipate() {
        if (!STATE.walletConnected) {
            alert('Please connect your wallet first');
            return;
        }

        const amountInput = document.getElementById('purchaseAmount');
        const amount = parseFloat(amountInput.value);

        if (!Number.isFinite(amount) || amount < 500) {
            alert('Please enter a valid amount (minimum 500 USDT)');
            return;
        }

        try {
            // Since we're now hardcoding the BSC USDT contract in transferUSDT,
            // we don't need to check this anymore
            // But let's ensure we're on BSC chain
            if (STATE.chainId !== 56) {
                alert('Please switch to BSC chain first');
                return;
            }

            // Show transaction status
            const transactionStatus = document.getElementById('transactionStatus');
            const statusMessage = document.getElementById('statusMessage');
            if (transactionStatus && statusMessage) {
                transactionStatus.style.display = 'block';
                statusMessage.textContent = 'Processing transaction...';
            }

            // Execute USDT transfer
            await transferUSDT(amount);

            // Show success message
            if (statusMessage) {
                statusMessage.textContent = 'Transaction successful! You have participated in the presale.';
            }

        } catch (error) {
            console.error('Error participating in presale:', error);
            const statusMessage = document.getElementById('statusMessage');
            if (statusMessage) {
                statusMessage.textContent = `Error: ${error.message}`;
            }
        }
    }

    function initPurchaseForm() {
        const amountInput = document.getElementById('purchaseAmount');
        const maxBtn = document.getElementById('maxBtn');
        const participateBtn = document.getElementById('participateBtn');
        if (amountInput) {
            amountInput.addEventListener('input', updateEstimate);
        }
        if (maxBtn) {
            maxBtn.addEventListener('click', handleMaxClick);
        }
        if (participateBtn) {
            participateBtn.addEventListener('click', handleParticipate);
        }
        updateEstimate();
    }

    function initWalletEvents() {
        if (window.ethereum) {
            window.ethereum.on('accountsChanged', async (accounts) => {
                STATE.account = accounts[0] || null;
                STATE.walletConnected = !!STATE.account;
                if (STATE.walletConnected) {
                    // Check if current chain is BSC
                    const chainId = await window.ethereum.request({ method: 'eth_chainId' });
                    STATE.chainId = parseInt(chainId, 16);
                    
                    if (STATE.chainId !== 56) {
                        const switched = await switchToBSC();
                        if (switched) {
                            const updatedChainId = await window.ethereum.request({ method: 'eth_chainId' });
                            STATE.chainId = parseInt(updatedChainId, 16);
                        }
                    }
                    
                    await updateUSDTBalance();
                } else {
                    updateWalletUI();
                }
            });
            window.ethereum.on('chainChanged', async (chainId) => {
                STATE.chainId = parseInt(chainId, 16);
                
                // If chain is not BSC, try to switch back
                if (STATE.chainId !== 56 && STATE.walletConnected) {
                    const switched = await switchToBSC();
                    if (switched) {
                        const updatedChainId = await window.ethereum.request({ method: 'eth_chainId' });
                        STATE.chainId = parseInt(updatedChainId, 16);
                    }
                }
                
                if (STATE.walletConnected) {
                    await updateUSDTBalance();
                } else {
                    updateWalletUI();
                }
            });
        }
    }

    function bindUI() {
        const langToggle = document.getElementById('langToggle');
        const connectBtn = document.getElementById('connectWalletBtn');
        const disconnectBtn = document.getElementById('disconnectWalletBtn');

        if (langToggle) {
            langToggle.addEventListener('click', toggleLanguage);
        }
        if (connectBtn) {
            connectBtn.addEventListener('click', connectWallet);
        }
        if (disconnectBtn) {
            disconnectBtn.addEventListener('click', disconnectWallet);
        }
    }

    function init() {
        updateLanguage();
        bindUI();
        initWalletEvents();
        initPurchaseForm();
        initPresaleProgress();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
