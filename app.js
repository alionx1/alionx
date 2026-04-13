// ============================================
// SESSION MANAGER - نظام الجلسة المحسن
// ============================================

const SessionManager = {
    getCurrentUser() {
        let user = localStorage.getItem('currentUser');
        if (!user) {
            user = prompt('الرجاء إدخال اسمك:', 'فني');
            if (!user) user = 'فني';
            localStorage.setItem('currentUser', user);
        }
        return user;
    },
    
    updateDisplay() {
        const user = this.getCurrentUser();
        document.getElementById('userNameDisplay').textContent = user;
        document.getElementById('userAvatar').textContent = user.charAt(0);
    },
    
    setUser(name) {
        if (name) {
            localStorage.setItem('currentUser', name);
            this.updateDisplay();
        }
    }
};

// ============================================
// NOTIFICATION SYSTEM - نظام الإشعارات المحسن
// ============================================

const Notification = {
    show(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toastContainer');
        if (!container) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = document.createElement('i');
        icon.className = type === 'success' ? 'fas fa-check-circle' : 
                        type === 'error' ? 'fas fa-exclamation-circle' :
                        type === 'warning' ? 'fas fa-exclamation-triangle' : 'fas fa-info-circle';
        
        const text = document.createElement('span');
        text.textContent = message;
        
        toast.appendChild(icon);
        toast.appendChild(text);
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'toastSlideIn 0.3s reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },
    
    success(message) {
        this.show(message, 'success');
    },
    
    error(message) {
        this.show(message, 'error');
    },
    
    warning(message) {
        this.show(message, 'warning');
    },
    
    info(message) {
        this.show(message, 'info');
    }
};

// ============================================
// UI MANAGER - إدارة واجهة المستخدم
// ============================================

const UI = {
    loadingCount: 0,
    
    showLoading() {
        this.loadingCount++;
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) overlay.classList.add('active');
    },
    
    hideLoading() {
        this.loadingCount--;
        const overlay = document.getElementById('loadingOverlay');
        if (this.loadingCount <= 0 && overlay) {
            this.loadingCount = 0;
            overlay.classList.remove('active');
        }
    },
    
    showButtonLoader(button) {
        const btn = button.target || button;
        if (btn.disabled) return;
        
        btn.disabled = true;
        const originalText = btn.innerHTML;
        btn.dataset.originalText = originalText;
        btn.innerHTML = `<span class="btn-loader"></span> جاري التنفيذ...`;
    },
    
    hideButtonLoader(button) {
        const btn = button.target || button;
        btn.disabled = false;
        if (btn.dataset.originalText) {
            btn.innerHTML = btn.dataset.originalText;
        }
    },
    
    toggleSidebar() {
        const sidebar = document.getElementById('sidebar');
        const mainContent = document.getElementById('mainContent');
        if (sidebar) sidebar.classList.toggle('active');
        if (mainContent) mainContent.classList.toggle('expanded');
    },
    
    toggleTheme() {
        const html = document.documentElement;
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', newTheme);
        
        const icon = document.querySelector('#themeToggle i');
        if (icon) {
            icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
        
        localStorage.setItem('theme', newTheme);
    },
    
    checkTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
            const icon = document.querySelector('#themeToggle i');
            if (icon) {
                icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
            }
        }
    },
    
    openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('active');
    },
    
    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove('active');
    },
    
    toggleChatbot() {
        const container = document.getElementById('chatbotContainer');
        if (container) container.classList.toggle('active');
    },
    
    toggleUserMenu() {},
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('ar-EG', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    getStatusText(status) {
        const statusMap = {
            'received': 'مستلم',
            'diagnosing': 'تشخيص',
            'repairing': 'إصلاح',
            'testing': 'اختبار',
            'ready': 'جاهز',
            'in_progress': 'قيد الصيانة',
            'delivered': 'تم التسليم',
            'waiting_parts': 'بإنتظار قطع',
            'beyond_repair': 'لا يصلح',
            'rejected': 'مرفوض'
        };
        return statusMap[status] || status;
    },
    
    getStatusBadgeClass(status) {
        const classMap = {
            'received': 'info',
            'diagnosing': 'warning',
            'repairing': 'primary',
            'testing': 'info',
            'ready': 'success',
            'in_progress': 'warning',
            'delivered': 'success',
            'waiting_parts': 'primary',
            'beyond_repair': 'danger',
            'rejected': 'danger'
        };
        return classMap[status] || 'secondary';
    }
};

// ============================================
// STATE MANAGER - إدارة الحالة المحلية (متزامنة مع API)
// ============================================

const StateManager = {
    state: {
        devices: [],
        technicians: [],
        currentPage: 'dashboard',
        filters: {
            status: 'all',
            technician: 'all',
            dateFrom: '',
            dateTo: '',
            searchQuery: ''
        },
        sort: { field: 'date_created', order: 'desc' },
        isEditing: false,
        lastUpdate: null
    },
    
    listeners: [],
    
    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    },
    
    notify() {
        this.listeners.forEach(listener => listener(this.state));
    },
    
    getState() {
        return { ...this.state };
    },
    
    async loadDevices() {
        try {
            const result = await ApiClient.getDevices();
            if (result.success) {
                this.state.devices = result.data || [];
                this.updateTechniciansStats();
                this.state.lastUpdate = new Date();
                this.notify();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error loading devices:', error);
            return false;
        }
    },
    
    async addDevice(device) {
        try {
            const result = await ApiClient.addDevice(device);
            if (result.success) {
                await this.loadDevices();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error adding device:', error);
            return false;
        }
    },
    
    async updateDevice(deviceId, updates) {
        try {
            const result = await ApiClient.updateDevice(deviceId, updates);
            if (result.success) {
                await this.loadDevices();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error updating device:', error);
            return false;
        }
    },
    
    async deleteDevice(deviceId) {
        try {
            const result = await ApiClient.deleteDevice(deviceId);
            if (result.success) {
                await this.loadDevices();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error deleting device:', error);
            return false;
        }
    },
    
    updateTechniciansStats() {
        this.state.technicians = CONFIG.TECHNICIANS.map((name, index) => {
            const techDevices = this.state.devices.filter(d => 
                d.opened_by === name || d.other_technician_name === name
            );
            return {
                id: `TECH${index + 1}`,
                name: name,
                total: techDevices.length,
                inProgress: techDevices.filter(d => d.status === 'in_progress' || d.status === 'received' || d.status === 'diagnosing' || d.status === 'repairing' || d.status === 'testing').length,
                finished: techDevices.filter(d => d.status === 'delivered').length,
                profit: techDevices.reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0)
            };
        });
    },
    
    setFilters(filters) {
        this.state.filters = { ...this.state.filters, ...filters };
        this.notify();
    },
    
    setSort(sort) {
        this.state.sort = sort;
        this.notify();
    },
    
    setIsEditing(editing) {
        this.state.isEditing = editing;
    }
};

// ============================================
// SEARCH ENGINE - محرك بحث محسن
// ============================================

const SearchEngine = {
    debounceTimer: null,
    
    search(devices, query) {
        if (!query) return devices;
        
        const q = query.toLowerCase().trim();
        return devices.filter(device => {
            return (
                (device.customer_name && device.customer_name.toLowerCase().includes(q)) ||
                (device.customer_phone && device.customer_phone.includes(q)) ||
                (device.repair_number && device.repair_number.toLowerCase().includes(q)) ||
                (device.device_code && device.device_code.toLowerCase().includes(q)) ||
                (device.device_name && device.device_name.toLowerCase().includes(q))
            );
        });
    },
    
    filter(devices, filters) {
        return devices.filter(device => {
            if (filters.status !== 'all' && device.status !== filters.status) {
                return false;
            }
            
            if (filters.technician !== 'all' && 
                device.opened_by !== filters.technician && 
                device.other_technician_name !== filters.technician) {
                return false;
            }
            
            if (filters.dateFrom) {
                const deviceDate = new Date(device.date_created);
                const fromDate = new Date(filters.dateFrom);
                if (deviceDate < fromDate) return false;
            }
            
            if (filters.dateTo) {
                const deviceDate = new Date(device.date_created);
                const toDate = new Date(filters.dateTo);
                toDate.setHours(23, 59, 59);
                if (deviceDate > toDate) return false;
            }
            
            return true;
        });
    },
    
    sort(devices, sortField) {
        const [field, order] = sortField.split('-');
        
        return [...devices].sort((a, b) => {
            let aVal = a[field] || '';
            let bVal = b[field] || '';
            
            if (field === 'price') {
                aVal = parseFloat(aVal) || 0;
                bVal = parseFloat(bVal) || 0;
            } else if (field === 'date_created') {
                aVal = new Date(aVal).getTime();
                bVal = new Date(bVal).getTime();
            } else {
                aVal = String(aVal).toLowerCase();
                bVal = String(bVal).toLowerCase();
            }
            
            if (aVal < bVal) return order === 'asc' ? -1 : 1;
            if (aVal > bVal) return order === 'asc' ? 1 : -1;
            return 0;
        });
    },
    
    debouncedSearch(callback, delay = 500) {
        if (this.debounceTimer) {
            clearTimeout(this.debounceTimer);
        }
        this.debounceTimer = setTimeout(callback, delay);
    }
};

// ============================================
// TIMELINE MANAGER - إدارة سجل الصيانة
// ============================================

const TimelineManager = {
    async addEntry(deviceId, status, note, options = {}) {
        const user = SessionManager.getCurrentUser();
        
        if (!options.skipConfirm) {
            const confirmMsg = `هل تريد تسجيل: "${status}"؟`;
            if (!confirm(confirmMsg)) {
                return false;
            }
        }

        const entry = {
            device_id: deviceId,
            status: status,
            note: note || '',
            timestamp: new Date().toISOString(),
            performed_by: user
        };

        try {
            const result = await ApiClient.addTimelineEntry(entry);
            
            if (result.success) {
                Notification.success('تم تسجيل الحالة بنجاح');
                return true;
            } else {
                throw new Error(result.error || 'فشل التسجيل');
            }
        } catch (error) {
            console.error('Error adding timeline entry:', error);
            Notification.error('فشل التسجيل');
            return false;
        }
    },
    
    async getEntries(deviceId) {
        try {
            const result = await ApiClient.getDeviceTimeline(deviceId);
            return result.success ? result.data : [];
        } catch (error) {
            console.error('Error getting timeline entries:', error);
            return [];
        }
    },
    
    renderTimeline(entries, containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        if (!entries || entries.length === 0) {
            container.innerHTML = '<p class="text-small">لا توجد أحداث مسجلة في سجل الصيانة</p>';
            return;
        }
        
        let html = '<div class="timeline">';
        entries.forEach(entry => {
            html += `
                <div class="timeline-item">
                    <div class="timeline-dot"></div>
                    <div class="timeline-content">
                        <div class="timeline-time">${UI.formatDate(entry.timestamp)}</div>
                        <div class="timeline-title">${entry.status}</div>
                        <div>${entry.note || ''}</div>
                        <div class="text-small">بواسطة: ${entry.performed_by || 'النظام'}</div>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        
        container.innerHTML = html;
    }
};

// ============================================
// WORKFLOW MANAGER - نظام مراحل الإصلاح
// ============================================

const WorkflowManager = {
    stages: CONFIG.WORKFLOW_STAGES,
    
    getStageIndex(device) {
        const status = device.status || 'received';
        return this.stages.indexOf(status);
    },
    
    getStageName(stage) {
        const names = {
            'received': 'مستلم',
            'diagnosing': 'تشخيص',
            'repairing': 'إصلاح',
            'testing': 'اختبار',
            'ready': 'جاهز',
            'delivered': 'تم التسليم'
        };
        return names[stage] || stage;
    },
    
    getStageColor(stage) {
        const colors = {
            'received': 'secondary',
            'diagnosing': 'warning',
            'repairing': 'primary',
            'testing': 'info',
            'ready': 'success',
            'delivered': 'secondary'
        };
        return colors[stage] || 'secondary';
    },
    
    canAdvance(device) {
        const currentIndex = this.getStageIndex(device);
        return currentIndex < this.stages.length - 1;
    },
    
    canRegress(device) {
        const currentIndex = this.getStageIndex(device);
        return currentIndex > 0;
    },
    
    async advanceStage(deviceId) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return false;
        
        const currentIndex = this.getStageIndex(device);
        if (currentIndex >= this.stages.length - 1) return false;
        
        const nextStage = this.stages[currentIndex + 1];
        
        const updates = {
            status: nextStage,
            last_update: new Date().toISOString()
        };
        
        const success = await StateManager.updateDevice(deviceId, updates);
        
        if (success) {
            await TimelineManager.addEntry(deviceId, 
                `تم التقدم إلى مرحلة: ${this.getStageName(nextStage)}`, 
                '',
                { skipConfirm: true, silent: true }
            );
            
            Notification.success(`تم التقدم إلى مرحلة ${this.getStageName(nextStage)}`);
        }
        
        return success;
    },
    
    async regressStage(deviceId) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return false;
        
        const currentIndex = this.getStageIndex(device);
        if (currentIndex <= 0) return false;
        
        const prevStage = this.stages[currentIndex - 1];
        
        const updates = {
            status: prevStage,
            last_update: new Date().toISOString()
        };
        
        const success = await StateManager.updateDevice(deviceId, updates);
        
        if (success) {
            await TimelineManager.addEntry(deviceId, 
                `تم الرجوع إلى مرحلة: ${this.getStageName(prevStage)}`, 
                '',
                { skipConfirm: true, silent: true }
            );
            
            Notification.success(`تم الرجوع إلى مرحلة ${this.getStageName(prevStage)}`);
        }
        
        return success;
    },
    
    renderWorkflowProgress(device) {
        const currentIndex = this.getStageIndex(device);
        
        return `
            <div class="workflow-progress">
                ${this.stages.map((stage, index) => `
                    <div class="workflow-stage ${stage} ${index === currentIndex ? 'active' : ''} ${index < currentIndex ? 'completed' : ''}">
                        <div class="workflow-dot"></div>
                        <span>${this.getStageName(stage)}</span>
                    </div>
                `).join('')}
            </div>
        `;
    },
    
    renderWorkflowControls(device) {
        const canAdvance = this.canAdvance(device);
        const canRegress = this.canRegress(device);
        
        return `
            <div class="d-flex gap-2 mt-2">
                ${canRegress ? `
                    <button class="btn btn-secondary btn-sm" onclick="WorkflowManager.regressStage('${device.id}')" title="الرجوع للمرحلة السابقة">
                        <i class="fas fa-arrow-right"></i> رجوع
                    </button>
                ` : ''}
                ${canAdvance ? `
                    <button class="btn btn-primary btn-sm" onclick="WorkflowManager.advanceStage('${device.id}')" title="التقدم للمرحلة التالية">
                        <i class="fas fa-arrow-left"></i> تقدم
                    </button>
                ` : ''}
            </div>
        `;
    }
};

// ============================================
// TECHNICIAN ASSIGNMENT SYSTEM
// ============================================

const TechnicianManager = {
    getTechnicianAvatar(name) {
        if (!name) return '';
        const initial = name.charAt(0);
        return `
            <div class="technician-avatar small" title="${name}">
                ${initial}
            </div>
        `;
    },
    
    async assignTechnician(deviceId, technicianName) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return false;
        
        const updates = {
            opened_by: technicianName,
            last_update: new Date().toISOString()
        };
        
        return StateManager.updateDevice(deviceId, updates);
    },
    
    getMyDevices(technicianName) {
        return StateManager.state.devices.filter(d => 
            d.opened_by === technicianName && 
            d.status !== 'delivered' && 
            d.status !== 'rejected'
        );
    },
    
    renderTechnicianSelector(deviceId, currentTechnician) {
        const otherTechnicians = CONFIG.TECHNICIANS.filter(t => t !== currentTechnician);
        
        return `
            <select class="form-control form-control-sm" onchange="TechnicianManager.assignTechnician('${deviceId}', this.value)" style="width: auto;">
                <option value="${currentTechnician}">${currentTechnician} (الحالي)</option>
                ${otherTechnicians.map(t => `<option value="${t}">${t}</option>`).join('')}
            </select>
        `;
    }
};// ============================================
// GLOBAL SEARCH ENGINE
// ============================================

const GlobalSearch = {
    searchIndex: [],
    suggestionsVisible: false,
    selectedIndex: -1,
    
    buildIndex() {
        this.searchIndex = StateManager.state.devices.map(device => ({
            id: device.id,
            customer_name: device.customer_name || '',
            customer_phone: device.customer_phone || '',
            device_name: device.device_name || '',
            repair_number: device.repair_number || '',
            device_code: device.device_code || '',
            imei: device.imei || '',
            technician: device.opened_by || '',
            status: device.status || '',
            problem: device.problem || ''
        }));
    },
    
    search(query) {
        if (!query) return [];
        
        const q = query.toLowerCase().trim();
        const results = [];
        
        this.searchIndex.forEach(item => {
            let score = 0;
            const matches = {};
            
            if (item.customer_name.toLowerCase().includes(q)) {
                score += 10;
                matches.customer_name = this.highlightMatch(item.customer_name, q);
            }
            if (item.customer_phone.includes(q)) {
                score += 8;
                matches.customer_phone = this.highlightMatch(item.customer_phone, q);
            }
            if (item.device_name.toLowerCase().includes(q)) {
                score += 7;
                matches.device_name = this.highlightMatch(item.device_name, q);
            }
            if (item.repair_number?.toLowerCase().includes(q)) {
                score += 9;
                matches.repair_number = this.highlightMatch(item.repair_number, q);
            }
            if (item.device_code?.toLowerCase().includes(q)) {
                score += 9;
                matches.device_code = this.highlightMatch(item.device_code, q);
            }
            if (item.imei?.includes(q)) {
                score += 10;
                matches.imei = this.highlightMatch(item.imei, q);
            }
            if (item.technician?.toLowerCase().includes(q)) {
                score += 6;
                matches.technician = this.highlightMatch(item.technician, q);
            }
            if (item.status && UI.getStatusText(item.status).includes(q)) {
                score += 5;
                matches.status = this.highlightMatch(UI.getStatusText(item.status), q);
            }
            if (item.problem?.toLowerCase().includes(q)) {
                score += 4;
                matches.problem = this.highlightMatch(item.problem, q);
            }
            
            if (score > 0) {
                results.push({
                    ...item,
                    score,
                    matches
                });
            }
        });
        
        return results.sort((a, b) => b.score - a.score).slice(0, 10);
    },
    
    highlightMatch(text, query) {
        if (!text) return text;
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<span class="search-highlight">$1</span>');
    },
    
    showSuggestions(results, query) {
        const container = document.getElementById('globalSearchSuggestions');
        if (!container) return;
        
        if (results.length === 0) {
            container.innerHTML = '<div class="search-suggestion-item">لا توجد نتائج</div>';
        } else {
            container.innerHTML = results.map((result, index) => `
                <div class="search-suggestion-item ${index === this.selectedIndex ? 'highlight' : ''}" 
                     onclick="GlobalSearch.selectResult('${result.id}')"
                     onmouseover="GlobalSearch.selectedIndex = ${index}">
                    <div><strong>${result.customer_name}</strong> - ${result.device_name}</div>
                    <div class="text-small">
                        ${result.matches.customer_name ? '👤 ' + result.matches.customer_name + ' ' : ''}
                        ${result.matches.repair_number ? '🔖 ' + result.matches.repair_number + ' ' : ''}
                        ${result.matches.technician ? '👨‍🔧 ' + result.matches.technician : ''}
                    </div>
                </div>
            `).join('');
        }
        
        container.style.display = 'block';
        this.suggestionsVisible = true;
        this.selectedIndex = -1;
    },
    
    hideSuggestions() {
        const container = document.getElementById('globalSearchSuggestions');
        if (container) {
            container.style.display = 'none';
        }
        this.suggestionsVisible = false;
    },
    
    selectResult(deviceId) {
        this.hideSuggestions();
        App.showEnlargedDeviceModal(deviceId);
    },
    
    handleKeyDown(event) {
        if (!this.suggestionsVisible) return;
        
        const suggestions = document.querySelectorAll('.search-suggestion-item');
        
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            this.selectedIndex = Math.min(this.selectedIndex + 1, suggestions.length - 1);
            this.highlightSelected();
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
            this.highlightSelected();
        } else if (event.key === 'Enter' && this.selectedIndex >= 0) {
            event.preventDefault();
            suggestions[this.selectedIndex]?.click();
        }
    },
    
    highlightSelected() {
        const suggestions = document.querySelectorAll('.search-suggestion-item');
        suggestions.forEach((s, i) => {
            if (i === this.selectedIndex) {
                s.classList.add('highlight');
            } else {
                s.classList.remove('highlight');
            }
        });
    }
};

// ============================================
// ONBOARDING MANAGER - نظام الترحيب للمستخدمين الجدد
// ============================================

const OnboardingManager = {
    currentStep: 1,
    totalSteps: 5,
    completed: false,
    
    init() {
        const onboardingCompleted = localStorage.getItem('onboarding_completed');
        if (!onboardingCompleted) {
            setTimeout(() => {
                this.show();
            }, 1000);
        }
    },
    
    show() {
        const overlay = document.getElementById('onboardingOverlay');
        if (overlay) overlay.classList.add('active');
        this.currentStep = 1;
        this.updateStepHighlight();
    },
    
    hide() {
        const overlay = document.getElementById('onboardingOverlay');
        if (overlay) overlay.classList.remove('active');
    },
    
    next() {
        if (this.currentStep < this.totalSteps) {
            this.currentStep++;
            this.updateStepHighlight();
            this.showTooltip(this.currentStep);
        } else {
            this.complete();
        }
    },
    
    prev() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateStepHighlight();
            this.showTooltip(this.currentStep);
        }
    },
    
    skip() {
        this.hide();
        this.completed = true;
        localStorage.setItem('onboarding_completed', 'true');
    },
    
    complete() {
        this.hide();
        this.completed = true;
        localStorage.setItem('onboarding_completed', 'true');
        Notification.success('تهانياً! أنت الآن جاهز لاستخدام النظام');
    },
    
    updateStepHighlight() {
        for (let i = 1; i <= this.totalSteps; i++) {
            const step = document.getElementById(`onboardingStep${i}`);
            if (step) {
                if (i === this.currentStep) {
                    step.style.background = 'rgba(0, 122, 255, 0.08)';
                    step.style.border = '2px solid var(--primary)';
                } else {
                    step.style.background = '';
                    step.style.border = 'none';
                }
            }
        }
        
        const nextBtn = document.getElementById('onboardingNextBtn');
        if (nextBtn) {
            nextBtn.textContent = this.currentStep === this.totalSteps ? 'إنهاء' : 'التالي';
        }
    },
    
    showTooltip(step) {
        let targetElement;
        let tooltipText;
        
        switch(step) {
            case 1:
                targetElement = document.querySelector('[onclick="App.showPage(\'new-device\')"]');
                tooltipText = 'اضغط هنا لتسجيل جهاز جديد';
                break;
            case 2:
                targetElement = document.getElementById('customerName');
                tooltipText = 'أدخل بيانات العميل هنا';
                break;
            case 3:
                targetElement = document.querySelector('[onclick="App.showPage(\'technicians\')"]');
                tooltipText = 'هنا يمكنك تعيين فني للجهاز';
                break;
            case 4:
                targetElement = document.querySelector('.workflow-progress');
                tooltipText = 'تابع تقدم الصيانة من خلال هذه المراحل';
                break;
            case 5:
                tooltipText = 'عند الانتهاء، اضغط هنا لتسليم الجهاز';
                break;
        }
        
        if (targetElement && tooltipText) {
            this.createTooltip(targetElement, tooltipText);
        }
    },
    
    createTooltip(element, text) {
        const oldTooltip = document.querySelector('.onboarding-tooltip');
        if (oldTooltip) oldTooltip.remove();
        
        const rect = element.getBoundingClientRect();
        const tooltip = document.createElement('div');
        tooltip.className = 'onboarding-tooltip';
        tooltip.innerHTML = `<div class="onboarding-tooltip-content">${text}</div>`;
        
        tooltip.style.position = 'fixed';
        tooltip.style.top = rect.bottom + 10 + 'px';
        tooltip.style.left = rect.left + 'px';
        
        document.body.appendChild(tooltip);
        
        setTimeout(() => {
            if (tooltip) tooltip.remove();
        }, 3000);
    }
};

// ============================================
// SMART ALERTS SYSTEM
// ============================================

const SmartAlerts = {
    checkAlerts() {
        const devices = StateManager.state.devices;
        const alerts = [];
        
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        devices.forEach(device => {
            if (device.status !== 'delivered' && device.status !== 'rejected') {
                const createdDate = new Date(device.date_created);
                if (createdDate < sevenDaysAgo) {
                    alerts.push({
                        type: 'stuck',
                        device,
                        message: `الجهاز ${device.device_name} للعميل ${device.customer_name} متأخر أكثر من 7 أيام`
                    });
                }
            }
            
            if (!device.opened_by || device.opened_by === '') {
                alerts.push({
                    type: 'unassigned',
                    device,
                    message: `الجهاز ${device.device_name} للعميل ${device.customer_name} بدون فني`
                });
            }
            
            if (device.status === 'ready') {
                alerts.push({
                    type: 'ready',
                    device,
                    message: `الجهاز ${device.device_name} للعميل ${device.customer_name} جاهز للتسليم`
                });
            }
        });
        
        this.updateAlertBadge(alerts.length);
        return alerts;
    },
    
    updateAlertBadge(count) {
        const badge = document.getElementById('alertBadge');
        if (badge) {
            if (count > 0) {
                badge.setAttribute('data-count', count);
                badge.style.display = 'inline-block';
            } else {
                badge.style.display = 'none';
            }
        }
    },
    
    showAlerts() {
        const alerts = this.checkAlerts();
        const modalBody = document.getElementById('alertsModalBody');
        
        if (alerts.length === 0) {
            modalBody.innerHTML = '<p class="text-small">لا توجد تنبيهات جديدة</p>';
        } else {
            modalBody.innerHTML = alerts.map(alert => `
                <div class="alert-warning" onclick="App.showEnlargedDeviceModal('${alert.device.id}')" style="cursor: pointer;">
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem;">
                        <i class="fas fa-exclamation-triangle" style="color: var(--warning);"></i>
                        <strong>${alert.type === 'stuck' ? 'جهاز متأخر' : alert.type === 'unassigned' ? 'بدون فني' : 'جاهز للتسليم'}</strong>
                    </div>
                    <div>${alert.message}</div>
                    <div class="text-small mt-1">${UI.formatDate(alert.device.date_created)}</div>
                </div>
            `).join('');
        }
        
        UI.openModal('alertsModal');
    },
    
    highlightStuckDevices() {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        document.querySelectorAll('.device-card').forEach(card => {
            const deviceId = card.getAttribute('data-device-id');
            if (deviceId) {
                const device = StateManager.state.devices.find(d => d.id === deviceId);
                if (device && device.status !== 'delivered' && device.status !== 'rejected') {
                    const createdDate = new Date(device.date_created);
                    if (createdDate < sevenDaysAgo) {
                        card.classList.add('alert-highlight');
                    } else {
                        card.classList.remove('alert-highlight');
                    }
                }
            }
        });
    }
};

// ============================================
// KANBAN BOARD MANAGER
// ============================================

const KanbanManager = {
    currentBoard: null,
    draggedItem: null,
    
    renderBoard() {
        const devices = StateManager.state.devices;
        const stages = WorkflowManager.stages;
        
        let html = '<div class="kanban-board">';
        
        stages.forEach(stage => {
            const stageDevices = devices.filter(d => d.status === stage);
            
            html += `
                <div class="kanban-column" data-stage="${stage}">
                    <div class="kanban-column-header">
                        <span class="kanban-column-title">${WorkflowManager.getStageName(stage)}</span>
                        <span class="kanban-column-count">${stageDevices.length}</span>
                    </div>
                    <div class="kanban-items" ondrop="KanbanManager.drop(event)" ondragover="event.preventDefault()">
                        ${stageDevices.map(device => `
                            <div class="kanban-item" draggable="true" ondragstart="KanbanManager.drag(event)" data-device-id="${device.id}">
                                <div class="kanban-item-header">
                                    <span class="kanban-item-title">${device.customer_name}</span>
                                    <span class="badge badge-${UI.getStatusBadgeClass(device.status)}">${UI.getStatusText(device.status)}</span>
                                </div>
                                <div class="kanban-item-subtitle">
                                    ${device.device_name} - ${device.repair_number || device.device_code}
                                </div>
                                <div class="d-flex justify-between items-center mt-1">
                                    <div>${TechnicianManager.getTechnicianAvatar(device.opened_by)}</div>
                                    <div class="text-small">${UI.formatDate(device.date_created).split(' ')[0]}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        
        return html;
    },
    
    drag(event) {
        this.draggedItem = event.target.closest('.kanban-item');
        if (this.draggedItem) {
            event.dataTransfer.setData('text/plain', this.draggedItem.dataset.deviceId);
            this.draggedItem.classList.add('dragging');
        }
    },
    
    async drop(event) {
        event.preventDefault();
        const column = event.target.closest('.kanban-column');
        if (!column) return;
        
        const deviceId = event.dataTransfer.getData('text/plain');
        const newStage = column.dataset.stage;
        
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        if (this.draggedItem) {
            this.draggedItem.classList.remove('dragging');
            this.draggedItem = null;
        }
        
        await StateManager.updateDevice(deviceId, { status: newStage });
        App.renderKanbanPage();
    }
};// ============================================
// AI KEY MANAGER - نظام تدوير المفاتيح المتقدم
// ============================================

const AIKeyManager = {
    keys: [],
    currentIndex: 0,
    lastErrorTime: null,
    consecutiveErrors: 0,
    maxConsecutiveErrors: 3,
    cooldownPeriod: 60000,

    init() {
        this.keys = CONFIG.ALL_AI_KEYS.map(k => ({
            ...k,
            enabled: true,
            usage: 0,
            lastError: null
        }));
        this.loadState();
    },

    loadState() {
        try {
            const saved = localStorage.getItem('ai_key_manager');
            if (saved) {
                const state = JSON.parse(saved);
                if (state.currentIndex !== undefined) this.currentIndex = state.currentIndex;
                if (state.keys) {
                    this.keys = this.keys.map((newKey, index) => {
                        const oldKey = state.keys.find(k => k.key === newKey.key);
                        return oldKey ? { ...newKey, enabled: oldKey.enabled, usage: oldKey.usage } : newKey;
                    });
                }
            }
        } catch (e) {
            console.warn('Failed to load AI key state', e);
        }
    },

    saveState() {
        try {
            localStorage.setItem('ai_key_manager', JSON.stringify({
                currentIndex: this.currentIndex,
                keys: this.keys.map(k => ({ key: k.key, enabled: k.enabled, usage: k.usage }))
            }));
        } catch (e) {
            console.warn('Failed to save AI key state', e);
        }
    },

    getNextAvailableKey() {
        const now = Date.now();

        if (this.lastErrorTime && (now - this.lastErrorTime) < this.cooldownPeriod && this.consecutiveErrors >= this.maxConsecutiveErrors) {
            console.log('⏳ AI keys in cooldown period');
            return null;
        }

        const startIndex = this.currentIndex;
        let attempts = 0;

        while (attempts < this.keys.length) {
            const key = this.keys[this.currentIndex];
            
            if (key.enabled) {
                return key;
            }

            this.currentIndex = (this.currentIndex + 1) % this.keys.length;
            attempts++;
        }

        if (this.keys.every(k => !k.enabled)) {
            console.log('🔄 All keys disabled, resetting cycle');
            this.resetCycle();
            return this.keys[0];
        }

        return null;
    },

    async executeRequest(prompt, context = {}) {
        let lastError = null;
        const maxRetries = this.keys.length;

        for (let attempt = 0; attempt < maxRetries; attempt++) {
            const apiKey = this.getNextAvailableKey();
            
            if (!apiKey) {
                console.log('⚠️ No available API keys');
                await this.delay(5000);
                continue;
            }

            try {
                let response;
                
                if (apiKey.provider === 'cohere') {
                    response = await this.callCohere(apiKey, prompt);
                } else {
                    throw new Error(`Unknown provider: ${apiKey.provider}`);
                }

                apiKey.usage++;
                this.consecutiveErrors = 0;
                this.lastErrorTime = null;
                this.saveState();
                
                return response;

            } catch (error) {
                console.error(`❌ Key ${apiKey.provider} failed:`, error.message);
                
                lastError = error;
                apiKey.usage++;
                apiKey.lastError = Date.now();

                const errorMsg = error.message.toLowerCase();
                const shouldDisable = 
                    errorMsg.includes('quota') ||
                    errorMsg.includes('rate limit') ||
                    errorMsg.includes('429') ||
                    errorMsg.includes('limit reached') ||
                    errorMsg.includes('exhausted');

                if (shouldDisable) {
                    console.log(`🔴 Disabling key ${apiKey.key.substring(0, 10)}...`);
                    apiKey.enabled = false;
                }

                this.consecutiveErrors++;
                this.lastErrorTime = Date.now();
                
                this.currentIndex = (this.currentIndex + 1) % this.keys.length;
                this.saveState();

                await this.delay(1000);
            }
        }

        throw new Error('جميع مفاتيح API غير متاحة حالياً. يرجى المحاولة لاحقاً.');
    },

    async callCohere(apiKey, prompt) {
        const response = await fetch('https://api.cohere.ai/v1/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey.key}`
            },
            body: JSON.stringify({
                model: apiKey.model,
                message: prompt,
                temperature: 0.7
            })
        });

        if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || `HTTP ${response.status}`);
        }

        const data = await response.json();
        return data.text || '';
    },

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    resetCycle() {
        this.keys.forEach(key => {
            key.enabled = true;
            key.usage = 0;
            key.lastError = null;
        });
        this.currentIndex = 0;
        this.consecutiveErrors = 0;
        this.lastErrorTime = null;
        this.saveState();
    },

    getStats() {
        return {
            total: this.keys.length,
            enabled: this.keys.filter(k => k.enabled).length,
            disabled: this.keys.filter(k => !k.enabled).length,
            currentIndex: this.currentIndex,
            consecutiveErrors: this.consecutiveErrors
        };
    },
    
    toggleKey(index) {
        if (index >= 0 && index < this.keys.length) {
            this.keys[index].enabled = !this.keys[index].enabled;
            this.saveState();
            if (App.renderAIConfigPage) App.renderAIConfigPage();
        }
    }
};

// ============================================
// ALION AI ASSISTANT - المساعد الذكي الجديد
// ============================================

const AlionAssistant = {
    async sendMessage() {
        const input = document.getElementById('alionInput');
        const message = input.value.trim();
        const sendBtn = document.getElementById('alionSendBtn');
        
        if (!message) return;
        
        this.addMessage(message, 'user');
        input.value = '';
        
        sendBtn.disabled = true;
        this.showTypingIndicator();
        
        try {
            const response = await this.getAlionResponse(message);
            this.removeTypingIndicator();
            this.addMessage(response, 'assistant');
        } catch (error) {
            console.error('Alion Error:', error);
            this.removeTypingIndicator();
            this.addMessage('عذراً، حدث خطأ في الاتصال. جاري التبديل إلى مزود آخر...', 'assistant');
        } finally {
            sendBtn.disabled = false;
        }
    },
    
    addMessage(text, sender) {
        const container = document.getElementById('alionMessages');
        if (!container) return;
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `alion-message ${sender}`;
        
        const formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
        
        messageDiv.innerHTML = formattedText;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'alion-message-time';
        timeDiv.textContent = 'الآن';
        
        messageDiv.appendChild(timeDiv);
        container.appendChild(messageDiv);
        
        container.scrollTop = container.scrollHeight;
    },
    
    showTypingIndicator() {
        const container = document.getElementById('alionMessages');
        if (!container) return;
        
        const indicator = document.createElement('div');
        indicator.className = 'alion-typing';
        indicator.id = 'alionTypingIndicator';
        
        indicator.innerHTML = `<span></span><span></span><span></span>`;
        
        container.appendChild(indicator);
        container.scrollTop = container.scrollHeight;
    },
    
    removeTypingIndicator() {
        const indicator = document.getElementById('alionTypingIndicator');
        if (indicator) indicator.remove();
    },
    
    async getAlionResponse(query) {
        const state = StateManager.getState();
        
        const totalDevices = state.devices.length;
        const devicesInProgress = state.devices.filter(d => d.status === 'in_progress' || d.status === 'received' || d.status === 'diagnosing' || d.status === 'repairing' || d.status === 'testing').length;
        const devicesDelivered = state.devices.filter(d => d.status === 'delivered').length;
        const devicesRejected = state.devices.filter(d => d.status === 'rejected').length;
        
        const today = new Date().toDateString();
        const devicesToday = state.devices.filter(d => new Date(d.date_created).toDateString() === today).length;
        const deliveredToday = state.devices.filter(d => d.status === 'delivered' && new Date(d.last_update).toDateString() === today).length;
        
        const totalProfit = state.devices.reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0);
        const monthlyProfit = state.devices
            .filter(d => {
                const date = new Date(d.last_update || d.date_created);
                const now = new Date();
                return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear() && d.status === 'delivered';
            })
            .reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0);
        
        const problemCount = {};
        state.devices.forEach(d => {
            if (d.problem) {
                const prob = d.problem.substring(0, 30);
                problemCount[prob] = (problemCount[prob] || 0) + 1;
            }
        });
        const topProblems = Object.entries(problemCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([problem, count]) => `- ${problem}: ${count} مرة`)
            .join('\n');
        
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const delayedDevices = state.devices.filter(d => 
            (d.status === 'in_progress' || d.status === 'received' || d.status === 'diagnosing' || d.status === 'repairing' || d.status === 'testing') && 
            new Date(d.date_created) < sevenDaysAgo
        ).length;
        
        const technicianStats = state.technicians.map(t => 
            `- ${t.name}: ${t.inProgress} جاري, ${t.finished} منتهي, أرباح ${t.profit} جنيه`
        ).join('\n');
        
        const uniqueCustomers = new Set(state.devices.map(d => d.customer_name)).size;
        
        const allDevicesList = state.devices.map(d => 
            `- جهاز ${d.device_name || 'غير محدد'} للعميل ${d.customer_name || 'غير محدد'} (${UI.getStatusText(d.status)})`
        ).join('\n');
        
        const fullContext = `
أنت Alion، مساعد ذكي متخصص في إدارة مركز صيانة الأجهزة الإلكترونية. لديك صلاحية قراءة كاملة لبيانات النظام.

بيانات النظام الكاملة:

إحصائيات عامة:
- إجمالي الأجهزة المسجلة: ${totalDevices}
- الأجهزة قيد الصيانة حالياً: ${devicesInProgress}
- الأجهزة التي تم تسليمها: ${devicesDelivered}
- الأجهزة المرفوضة: ${devicesRejected}

إحصائيات اليوم:
- أجهزة جديدة اليوم: ${devicesToday}
- تم تسليمها اليوم: ${deliveredToday}

الإيرادات:
- إجمالي الأرباح: ${totalProfit} جنيه
- أرباح هذا الشهر: ${monthlyProfit} جنيه

الأجهزة المتأخرة (أكثر من 7 أيام):
- عدد الأجهزة المتأخرة: ${delayedDevices}

أكثر الأعطال شيوعاً:
${topProblems || '- لا توجد بيانات كافية'}

أداء الفنيين:
${technicianStats || '- لا يوجد فنيين'}

العملاء:
- عدد العملاء الفريدين: ${uniqueCustomers}

جميع الأجهزة المسجلة:
${allDevicesList || '- لا توجد أجهزة مسجلة'}

السؤال: "${query}"

المطلوب:
1. أجب بدقة ووضوح باللغة العربية.
2. استخدم الأرقام والإحصائيات المقدمة أعلاه فقط.
3. قدم تحليلاً مفيداً ومفصلاً.
4. إذا طلب المستخدم تقريراً، قم بتنسيقه بشكل احترافي.
5. إذا طلب المستخدم اقتراحات أو نصائح إدارية، قدمها بناءً على البيانات.
6. إذا طلب المستخدم معلومات غير متوفرة، أخبره أنك لا تملك هذه المعلومة.
7. إذا طلب المستخدم تنفيذ إجراء يتطلب تعديل قاعدة البيانات، أخبره أن هذا يتطلب تدخلاً يدوياً ولا يمكنك تنفيذه تلقائياً لضمان أمان البيانات.

الإجابة:
`;
        
        try {
            const response = await AIKeyManager.executeRequest(fullContext);
            return response;
        } catch (error) {
            console.error('AI Manager Error:', error);
            throw error;
        }
    }
};

// ============================================
// CHATBOT - مساعد ذكي محسن
// ============================================

const Chatbot = {
    async sendMessage() {
        const input = document.getElementById('chatbotInput');
        const message = input.value.trim();
        const sendBtn = document.getElementById('chatbotSendBtn');
        
        if (!message) return;
        
        this.addMessage(message, 'user');
        input.value = '';
        
        sendBtn.disabled = true;
        this.showTypingIndicator();
        
        try {
            const response = await this.getAIResponse(message);
            this.removeTypingIndicator();
            this.addMessage(response, 'bot');
        } catch (error) {
            console.error('Chatbot Error:', error);
            this.removeTypingIndicator();
            this.addMessage('عذراً، حدث خطأ في الاتصال. جاري التبديل إلى مزود آخر...', 'bot');
        } finally {
            sendBtn.disabled = false;
        }
    },
    
    addMessage(text, sender) {
        const messagesContainer = document.getElementById('chatbotMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const formattedText = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>');
        
        contentDiv.innerHTML = formattedText;
        
        const timeDiv = document.createElement('div');
        timeDiv.className = 'message-time';
        timeDiv.textContent = 'الآن';
        
        messageDiv.appendChild(contentDiv);
        messageDiv.appendChild(timeDiv);
        messagesContainer.appendChild(messageDiv);
        
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    },
    
    showTypingIndicator() {
        const messagesContainer = document.getElementById('chatbotMessages');
        const indicator = document.createElement('div');
        indicator.className = 'message bot typing-indicator-container';
        indicator.id = 'typingIndicator';
        
        indicator.innerHTML = `
            <div class="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
        
        messagesContainer.appendChild(indicator);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    },
    
    removeTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    },
    
    async getAIResponse(query) {
        const state = StateManager.getState();
        const stats = this.calculateStats(state.devices);
        const topProblems = this.getTopProblems(state.devices, 10);
        
        const context = {
            summary: {
                total_devices: state.devices.length,
                in_progress: state.devices.filter(d => d.status === 'in_progress' || d.status === 'received' || d.status === 'diagnosing' || d.status === 'repairing' || d.status === 'testing').length,
                delivered: state.devices.filter(d => d.status === 'delivered').length,
                total_profit: stats.totalProfit,
                today_new: stats.newToday,
                monthly_profit: stats.monthlyProfit
            },
            technicians: state.technicians.map(t => ({
                name: t.name,
                in_progress: t.inProgress,
                finished: t.finished,
                profit: t.profit
            })),
            recent_devices: state.devices.slice(0, 10).map(d => ({
                customer: d.customer_name,
                device: d.device_name,
                problem: d.problem,
                status: d.status,
                technician: d.opened_by
            })),
            common_problems: topProblems
        };
        
        const prompt = `
أنت مساعد ذكي متخصص في صيانة الأجهزة الإلكترونية (هواتف، تابلت، لابتوب). لديك هذه البيانات عن مركز الصيانة:

${JSON.stringify(context, null, 2)}

السؤال: "${query}"

المطلوب:
1. أجب بدقة ووضوح باللغة العربية الفصحى.
2. استخدم الأرقام والإحصائيات من البيانات.
3. قسّم إجابتك إلى فقرات منظمة.
4. استخدم عناوين فرعية عند الحاجة.
5. إذا كان السؤال عن تشخيص مشكلة فنية، قدم:
   - الأسباب المحتملة
   - القطع المقترح تغييرها
   - خطوات الإصلاح
6. إذا كان السؤال إدارياً، قدم تحليلاً مفيداً.
7. لديك الصلاحية في الدخول الي بيانات الاجهزة و العملاء و ارقام الهاتف و انواع الاجهزه
8. يجب انت تجيب علي كل الاساله
9. يجب انت تعرف ان الذي صنعك اسمه علي خالد علي حداد و هوا مبرمج و مهندس برمجيات مصري و هوا اول من ابتكر دمج الذكاء الاصتناعي بسيتسم الصيانة

الإجابة:
`;
        
        try {
            const response = await AIKeyManager.executeRequest(prompt);
            return response;
        } catch (error) {
            console.error('AI Manager Error:', error);
            throw error;
        }
    },
    
    calculateStats(devices) {
        const today = new Date().toDateString();
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        
        return {
            total: devices.length,
            newToday: devices.filter(d => new Date(d.date_created).toDateString() === today).length,
            inProgress: devices.filter(d => d.status === 'in_progress' || d.status === 'received' || d.status === 'diagnosing' || d.status === 'repairing' || d.status === 'testing').length,
            delivered: devices.filter(d => d.status === 'delivered').length,
            totalProfit: devices.reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0),
            monthlyProfit: devices
                .filter(d => new Date(d.date_created) >= monthStart && d.status === 'delivered')
                .reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0)
        };
    },
    
    getTopProblems(devices, limit = 5) {
        const problemCount = {};
        devices.forEach(device => {
            const problem = device.problem;
            if (problem) {
                problemCount[problem] = (problemCount[problem] || 0) + 1;
            }
        });
        
        return Object.entries(problemCount)
            .map(([problem, count]) => ({ problem, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, limit);
    }
};// ============================================
// APP - التطبيق الرئيسي
// ============================================

const App = {
    async init() {
        if (!CONFIG.APPS_SCRIPT_URL || CONFIG.APPS_SCRIPT_URL === 'https://script.google.com/macros/s/AKfycbxYOUR_DEPLOYMENT_ID/exec') {
            Notification.warning('الرجاء إدخال رابط Google Apps Script الصحيح في ملف config.js');
        }
        
        SessionManager.updateDisplay();
        UI.checkTheme();
        
        AIKeyManager.init();
        
        await StateManager.loadDevices();
        
        this.showPage('dashboard');
        
        this.startSmartSync();
        this.setupKeyboardShortcuts();
        
        StateManager.subscribe(() => {
            if (!StateManager.state.isEditing) {
                this.refreshCurrentPage();
            }
            SmartAlerts.checkAlerts();
        });
        
        OnboardingManager.init();
    },
    
    startSmartSync() {
        setInterval(async () => {
            if (!StateManager.state.isEditing) {
                await StateManager.loadDevices();
                SmartAlerts.checkAlerts();
            }
        }, CONFIG.AUTO_REFRESH_INTERVAL);
    },
    
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'n') {
                e.preventDefault();
                this.showPage('new-device');
            }
            
            if (e.ctrlKey && e.key === 'f') {
                e.preventDefault();
                const searchInput = document.getElementById('globalSearchInput');
                if (searchInput) searchInput.focus();
            }
            
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal.active').forEach(modal => {
                    UI.closeModal(modal.id);
                });
                GlobalSearch.hideSuggestions();
            }
            
            GlobalSearch.handleKeyDown(e);
        });
    },
    
    refreshCurrentPage() {
        const page = StateManager.state.currentPage;
        
        if (page === 'alion') return;
        if (page === 'devices') this.renderDevicesPage();
        else if (page === 'dashboard') this.renderDashboardPage();
        else if (page === 'technicians') this.renderTechniciansPage();
        else if (page === 'profits') this.renderProfitsPage();
        else if (page === 'alion') this.renderAlionPage();
        else if (page === 'kanban') this.renderKanbanPage();
        else if (page === 'ai-config') this.renderAIConfigPage();
    },
    
    showPage(page) {
        StateManager.state.currentPage = page;
        
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('onclick')?.includes(page)) {
                link.classList.add('active');
            }
        });
        
        const titles = {
            dashboard: 'لوحة التحكم',
            devices: 'الأجهزة',
            'new-device': 'تسجيل جهاز جديد',
            technicians: 'الفنيين',
            profits: 'الأرباح',
            alion: 'Alion - المساعد الذكي',
            settings: 'الإعدادات',
            kanban: 'لوحة كانبان',
            'ai-config': 'إعدادات الذكاء الاصطناعي'
        };
        document.getElementById('pageTitle').textContent = titles[page] || 'AK Ultra Pro';
        
        const container = document.getElementById('pageContainer');
        container.innerHTML = '<div class="skeleton" style="height: 200px;"></div><div class="skeleton" style="height: 300px; margin-top: 1rem;"></div>';
        
        setTimeout(() => {
            switch(page) {
                case 'dashboard':
                    this.renderDashboardPage();
                    break;
                case 'devices':
                    this.renderDevicesPage();
                    break;
                case 'new-device':
                    this.renderNewDevicePage();
                    break;
                case 'technicians':
                    this.renderTechniciansPage();
                    break;
                case 'profits':
                    this.renderProfitsPage();
                    break;
                case 'alion':
                    this.renderAlionPage();
                    break;
                case 'kanban':
                    this.renderKanbanPage();
                    break;
                case 'ai-config':
                    this.renderAIConfigPage();
                    break;
                default:
                    this.renderUnderConstruction();
            }
        }, 300);
    },
    
    renderDashboardPage() {
        const state = StateManager.getState();
        const devices = state.devices;
        const technicians = state.technicians;
        
        const today = new Date().toDateString();
        const todayDevices = devices.filter(d => {
            const deviceDate = new Date(d.date_created).toDateString();
            return deviceDate === today;
        });
        
        const stats = Chatbot.calculateStats(devices);
        
        let html = `
            <div class="dashboard-grid">
                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">إجمالي الأجهزة</span>
                        <div class="stat-icon"><i class="fas fa-mobile-alt"></i></div>
                    </div>
                    <div class="stat-value">${stats.total}</div>
                    <div class="text-small">+${stats.newToday} اليوم</div>
                </div>
                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">قيد الصيانة</span>
                        <div class="stat-icon"><i class="fas fa-tools"></i></div>
                    </div>
                    <div class="stat-value">${stats.inProgress}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">منتهية</span>
                        <div class="stat-icon"><i class="fas fa-check-circle"></i></div>
                    </div>
                    <div class="stat-value">${stats.delivered}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">إجمالي الأرباح</span>
                        <div class="stat-icon"><i class="fas fa-money-bill-wave"></i></div>
                    </div>
                    <div class="stat-value">${stats.totalProfit} جنيه</div>
                    <div class="text-small">${stats.monthlyProfit} هذا الشهر</div>
                </div>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">أحدث الأجهزة المستلمة</h3>
                    <button class="btn btn-secondary btn-sm" onclick="App.showPage('devices')">عرض الكل</button>
                </div>
                <div class="devices-slider" id="todayDevicesSlider">
                    ${todayDevices.length ? todayDevices.slice(0, 5).map(device => `
                        <div class="device-card" onclick="App.showEnlargedDeviceModal('${device.id}')" data-device-id="${device.id}">
                            <span class="badge badge-${UI.getStatusBadgeClass(device.status)}">${UI.getStatusText(device.status)}</span>
                            <h4>${device.customer_name}</h4>
                            <p><i class="fas fa-mobile-alt"></i> ${device.device_name}</p>
                            <p><i class="fas fa-tag"></i> ${device.repair_number || device.device_code}</p>
                            <div class="device-technician">
                                ${TechnicianManager.getTechnicianAvatar(device.opened_by)}
                                <span>${device.opened_by || 'غير محدد'}</span>
                            </div>
                            ${WorkflowManager.renderWorkflowProgress(device)}
                            <p class="text-small"><i class="fas fa-exclamation-circle"></i> ${(device.problem || '').substring(0, 50)}${(device.problem || '').length > 50 ? '...' : ''}</p>
                            <div class="device-meta">
                                <span>${UI.formatDate(device.date_created)}</span>
                                <div class="d-flex gap-1" onclick="event.stopPropagation()">
                                    <button class="btn btn-secondary btn-icon btn-sm" onclick="App.editDevice('${device.id}')" title="تعديل">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    ${device.status !== 'delivered' && device.status !== 'rejected' ? `
                                        <button class="btn btn-success btn-icon btn-sm" onclick="App.showDeliverModal('${device.id}')" title="تسليم">
                                            <i class="fas fa-check"></i>
                                        </button>
                                    ` : ''}
                                    ${device.status !== 'delivered' && device.status !== 'rejected' ? `
                                        <button class="btn btn-danger btn-icon btn-sm" onclick="App.handleRejectDeviceFromCard('${device.id}')" title="رفض الجهاز">
                                            <i class="fas fa-ban"></i>
                                        </button>
                                    ` : ''}
                                    ${device.status === 'in_progress' || device.status === 'repairing' ? `
                                        <button class="btn btn-primary btn-icon btn-sm" onclick="App.showTransferModal('${device.id}')" title="تحويل لفني آخر">
                                            <i class="fas fa-user-friends"></i>
                                        </button>
                                    ` : ''}
                                    <button class="btn btn-warning btn-icon btn-sm" onclick="App.showSolutionModal('${device.id}')" title="تسجيل حل">
                                        <i class="fas fa-wrench"></i>
                                    </button>
                                    <button class="btn btn-info btn-icon btn-sm" onclick="App.showTimelineModal('${device.id}')" title="سجل الصيانة">
                                        <i class="fas fa-history"></i>
                                    </button>
                                    <button class="btn btn-primary btn-icon btn-sm" onclick="App.openDevicePage('${device.id}')" title="عرض الجهاز">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="btn btn-dark btn-icon btn-sm" onclick="App.showQRModal('${device.id}')" title="QR Code">
                                        <i class="fas fa-qrcode"></i>
                                    </button>
                                </div>
                            </div>
                            ${WorkflowManager.renderWorkflowControls(device)}
                        </div>
                    `).join('') : '<p class="text-small">لا توجد أجهزة جديدة اليوم</p>'}
                </div>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">الفنيين - أداء اليوم</h3>
                </div>
                <div class="technicians-grid">
                    ${technicians.map(tech => `
                        <div class="technician-card" onclick="App.showTechnicianDetails('${tech.id}')">
                            <h3>${tech.name}</h3>
                            <div class="technician-stats">
                                <div><i class="fas fa-box"></i> الإجمالي: ${tech.total}</div>
                                <div><i class="fas fa-cog"></i> قيد العمل: ${tech.inProgress}</div>
                                <div><i class="fas fa-check"></i> منتهي: ${tech.finished}</div>
                                <div><i class="fas fa-coins"></i> الأرباح: ${tech.profit} جنيه</div>
                                <div class="progress-bar mt-2">
                                    <div class="progress-fill" style="width: ${tech.finished && tech.total ? (tech.finished / tech.total * 100) : 0}%"></div>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
        
        setTimeout(() => {
            SmartAlerts.highlightStuckDevices();
        }, 500);
    },
    
    renderDevicesPage() {
        const state = StateManager.getState();
        let devices = [...state.devices];
        
        if (state.filters.searchQuery) {
            devices = SearchEngine.search(devices, state.filters.searchQuery);
        }
        devices = SearchEngine.filter(devices, state.filters);
        devices = SearchEngine.sort(devices, `${state.sort.field}-${state.sort.order}`);
        
        let html = `
            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">الأجهزة</h3>
                    <button class="btn btn-primary" onclick="App.showPage('new-device')">
                        <i class="fas fa-plus"></i> جهاز جديد
                    </button>
                </div>

                <div class="filters-bar">
                    <div class="filter-group">
                        <button class="filter-btn ${state.filters.status === 'all' ? 'active' : ''}" onclick="App.setFilter('status', 'all')">الكل</button>
                        <button class="filter-btn ${state.filters.status === 'received' ? 'active' : ''}" onclick="App.setFilter('status', 'received')">مستلم</button>
                        <button class="filter-btn ${state.filters.status === 'diagnosing' ? 'active' : ''}" onclick="App.setFilter('status', 'diagnosing')">تشخيص</button>
                        <button class="filter-btn ${state.filters.status === 'repairing' ? 'active' : ''}" onclick="App.setFilter('status', 'repairing')">إصلاح</button>
                        <button class="filter-btn ${state.filters.status === 'testing' ? 'active' : ''}" onclick="App.setFilter('status', 'testing')">اختبار</button>
                        <button class="filter-btn ${state.filters.status === 'ready' ? 'active' : ''}" onclick="App.setFilter('status', 'ready')">جاهز</button>
                        <button class="filter-btn ${state.filters.status === 'delivered' ? 'active' : ''}" onclick="App.setFilter('status', 'delivered')">تم التسليم</button>
                        <button class="filter-btn ${state.filters.status === 'rejected' ? 'active' : ''}" onclick="App.setFilter('status', 'rejected')">مرفوض</button>
                    </div>

                    <select class="form-control" style="width: auto;" onchange="App.setFilter('technician', this.value)">
                        <option value="all">جميع الفنيين</option>
                        ${state.technicians.map(t => `<option value="${t.name}" ${state.filters.technician === t.name ? 'selected' : ''}>${t.name}</option>`).join('')}
                    </select>

                    <input type="date" class="form-control" style="width: auto;" value="${state.filters.dateFrom}" onchange="App.setFilter('dateFrom', this.value)" placeholder="من تاريخ">
                    <input type="date" class="form-control" style="width: auto;" value="${state.filters.dateTo}" onchange="App.setFilter('dateTo', this.value)" placeholder="إلى تاريخ">

                    <select class="form-control" style="width: auto;" onchange="App.setSort(this.value)">
                        <option value="date_created-desc" ${state.sort.field === 'date_created' && state.sort.order === 'desc' ? 'selected' : ''}>الأحدث أولاً</option>
                        <option value="date_created-asc" ${state.sort.field === 'date_created' && state.sort.order === 'asc' ? 'selected' : ''}>الأقدم أولاً</option>
                        <option value="customer_name-asc" ${state.sort.field === 'customer_name' && state.sort.order === 'asc' ? 'selected' : ''}>العميل (أ - ي)</option>
                        <option value="customer_name-desc" ${state.sort.field === 'customer_name' && state.sort.order === 'desc' ? 'selected' : ''}>العميل (ي - أ)</option>
                        <option value="price-desc" ${state.sort.field === 'price' && state.sort.order === 'desc' ? 'selected' : ''}>الأعلى سعراً</option>
                        <option value="price-asc" ${state.sort.field === 'price' && state.sort.order === 'asc' ? 'selected' : ''}>الأقل سعراً</option>
                    </select>

                    <button class="btn btn-secondary btn-sm" onclick="App.resetFilters()">
                        <i class="fas fa-undo"></i> إعادة تعيين
                    </button>
                </div>

                <div class="d-flex justify-between items-center mb-3">
                    <span class="text-small">إجمالي النتائج: ${devices.length}</span>
                    <button class="btn btn-secondary btn-sm" onclick="StateManager.loadDevices()">
                        <i class="fas fa-sync-alt"></i> تحديث
                    </button>
                </div>

                <div class="devices-grid">
                    ${devices.length ? devices.map(device => `
                        <div class="device-card" onclick="App.showEnlargedDeviceModal('${device.id}')" data-device-id="${device.id}">
                            <span class="badge badge-${UI.getStatusBadgeClass(device.status)}">${UI.getStatusText(device.status)}</span>
                            <h4>${device.customer_name}</h4>
                            <p><i class="fas fa-mobile-alt"></i> ${device.device_name}</p>
                            <p><i class="fas fa-tag"></i> ${device.repair_number || device.device_code}</p>
                            <p><i class="fas fa-phone"></i> ${device.customer_phone}</p>
                            <div class="device-technician">
                                ${TechnicianManager.getTechnicianAvatar(device.opened_by)}
                                <span>${device.opened_by || 'غير محدد'}</span>
                            </div>
                            ${WorkflowManager.renderWorkflowProgress(device)}
                            <p class="text-small"><i class="fas fa-exclamation-circle"></i> ${(device.problem || '').substring(0, 50)}${(device.problem || '').length > 50 ? '...' : ''}</p>
                            ${device.price ? `<p class="text-small"><i class="fas fa-coins"></i> ${device.price} جنيه</p>` : ''}
                            
                            <div class="device-meta">
                                <span>${UI.formatDate(device.date_created)}</span>
                                <div class="d-flex gap-1" onclick="event.stopPropagation()">
                                    <button class="btn btn-secondary btn-icon btn-sm" onclick="App.editDevice('${device.id}')" title="تعديل">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    ${device.status !== 'delivered' && device.status !== 'rejected' ? `
                                        <button class="btn btn-success btn-icon btn-sm" onclick="App.showDeliverModal('${device.id}')" title="تسليم">
                                            <i class="fas fa-check"></i>
                                        </button>
                                    ` : ''}
                                    ${device.status !== 'delivered' && device.status !== 'rejected' ? `
                                        <button class="btn btn-danger btn-icon btn-sm" onclick="App.handleRejectDeviceFromCard('${device.id}')" title="رفض الجهاز">
                                            <i class="fas fa-ban"></i>
                                        </button>
                                    ` : ''}
                                    ${device.status === 'in_progress' || device.status === 'repairing' ? `
                                        <button class="btn btn-primary btn-icon btn-sm" onclick="App.showTransferModal('${device.id}')" title="تحويل لفني آخر">
                                            <i class="fas fa-user-friends"></i>
                                        </button>
                                    ` : ''}
                                    <button class="btn btn-warning btn-icon btn-sm" onclick="App.showSolutionModal('${device.id}')" title="تسجيل حل">
                                        <i class="fas fa-wrench"></i>
                                    </button>
                                    <button class="btn btn-info btn-icon btn-sm" onclick="App.showTimelineModal('${device.id}')" title="سجل الصيانة">
                                        <i class="fas fa-history"></i>
                                    </button>
                                    <button class="btn btn-primary btn-icon btn-sm" onclick="App.openDevicePage('${device.id}')" title="عرض الجهاز">
                                        <i class="fas fa-eye"></i>
                                    </button>
                                    <button class="btn btn-dark btn-icon btn-sm" onclick="App.showQRModal('${device.id}')" title="QR Code">
                                        <i class="fas fa-qrcode"></i>
                                    </button>
                                </div>
                            </div>
                            ${WorkflowManager.renderWorkflowControls(device)}
                        </div>
                    `).join('') : `
                        <div class="section-card" style="grid-column: 1/-1; text-align: center;">
                            <p>لا توجد نتائج تطابق البحث</p>
                        </div>
                    `}
                </div>
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
        
        setTimeout(() => {
            SmartAlerts.highlightStuckDevices();
        }, 500);
    },
    
    async handleRejectDeviceFromCard(deviceId) {
        if (confirm('هل أنت متأكد من رفض هذا الجهاز؟ سيتم تغيير الحالة إلى "مرفوض" ولن يظهر في الأجهزة النشطة.')) {
            const success = await StateManager.updateDevice(deviceId, { status: 'rejected' });
            if (success) {
                this.refreshCurrentPage();
            }
        }
    },
    
    renderNewDevicePage() {
        let html = `
            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">تسجيل جهاز جديد</h3>
                </div>
                
                <form id="newDeviceForm" onsubmit="App.submitNewDevice(event)">
                    <div class="form-group">
                        <label class="form-label">اسم العميل *</label>
                        <input type="text" class="form-control" id="customerName" required placeholder="أدخل اسم العميل كاملاً">
                    </div>

                    <div class="form-group">
                        <label class="form-label">رقم الهاتف *</label>
                        <input type="tel" class="form-control" id="customerPhone" required placeholder="05xxxxxxxx" pattern="[0-9]{10,}">
                    </div>

                    <div class="form-group">
                        <label class="form-label">البريد الإلكتروني</label>
                        <input type="email" class="form-control" id="customerEmail" placeholder="example@domain.com">
                    </div>

                    <div class="form-group">
                        <label class="form-label">نوع الجهاز *</label>
                        <input type="text" class="form-control" id="deviceName" required placeholder="مثال: iPhone 13 Pro, Samsung S21">
                    </div>

                    <div class="form-group">
                        <label class="form-label">IMEI / الرقم التسلسلي</label>
                        <input type="text" class="form-control" id="imei" placeholder="أدخل IMEI أو الرقم التسلسلي">
                    </div>

                    <div class="form-group">
                        <label class="form-label">المشكلة *</label>
                        <textarea class="form-control" id="problem" rows="4" required placeholder="وصف دقيق للمشكلة"></textarea>
                    </div>

                    <div class="form-group">
                        <label class="form-label">ملاحظات إضافية</label>
                        <textarea class="form-control" id="notes" rows="3" placeholder="أي ملاحظات إضافية..."></textarea>
                    </div>

                    <div class="d-flex justify-between">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> حفظ الجهاز
                        </button>
                        <button type="button" class="btn btn-secondary" onclick="App.showPage('devices')">
                            <i class="fas fa-times"></i> إلغاء
                        </button>
                    </div>
                </form>
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
    },
    
    renderTechniciansPage() {
        const state = StateManager.getState();
        
        let html = `
            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">الفنيين</h3>
                </div>

                <div class="technicians-grid">
                    ${state.technicians.map(tech => `
                        <div class="technician-card" onclick="App.showTechnicianDetails('${tech.id}')">
                            <h3>${tech.name}</h3>
                            <div class="technician-stats">
                                <div><i class="fas fa-box"></i> إجمالي الأجهزة: ${tech.total}</div>
                                <div><i class="fas fa-cog"></i> قيد العمل: ${tech.inProgress}</div>
                                <div><i class="fas fa-check-circle"></i> منتهية: ${tech.finished}</div>
                                <div><i class="fas fa-coins"></i> إجمالي الأرباح: ${tech.profit} جنيه</div>
                                <div class="progress-bar mt-2">
                                    <div class="progress-fill" style="width: ${tech.finished && tech.total ? (tech.finished / tech.total * 100) : 0}%"></div>
                                </div>
                                <div class="text-small mt-2">معدل الإنجاز: ${tech.finished && tech.total ? ((tech.finished / tech.total) * 100).toFixed(1) : 0}%</div>
                            </div>
                            
                            <div class="d-flex gap-1 mt-2" style="justify-content: flex-end;" onclick="event.stopPropagation()">
                                <button class="btn btn-primary btn-icon btn-sm" onclick="App.showTechnicianDevices('${tech.id}')" title="عرض الأجهزة">
                                    <i class="fas fa-mobile-alt"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="section-card mt-4">
                    <div class="section-header">
                        <h3 class="section-title">أجهزتي (المخصصة لي)</h3>
                    </div>
                    <div class="devices-grid">
                        ${TechnicianManager.getMyDevices(SessionManager.getCurrentUser()).map(device => `
                            <div class="device-card" onclick="App.showEnlargedDeviceModal('${device.id}')">
                                <span class="badge badge-${UI.getStatusBadgeClass(device.status)}">${UI.getStatusText(device.status)}</span>
                                <h4>${device.customer_name}</h4>
                                <p>${device.device_name}</p>
                                <p class="text-small">${(device.problem || '').substring(0, 50)}</p>
                                ${WorkflowManager.renderWorkflowProgress(device)}
                            </div>
                        `).join('')}
                        ${TechnicianManager.getMyDevices(SessionManager.getCurrentUser()).length === 0 ? 
                            '<p class="text-small">لا توجد أجهزة مخصصة لك حالياً</p>' : ''}
                    </div>
                </div>
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
    },
    
    renderProfitsPage() {
        const state = StateManager.getState();
        const stats = Chatbot.calculateStats(state.devices);
        const deliveredDevices = state.devices.filter(d => d.status === 'delivered' && d.price);
        
        const avgPrice = deliveredDevices.length ? 
            (deliveredDevices.reduce((sum, d) => sum + parseFloat(d.price), 0) / deliveredDevices.length).toFixed(2) : 0;
        
        const topTechnician = state.technicians.reduce((best, current) => 
            (current.profit > best.profit) ? current : best, { profit: 0 });
        
        let html = `
            <div class="dashboard-grid">
                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">إجمالي الأرباح</span>
                        <div class="stat-icon"><i class="fas fa-coins"></i></div>
                    </div>
                    <div class="stat-value">${stats.totalProfit} جنيه</div>
                </div>

                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">أرباح هذا الشهر</span>
                        <div class="stat-icon"><i class="fas fa-calendar-alt"></i></div>
                    </div>
                    <div class="stat-value">${stats.monthlyProfit} جنيه</div>
                </div>

                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">متوسط سعر الجهاز</span>
                        <div class="stat-icon"><i class="fas fa-chart-line"></i></div>
                    </div>
                    <div class="stat-value">${avgPrice} جنيه</div>
                </div>

                <div class="stat-card">
                    <div class="stat-header">
                        <span class="stat-title">أعلى فني تحقيقاً</span>
                        <div class="stat-icon"><i class="fas fa-trophy"></i></div>
                    </div>
                    <div class="stat-value">${topTechnician.profit} جنيه</div>
                    <div class="text-small">${topTechnician.name || 'لا يوجد'}</div>
                </div>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">الأجهزة المسلمة حسب الشهر</h3>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr><th>الشهر</th><th>عدد الأجهزة</th><th>الإجمالي</th></tr>
                        </thead>
                        <tbody>
                            ${this.getMonthlyProfits(state.devices).map(month => `
                                <tr><td>${month.month}</td><td>${month.count}</td><td>${month.total} جنيه</td></tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">آخر الأجهزة المسلمة</h3>
                </div>
                <div class="table-responsive">
                    <table class="table">
                        <thead>
                            <tr><th>الجهاز</th><th>العميل</th><th>الفني</th><th>السعر</th><th>تاريخ التسليم</th></tr>
                        </thead>
                        <tbody>
                            ${deliveredDevices.slice(-10).reverse().map(device => `
                                <tr onclick="App.showEnlargedDeviceModal('${device.id}')" style="cursor: pointer;">
                                    <td>${device.device_name}</td><td>${device.customer_name}</td><td>${device.opened_by}</td>
                                    <td>${device.price} جنيه</td><td>${UI.formatDate(device.last_update)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
    },
    
    getMonthlyProfits(devices) {
        const months = {};
        const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                           'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        
        devices.filter(d => d.status === 'delivered' && d.price).forEach(device => {
            const date = new Date(device.last_update || device.date_created);
            const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
            const monthName = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
            
            if (!months[monthKey]) {
                months[monthKey] = { month: monthName, count: 0, total: 0 };
            }
            
            months[monthKey].count++;
            months[monthKey].total += parseFloat(device.price) || 0;
        });
        
        return Object.values(months).sort((a, b) => {
            const [monthA, yearA] = a.month.split(' ');
            const [monthB, yearB] = b.month.split(' ');
            return yearB - yearA || monthB - monthA;
        });
    },
    
    renderAlionPage() {
        let html = `
            <div class="alion-container">
                <div class="alion-messages" id="alionMessages">
                    <div class="alion-welcome-card">
                        <div class="alion-welcome-icon"><i class="fas fa-robot"></i></div>
                        <h1 class="alion-welcome-title">مرحبا 👋</h1>
                        <h2 class="alion-welcome-subtitle">أنا Alion</h2>
                        <p style="margin-bottom: 2rem; font-size: 1.1rem;">المساعد الذكي لإدارة مركز الصيانة.</p>
                        <div class="alion-features-grid">
                            <div class="alion-feature-item"><i class="fas fa-mobile-alt"></i><span>الأجهزة</span></div>
                            <div class="alion-feature-item"><i class="fas fa-chart-line"></i><span>الأرباح</span></div>
                            <div class="alion-feature-item"><i class="fas fa-clipboard-list"></i><span>الطلبات</span></div>
                            <div class="alion-feature-item"><i class="fas fa-exclamation-triangle"></i><span>الأعطال</span></div>
                            <div class="alion-feature-item"><i class="fas fa-file-alt"></i><span>التقارير</span></div>
                            <div class="alion-feature-item"><i class="fas fa-users"></i><span>العملاء</span></div>
                        </div>
                        <p style="margin-top: 2rem; font-size: 1.2rem; font-weight: 600;">كيف يمكنني مساعدتك؟</p>
                    </div>
                </div>
                <div class="alion-input-container">
                    <input type="text" class="alion-input" id="alionInput" placeholder="اكتب سؤالك هنا…" onkeypress="if(event.key === 'Enter') AlionAssistant.sendMessage()">
                    <button class="alion-send-btn" id="alionSendBtn" onclick="AlionAssistant.sendMessage()">
                        <i class="fas fa-paper-plane"></i><span>إرسال</span>
                    </button>
                </div>
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
    },
    
    renderKanbanPage() {
        const html = `
            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">لوحة كانبان - تتبع الأجهزة</h3>
                    <div class="section-actions">
                        <button class="btn btn-secondary btn-sm" onclick="StateManager.loadDevices()">
                            <i class="fas fa-sync-alt"></i> تحديث
                        </button>
                        <button class="btn btn-primary btn-sm" onclick="App.showPage('new-device')">
                            <i class="fas fa-plus"></i> جهاز جديد
                        </button>
                    </div>
                </div>
                ${KanbanManager.renderBoard()}
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
    },
    
    renderAIConfigPage() {
        const stats = AIKeyManager.getStats();
        
        let html = `
            <div class="section-card">
                <div class="section-header">
                    <h3 class="section-title">إعدادات الذكاء الاصطناعي</h3>
                </div>
                
                <div class="alert-warning mb-3">
                    <i class="fas fa-info-circle"></i>
                    النظام يدور بين المفاتيح تلقائياً.
                </div>

                <div class="dashboard-grid" style="grid-template-columns: repeat(3,1fr);">
                    <div class="stat-card"><div class="stat-header"><span class="stat-title">إجمالي المفاتيح</span></div><div class="stat-value">${stats.total}</div></div>
                    <div class="stat-card"><div class="stat-header"><span class="stat-title">النشطة</span></div><div class="stat-value text-success">${stats.enabled}</div></div>
                    <div class="stat-card"><div class="stat-header"><span class="stat-title">المعطلة</span></div><div class="stat-value text-danger">${stats.disabled}</div></div>
                </div>
                
                <div class="table-responsive">
                    <table class="table">
                        <thead><tr><th>#</th><th>المزود</th><th>النموذج</th><th>المفتاح</th><th>الحالة</th><th>الاستخدام</th><th>إجراءات</th></tr></thead>
                        <tbody>
                            ${AIKeyManager.keys.map((key, index) => `
                                <tr>
                                    <td>${index + 1}</td><td>${key.provider === 'gemini' ? '🧠 Gemini' : '☁️ Cohere'}</td>
                                    <td>${key.model}</td><td>${key.key.substring(0, 10)}...</td>
                                    <td><span class="badge ${key.enabled ? 'badge-success' : 'badge-danger'}">${key.enabled ? 'نشط' : 'معطل'}</span></td>
                                    <td>${key.usage || 0}</td>
                                    <td><button class="btn btn-sm btn-${key.enabled ? 'warning' : 'success'}" onclick="AIKeyManager.toggleKey(${index})"><i class="fas fa-${key.enabled ? 'pause' : 'play'}"></i></button></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                
                <div class="d-flex gap-2 mt-3">
                    <button class="btn btn-secondary" onclick="AIKeyManager.resetCycle()"><i class="fas fa-redo-alt"></i> إعادة ضبط الكل</button>
                    <button class="btn btn-primary" onclick="App.testAIConnection()"><i class="fas fa-robot"></i> اختبار الاتصال</button>
                </div>
            </div>
        `;
        
        document.getElementById('pageContainer').innerHTML = html;
    },
    
    async testAIConnection() {
        Notification.info('جاري اختبار الاتصال...');
        try {
            const response = await AIKeyManager.executeRequest('مرحباً، هذا اختبار بسيط. أجب بكلمة واحدة: نجاح');
            Notification.success('✅ تم الاتصال بنجاح');
        } catch (error) {
            Notification.error('❌ فشل الاتصال: ' + error.message);
        }
    },
    
    renderUnderConstruction() {
        document.getElementById('pageContainer').innerHTML = `
            <div class="section-card" style="text-align: center; padding: 3rem;">
                <i class="fas fa-tools" style="font-size: 4rem; color: var(--text-muted);"></i>
                <h3 class="mt-4">الإعدادات لسا بعملها يهندسة</h3>
                <p class="text-small mt-2">هضيفها قريب</p>
            </div>
        `;
    },
    
    showAlerts() {
        SmartAlerts.showAlerts();
    },
    
    setFilter(filterType, value) {
        StateManager.setFilters({ [filterType]: value });
    },
    
    setSort(value) {
        const [field, order] = value.split('-');
        StateManager.setSort({ field, order });
    },
    
    resetFilters() {
        StateManager.setFilters({
            status: 'all',
            technician: 'all',
            dateFrom: '',
            dateTo: '',
            searchQuery: ''
        });
    },
    
    async submitNewDevice(event) {
        event.preventDefault();
        StateManager.setIsEditing(true);
        
        const deviceData = {
            device_name: document.getElementById('deviceName').value,
            problem: document.getElementById('problem').value,
            customer_name: document.getElementById('customerName').value,
            customer_phone: document.getElementById('customerPhone').value,
            customer_email: document.getElementById('customerEmail').value,
            imei: document.getElementById('imei')?.value || '',
            notes: document.getElementById('notes').value,
            opened_by: SessionManager.getCurrentUser(),
            status: 'received',
            date_created: new Date().toISOString(),
            last_update: new Date().toISOString(),
            repair_number: 'RN' + Date.now(),
            device_code: 'DEV' + Date.now()
        };
        
        const success = await StateManager.addDevice(deviceData);
        
        if (success) {
            document.getElementById('newDeviceForm').reset();
            App.showPage('devices');
        }
        
        StateManager.setIsEditing(false);
    },
    
    showEnlargedDeviceModal(deviceId) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        const modalBody = document.getElementById('enlargedDeviceModalBody');
        
        let html = `
            <div class="device-details-card">
                <div class="device-details-header">
                    <div class="device-details-icon"><i class="fas fa-mobile-alt"></i></div>
                    <div class="device-details-title">
                        <h3>${device.customer_name}</h3>
                        <span class="badge badge-${UI.getStatusBadgeClass(device.status)}" style="margin-top: 0.5rem;">${UI.getStatusText(device.status)}</span>
                    </div>
                </div>
                
                ${WorkflowManager.renderWorkflowProgress(device)}
                
                <div class="device-details-grid">
                    <div class="device-detail-item"><div class="device-detail-label">رقم الهاتف</div><div class="device-detail-value">${device.customer_phone || 'غير محدد'}</div></div>
                    <div class="device-detail-item"><div class="device-detail-label">البريد الإلكتروني</div><div class="device-detail-value">${device.customer_email || 'غير محدد'}</div></div>
                    <div class="device-detail-item"><div class="device-detail-label">نوع الجهاز</div><div class="device-detail-value">${device.device_name || 'غير محدد'}</div></div>
                    <div class="device-detail-item"><div class="device-detail-label">كود الجهاز</div><div class="device-detail-value">${device.repair_number || device.device_code || 'غير محدد'}</div></div>
                    <div class="device-detail-item"><div class="device-detail-label">IMEI</div><div class="device-detail-value">${device.imei || 'غير محدد'}</div></div>
                    <div class="device-detail-item"><div class="device-detail-label">الفني المسؤول</div><div class="device-detail-value">${TechnicianManager.getTechnicianAvatar(device.opened_by)} ${device.opened_by || 'غير محدد'}</div></div>
                    <div class="device-detail-item" style="grid-column: span 2;"><div class="device-detail-label">المشكلة</div><div class="device-detail-value">${device.problem || 'غير محدد'}</div></div>
                    <div class="device-detail-item"><div class="device-detail-label">تاريخ الاستلام</div><div class="device-detail-value">${UI.formatDate(device.date_created)}</div></div>
                    <div class="device-detail-item"><div class="device-detail-label">آخر تحديث</div><div class="device-detail-value">${UI.formatDate(device.last_update || device.date_created)}</div></div>
                    ${device.price ? `<div class="device-detail-item"><div class="device-detail-label">السعر</div><div class="device-detail-value">${device.price} جنيه</div></div>` : ''}
                    ${device.problem_solved ? `<div class="device-detail-item" style="grid-column: span 2;"><div class="device-detail-label">الحل</div><div class="device-detail-value">${device.problem_solved}</div></div>` : ''}
                    ${device.notes ? `<div class="device-detail-item" style="grid-column: span 2;"><div class="device-detail-label">ملاحظات</div><div class="device-detail-value">${device.notes}</div></div>` : ''}
                </div>
                
                ${WorkflowManager.renderWorkflowControls(device)}
                
                ${device.status === 'received' ? `
                    <div class="device-actions">
                        <button class="device-action-btn start" onclick="App.handleStartMaintenance('${device.id}')">
                            <i class="fas fa-play"></i> بدء الصيانة
                        </button>
                        <button class="device-action-btn reject" onclick="App.handleRejectDevice('${device.id}')">
                            <i class="fas fa-times-circle"></i> رفض الجهاز
                        </button>
                    </div>
                ` : ''}
            </div>
        `;
        
        modalBody.innerHTML = html;
        UI.openModal('enlargedDeviceModal');
    },
    
    async handleStartMaintenance(deviceId) {
        UI.closeModal('enlargedDeviceModal');
        const success = await StateManager.updateDevice(deviceId, { status: 'repairing' });
        if (success) {
            await TimelineManager.addEntry(deviceId, 'بدء الصيانة', `تم بدء الصيانة بواسطة ${SessionManager.getCurrentUser()}`, { skipConfirm: true });
            this.refreshCurrentPage();
        }
    },
    
    async handleRejectDevice(deviceId) {
        if (confirm('هل أنت متأكد من رفض هذا الجهاز؟')) {
            UI.closeModal('enlargedDeviceModal');
            const success = await StateManager.updateDevice(deviceId, { status: 'rejected' });
            if (success) {
                await TimelineManager.addEntry(deviceId, 'رفض الجهاز', `تم رفض الجهاز بواسطة الإدارة`, { skipConfirm: true });
                this.refreshCurrentPage();
            }
        }
    },
    
    editDevice(deviceId) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        let html = `
            <form id="editDeviceForm" onsubmit="App.submitEditDevice(event, '${deviceId}')">
                <div class="form-group"><label class="form-label">اسم العميل</label><input type="text" class="form-control" id="editCustomerName" value="${device.customer_name || ''}" required></div>
                <div class="form-group"><label class="form-label">رقم الهاتف</label><input type="tel" class="form-control" id="editCustomerPhone" value="${device.customer_phone || ''}" required></div>
                <div class="form-group"><label class="form-label">البريد الإلكتروني</label><input type="email" class="form-control" id="editCustomerEmail" value="${device.customer_email || ''}"></div>
                <div class="form-group"><label class="form-label">نوع الجهاز</label><input type="text" class="form-control" id="editDeviceName" value="${device.device_name || ''}" required></div>
                <div class="form-group"><label class="form-label">المشكلة</label><textarea class="form-control" id="editProblem" rows="3" required>${device.problem || ''}</textarea></div>
                <div class="form-group"><label class="form-label">الفني المسؤول</label><select class="form-control" id="editOpenedBy" required>${CONFIG.TECHNICIANS.map(t => `<option value="${t}" ${device.opened_by === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">ملاحظات</label><textarea class="form-control" id="editNotes" rows="3">${device.notes || ''}</textarea></div>
                <div class="d-flex justify-between">
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> حفظ التعديلات</button>
                    <button type="button" class="btn btn-secondary" onclick="UI.closeModal('editDeviceModal')"><i class="fas fa-times"></i> إلغاء</button>
                </div>
            </form>
        `;
        
        document.getElementById('editDeviceModalBody').innerHTML = html;
        UI.openModal('editDeviceModal');
    },
    
    async submitEditDevice(event, deviceId) {
        event.preventDefault();
        StateManager.setIsEditing(true);
        
        const updates = {
            customer_name: document.getElementById('editCustomerName').value,
            customer_phone: document.getElementById('editCustomerPhone').value,
            customer_email: document.getElementById('editCustomerEmail').value,
            device_name: document.getElementById('editDeviceName').value,
            problem: document.getElementById('editProblem').value,
            opened_by: document.getElementById('editOpenedBy').value,
            notes: document.getElementById('editNotes').value
        };
        
        const success = await StateManager.updateDevice(deviceId, updates);
        
        if (success) {
            UI.closeModal('editDeviceModal');
        }
        
        StateManager.setIsEditing(false);
    },
    
    showTransferModal(deviceId) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        const otherTechnicians = CONFIG.TECHNICIANS.filter(t => t !== device.opened_by);
        
        let html = `
            <form id="transferForm" onsubmit="App.submitTransfer(event, '${deviceId}')">
                <p><strong>الجهاز:</strong> ${device.device_name}</p><p><strong>العميل:</strong> ${device.customer_name}</p><p><strong>الفني الحالي:</strong> ${device.opened_by}</p>
                <div class="form-group"><label class="form-label">الفني الجديد *</label><select class="form-control" id="newTechnician" required><option value="">اختر الفني الجديد</option>${otherTechnicians.map(t => `<option value="${t}">${t}</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">سبب التحويل</label><textarea class="form-control" id="transferReason" rows="3" placeholder="اذكر سبب تحويل الجهاز..."></textarea></div>
                <div class="d-flex justify-between">
                    <button type="submit" class="btn btn-primary"><i class="fas fa-user-friends"></i> تحويل</button>
                    <button type="button" class="btn btn-secondary" onclick="UI.closeModal('transferModal')"><i class="fas fa-times"></i> إلغاء</button>
                </div>
            </form>
        `;
        
        document.getElementById('transferModalBody').innerHTML = html;
        UI.openModal('transferModal');
    },
    
    async submitTransfer(event, deviceId) {
        event.preventDefault();
        StateManager.setIsEditing(true);
        
        const newTechnician = document.getElementById('newTechnician').value;
        const reason = document.getElementById('transferReason').value;
        
        const updates = {
            opened_by: newTechnician,
            handed_to_another_technician: true,
            other_technician_name: newTechnician,
            notes: (StateManager.state.devices.find(d => d.id === deviceId)?.notes || '') + `\n[تم التحويل إلى ${newTechnician}. ${reason ? 'السبب: ' + reason : ''}]`
        };
        
        const success = await StateManager.updateDevice(deviceId, updates);
        
        if (success) {
            await TimelineManager.addEntry(deviceId, 'تم تحويل الجهاز', `تم التحويل إلى ${newTechnician} - ${reason || 'بدون سبب'}`, { skipConfirm: true });
            UI.closeModal('transferModal');
        }
        
        StateManager.setIsEditing(false);
    },
    
    showDeliverModal(deviceId) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        let html = `
            <form id="deliverForm" onsubmit="App.submitDeliver(event, '${deviceId}')">
                <p><strong>الجهاز:</strong> ${device.device_name}</p><p><strong>العميل:</strong> ${device.customer_name}</p>
                ${device.problem_solved ? `<p><strong>الحل المسجل:</strong> ${device.problem_solved}</p>` : ''}
                <div class="form-group"><label class="form-label">سعر الصيانة *</label><input type="number" class="form-control" id="deliverPrice" min="0" step="0.01" required value="${device.price || ''}" placeholder="أدخل السعر"></div>
                <div class="form-group"><label class="form-label">تم التسليم بواسطة *</label><select class="form-control" id="deliveredBy" required><option value="">اختر المستلم</option>${CONFIG.TECHNICIANS.map(t => `<option value="${t}">${t}</option>`).join('')}</select></div>
                <div class="form-group"><label class="form-label">ملاحظات التسليم</label><textarea class="form-control" id="deliverNotes" rows="3" placeholder="أي ملاحظات عند التسليم..."></textarea></div>
                <div class="d-flex justify-between">
                    <button type="submit" class="btn btn-success"><i class="fas fa-check-circle"></i> تأكيد التسليم</button>
                    <button type="button" class="btn btn-secondary" onclick="UI.closeModal('deliverModal')"><i class="fas fa-times"></i> إلغاء</button>
                </div>
            </form>
        `;
        
        document.getElementById('deliverModalBody').innerHTML = html;
        UI.openModal('deliverModal');
    },
    
    async submitDeliver(event, deviceId) {
        event.preventDefault();
        StateManager.setIsEditing(true);
        
        const price = document.getElementById('deliverPrice').value;
        const deliveredBy = document.getElementById('deliveredBy').value;
        const notes = document.getElementById('deliverNotes').value;
        
        const updates = {
            price: price,
            delivered_by: deliveredBy,
            delivered_to_customer: true,
            status: 'delivered'
        };
        
        const success = await StateManager.updateDevice(deviceId, updates);
        
        if (success) {
            await TimelineManager.addEntry(deviceId, 'تم تسليم الجهاز', `تم التسليم بواسطة ${deliveredBy} - السعر: ${price} جنيه`, { skipConfirm: true });
            UI.closeModal('deliverModal');
        }
        
        StateManager.setIsEditing(false);
    },
    
    showSolutionModal(deviceId) {
        const device = StateManager.state.devices.find(d => d.id === deviceId);
        if (!device) return;
        
        let html = `
            <form id="solutionForm" onsubmit="App.submitSolution(event, '${deviceId}')">
                <p><strong>الجهاز:</strong> ${device.device_name}</p><p><strong>العميل:</strong> ${device.customer_name}</p><p><strong>المشكلة:</strong> ${device.problem}</p>
                <div class="form-group"><label class="form-label">الحل *</label><textarea class="form-control" id="solution" rows="4" required placeholder="اشرح الحل بالتفصيل...">${device.problem_solved || ''}</textarea></div>
                <div class="form-group"><label class="form-label">السعر (اختياري)</label><input type="number" class="form-control" id="solutionPrice" min="0" step="0.01" value="${device.price || ''}" placeholder="أدخل السعر إن وجد"></div>
                <div class="d-flex justify-between">
                    <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> تسجيل الحل</button>
                    <button type="button" class="btn btn-secondary" onclick="UI.closeModal('solutionModal')"><i class="fas fa-times"></i> إلغاء</button>
                </div>
            </form>
        `;
        
        document.getElementById('solutionModalBody').innerHTML = html;
        UI.openModal('solutionModal');
    },
    
    async submitSolution(event, deviceId) {
        event.preventDefault();
        StateManager.setIsEditing(true);
        
        const solution = document.getElementById('solution').value;
        const price = document.getElementById('solutionPrice').value;
        
        const updates = {
            problem_solved: solution,
            price: price || null
        };
        
        const success = await StateManager.updateDevice(deviceId, updates);
        
        if (success) {
            await TimelineManager.addEntry(deviceId, 'تم تسجيل حل', solution, { skipConfirm: true });
            UI.closeModal('solutionModal');
        }
        
        StateManager.setIsEditing(false);
    },
    
    showTimelineModal(deviceId) {
        TimelineManager.getEntries(deviceId).then(timeline => {
            const modalBody = document.getElementById('timelineModalBody');
            
            if (timeline.length === 0) {
                modalBody.innerHTML = '<p class="text-small">لا توجد أحداث مسجلة في سجل الصيانة</p>';
            } else {
                let html = '<div class="timeline">';
                timeline.forEach(event => {
                    html += `
                        <div class="timeline-item">
                            <div class="timeline-dot"></div>
                            <div class="timeline-content">
                                <div class="timeline-time">${UI.formatDate(event.timestamp)}</div>
                                <div class="timeline-title">${event.status}</div>
                                <div>${event.note || ''}</div>
                                <div class="text-small">بواسطة: ${event.performed_by || 'النظام'}</div>
                            </div>
                        </div>
                    `;
                });
                html += '</div>';
                modalBody.innerHTML = html;
            }
            
            UI.openModal('timelineModal');
        });
    },
    
    showTechnicianDetails(techId) {
        const tech = StateManager.state.technicians.find(t => t.id === techId);
        if (!tech) return;
        
        const techDevices = StateManager.state.devices.filter(d => d.opened_by === tech.name || d.other_technician_name === tech.name);
        
        let html = `
            <div class="technician-details">
                <h3>${tech.name}</h3>
                <div class="dashboard-grid" style="margin-top: 1rem;">
                    <div class="stat-card"><div class="stat-header"><span class="stat-title">إجمالي الأجهزة</span></div><div class="stat-value">${tech.total}</div></div>
                    <div class="stat-card"><div class="stat-header"><span class="stat-title">قيد العمل</span></div><div class="stat-value">${tech.inProgress}</div></div>
                    <div class="stat-card"><div class="stat-header"><span class="stat-title">منتهية</span></div><div class="stat-value">${tech.finished}</div></div>
                    <div class="stat-card"><div class="stat-header"><span class="stat-title">الأرباح</span></div><div class="stat-value">${tech.profit} جنيه</div></div>
                </div>
                <h4 class="mt-4">الأجهزة الحالية</h4>
                <div class="devices-grid" style="grid-template-columns: 1fr;">
                    ${techDevices.filter(d => d.status !== 'delivered' && d.status !== 'rejected').map(device => `
                        <div class="device-card" onclick="App.showEnlargedDeviceModal('${device.id}')">
                            <span class="badge badge-${UI.getStatusBadgeClass(device.status)}">${UI.getStatusText(device.status)}</span>
                            <h4>${device.customer_name}</h4><p>${device.device_name} - ${device.repair_number || device.device_code}</p>
                            ${WorkflowManager.renderWorkflowProgress(device)}
                            <p class="text-small">${device.problem}</p>
                        </div>
                    `).join('')}
                    ${techDevices.filter(d => d.status !== 'delivered' && d.status !== 'rejected').length === 0 ? '<p class="text-small">لا توجد أجهزة حالية</p>' : ''}
                </div>
            </div>
        `;
        
        document.getElementById('technicianDetailsModalBody').innerHTML = html;
        UI.openModal('technicianDetailsModal');
    },
    
    showTechnicianDevices(techId) {
        const tech = StateManager.state.technicians.find(t => t.id === techId);
        if (tech) {
            StateManager.setFilters({ technician: tech.name });
            App.showPage('devices');
        }
    },
    
    openDevicePage(deviceId) {
        const baseUrl = window.location.href.split('?')[0];
        window.open(`${baseUrl}?device=${deviceId}`, '_blank');
    },
    
    showQRModal(deviceId) {
        const baseUrl = window.location.href.split('?')[0];
        const url = `${baseUrl}?device=${deviceId}`;
        
        if (typeof QRCode !== 'undefined') {
            const canvas = document.getElementById("qrCanvas");
            if (canvas) {
                QRCode.toCanvas(canvas, url, { width: 200 });
            }
        }
        
        document.getElementById("qrLink").value = url;
        document.getElementById("qrModal").style.display = "block";
        window.CURRENT_QR_LINK = url;
    },
    
    copyQRLink() {
        if (window.CURRENT_QR_LINK) {
            navigator.clipboard.writeText(window.CURRENT_QR_LINK);
            Notification.success('تم نسخ الرابط');
        }
    },
    
    openQRLink() {
        if (window.CURRENT_QR_LINK) {
            window.open(window.CURRENT_QR_LINK, "_blank");
        }
    },
    
    closeQRModal() {
        document.getElementById("qrModal").style.display = "none";
    }
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

let CURRENT_QR_LINK = "";