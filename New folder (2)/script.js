// Income Dashboard JavaScript
class IncomeDashboard {
    constructor() {
        this.data = {
            entries: [],
            users: new Map()
        };
        this.currentUser = '';
        this.init();
    }

    init() {
        this.loadData();
        this.bindEvents();
        this.updateAllDisplays();
    }

    // Event Bindings
    bindEvents() {
        // Navigation
        document.getElementById('userDashboardBtn').addEventListener('click', () => {
            this.showSection('userDashboard');
        });

        document.getElementById('adminPanelBtn').addEventListener('click', () => {
            this.showSection('adminPanel');
        });

        // Form submission
        document.getElementById('incomeForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addIncomeEntry();
        });

        // Admin controls
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.refreshData();
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportData();
        });

        // Auto-update every 30 seconds
        setInterval(() => {
            this.autoUpdateIncome();
        }, 30000);
    }

    // Navigation
    showSection(sectionId) {
        // Hide all sections
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });

        // Show selected section
        document.getElementById(sectionId).classList.add('active');

        // Update navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });

        if (sectionId === 'userDashboard') {
            document.getElementById('userDashboardBtn').classList.add('active');
        } else {
            document.getElementById('adminPanelBtn').classList.add('active');
        }

        // Refresh admin data when switching to admin panel
        if (sectionId === 'adminPanel') {
            this.updateAdminPanel();
        }
    }

    // Add new income entry
    addIncomeEntry() {
        const userName = document.getElementById('userName').value.trim();
        const roiAmount = parseFloat(document.getElementById('roiAmount').value) || 0;
        const referralAmount = parseFloat(document.getElementById('referralAmount').value) || 0;
        const otherIncome = parseFloat(document.getElementById('otherIncome').value) || 0;

        if (!userName) {
            alert('Please enter a user name');
            return;
        }

        const entry = {
            id: Date.now(),
            userName: userName,
            roiAmount: roiAmount,
            referralAmount: referralAmount,
            otherIncome: otherIncome,
            totalAmount: roiAmount + referralAmount + otherIncome,
            timestamp: new Date(),
            autoUpdated: false
        };

        this.data.entries.push(entry);
        this.updateUserData(userName, entry);
        this.saveData();
        this.updateAllDisplays();
        this.clearForm();

        // Show success message
        this.showNotification(`Income entry added successfully for ${userName}!`);
    }

    // Auto-update income logic (simulates growth)
    autoUpdateIncome() {
        let updated = false;
        
        this.data.entries.forEach(entry => {
            // Simulate ROI growth (0.1% to 0.5% per update)
            const roiGrowthRate = (Math.random() * 0.004) + 0.001; // 0.1% to 0.5%
            const roiGrowth = entry.roiAmount * roiGrowthRate;
            
            // Simulate referral bonuses (random chance)
            const referralBonus = Math.random() < 0.1 ? Math.random() * 10 : 0; // 10% chance of $0-10 bonus
            
            if (roiGrowth > 0.01 || referralBonus > 0) { // Only update if growth is significant
                entry.roiAmount += roiGrowth;
                entry.referralAmount += referralBonus;
                entry.totalAmount = entry.roiAmount + entry.referralAmount + entry.otherIncome;
                entry.autoUpdated = true;
                updated = true;
            }
        });

        if (updated) {
            this.recalculateUserData();
            this.saveData();
            this.updateAllDisplays();
        }
    }

    // Update user aggregated data
    updateUserData(userName, entry) {
        if (!this.data.users.has(userName)) {
            this.data.users.set(userName, {
                totalROI: 0,
                totalReferrals: 0,
                totalOther: 0,
                totalIncome: 0,
                entryCount: 0
            });
        }

        const userData = this.data.users.get(userName);
        userData.totalROI += entry.roiAmount;
        userData.totalReferrals += entry.referralAmount;
        userData.totalOther += entry.otherIncome;
        userData.totalIncome += entry.totalAmount;
        userData.entryCount++;
    }

    // Recalculate all user data (for auto-updates)
    recalculateUserData() {
        this.data.users.clear();
        
        this.data.entries.forEach(entry => {
            if (!this.data.users.has(entry.userName)) {
                this.data.users.set(entry.userName, {
                    totalROI: 0,
                    totalReferrals: 0,
                    totalOther: 0,
                    totalIncome: 0,
                    entryCount: 0
                });
            }

            const userData = this.data.users.get(entry.userName);
            userData.totalROI += entry.roiAmount;
            userData.totalReferrals += entry.referralAmount;
            userData.totalOther += entry.otherIncome;
            userData.totalIncome += entry.totalAmount;
            userData.entryCount++;
        });
    }

    // Update all displays
    updateAllDisplays() {
        this.updateUserSummary();
        this.updateRecentEntries();
        this.updateAdminPanel();
    }

    // Update user summary section
    updateUserSummary() {
        const currentUserName = document.getElementById('userName').value.trim() || 'Current User';
        const userData = this.data.users.get(currentUserName) || {
            totalROI: 0,
            totalReferrals: 0,
            totalOther: 0,
            totalIncome: 0
        };

        document.getElementById('userTotalROI').textContent = this.formatCurrency(userData.totalROI);
        document.getElementById('userTotalReferrals').textContent = this.formatCurrency(userData.totalReferrals);
        document.getElementById('userTotalOther').textContent = this.formatCurrency(userData.totalOther);
        document.getElementById('userGrandTotal').textContent = this.formatCurrency(userData.totalIncome);
    }

    // Update recent entries
    updateRecentEntries() {
        const recentEntriesDiv = document.getElementById('recentEntries');
        const recentEntries = this.data.entries.slice(-5).reverse(); // Last 5 entries

        if (recentEntries.length === 0) {
            recentEntriesDiv.innerHTML = '<p class="no-entries">No entries yet. Add your first income entry above!</p>';
            return;
        }

        recentEntriesDiv.innerHTML = recentEntries.map(entry => `
            <div class="entry-item">
                <div class="entry-header">
                    <span class="entry-user">${entry.userName}</span>
                    <span class="entry-date">${this.formatDate(entry.timestamp)}</span>
                </div>
                <div class="entry-details">
                    <div class="entry-detail">
                        <span class="label">ROI:</span>
                        <span class="value">${this.formatCurrency(entry.roiAmount)}</span>
                    </div>
                    <div class="entry-detail">
                        <span class="label">Referral:</span>
                        <span class="value">${this.formatCurrency(entry.referralAmount)}</span>
                    </div>
                    <div class="entry-detail">
                        <span class="label">Other:</span>
                        <span class="value">${this.formatCurrency(entry.otherIncome)}</span>
                    </div>
                    <div class="entry-detail">
                        <span class="label">Total:</span>
                        <span class="value">${this.formatCurrency(entry.totalAmount)}</span>
                    </div>
                </div>
                ${entry.autoUpdated ? '<small style="color: #667eea; font-style: italic;">Auto-updated</small>' : ''}
            </div>
        `).join('');
    }

    // Update admin panel
    updateAdminPanel() {
        this.updateAdminStats();
        this.updateUserBreakdown();
        this.updateAllEntries();
    }

    // Update admin statistics
    updateAdminStats() {
        const totalUsers = this.data.users.size;
        let totalROI = 0;
        let totalReferrals = 0;
        let grandTotal = 0;

        this.data.users.forEach(userData => {
            totalROI += userData.totalROI;
            totalReferrals += userData.totalReferrals;
            grandTotal += userData.totalIncome;
        });

        document.getElementById('totalUsers').textContent = totalUsers;
        document.getElementById('adminTotalROI').textContent = this.formatCurrency(totalROI);
        document.getElementById('adminTotalReferrals').textContent = this.formatCurrency(totalReferrals);
        document.getElementById('adminGrandTotal').textContent = this.formatCurrency(grandTotal);
    }

    // Update user breakdown
    updateUserBreakdown() {
        const userBreakdownDiv = document.getElementById('userBreakdown');
        
        if (this.data.users.size === 0) {
            userBreakdownDiv.innerHTML = '<p class="no-entries">No user data available yet.</p>';
            return;
        }

        const userCards = Array.from(this.data.users.entries()).map(([userName, userData]) => `
            <div class="user-card">
                <h4>${userName}</h4>
                <div class="user-stats">
                    <div class="user-stat">
                        <span class="label">ROI</span>
                        <span class="value">${this.formatCurrency(userData.totalROI)}</span>
                    </div>
                    <div class="user-stat">
                        <span class="label">Referrals</span>
                        <span class="value">${this.formatCurrency(userData.totalReferrals)}</span>
                    </div>
                    <div class="user-stat">
                        <span class="label">Other</span>
                        <span class="value">${this.formatCurrency(userData.totalOther)}</span>
                    </div>
                    <div class="user-stat">
                        <span class="label">Total</span>
                        <span class="value">${this.formatCurrency(userData.totalIncome)}</span>
                    </div>
                    <div class="user-stat">
                        <span class="label">Entries</span>
                        <span class="value">${userData.entryCount}</span>
                    </div>
                </div>
            </div>
        `).join('');

        userBreakdownDiv.innerHTML = userCards;
    }

    // Update all entries list
    updateAllEntries() {
        const allEntriesDiv = document.getElementById('allEntries');
        
        if (this.data.entries.length === 0) {
            allEntriesDiv.innerHTML = '<p class="no-entries">No entries in the system yet.</p>';
            return;
        }

        const sortedEntries = [...this.data.entries].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        allEntriesDiv.innerHTML = sortedEntries.map(entry => `
            <div class="entry-item">
                <div class="entry-header">
                    <span class="entry-user">${entry.userName}</span>
                    <span class="entry-date">${this.formatDate(entry.timestamp)}</span>
                </div>
                <div class="entry-details">
                    <div class="entry-detail">
                        <span class="label">ROI:</span>
                        <span class="value">${this.formatCurrency(entry.roiAmount)}</span>
                    </div>
                    <div class="entry-detail">
                        <span class="label">Referral:</span>
                        <span class="value">${this.formatCurrency(entry.referralAmount)}</span>
                    </div>
                    <div class="entry-detail">
                        <span class="label">Other:</span>
                        <span class="value">${this.formatCurrency(entry.otherIncome)}</span>
                    </div>
                    <div class="entry-detail">
                        <span class="label">Total:</span>
                        <span class="value">${this.formatCurrency(entry.totalAmount)}</span>
                    </div>
                </div>
                ${entry.autoUpdated ? '<small style="color: #667eea; font-style: italic;">Auto-updated</small>' : ''}
            </div>
        `).join('');
    }

    // Utility functions
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    }

    formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(new Date(date));
    }

    clearForm() {
        document.getElementById('incomeForm').reset();
    }

    showNotification(message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;

        // Add CSS animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.remove();
            style.remove();
        }, 3000);
    }

    // Data persistence
    saveData() {
        const dataToSave = {
            entries: this.data.entries,
            users: Array.from(this.data.users.entries())
        };
        localStorage.setItem('incomeDashboardData', JSON.stringify(dataToSave));
    }

    loadData() {
        const savedData = localStorage.getItem('incomeDashboardData');
        if (savedData) {
            try {
                const parsed = JSON.parse(savedData);
                this.data.entries = parsed.entries || [];
                this.data.users = new Map(parsed.users || []);
            } catch (error) {
                console.error('Error loading saved data:', error);
            }
        }
    }

    refreshData() {
        this.updateAllDisplays();
        this.showNotification('Data refreshed successfully!');
    }

    exportData() {
        const exportData = {
            exportDate: new Date().toISOString(),
            totalUsers: this.data.users.size,
            totalEntries: this.data.entries.length,
            users: Array.from(this.data.users.entries()).map(([name, data]) => ({
                name,
                ...data
            })),
            entries: this.data.entries
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `income-dashboard-export-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        this.showNotification('Data exported successfully!');
    }
}

// Initialize the dashboard when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new IncomeDashboard();
});
