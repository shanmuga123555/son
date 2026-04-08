// ==================== GLOBAL STATE ====================
let pieChart = null;
let barChart = null;
let spendingPieChart = null;
let breakdownBarChart = null;
let currentTxType = 'income';

const pageTitles = {
  'page-login': 'Budget.IO — Login',
  'page-onboarding': 'Budget.IO — Setup',
  'page-home': 'Budget.IO — Home',
  'page-dashboard': 'Budget.IO — Dashboard',
  'page-add': 'Budget.IO — Add Transaction',
  'page-spending': 'Budget.IO — Spending by Category',
  'page-breakdown': 'Budget.IO — Category Breakdown'
};

const categoryColors = {
  'Food': '#ff6b6b',
  'Rent': '#ff9a3c',
  'Transport': '#47c8ff',
  'Shopping': '#a78bfa',
  'Entertainment': '#e8ff47',
  'Health': '#47ffb2',
  'Education': '#6b9fff',
  'Utilities': '#ffb347',
  'Other': '#8b8fa8',
  'Salary': '#47ffb2',
  'Freelance': '#e8ff47',
  'Investment': '#47c8ff',
  'Bonus': '#a78bfa',
  'Other Income': '#ffb347'
};

const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Bonus', 'Other Income'];
const expenseCategories = ['Food', 'Rent', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Education', 'Utilities', 'Other'];

const financialTips = [
  "💡 Try to save at least 20% of your income every month for financial security.",
  "💡 Track your daily expenses to identify spending patterns and reduce unnecessary costs.",
  "💡 Build an emergency fund that covers 3-6 months of living expenses.",
  "💡 Use the 50/30/20 rule: 50% needs, 30% wants, 20% savings.",
  "💡 Review your subscriptions monthly and cancel ones you don't use.",
  "💡 Set specific financial goals to stay motivated and focused.",
  "💡 Avoid lifestyle inflation - save raises and bonuses instead of spending them.",
  "💡 Cook at home more often to significantly reduce food expenses."
];

// ==================== UTILITY FUNCTIONS ====================
function formatCurrency(amount) {
  return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: 0 });
}

function formatDate(dateStr) {
  const date = new Date(dateStr);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function getTransactions() {
  const tx = localStorage.getItem('bpio_tx');
  return tx ? JSON.parse(tx) : [];
}

function saveTransactions(transactions) {
  localStorage.setItem('bpio_tx', JSON.stringify(transactions));
}

function getUser() {
  const user = localStorage.getItem('bpio_user');
  return user ? JSON.parse(user) : null;
}

function calculateTotals() {
  const transactions = getTransactions();
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach(tx => {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  });

  return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
}

function getExpenseByCategory() {
  const transactions = getTransactions();
  const expenses = transactions.filter(tx => tx.type === 'expense');
  const categoryTotals = {};

  expenses.forEach(tx => {
    categoryTotals[tx.cat] = (categoryTotals[tx.cat] || 0) + tx.amount;
  });

  return categoryTotals;
}

// ==================== SEED DATA ====================
function seedSampleTransactions() {
  const transactions = [
    { id: Date.now() - 7000, type: 'income', desc: 'Monthly Salary', amount: 75000, cat: 'Salary', date: '2024-01-15' },
    { id: Date.now() - 6000, type: 'expense', desc: 'Apartment Rent', amount: 20000, cat: 'Rent', date: '2024-01-16' },
    { id: Date.now() - 5000, type: 'expense', desc: 'Grocery Shopping', amount: 5000, cat: 'Food', date: '2024-01-17' },
    { id: Date.now() - 4000, type: 'expense', desc: 'Metro Card', amount: 2000, cat: 'Transport', date: '2024-01-18' },
    { id: Date.now() - 3000, type: 'income', desc: 'Freelance Project', amount: 15000, cat: 'Freelance', date: '2024-01-19' },
    { id: Date.now() - 2000, type: 'expense', desc: 'Online Shopping', amount: 8000, cat: 'Shopping', date: '2024-01-20' },
    { id: Date.now() - 1000, type: 'expense', desc: 'Movie Tickets', amount: 1500, cat: 'Entertainment', date: '2024-01-21' },
    { id: Date.now(), type: 'expense', desc: 'Doctor Visit', amount: 3000, cat: 'Health', date: '2024-01-22' }
  ];

  saveTransactions(transactions);
}

// ==================== ROUTING ====================
function showPage(pageId) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });

  // Show target page
  const targetPage = document.getElementById(pageId);
  if (targetPage) {
    targetPage.classList.add('active');
  }

  // Update document title
  document.title = pageTitles[pageId] || 'Budget.IO';

  // Update sidebar active link
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.remove('active');
    if (link.dataset.page === pageId) {
      link.classList.add('active');
    }
  });

  // Show/hide menu button
  const menuBtn = document.getElementById('menu-btn');
  if (pageId === 'page-login' || pageId === 'page-onboarding') {
    menuBtn.style.display = 'none';
  } else {
    menuBtn.style.display = 'flex';
  }

  // Page-specific initialization
  if (pageId === 'page-home') {
    initHomePage();
  } else if (pageId === 'page-dashboard') {
    initDashboardPage();
  } else if (pageId === 'page-add') {
    initAddTransactionPage();
  } else if (pageId === 'page-spending') {
    initSpendingPage();
  } else if (pageId === 'page-breakdown') {
    initBreakdownPage();
  }

  // Close sidebar if open
  closeSidebar();
}

// ==================== SIDEBAR ====================
function openSidebar() {
  document.getElementById('sidebar').classList.add('active');
  document.getElementById('sidebar-overlay').classList.add('active');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('active');
  document.getElementById('sidebar-overlay').classList.remove('active');
}

function updateSidebarInfo() {
  const user = getUser();
  if (user) {
    document.getElementById('sidebar-name').textContent = user.name || user.username;
    document.getElementById('sidebar-profession').textContent = user.profession || '';
  }
}

// ==================== LOGIN PAGE ====================
function initLoginPage() {
  const form = document.getElementById('login-form');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const errorMsg = document.getElementById('login-error');

    // Check if user exists
    const user = getUser();

    if (!user) {
      // First visit - save credentials
      const newUser = {
        username: username,
        password: password,
        name: '',
        age: '',
        phone: '',
        address: '',
        profession: ''
      };
      localStorage.setItem('bpio_user', JSON.stringify(newUser));
      localStorage.setItem('bpio_session', 'true');
      showPage('page-onboarding');
    } else {
      // Validate credentials
      if (user.username === username && user.password === password) {
        localStorage.setItem('bpio_session', 'true');
        const onboarded = localStorage.getItem('bpio_onboarded');
        if (onboarded === 'true') {
          updateSidebarInfo();
          showPage('page-home');
        } else {
          showPage('page-onboarding');
        }
      } else {
        errorMsg.textContent = 'Invalid credentials';
        setTimeout(() => {
          errorMsg.textContent = '';
        }, 3000);
      }
    }
  });
}

// ==================== ONBOARDING PAGE ====================
function initOnboardingPage() {
  const form = document.getElementById('onboarding-form');
  form.addEventListener('submit', function(e) {
    e.preventDefault();

    // Validate all fields
    let isValid = true;
    const fields = ['ob-name', 'ob-age', 'ob-phone', 'ob-address', 'ob-profession'];

    fields.forEach(fieldId => {
      const field = document.getElementById(fieldId);
      const formGroup = field.closest('.form-group');
      if (!field.value.trim()) {
        formGroup.classList.add('invalid');
        isValid = false;
        setTimeout(() => formGroup.classList.remove('invalid'), 1000);
      }
    });

    if (!isValid) return;

    // Save user data
    const user = getUser();
    user.name = document.getElementById('ob-name').value.trim();
    user.age = document.getElementById('ob-age').value.trim();
    user.phone = document.getElementById('ob-phone').value.trim();
    user.address = document.getElementById('ob-address').value.trim();
    user.profession = document.getElementById('ob-profession').value.trim();

    localStorage.setItem('bpio_user', JSON.stringify(user));
    localStorage.setItem('bpio_onboarded', 'true');

    // Seed sample data if no transactions
    if (getTransactions().length === 0) {
      seedSampleTransactions();
    }

    updateSidebarInfo();
    showPage('page-home');
  });
}

// ==================== HOME PAGE ====================
function initHomePage() {
  const user = getUser();
  if (!user) return;

  // Greeting
  document.getElementById('home-greeting').textContent = `Welcome back, ${user.name}! 👋`;
  document.getElementById('home-profession').textContent = user.profession;

  // Profile info
  document.getElementById('profile-name').textContent = user.name;
  document.getElementById('profile-age').textContent = user.age;
  document.getElementById('profile-phone').textContent = user.phone;
  document.getElementById('profile-address').textContent = user.address;
  document.getElementById('profile-profession').textContent = user.profession;

  // Stats
  const totals = calculateTotals();
  animateValue('home-income', totals.totalIncome);
  animateValue('home-expense', totals.totalExpense);
  animateValue('home-balance', totals.balance);

  // Progress bar
  const progressPercent = totals.totalIncome > 0 ? (totals.totalExpense / totals.totalIncome) * 100 : 0;
  const progressBar = document.getElementById('home-progress-bar');
  const progressText = document.getElementById('home-progress-text');

  setTimeout(() => {
    progressBar.style.width = Math.min(progressPercent, 100) + '%';
    if (progressPercent > 80) {
      progressBar.classList.add('warning');
    } else {
      progressBar.classList.remove('warning');
    }
  }, 100);

  progressText.textContent = `${Math.round(progressPercent)}% of income spent`;

  // Financial tip
  const tipIndex = parseInt(localStorage.getItem('bpio_tip_index') || '0');
  document.getElementById('tip-text').textContent = financialTips[tipIndex % financialTips.length];
  localStorage.setItem('bpio_tip_index', ((tipIndex + 1) % financialTips.length).toString());
}

function animateValue(elementId, finalValue) {
  const element = document.getElementById(elementId);
  const duration = 800;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const currentValue = Math.round(eased * finalValue);
    element.textContent = formatCurrency(currentValue);

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

// ==================== DASHBOARD PAGE ====================
function initDashboardPage() {
  const totals = calculateTotals();
  animateValue('dash-income', totals.totalIncome);
  animateValue('dash-expense', totals.totalExpense);
  animateValue('dash-balance', totals.balance);

  updateDashboardCharts();
  updateCategoryBreakdownGrid();
}

function updateDashboardCharts() {
  const transactions = getTransactions();
  const expenseByCategory = getExpenseByCategory();

  // Destroy existing charts
  if (pieChart) {
    pieChart.destroy();
    pieChart = null;
  }
  if (barChart) {
    barChart.destroy();
    barChart = null;
  }

  // Doughnut chart - expenses by category
  const pieCtx = document.getElementById('dash-pie-chart').getContext('2d');
  const categories = Object.keys(expenseByCategory);
  const amounts = Object.values(expenseByCategory);

  pieChart = new Chart(pieCtx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        data: amounts,
        backgroundColor: categories.map(cat => categoryColors[cat] || '#8b8fa8'),
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: '#6b7394',
            font: { family: 'DM Mono' },
            padding: 15
          }
        }
      },
      scales: {}
    }
  });

  // Bar chart - Income vs Expense
  const barCtx = document.getElementById('dash-bar-chart').getContext('2d');
  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach(tx => {
    if (tx.type === 'income') totalIncome += tx.amount;
    else totalExpense += tx.amount;
  });

  barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: ['Income', 'Expense'],
      datasets: [{
        label: 'Amount',
        data: [totalIncome, totalExpense],
        backgroundColor: ['#47ffb2', '#ff6b6b'],
        borderWidth: 0,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: '#6b7394',
            font: { family: 'DM Mono' },
            callback: function(value) {
              return '₹' + value.toLocaleString('en-IN');
            }
          }
        },
        x: {
          grid: { display: false },
          ticks: {
            color: '#6b7394',
            font: { family: 'DM Mono' }
          }
        }
      }
    }
  });
}

function updateCategoryBreakdownGrid() {
  const expenseByCategory = getExpenseByCategory();
  const categories = Object.keys(expenseByCategory);
  const totalExpense = Object.values(expenseByCategory).reduce((sum, val) => sum + val, 0);

  const grid = document.getElementById('dash-category-grid');
  grid.innerHTML = '';

  if (categories.length === 0) {
    grid.innerHTML = '<div class="empty-state">No expense transactions yet</div>';
    return;
  }

  categories.forEach(cat => {
    const amount = expenseByCategory[cat];
    const percent = ((amount / totalExpense) * 100).toFixed(1);

    const card = document.createElement('div');
    card.className = 'category-card';
    card.style.borderTop = `3px solid ${categoryColors[cat] || '#8b8fa8'}`;
    card.innerHTML = `
      <h4>${cat}</h4>
      <div class="category-amount" style="color: ${categoryColors[cat] || '#8b8fa8'}">${formatCurrency(amount)}</div>
      <div class="category-percent">${percent}% of total expenses</div>
    `;
    grid.appendChild(card);
  });
}

// ==================== ADD TRANSACTION PAGE ====================
function initAddTransactionPage() {
  updateCategoryOptions();
  updateRecentTransactions();

  // Set default date to today
  const today = new Date().toISOString().split('T')[0];
  document.getElementById('tx-date').value = today;
}

function updateCategoryOptions() {
  const select = document.getElementById('tx-category');
  select.innerHTML = '';

  const categories = currentTxType === 'income' ? incomeCategories : expenseCategories;
  categories.forEach(cat => {
    const option = document.createElement('option');
    option.value = cat;
    option.textContent = cat;
    select.appendChild(option);
  });
}

function updateRecentTransactions() {
  const transactions = getTransactions();
  const recent = transactions.slice(-20).reverse();
  const list = document.getElementById('recent-tx-list');
  list.innerHTML = '';

  if (recent.length === 0) {
    list.innerHTML = '<div class="empty-state">No transactions yet</div>';
    return;
  }

  recent.forEach(tx => {
    const item = document.createElement('div');
    item.className = 'tx-item';
    item.innerHTML = `
      <div class="tx-dot" style="background: ${categoryColors[tx.cat] || '#8b8fa8'}"></div>
      <div class="tx-desc">${tx.desc}</div>
      <div class="tx-meta">${tx.cat} · ${formatDate(tx.date)}</div>
      <div class="tx-amount ${tx.type}">${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}</div>
      <button class="tx-delete" data-id="${tx.id}">✕</button>
    `;
    list.appendChild(item);
  });

  // Add delete handlers
  document.querySelectorAll('.tx-delete').forEach(btn => {
    btn.addEventListener('click', function() {
      const txId = parseInt(this.dataset.id);
      if (confirm('Delete this transaction?')) {
        const transactions = getTransactions().filter(tx => tx.id !== txId);
        saveTransactions(transactions);
        updateRecentTransactions();
      }
    });
  });
}

// ==================== SPENDING PAGE ====================
function initSpendingPage() {
  updateSpendingChart();
}

function updateSpendingChart() {
  const expenseByCategory = getExpenseByCategory();
  const categories = Object.keys(expenseByCategory);
  const amounts = Object.values(expenseByCategory);
  const totalExpense = amounts.reduce((sum, val) => sum + val, 0);

  if (spendingPieChart) {
    spendingPieChart.destroy();
    spendingPieChart = null;
  }

  const ctx = document.getElementById('spending-pie-chart').getContext('2d');

  if (categories.length === 0) {
    document.getElementById('spending-legend').innerHTML = '<div class="empty-state">No expense transactions yet</div>';
    return;
  }

  spendingPieChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        data: amounts,
        backgroundColor: categories.map(cat => categoryColors[cat] || '#8b8fa8'),
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      }
    }
  });

  // Update legend
  const legend = document.getElementById('spending-legend');
  legend.innerHTML = '';

  categories.forEach((cat, index) => {
    const amount = amounts[index];
    const percent = ((amount / totalExpense) * 100).toFixed(1);

    const item = document.createElement('div');
    item.className = 'legend-item';
    item.innerHTML = `
      <div class="legend-color" style="background: ${categoryColors[cat] || '#8b8fa8'}"></div>
      <div class="legend-name">${cat}</div>
      <div class="legend-amount">${formatCurrency(amount)}</div>
      <div class="legend-percent">${percent}%</div>
    `;
    legend.appendChild(item);
  });
}

// ==================== BREAKDOWN PAGE ====================
function initBreakdownPage() {
  updateBreakdownChart();
}

function updateBreakdownChart() {
  const expenseByCategory = getExpenseByCategory();
  const sorted = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]);
  const categories = sorted.map(item => item[0]);
  const amounts = sorted.map(item => item[1]);
  const totalExpense = amounts.reduce((sum, val) => sum + val, 0);

  if (breakdownBarChart) {
    breakdownBarChart.destroy();
    breakdownBarChart = null;
  }

  const ctx = document.getElementById('breakdown-bar-chart').getContext('2d');

  if (categories.length === 0) {
    document.getElementById('breakdown-cards').innerHTML = '<div class="empty-state">No expense transactions yet</div>';
    return;
  }

  breakdownBarChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: categories,
      datasets: [{
        label: 'Expenses',
        data: amounts,
        backgroundColor: categories.map(cat => categoryColors[cat] || '#8b8fa8'),
        borderWidth: 0,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: { color: 'rgba(255,255,255,0.04)' },
          ticks: {
            color: '#6b7394',
            font: { family: 'DM Mono' },
            callback: function(value) {
              return '₹' + value.toLocaleString('en-IN');
            }
          }
        },
        y: {
          grid: { display: false },
          ticks: {
            color: '#6b7394',
            font: { family: 'DM Mono' }
          }
        }
      }
    }
  });

  // Update cards
  const cardsGrid = document.getElementById('breakdown-cards');
  cardsGrid.innerHTML = '';

  sorted.forEach(([cat, amount]) => {
    const percent = ((amount / totalExpense) * 100).toFixed(1);
    const card = document.createElement('div');
    card.className = 'breakdown-card';
    card.style.borderLeft = `4px solid ${categoryColors[cat] || '#8b8fa8'}`;
    card.innerHTML = `
      <div class="breakdown-info">
        <h4>${cat}</h4>
        <div class="breakdown-amount" style="color: ${categoryColors[cat] || '#8b8fa8'}">${formatCurrency(amount)}</div>
      </div>
      <div class="breakdown-percent">${percent}%</div>
    `;
    cardsGrid.appendChild(card);
  });
}

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', function() {
  // Initialize login page
  initLoginPage();

  // Onboarding form
  initOnboardingPage();

  // Sidebar menu button
  document.getElementById('menu-btn').addEventListener('click', openSidebar);
  document.getElementById('sidebar-overlay').addEventListener('click', closeSidebar);

  // Sidebar nav links
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    link.addEventListener('click', function() {
      showPage(this.dataset.page);
    });
  });

  // Logout button
  document.getElementById('logout-btn').addEventListener('click', function() {
    localStorage.removeItem('bpio_session');
    showPage('page-login');
  });

  // Transaction type toggle
  document.getElementById('toggle-income').addEventListener('click', function() {
    currentTxType = 'income';
    document.getElementById('toggle-income').classList.add('active');
    document.getElementById('toggle-expense').classList.remove('active');
    updateCategoryOptions();
  });

  document.getElementById('toggle-expense').addEventListener('click', function() {
    currentTxType = 'expense';
    document.getElementById('toggle-expense').classList.add('active');
    document.getElementById('toggle-income').classList.remove('active');
    updateCategoryOptions();
  });

  // Transaction form submit
  document.getElementById('transaction-form').addEventListener('submit', function(e) {
    e.preventDefault();

    const desc = document.getElementById('tx-desc').value.trim();
    const amount = parseFloat(document.getElementById('tx-amount').value);
    const cat = document.getElementById('tx-category').value;
    const date = document.getElementById('tx-date').value;

    if (!desc || !amount || !cat || !date) return;

    const transaction = {
      id: Date.now(),
      type: currentTxType,
      desc: desc,
      amount: amount,
      cat: cat,
      date: date
    };

    const transactions = getTransactions();
    transactions.push(transaction);
    saveTransactions(transactions);

    // Reset form
    document.getElementById('tx-desc').value = '';
    document.getElementById('tx-amount').value = '';
    document.getElementById('tx-date').value = new Date().toISOString().split('T')[0];

    // Update recent transactions
    updateRecentTransactions();
  });

  // Check session on load
  const session = localStorage.getItem('bpio_session');
  const onboarded = localStorage.getItem('bpio_onboarded');

  if (session === 'true') {
    if (onboarded === 'true') {
      updateSidebarInfo();
      showPage('page-home');
    } else {
      showPage('page-onboarding');
    }
  } else {
    showPage('page-login');
  }
});
