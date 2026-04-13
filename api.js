// ============================================
// API CLIENT - مسؤول عن الربط مع Google Apps Script
// ============================================

const ApiClient = {
    pendingRequests: new Map(),
    requestQueue: [],
    isProcessingQueue: false,
    
    generateRequestKey(action, payload) {
        if (payload && payload.id) {
            return `${action}-${payload.id}`;
        }
        if (payload && payload.device_id) {
            return `${action}-${payload.device_id}`;
        }
        let hash = 0;
        const str = action + JSON.stringify(payload);
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        return `${action}-${hash}`;
    },
    
    async call(action, payload = {}, options = {}) {
        if (!CONFIG.APPS_SCRIPT_URL) {
            Notification.show('لم يتم إعداد رابط Google Apps Script', 'error');
            throw new Error('APPS_SCRIPT_URL not configured');
        }

        const requestKey = this.generateRequestKey(action, payload);
        
        if (this.pendingRequests.has(requestKey)) {
            console.log('⚠️ طلب مكرر تم منعه:', requestKey);
            return this.pendingRequests.get(requestKey);
        }

        if (options.showLoading) {
            UI.showLoading();
        }

        const requestPromise = this.executeWithRetry(action, payload, options);
        this.pendingRequests.set(requestKey, requestPromise);

        try {
            const result = await requestPromise;
            return result;
        } finally {
            this.pendingRequests.delete(requestKey);
            if (options.showLoading) {
                UI.hideLoading();
            }
        }
    },
    
    async executeWithRetry(action, payload, options, retryCount = 0) {
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), CONFIG.API_TIMEOUT);

            const formData = new FormData();
            formData.append('action', action);
            formData.append('payload', JSON.stringify(payload));

            const response = await fetch(CONFIG.APPS_SCRIPT_URL, {
                method: 'POST',
                body: formData,
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'فشل العملية');
            }

            return data;

        } catch (error) {
            console.error(`API Error (محاولة ${retryCount + 1}):`, error);

            let errorMessage = 'حدث خطأ في الاتصال';
            if (error.name === 'AbortError') {
                errorMessage = 'انتهت مهلة الاتصال';
            } else if (error.message.includes('HTTP 500')) {
                errorMessage = 'خطأ في الخادم';
            } else if (error.message.includes('Network')) {
                errorMessage = 'خطأ في الشبكة';
            } else {
                errorMessage = error.message;
            }

            if (retryCount < CONFIG.API_RETRIES) {
                console.log(`🔄 إعادة المحاولة ${retryCount + 1}/${CONFIG.API_RETRIES}`);
                await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
                return this.executeWithRetry(action, payload, options, retryCount + 1);
            }

            if (!options.silent) {
                Notification.show(errorMessage, 'error');
            }

            throw error;
        }
    },
    
    // ============================================
    // Device Operations
    // ============================================
    
    async getDevices() {
        return this.call('GET_DEVICES', {}, { silent: true });
    },
    
    async getDevice(deviceId) {
        return this.call('GET_DEVICE', { id: deviceId }, { silent: true });
    },
    
    async addDevice(deviceData) {
        return this.call('ADD_DEVICE', deviceData, { showLoading: true });
    },
    
    async updateDevice(deviceId, updates) {
        return this.call('UPDATE_DEVICE', { id: deviceId, ...updates }, { showLoading: true });
    },
    
    async deleteDevice(deviceId) {
        return this.call('DELETE_DEVICE', { id: deviceId }, { showLoading: true });
    },
    
    // ============================================
    // Timeline Operations
    // ============================================
    
    async getDeviceTimeline(deviceId) {
        return this.call('GET_DEVICE_TIMELINE', { device_id: deviceId }, { silent: true });
    },
    
    async addTimelineEntry(entry) {
        return this.call('ADD_TIMELINE_ENTRY', entry, { showLoading: true });
    },
    
    // ============================================
    // Search and Filter Operations
    // ============================================
    
    async searchDevices(query) {
        return this.call('SEARCH_DEVICES', { query }, { silent: true });
    },
    
    async filterDevices(filters) {
        return this.call('FILTER_DEVICES', filters, { silent: true });
    },
    
    // ============================================
    // Status Operations
    // ============================================
    
    async updateDeviceStatus(deviceId, status, note) {
        return this.call('UPDATE_STATUS', { id: deviceId, status, note }, { showLoading: true });
    },
    
    async addSolution(deviceId, solution, price) {
        return this.call('ADD_SOLUTION', { id: deviceId, solution, price }, { showLoading: true });
    },
    
    async transferDevice(deviceId, newTechnician, reason) {
        return this.call('TRANSFER_DEVICE', { id: deviceId, new_technician: newTechnician, reason }, { showLoading: true });
    },
    
    async deliverDevice(deviceId, price, deliveredBy, notes) {
        return this.call('DELIVER_DEVICE', { id: deviceId, price, delivered_by: deliveredBy, notes }, { showLoading: true });
    },
    
    // ============================================
    // Statistics Operations
    // ============================================
    
    async getStatistics() {
        return this.call('GET_STATISTICS', {}, { silent: true });
    },
    
    async getTechniciansStats() {
        return this.call('GET_TECHNICIANS_STATS', {}, { silent: true });
    },
    
    async getProfitReport(period) {
        return this.call('GET_PROFIT_REPORT', { period }, { silent: true });
    },
    
    // ============================================
    // AI Operations
    // ============================================
    
    async askAI(query) {
        return this.call('ASK_AI', { query }, { showLoading: true });
    },
    
    // ============================================
    // Import/Export Operations
    // ============================================
    
    async importInitialData(data) {
        return this.call('IMPORT_INITIAL_DATA', { data }, { showLoading: true });
    },
    
    async exportAllData() {
        return this.call('EXPORT_ALL_DATA', {}, { showLoading: true });
    },
    
    // ============================================
    // System Operations
    // ============================================
    
    async getSystemInfo() {
        return this.call('GET_SYSTEM_INFO', {}, { silent: true });
    },
    
    async validateConnection() {
        return this.call('VALIDATE_CONNECTION', {}, { silent: true });
    }
};

// تصدير ApiClient للنطاق العام
window.ApiClient = ApiClient;