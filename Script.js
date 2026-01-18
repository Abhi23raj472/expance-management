// Global Variables
let expenses = [];
let income = 0;

const categoryColors = {
    'Food': 'cat-food',
    'Transport': 'cat-transport',
    'Shopping': 'cat-shopping',
    'Bills': 'cat-bills',
    'Entertainment': 'cat-entertainment',
    'Healthcare': 'cat-healthcare',
    'Education': 'cat-education',
    'Other': 'cat-other'
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    // Set default date and month
    document.getElementById('date').valueAsDate = new Date();
    document.getElementById('monthSelect').value = new Date().toISOString().slice(0, 7);
    
    // Load saved data
    loadData();
    
    // Add event listeners
    document.getElementById('incomeInput').addEventListener('input', handleIncomeChange);
    document.getElementById('monthSelect').addEventListener('change', updateUI);
});

// Load data from localStorage
function loadData() {
    const savedExpenses = localStorage.getItem('expenses');
    const savedIncome = localStorage.getItem('income');
    
    if (savedExpenses) {
        expenses = JSON.parse(savedExpenses);
    }
    
    if (savedIncome) {
        income = parseFloat(savedIncome);
        document.getElementById('incomeInput').value = income;
    }
    
    updateUI();
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('expenses', JSON.stringify(expenses));
    localStorage.setItem('income', income.toString());
}

// Handle income change
function handleIncomeChange(e) {
    income = parseFloat(e.target.value) || 0;
    saveData();
    updateUI();
}

// Add new expense
function addExpense() {
    const description = document.getElementById('description').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;

    // Validate inputs
    if (!description || !amount || !date) {
        alert('Please fill in all fields');
        return;
    }

    if (amount <= 0) {
        alert('Amount must be greater than 0');
        return;
    }

    // Create expense object
    const expense = {
        id: Date.now(),
        description: description.trim(),
        amount: amount,
        category: category,
        date: date,
        timestamp: new Date().toISOString()
    };

    // Add to expenses array
    expenses.unshift(expense);
    
    // Save and update UI
    saveData();
    updateUI();

    // Clear form
    clearForm();
}

// Clear form fields
function clearForm() {
    document.getElementById('description').value = '';
    document.getElementById('amount').value = '';
    document.getElementById('category').value = 'Food';
    document.getElementById('date').valueAsDate = new Date();
}

// Delete expense
function deleteExpense(id) {
    if (confirm('Are you sure you want to delete this expense?')) {
        expenses = expenses.filter(exp => exp.id !== id);
        saveData();
        updateUI();
    }
}

// Get filtered expenses based on selected month and category
function getFilteredExpenses() {
    const selectedMonth = document.getElementById('monthSelect').value;
    const filterCategory = document.getElementById('filterCategory').value;

    return expenses.filter(exp => {
        const expenseMonth = exp.date.slice(0, 7);
        const matchesMonth = expenseMonth === selectedMonth;
        const matchesCategory = filterCategory === 'all' || exp.category === filterCategory;
        return matchesMonth && matchesCategory;
    });
}

// Render expense list
function renderExpenses() {
    const filteredExpenses = getFilteredExpenses();
    const expenseList = document.getElementById('expenseList');

    if (filteredExpenses.length === 0) {
        expenseList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">💸</div>
                <p style="font-size: 1.2rem; color: #64748b; margin-bottom: 8px;">No expenses recorded yet</p>
                <p style="color: #94a3b8;">Add your first expense to get started!</p>
            </div>
        `;
        return;
    }

    expenseList.innerHTML = filteredExpenses.map(exp => `
        <div class="expense-item">
            <div class="expense-info">
                <div class="expense-icon ${categoryColors[exp.category]}">
                    ${exp.category[0]}
                </div>
                <div class="expense-details">
                    <div class="expense-description">${exp.description}</div>
                    <div class="expense-meta">
                        <span>🏷️ ${exp.category}</span>
                        <span>📅 ${formatDate(exp.date)}</span>
                    </div>
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 12px;">
                <div class="expense-amount">₹${exp.amount.toFixed(2)}</div>
                <button class="btn btn-danger" onclick="deleteExpense(${exp.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
    });
}

// Update summary cards
function updateSummary() {
    const filteredExpenses = getFilteredExpenses();
    const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    const balance = income - totalExpenses;

    // Update amounts
    document.getElementById('totalIncome').textContent = `₹${income.toFixed(2)}`;
    document.getElementById('totalExpense').textContent = `₹${totalExpenses.toFixed(2)}`;
    document.getElementById('balance').textContent = `₹${balance.toFixed(2)}`;

    // Update balance card color
    const balanceCard = document.getElementById('balanceCard');
    if (balance < 0) {
        balanceCard.classList.remove('balance');
        balanceCard.classList.add('negative');
    } else {
        balanceCard.classList.remove('negative');
        balanceCard.classList.add('balance');
    }
}

// Update category breakdown
function updateCategoryBreakdown() {
    const filteredExpenses = getFilteredExpenses();
    const totalExpenses = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);

    const categories = ['Food', 'Transport', 'Shopping', 'Bills', 'Entertainment', 'Healthcare', 'Education', 'Other'];
    
    const categoryTotals = categories.map(cat => ({
        category: cat,
        total: filteredExpenses
            .filter(exp => exp.category === cat)
            .reduce((sum, exp) => sum + exp.amount, 0)
    })).filter(item => item.total > 0);

    const breakdownDiv = document.getElementById('categoryBreakdown');

    if (categoryTotals.length === 0) {
        breakdownDiv.innerHTML = '<p style="color: #94a3b8; text-align: center;">No expenses to show</p>';
        return;
    }

    breakdownDiv.innerHTML = categoryTotals.map(({category, total}) => {
        const percentage = (total / totalExpenses) * 100;
        return `
            <div class="category-item">
                <div class="category-header">
                    <span class="category-name">${category}</span>
                    <span class="category-amount">₹${total.toFixed(2)} (${percentage.toFixed(1)}%)</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill ${categoryColors[category]}" style="width: ${percentage}%"></div>
                </div>
            </div>
        `;
    }).join('');
}

// Update entire UI
function updateUI() {
    renderExpenses();
    updateSummary();
    updateCategoryBreakdown();
}

// Export functions to global scope (for onclick handlers)
window.addExpense = addExpense;
window.deleteExpense = deleteExpense;
window.renderExpenses = renderExpenses;