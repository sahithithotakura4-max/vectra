// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyD3NQoefEwUj0dV7-7O_RTKf5b9szIvMUU",
    authDomain: "vectra-7bcf3.firebaseapp.com",
    projectId: "vectra-7bcf3",
    storageBucket: "vectra-7bcf3.firebasestorage.app",
    messagingSenderId: "648635165454",
    appId: "1:648635165454:web:61b2422fdeae9a3c4f055f",
    measurementId: "G-RKXD9JBX5Z"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

const state = {
    balance: 0,
    dailyTransactions: 0,
    transactions: [],
    user: "User",
    budgetPerDay: 0,
    isLoggedIn: false,
    isProfileComplete: false,
    currentScreen: 'login',
    profile: {
        name: '',
        occupation: '',
        country: 'IN',
        currency: '₹',
        income: 0,
        limit: 0,
        goal: 'save',
        persona: 'strict',
        smsPermission: false
    },
    budgets: {
        food: 0,
        travel: 0,
        shopping: 0,
        subscription: 0,
        other: 0
    },
    goals: [],
    lessons: [
        { id: 1, title: "The Latte Effect", desc: "How small daily habits build massive wealth.", icon: "☕", readTime: "3 min" },
        { id: 2, title: "Emergency Funds 101", desc: "Why you need 3 months of expenses saved.", icon: "🛡️", readTime: "5 min" },
        { id: 3, title: "Smart Investing", desc: "Starting small today for a big tomorrow.", icon: "📈", readTime: "4 min" }
    ],
    isPro: false,
    aiMessagesUsed: 0,
    selectedPlan: 'monthly',
    uid: null // Store Firebase UID
};

document.addEventListener('DOMContentLoaded', () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to log out?')) {
                auth.signOut().then(() => {
                    location.reload();
                });
            }
        });
    }

    init();
});

const countryToCurrency = {
    'IN': { sym: '₹', label: 'Monthly Income (₹)', price: 89 },
    'US': { sym: '$', label: 'Monthly Income ($)', price: 1.19 },
    'UK': { sym: '£', label: 'Monthly Income (£)', price: 0.89 },
    'EU': { sym: '€', label: 'Monthly Income (€)', price: 0.99 },
    'AE': { sym: 'د.إ', label: 'Monthly Income (د.إ)', price: 4 }
};

// ...

window.askVectraAI = function () {
    // 1 Question per day for Free users
    const today = new Date().toDateString();
    const lastUsedDate = localStorage.getItem('vectra_ai_last_date');

    if (lastUsedDate !== today) {
        // Reset count for a new day
        state.aiMessagesUsed = 0;
        localStorage.setItem('vectra_ai_last_date', today);
        localStorage.setItem('vectra_ai_used', '0');
    }

    if (!state.isPro && state.aiMessagesUsed >= 1) {
        showUpgradePrompt("You've reached your daily AI limit (1 question/day). Unlock AI Guardian for unlimited insights!");
        return;
    }

    state.aiMessagesUsed++;
    localStorage.setItem('vectra_ai_used', state.aiMessagesUsed);

    const response = generateAIResponse("Generic Hint"); // This function handles actual logic internally usually
    alert(`Vectra AI: ${response}`);
};

// ...

function renderSubscription() {
    const planTitle = document.getElementById('plan-title');
    const upgradeSection = document.getElementById('upgrade-section');
    const manageSection = document.getElementById('manage-pro-section');
    const priceDisplay = document.getElementById('price-display');

    // Set localized price
    const country = state.profile.country || 'IN';
    const currencyInfo = countryToCurrency[country] || countryToCurrency['IN'];
    if (priceDisplay) {
        priceDisplay.innerText = `${currencyInfo.sym}${currencyInfo.price}`;
    }

    if (state.isPro) {
        planTitle.innerText = "Vectra Pro";
        upgradeSection.classList.add('hidden');
        manageSection.classList.remove('hidden');
    } else {
        planTitle.innerText = "Vectra Free";
        upgradeSection.classList.remove('hidden');
        manageSection.classList.add('hidden');
    }
}

// UI Elements
const screens = {
    login: document.getElementById('login-screen'),
    signupChoice: document.getElementById('signup-choice-screen'),
    emailSignup: document.getElementById('email-signup-screen'),
    onboarding: document.getElementById('onboarding-screen'),
    welcome: document.getElementById('welcome-screen'),
    dashboard: document.getElementById('dashboard-screen')
};

const balanceEl = document.getElementById('balance-display');
const daysLeftEl = document.getElementById('days-left');
const safeToSpendEl = document.getElementById('safe-to-spend');
const txFeedEl = document.getElementById('tx-feed');
const insightsContainer = document.getElementById('insights-container');
const simulateBtn = document.getElementById('simulate-btn');
const dateEl = document.getElementById('current-date');

// Auth Elements
const loginSubmitBtn = document.getElementById('login-submit-btn');
const goToSignupChoiceBtn = document.getElementById('go-to-signup-choice');

const googleSignupBtn = document.getElementById('google-signup-btn');
const emailSignupChoiceBtn = document.getElementById('email-signup-choice-btn');
const goToLoginBtn = document.getElementById('go-to-login');

const signupSubmitBtn = document.getElementById('signup-submit-btn');
const emailSignupBackLink = document.getElementById('email-signup-back-link');

// Onboarding Elements
const obStep1 = document.getElementById('onboarding-step-1');
const obStep2 = document.getElementById('onboarding-step-2');
const obStep3 = document.getElementById('onboarding-step-3');
const obStep4 = document.getElementById('onboarding-step-4');

const obNext1 = document.getElementById('ob-next-1');
const obNext2 = document.getElementById('ob-next-2');
const obNext3 = document.getElementById('ob-next-3');
const obBack2 = document.getElementById('ob-back-2');
const obBack3 = document.getElementById('ob-back-3');
const obAllowSms = document.getElementById('ob-allow-sms');
const obSkipSms = document.getElementById('ob-skip-sms');

const getStartedBtn = document.getElementById('get-started-btn');

// Phase 3 Elements
const addExpenseBtn = document.getElementById('add-expense-btn');
const manualEntryModal = document.getElementById('manual-entry-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const saveManualBtn = document.getElementById('save-manual-btn');
const clearFeedBtn = document.getElementById('clear-feed-btn');
const weeklyChartEl = document.getElementById('weekly-chart');

// Dashboard Views
const dashboardViews = {
    home: document.getElementById('view-home'),
    activity: document.getElementById('view-activity'),
    spending: document.getElementById('view-spending'),
    goals: document.getElementById('view-goals'),
    budget: document.getElementById('view-budget'),
    learn: document.getElementById('view-learn'),
    settings: document.getElementById('view-settings'),
    subscription: document.getElementById('view-subscription')
};

// --- Navigation Logic ---
function showScreen(screenId) {
    Object.values(screens).forEach(s => {
        if (s) s.classList.add('hidden');
    });
    if (screens[screenId]) screens[screenId].classList.remove('hidden');
    state.currentScreen = screenId;
}

function switchDashboardView(viewId) {
    Object.entries(dashboardViews).forEach(([id, el]) => {
        if (el) {
            el.classList.add('hidden');
            el.classList.remove('active-view');
        }
    });
    if (dashboardViews[viewId]) {
        dashboardViews[viewId].classList.remove('hidden');
        dashboardViews[viewId].classList.add('active-view');
    }

    // Update nav active state
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('title').toLowerCase() === viewId) {
            item.classList.add('active');
        }
    });

    // Load view-specific data
    if (viewId === 'spending') renderSpendingAnalysis();
    if (viewId === 'settings') populateSettings();
    if (viewId === 'goals') renderGoals();
    if (viewId === 'budget') renderBudgets();
    if (viewId === 'learn') renderLessons();
    if (viewId === 'subscription') renderSubscription();

    // Set SMS toggle state
    const smsToggle = document.getElementById('sms-permission-toggle');
    if (smsToggle) {
        smsToggle.checked = state.profile.smsPermission;
    }
}

function startOtpTimer() {
    state.otpTimer = 30;
    const interval = setInterval(() => {
        state.otpTimer--;
        timerEl.innerText = state.otpTimer;
        if (state.otpTimer <= 0) clearInterval(interval);
    }, 1000);
}

// --- Initialization ---
// --- Initialization ---
function init() {
    // Auth State Listener
    auth.onAuthStateChanged(async (user) => {
        if (user) {
            state.isLoggedIn = true;
            state.uid = user.uid;

            // Real-time listener for user data
            db.collection('users').doc(user.uid).onSnapshot((doc) => {
                if (doc.exists) {
                    const data = doc.data();
                    // Merge data into state
                    state.profile = data.profile || state.profile;
                    state.transactions = data.transactions || [];
                    state.goals = data.goals || [];
                    state.isPro = data.isPro || false;
                    state.aiMessagesUsed = data.aiMessagesUsed || 0;
                    state.isProfileComplete = data.isProfileComplete || false;
                    state.budgets = data.budgets || state.budgets;
                    state.balance = data.balance || 0; // Sync balance if stored

                    if (state.isProfileComplete) {
                        showScreen('dashboard');
                        switchDashboardView('home');
                        updateStats(); // Recalculate based on new data
                        renderTransactions();
                        renderGoals();
                        // Update UI with name
                        document.getElementById('user-name-display').innerText = state.profile.name;
                    } else {
                        showScreen('onboarding');
                    }
                } else {
                    // New user (created via Auth but no DB doc yet)
                    // Ensure doc exists
                    db.collection('users').doc(user.uid).set({
                        isProfileComplete: false,
                        transactions: [],
                        goals: [],
                        isPro: false,
                        createdAt: firebase.firestore.FieldValue.serverTimestamp()
                    }, { merge: true });
                    showScreen('onboarding');
                }
            });

        } else {
            state.isLoggedIn = false;
            state.uid = null;
            showScreen('login');
        }
    });

    // Login screen listeners
    loginSubmitBtn.addEventListener('click', () => {
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;

        if (!email || !pass) return alert("Please enter email and password");

        loginSubmitBtn.innerText = "Logging in...";
        auth.signInWithEmailAndPassword(email, pass)
            .then(() => {
                loginSubmitBtn.innerText = "Login";
            })
            .catch((error) => {
                loginSubmitBtn.innerText = "Login";
                alert("Login failed: " + error.message);
            });
    });

    goToSignupChoiceBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('signupChoice');
    });

    // Signup Choice listeners
    googleSignupBtn.addEventListener('click', () => {
        const provider = new firebase.auth.GoogleAuthProvider();
        auth.signInWithPopup(provider).catch(e => alert(e.message));
    });

    emailSignupChoiceBtn.addEventListener('click', () => {
        showScreen('emailSignup');
    });

    goToLoginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('login');
    });

    // Email Signup listeners
    signupSubmitBtn.addEventListener('click', () => {
        const email = document.getElementById('signup-email').value;
        const pass = document.getElementById('signup-password').value;
        const name = document.getElementById('signup-name').value; // Store temporarily

        if (!email || !pass) return alert("Please fill all fields");

        signupSubmitBtn.innerText = "Creating...";
        auth.createUserWithEmailAndPassword(email, pass)
            .then((cred) => {
                signupSubmitBtn.innerText = "Create Account";
                // Create initial doc with name if we have it
                return db.collection('users').doc(cred.user.uid).set({
                    profile: { ...state.profile, name: name },
                    isProfileComplete: false,
                    transactions: [],
                    isPro: false
                });
            })
            .catch((error) => {
                signupSubmitBtn.innerText = "Create Account";
                alert("Signup failed: " + error.message);
            });
    });

    emailSignupBackLink.addEventListener('click', (e) => {
        e.preventDefault();
        showScreen('signupChoice');
    });

    // Onboarding Listeners
    obNext1.addEventListener('click', () => {
        state.profile.name = document.getElementById('ob-name').value || 'User';
        state.profile.occupation = document.getElementById('ob-occupation').value;
        obStep1.classList.add('hidden');
        obStep2.classList.remove('hidden');
    });

    document.getElementById('ob-country').addEventListener('change', (e) => {
        const c = e.target.value;
        const info = countryToCurrency[c];
        state.profile.country = c;
        state.profile.currency = info.sym;
        document.getElementById('income-label').innerText = info.label;
        document.getElementById('expense-label').innerText = `Monthly Expense Limit (${info.sym})`;
    });

    obNext2.addEventListener('click', () => {
        state.profile.income = parseFloat(document.getElementById('ob-income').value) || 0;
        state.profile.limit = parseFloat(document.getElementById('ob-limit').value) || 0;
        obStep2.classList.add('hidden');
        obStep3.classList.remove('hidden');
    });

    obBack2.addEventListener('click', () => {
        obStep2.classList.add('hidden');
        obStep1.classList.remove('hidden');
    });

    obBack3.addEventListener('click', () => {
        obStep3.classList.add('hidden');
        obStep2.classList.remove('hidden');
    });

    obNext3.addEventListener('click', () => {
        obStep3.classList.add('hidden');
        obStep4.classList.remove('hidden');
    });

    // Choices and Personas
    document.querySelectorAll('.choice-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.choice-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            state.profile.goal = card.dataset.goal;
        });
    });

    document.querySelectorAll('.persona-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.persona-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            state.profile.persona = card.dataset.persona;
        });
    });

    obAllowSms.addEventListener('click', () => {
        state.profile.smsPermission = true;
        finishOnboarding();
    });

    obSkipSms.addEventListener('click', () => {
        state.profile.smsPermission = false;
        finishOnboarding();
    });

    // Forgot Password Logic
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;

            if (!email) {
                alert("Please enter your email address first so we can send you the reset link.");
                return;
            }

            if (confirm(`Send password reset link to ${email}?`)) {
                firebase.auth().sendPasswordResetEmail(email)
                    .then(() => {
                        alert(`Password reset email sent to ${email}. Please check your inbox.`);
                    })
                    .catch((error) => {
                        console.error("Error sending reset email:", error);
                        alert("Error: " + error.message);
                    });
            }
        });
    }

    function finishOnboarding() {
        state.isProfileComplete = true;
        // Save to Firestore
        if (state.uid) {
            db.collection('users').doc(state.uid).update({
                profile: state.profile,
                isProfileComplete: true,
                budgets: state.budgets // Save default budgets
            }).then(() => {
                showScreen('welcome');
            });
        }
    }

    // Nav listeners for dashboard sub-views
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const viewId = item.getAttribute('title').toLowerCase();
            switchDashboardView(viewId);
        });

    });

    // Theme Toggle
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            document.body.classList.toggle('light-theme');
            const isLight = document.body.classList.contains('light-theme');
            themeBtn.innerText = isLight ? '☀️' : '🌙';
            localStorage.setItem('vectra_theme', isLight ? 'light' : 'dark');
        });
    }

    // SMS Permission Toggle
    const smsToggle = document.getElementById('sms-permission-toggle');
    if (smsToggle) {
        smsToggle.addEventListener('change', (e) => {
            state.profile.smsPermission = e.target.checked;
            localStorage.setItem('vectra_user_profile', JSON.stringify(state.profile));
            console.log("SMS Permission updated:", state.profile.smsPermission);
        });
    }

    // Subscription Listener
    const subBtn = document.getElementById('view-subscription-btn');
    if (subBtn) {
        subBtn.addEventListener('click', () => switchDashboardView('subscription'));
    }

    // Goals Listener
    const addGoalBtn = document.getElementById('add-goal-btn');
    if (addGoalBtn) {
        addGoalBtn.addEventListener('click', () => {
            if (!state.isPro && state.goals.length >= 2) {
                showUpgradePrompt("Free users can track up to 2 goals. Upgrade to Pro for unlimited goal tracking!");
            } else {
                alert("Goal addition feature coming soon!");
            }
        });
    }

    // Phase 3 Listeners
    addExpenseBtn.addEventListener('click', () => {
        manualEntryModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        manualEntryModal.classList.add('hidden');
    });

    saveManualBtn.addEventListener('click', () => {
        const amount = parseFloat(document.getElementById('manual-amount').value);
        const merchant = document.getElementById('manual-merchant').value || 'Expense';
        const category = document.getElementById('manual-category').value;

        if (amount > 0) {
            addTransaction(merchant, amount, category);
            manualEntryModal.classList.add('hidden');
            // Clear inputs
            document.getElementById('manual-amount').value = '';
            document.getElementById('manual-merchant').value = '';
        }
    });

    clearFeedBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all transactions?')) {
            state.transactions = [];
            state.balance = state.profile.income; // Reset balance for demo
            localStorage.setItem('vectra_tx', JSON.stringify(state.transactions));
            updateStats();
            renderTransactions();
            renderCharts();
        }
    });

    // Final entry listener
    getStartedBtn.addEventListener('click', () => {
        state.isLoggedIn = true;
        localStorage.setItem('vectra_logged_in', 'true');
        showScreen('dashboard');
        switchDashboardView('home');
        updateStats();
        renderTransactions();
    });

    simulateBtn.addEventListener('click', simulateUPINotification);

    // Initialize Password Toggles
    setupPasswordToggle('login-password', 'toggle-login-password');
    setupPasswordToggle('signup-password', 'toggle-signup-password');

    loadDailyWisdom();
    updateDate();
}

// Date Logic
function updateDate() {
    const now = new Date();
    const options = { month: 'long', day: 'numeric' };
    dateEl.innerText = now.toLocaleDateString('en-US', options);

    // Calculate days left in month
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const currentDay = now.getDate();
    const daysLeft = lastDay - currentDay;
    daysLeftEl.innerText = daysLeft.toString().padStart(2, '0');

    return daysLeft;
}

// Render Logic
function renderTransactions() {
    if (state.transactions.length === 0) {
        txFeedEl.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🌱</span>
                <p>No activity yet.<br>Start tracking to see insights.</p>
            </div>
        `;
        return;
    }

    txFeedEl.innerHTML = state.transactions.map((tx, index) => `
        <div class="transaction-item glass fade-in" onclick="toggleCategory(${index})">
            <div class="tx-info">
                <h4>${tx.merchant} ${tx.isRisky ? '<span style="color:var(--accent-red);" title="High Spend">⚠️</span>' : ''}</h4>
                <p>${tx.time} • <span class="tx-cat-chip">${getCategoryEmoji(tx.type)} ${tx.type}</span></p>
            </div>
            <div class="tx-amount negative">- ${state.profile.currency}${tx.amount.toLocaleString()}</div>
        </div>
    `).reverse().join('');
}

function getCategoryEmoji(cat) {
    const emojis = { food: '🍔', travel: '🚕', shopping: '🛍️', subscription: '📺', other: '📦' };
    return emojis[cat] || '📦';
}

window.toggleCategory = function (index) {
    if (!state.uid) return;

    // We must clone because we are modifying state which came from doc data
    const newTxs = [...state.transactions];
    const cats = ['food', 'travel', 'shopping', 'subscription', 'other'];
    const current = newTxs[index].type;
    const nextIdx = (cats.indexOf(current) + 1) % cats.length;

    // Update local copy item
    newTxs[index].type = cats[nextIdx];

    // Write full array back (Firestore doesn't support updating index of array directly)
    db.collection('users').doc(state.uid).update({
        transactions: newTxs
    });
};

function renderCharts() {
    if (!weeklyChartEl) return;

    // Simple bar chart logic
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const today = new Date().getDay();

    // Mock daily totals based on transactions
    const dailyTotals = Array(7).fill(0);
    state.transactions.forEach(tx => {
        // In a real app we'd check the date, here we just randomize for mock impact
        const d = Math.floor(Math.random() * 7);
        dailyTotals[d] += tx.amount;
    });

    const maxVal = Math.max(...dailyTotals, 1000);

    weeklyChartEl.innerHTML = days.map((day, i) => {
        const height = (dailyTotals[i] / maxVal) * 100;
        const isActive = i === today ? 'active' : '';
        return `
            <div class="bar-container">
                <div class="bar" style="height: ${height}px; opacity: ${i === today ? 1 : 0.6}"></div>
                <span class="bar-label">${day}</span>
            </div>
        `;
    }).join('');
}

// Spending Logic
function setSpendingFilter(period) {
    state.spendingFilter = period;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.innerText.toLowerCase().includes(period === 'day' ? 'daily' : period === 'week' ? 'weekly' : 'monthly')) {
            btn.classList.add('active');
        }
    });
    renderSpendingAnalysis();
}

function renderSpendingAnalysis() {
    const filter = state.spendingFilter || 'month';
    const labelMap = { 'day': 'Today', 'week': 'This Week', 'month': 'This Month' };
    const periodLabel = document.getElementById('spend-period-label');
    if (periodLabel) periodLabel.innerText = labelMap[filter];

    // Filter transactions based on time
    const now = new Date();
    const filteredTx = state.transactions.filter(tx => {
        // Mock date logic for demo since tx.time is string. 
        // In real app, parse tx.date. Here we simulate:
        return true;
    });

    // Calc totals
    const totalSpent = filteredTx.reduce((acc, tx) => acc + tx.amount, 0);
    const displayEl = document.getElementById('total-spent-display');
    if (displayEl) displayEl.innerText = `${state.profile.currency}${totalSpent.toLocaleString()}`;

    // Mock trend 
    const trendEl = document.getElementById('spend-trend');
    if (trendEl) {
        // Randomize for demo
        const isUp = Math.random() > 0.5;
        const val = Math.floor(Math.random() * 20) + 1;
        trendEl.className = `trend-indicator ${isUp ? 'up' : ''}`;
        trendEl.innerHTML = `
            <span class="trend-arrow">${isUp ? '↑' : '↓'}</span>
            <span class="trend-val">${val}% vs last ${filter}</span>
        `;
    }

    // Category breakdown
    const catTotals = {};
    const catTxMap = {}; // store txs for drilldown

    filteredTx.forEach(tx => {
        catTotals[tx.type] = (catTotals[tx.type] || 0) + tx.amount;
        if (!catTxMap[tx.type]) catTxMap[tx.type] = [];
        catTxMap[tx.type].push(tx);
    });

    const breakdownEl = document.getElementById('cat-breakdown-list');
    const categories = Object.keys(state.budgets); // use all known categories

    breakdownEl.innerHTML = categories.map(cat => {
        const amt = catTotals[cat] || 0;
        if (amt === 0) return ''; // Hide empty cats
        const percent = totalSpent > 0 ? (amt / totalSpent) * 100 : 0;
        const txList = catTxMap[cat] || [];

        return `
            <div class="cat-row">
                <div class="cat-header" onclick="toggleCatDetails('${cat}')">
                    <div class="cat-icon">${getCategoryEmoji(cat)}</div>
                    <div class="cat-details">
                        <div style="display:flex; justify-content:space-between;">
                            <h4>${cat.charAt(0).toUpperCase() + cat.slice(1)}</h4>
                            <span style="font-weight:600;">${state.profile.currency}${amt.toLocaleString()}</span>
                        </div>
                        <div class="progress-mini">
                            <div class="progress-mini-fill" style="width: ${percent}%; background-color: var(--accent-${getCatColor(cat)});"></div>
                        </div>
                    </div>
                    <div style="color: var(--text-dim); transform: rotate(0deg); transition: 0.3s;" id="chevron-${cat}">▼</div>
                </div>
                <div class="cat-tx-list" id="details-${cat}">
                    ${txList.map(t => `
                        <div class="mini-tx-item">
                            <span>${t.merchant}</span>
                            <span>${state.profile.currency}${t.amount}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

window.toggleCatDetails = function (cat) {
    const list = document.getElementById(`details-${cat}`);
    const chevron = document.getElementById(`chevron-${cat}`);
    if (list.classList.contains('expanded')) {
        list.classList.remove('expanded');
        chevron.style.transform = 'rotate(0deg)';
    } else {
        list.classList.add('expanded');
        chevron.style.transform = 'rotate(180deg)';
    }
};

function getCatColor(cat) {
    // Map categories to accent colors defined in CSS variables if needed
    // checking style.css, we have aliases. Let's return simple names to append
    const map = { food: 'primary', travel: 'gold', shopping: 'secondary', subscription: 'red', other: 'green' };
    return map[cat] || 'primary';
}

function populateSettings() {
    const curValEl = document.getElementById('settings-cur-val');
    if (curValEl) {
        curValEl.innerText = `${state.profile.currency} (${state.profile.country})`;
    }
}

function renderLessons() {
    const learnContainer = document.getElementById('lessons-list');
    if (!learnContainer) return;

    learnContainer.innerHTML = state.lessons.map(lesson => `
        <div class="lesson-card glass fade-in">
            <div class="lesson-icon">${lesson.icon}</div>
            <div class="lesson-content">
                <h3>${lesson.title}</h3>
                <p>${lesson.desc}</p>
            </div>
            <button class="text-btn">Read ${lesson.readTime}</button>
        </div>
    `).join('');
}

window.askVectraAI = function () {
    if (!state.isPro && state.aiMessagesUsed >= 3) {
        showUpgradePrompt("You've used your 3 free AI messages for this week. Upgrade to Pro for unlimited guidance!");
        return;
    }

    state.aiMessagesUsed++;
    localStorage.setItem('vectra_ai_used', state.aiMessagesUsed);
    alert("Vectra AI: Based on your recent activity, I suggest looking into your 'Food' spending. You've had 3 Swiggy orders this week!");
};

function showUpgradePrompt(reason) {
    document.getElementById('upgrade-reason').innerText = reason;
    document.getElementById('upgrade-modal').classList.remove('hidden');
}

// Chat Logic
const chatInput = document.getElementById('chat-input');
const sendChatBtn = document.getElementById('send-chat-btn');
const chatHistory = document.getElementById('chat-history');

if (sendChatBtn && chatInput) {
    const sendMessage = () => {
        const text = chatInput.value.trim();
        if (!text) return;

        // Limit Check for Chat Interface
        const today = new Date().toDateString();
        const lastUsedDate = localStorage.getItem('vectra_ai_last_date');

        if (lastUsedDate !== today) {
            state.aiMessagesUsed = 0;
            localStorage.setItem('vectra_ai_last_date', today);
            localStorage.setItem('vectra_ai_used', '0');
        }

        if (!state.isPro && state.aiMessagesUsed >= 1) {
            showUpgradePrompt("Daily limit reached. Upgrade to unlock AI Guardian!");
            return;
        }

        // Increment usage
        state.aiMessagesUsed++;
        localStorage.setItem('vectra_ai_used', state.aiMessagesUsed);

        // User Message
        appendMessage(text, 'user');
        chatInput.value = '';

        // Simulate AI Thinking
        setTimeout(() => {
            const response = generateAIResponse(text);
            appendMessage(response, 'ai');
        }, 600 + Math.random() * 800);
    };

    sendChatBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
}

function appendMessage(text, sender) {
    if (!chatHistory) return;
    const div = document.createElement('div');
    div.className = `chat-message ${sender}`;
    div.innerHTML = `
        <div class="msg-bubble ${sender === 'ai' ? 'glass' : ''}">${text}</div>
        <span class="msg-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
    `;
    chatHistory.appendChild(div);
    chatHistory.scrollTo(0, chatHistory.scrollHeight);
}

function generateAIResponse(input) {
    const lower = input.toLowerCase();

    if (lower.includes('spent') || lower.includes('spend')) {
        const total = state.transactions.reduce((acc, t) => acc + t.amount, 0);
        return `You've spent **${state.profile.currency}${total.toLocaleString()}** so far this month. Keep it up! 💸`;
    }

    if (lower.includes('budget') || lower.includes('limit')) {
        const remaining = state.profile.limit - state.transactions.reduce((acc, t) => acc + t.amount, 0);
        return `Your monthly budget is ${state.profile.currency}${state.profile.limit.toLocaleString()}. You have **${state.profile.currency}${remaining.toLocaleString()}** left.`;
    }

    if (lower.includes('goal')) {
        if (state.goals.length === 0) return "You haven't set any goals yet. Try adding one in the Goals tab! 🎯";
        const g = state.goals[0];
        return `Your top goal is **${g.name}**. You're at ${Math.round((g.current / g.target) * 100)}% progress. Keep going!`;
    }

    if (lower.includes('hello') || lower.includes('hi')) {
        return "Hi there! I'm here to help you master your money. Ask me about your spending or budgets.";
    }

    return "I'm still learning! Try asking about your 'spending', 'budget', or 'goals'. 🧠";
}

// ... existing renderGoals ...
function renderGoals() {
    const goalsList = document.getElementById('goals-list');
    if (!goalsList) return;

    if (state.goals.length === 0) {
        goalsList.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">🎯</span>
                <p>No goals yet.<br>Create one to start saving!</p>
            </div>
        `;
        return;
    }

    goalsList.innerHTML = state.goals.map(goal => {
        const percent = goal.target > 0 ? Math.min((goal.current / goal.target) * 100, 100) : 0;
        const remaining = goal.target - goal.current;

        return `
            <div class="goal-card glass fade-in">
                <div class="goal-header">
                    <div style="display:flex; gap:10px; align-items:center;">
                        <span style="font-size:1.5rem;">${goal.icon}</span>
                        <div>
                            <h3 style="margin:0;">${goal.name}</h3>
                            <span style="font-size:0.75rem; color:var(--text-dim);">
                                ${percent >= 100 ? 'Completed! 🎉' : `${state.profile.currency}${remaining.toLocaleString()} to go`}
                            </span>
                        </div>
                    </div>
                    <span style="font-weight:700; color:var(--accent-primary);">${Math.round(percent)}%</span>
                </div>
                <div class="progress-bar-bg" style="height:10px; background:rgba(255,255,255,0.05); margin-top:12px;">
                    <div class="progress-bar-fill" style="width: ${percent}%; 
                        background: ${percent >= 100 ? 'var(--accent-green)' : 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))'};
                        box-shadow: 0 0 10px ${percent >= 100 ? 'rgba(16, 185, 129, 0.4)' : 'rgba(99, 102, 241, 0.4)'};">
                    </div>
                </div>
                <div class="goal-stats" style="margin-top:8px;">
                    <span style="font-weight:600;">${state.profile.currency}${goal.current.toLocaleString()}</span>
                    <span class="text-dim">target ${state.profile.currency}${goal.target.toLocaleString()}</span>
                </div>
                
                <div style="margin-top:16px; display:flex; gap:10px;">
                    <button class="auth-btn glass" style="padding:8px; font-size:0.8rem;" onclick="addFundsToGoal(${goal.id})">+ Add Funds</button>
                    ${percent >= 100 ? '<button class="auth-btn glass" style="padding:8px; font-size:0.8rem; color:var(--accent-red);" onclick="deleteGoal(' + goal.id + ')">Remove</button>' : ''}
                </div>
            </div>
        `;
    }).join('');
}

// Goal Actions
const newGoalModal = document.getElementById('new-goal-modal');
const addGoalFab = document.getElementById('add-goal-fab');
const cancelGoalBtn = document.getElementById('cancel-goal-btn');
const saveGoalBtn = document.getElementById('save-goal-btn');
let selectedGoalIcon = '🏖️';

if (addGoalFab) {
    addGoalFab.addEventListener('click', () => {
        newGoalModal.classList.remove('hidden');
    });
}

if (cancelGoalBtn) {
    cancelGoalBtn.addEventListener('click', () => {
        newGoalModal.classList.add('hidden');
    });
}

// Icon Picker
document.querySelectorAll('.emoji-opt').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.emoji-opt').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        selectedGoalIcon = e.target.innerText;
    });
});

if (saveGoalBtn) {
    saveGoalBtn.addEventListener('click', () => {
        const name = document.getElementById('goal-name-input').value;
        const target = parseFloat(document.getElementById('goal-target-input').value);

        if (name && target > 0) {
            const newGoal = {
                id: Date.now(),
                name,
                target,
                current: 0,
                icon: selectedGoalIcon
            };
            state.goals.push(newGoal);
            localStorage.setItem('vectra_goals', JSON.stringify(state.goals)); // Persist
            renderGoals();
            newGoalModal.classList.add('hidden');

            // cleanup
            document.getElementById('goal-name-input').value = '';
            document.getElementById('goal-target-input').value = '';
        }
    });
}

window.addFundsToGoal = function (id) {
    const amount = prompt("Enter amount to add:");
    if (amount) {
        const val = parseFloat(amount);
        const goal = state.goals.find(g => g.id === id);
        if (goal && val > 0) {
            goal.current += val;
            localStorage.setItem('vectra_goals', JSON.stringify(state.goals));
            renderGoals();

            if (goal.current >= goal.target) {
                alert(`🎉 Congratulations! You reached your goal: ${goal.name}`);
            }
        }
    }
};

window.deleteGoal = function (id) {
    if (confirm("Remove this completed goal?")) {
        state.goals = state.goals.filter(g => g.id !== id);
        localStorage.setItem('vectra_goals', JSON.stringify(state.goals));
        renderGoals();
    }
};

// ... existing logic ...
function renderBudgets() {
    const budgetContainer = document.getElementById('budget-sliders');
    if (!budgetContainer) return;

    const categories = ['food', 'travel', 'shopping', 'subscription', 'other'];
    const catTotals = {};
    state.transactions.forEach(tx => {
        catTotals[tx.type] = (catTotals[tx.type] || 0) + tx.amount;
    });

    budgetContainer.innerHTML = categories.map(cat => {
        const spent = catTotals[cat] || 0;
        const limit = state.budgets[cat];
        const percent = Math.min((spent / limit) * 100, 100);

        // Status Logic
        let status = "Healthy";
        let statusColor = "var(--accent-green)";
        if (spent > limit) {
            status = "Over Limit";
            statusColor = "var(--accent-red)";
        } else if (spent > limit * 0.8) {
            status = "Tight";
            statusColor = "var(--accent-gold)";
        }

        return `
            <div class="budget-item glass fade-in" style="margin: 10px 20px; padding: 20px; border-radius: 20px;">
                <div style="display:flex; justify-content:space-between; align-items: flex-end; margin-bottom:12px;">
                    <div>
                        <h4 style="text-transform: capitalize; display: flex; align-items: center; gap: 8px;">
                            <span style="font-size: 1.2rem;">${getCategoryEmoji(cat)}</span> ${cat}
                        </h4>
                        <span style="font-size: 0.75rem; color: ${statusColor};">${status}</span>
                    </div>
                    <div style="text-align: right;">
                        <div style="font-weight: 700; font-size: 1.1rem;">${state.profile.currency}${limit.toLocaleString()}</div>
                        <div style="font-size: 0.7rem; color: var(--text-dim);">Limit</div>
                    </div>
                </div>
                
                <div class="budget-slider-container">
                    <input type="range" min="500" max="50000" step="100" value="${limit}" 
                        class="budget-input"
                        oninput="updateBudget('${cat}', this.value)"
                        style="background: linear-gradient(90deg, ${statusColor} ${Math.min((spent / limit) * 100, 100)}%, rgba(255,255,255,0.1) ${Math.min((spent / limit) * 100, 100)}%);">
                    
                    <div style="display: flex; justify-content: space-between; margin-top: 8px; font-size: 0.75rem;">
                        <span style="color: var(--text-dim);">Spent: ${state.profile.currency}${spent.toLocaleString()}</span>
                        <span style="color: var(--text-dim);">${Math.round((spent / limit) * 100)}%</span>
                    </div>
                </div>
            </div>
        `;
    }).join('') + `
        <div style="text-align: center; padding: 20px; opacity: 0.6; font-size: 0.8rem;">
            <p>Adjust sliders to set your monthly limits.</p>
        </div>
    `;
}

window.updateBudget = function (cat, val) {
    state.budgets[cat] = parseInt(val);
    state.profile.limit = Object.values(state.budgets).reduce((a, b) => a + b, 0); // Recalc total limit primarily from cats if we wanted strict syncing
    // Or just update the specific category budget

    // Update visual track
    renderBudgets(); // Re-render to update the gradient background match

    // De-bounce heavy updates if needed, but for local it's fine
    updateStats();
};


function updateHomeRisk() {
    const daysLeft = updateDate();
    const remainingBudget = state.profile.limit - state.transactions.reduce((acc, tx) => acc + tx.amount, 0);
    const safePerDay = remainingBudget / (daysLeft || 1);

    // Simple risk logic: if safePerDay is < 50% of original, it's caution. if < 20% it's risk.
    const originalSafe = state.profile.limit / 30; // approx
    let status = "Safe";
    let color = "var(--accent-green)";

    if (safePerDay < 100) {
        status = "At Risk";
        color = "var(--accent-red)";
    } else if (safePerDay < 250) {
        status = "Caution";
        color = "var(--accent-gold)";
    }

    const balancingEl = document.querySelector('.balance-label');
    if (balancingEl) {
        balancingEl.innerHTML = `Balance • <span style="color: ${color}">${status}</span>`;
    }
}

function updateStats() {
    const daysLeft = updateDate();
    const balance = state.profile.income - state.transactions.reduce((acc, tx) => acc + tx.amount, 0);
    state.balance = balance;

    const safePerDay = Math.floor(state.profile.limit / (daysLeft || 1));

    document.querySelector('.user-greeting h1').innerText = `Hey, ${state.profile.name}!`;
    balanceEl.innerText = `${state.profile.currency}${state.balance.toLocaleString()}`;
    safeToSpendEl.innerText = `${state.profile.currency}${safePerDay}`;

    // Update Widgets
    const totalSpent = state.transactions.reduce((acc, tx) => acc + tx.amount, 0);
    const widgetBudget = document.getElementById('widget-budget-val');
    const widgetSpent = document.getElementById('widget-spent-val');

    if (widgetBudget) widgetBudget.innerText = `${state.profile.currency}${state.profile.limit.toLocaleString()}`;
    if (widgetSpent) widgetSpent.innerText = `${state.profile.currency}${totalSpent.toLocaleString()}`;

    renderCharts();
    updateHomeRisk();

    // Update Pro status
    const badge = document.getElementById('pro-badge');
    if (badge) {
        state.isPro ? badge.classList.remove('hidden') : badge.classList.add('hidden');
    }
    const nameDisplay = document.getElementById('user-name-display');
    if (nameDisplay) nameDisplay.innerText = state.profile.name;

    // Toggle Pro FAB
    const proFab = document.getElementById('pro-fab');
    if (proFab) {
        if (!state.isPro) {
            proFab.classList.remove('hidden');
        } else {
            proFab.classList.add('hidden');
        }
    }
}

function renderSubscription() {
    const planTitle = document.getElementById('plan-title');
    const featuresList = document.getElementById('plan-features-list');
    const upgradeSection = document.getElementById('upgrade-section');
    const manageSection = document.getElementById('manage-pro-section');
    const planVal = document.getElementById('settings-plan-val');

    if (state.isPro) {
        planTitle.innerText = "Vectra Pro";
        featuresList.innerHTML = `
            <li>✅ Unlimited AI Assistant coaching</li>
            <li>✅ Deep spending habit insights</li>
            <li>✅ Unlimited financial goals</li>
            <li>✅ Advanced predictive forecasting</li>
        `;
        upgradeSection.classList.add('hidden');
        manageSection.classList.remove('hidden');
        if (planVal) planVal.innerText = "Pro Plan";
    } else {
        planTitle.innerText = "Vectra Free";
        featuresList.innerHTML = `
            <li>✅ Basic spending tracking</li>
            <li>✅ 2 Financial goals</li>
            <li>✅ Weekly AI summaries</li>
        `;
        upgradeSection.classList.remove('hidden');
        manageSection.classList.add('hidden');
        if (planVal) planVal.innerText = "Free Plan";
    }
}

window.selectPlan = function (plan) {
    state.selectedPlan = plan;
    document.querySelectorAll('.price-box').forEach(box => {
        box.classList.remove('active');
        if (box.innerText.toLowerCase().includes(plan)) {
            box.classList.add('active');
        }
    });
};

window.processUpgrade = function () {
    const btn = document.getElementById('upgrade-confirm-btn');
    btn.innerText = "Processing...";
    btn.disabled = true;

    setTimeout(() => {
        state.isPro = true;
        localStorage.setItem('vectra_is_pro', 'true');
        renderSubscription();
        updateStats();
        alert("Verification Successful! Welcome to Vectra Pro. ✨");
        switchDashboardView('home');
    }, 1500);
};

// Insights/Logic
function checkSpendingHabits(newTx) {
    insightsContainer.innerHTML = ''; // Clear previous

    const messages = [];

    // Rule 1: High daily frequency (impulsive)
    const todayCount = state.transactions.filter(t => t.type === 'food').length;
    if (todayCount >= 3 && newTx.type === 'food') {
        messages.push({
            title: "Spending a bit fast?",
            text: "That's your 4th order today. Maybe save this craving for the weekend?",
            icon: "☕"
        });
    }

    // Rule 2: High value relative to balance
    if (newTx.amount > (state.balance * 0.1)) {
        messages.push({
            title: "Big purchase alert",
            text: "This is over 10% of your current balance. Take a breath and ask—do I really need this now?",
            icon: "⚖️"
        });
    }

    // Rule 3: Balance getting low
    const daysLeft = updateDate();
    if ((state.balance / (daysLeft || 1)) < 150) {
        messages.push({
            title: "Running a bit tight",
            text: "At this rate, you'll have less than ₹150 per day for the rest of the month. You've got this, just a few more days!",
            icon: "📉"
        });
    }

    // Show latest message
    if (messages.length > 0) {
        const msg = messages[0];
        const toast = document.createElement('div');
        toast.className = 'warning-toast glass';
        toast.innerHTML = `
            <div class="warning-icon">${msg.icon}</div>
            <div class="warning-content">
                <h5>${msg.title}</h5>
                <p>${msg.text}</p>
            </div>
        `;
        insightsContainer.appendChild(toast);
    }
}

// Actions
function addTransaction(merchant, amount, category = 'food') {
    if (!state.uid) return;

    const newTx = {
        merchant,
        amount,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: category,
        id: Date.now() // Simple ID
    };

    // Optimistic update for UI feel (optional, but let's rely on listener for consistency first)
    // state.transactions.push(newTx);
    // updateStats(); // Optional

    db.collection('users').doc(state.uid).update({
        transactions: firebase.firestore.FieldValue.arrayUnion(newTx)
    });

    checkSpendingHabits(newTx);
}

function simulateUPINotification() {
    const merchants = [
        { name: "Swiggy", amount: 240, type: "food" },
        { name: "Amazon Pay", amount: 1200, type: "shopping" },
        { name: "Local Chai Tapri", amount: 20, type: "food" },
        { name: "Rapido Bike", amount: 45, type: "travel" },
        { name: "Netflix India", amount: 199, type: "subscription" }
    ];

    const randomTx = merchants[Math.floor(Math.random() * merchants.length)];
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // Use the new addTransaction function
    addTransaction(randomTx.name, randomTx.amount, randomTx.type);

    // Haptic/Sound simulation feedback could go here
    console.log(`Vectra processed: ₹${randomTx.amount} at ${randomTx.name}`);
}

// Run Init done in DOMContentLoaded

function setupPasswordToggle(inputId, toggleId) {
    const input = document.getElementById(inputId);
    const toggleBtn = document.getElementById(toggleId);

    if (input && toggleBtn) {
        toggleBtn.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent focus loss or form submit
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);

            // Visual feedback - Dim the eye when visible (or swap icon if we had SVG)
            toggleBtn.style.opacity = type === 'text' ? '0.5' : '1';
        });
    }
}

function loadDailyWisdom() {
    const quotes = [
        "Do not save what is left after spending, but spend what is left after saving. - Warren Buffett",
        "A budget is telling your money where to go instead of wondering where it went. - Dave Ramsey",
        "Beware of little expenses. A small leak will sink a great ship. - Benjamin Franklin",
        "The art is not in making money, but in keeping it. - Proverb",
        "It’s not your salary that makes you rich, it’s your spending habits. - Charles A. Jaffe",
        "Money is a terrible master but an excellent servant. - P.T. Barnum",
        "You must gain control over your money or the lack of it will forever control you. - Dave Ramsey"
    ];

    const quoteEl = document.getElementById('daily-quote');
    const cardEl = document.getElementById('daily-wisdom-card');

    if (quoteEl && cardEl) {
        // Randomly pick one
        const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
        quoteEl.innerText = randomQuote;
        cardEl.style.display = 'block';
    }
}

// Edit Profile Logic
const editProfileModal = document.getElementById('edit-profile-modal');
const editProfileBtn = document.getElementById('edit-profile');
const closeProfileBtn = document.getElementById('close-profile-btn');
const saveProfileBtn = document.getElementById('save-profile-btn');

if (editProfileBtn) {
    editProfileBtn.addEventListener('click', () => {
        if (!state.isLoggedIn) return;

        // Populate fields
        const user = firebase.auth().currentUser;
        if (user) document.getElementById('edit-email').value = user.email;

        document.getElementById('edit-name').value = state.profile.name || '';
        document.getElementById('edit-occupation').value = state.profile.occupation || 'employee';
        document.getElementById('edit-income').value = state.profile.income || '';

        editProfileModal.classList.remove('hidden');
    });
}

if (closeProfileBtn) {
    closeProfileBtn.addEventListener('click', () => {
        editProfileModal.classList.add('hidden');
    });
}

if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
        const newName = document.getElementById('edit-name').value;
        const newOcc = document.getElementById('edit-occupation').value;
        const newIncome = parseFloat(document.getElementById('edit-income').value);

        saveProfileBtn.innerText = "Saving...";

        // Update local state temporarily
        state.profile.name = newName;
        state.profile.occupation = newOcc;
        state.profile.income = newIncome;

        // Update Firestore
        if (state.uid) {
            db.collection('users').doc(state.uid).update({
                'profile.name': newName,
                'profile.occupation': newOcc,
                'profile.income': newIncome
            }).then(() => {
                saveProfileBtn.innerText = "Save Changes";
                editProfileModal.classList.add('hidden');
                // Update UI elements
                document.getElementById('user-name-display').innerText = newName;
                populateSettings(); // update any other settings UI
                alert('Profile updated successfully!');
            }).catch(err => {
                console.error(err);
                saveProfileBtn.innerText = "Save Changes";
                alert("Error updating profile");
            });
        }
    });
}
