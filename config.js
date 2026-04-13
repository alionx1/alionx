// ============================================
// CONFIGURATION - نظام إدارة الصيانة
// ============================================

const CONFIG = {
    // سيتم تحديث هذا الرابط بعد نشر Google Apps Script
    APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzoTX3YVK9j3vZefenjiypIW_B2dcQrKKkvsnCFcgO9XuzwrPL3mDriz0wIgFySBEM1/exec',
    
    TECHNICIANS: ['مهندس حسام', 'حسن محمد', 'زياد خالد', 'رضا بودي', 'يوسف محمد', 'علي خالد'],
    
    API_TIMEOUT: 15000,
    API_RETRIES: 2,
    AUTO_REFRESH_INTERVAL: 30000,
    
    WORKFLOW_STAGES: ['received', 'diagnosing', 'repairing', 'testing', 'ready', 'delivered'],
    
    // AI API Keys for rotation
    API_KEYS: {
        COHERE: [
            { key: 'fsiR9GHJgF2PTfHsZYq5zaIqpEeYKokMHW5b0nQH', model: 'command-a-03-2025', provider: 'cohere' },
            { key: 'yl3hQzbWNou9K3sYQE9geCoksHlA0y3k4P87lzaC', model: 'command-a-03-2025', provider: 'cohere' },
            { key: '9O0PVyZPXQQxL1pDtHNChr9E37L1B5eAnDEniZtR', model: 'command-a-03-2025', provider: 'cohere' },
            { key: 'cclbPm48nvDfaCmJZPhifF0XsvRgwWiBcbFFQyx4', model: 'command-a-03-2025', provider: 'cohere' },
            { key: 'Xbbz4kCPAkeHKagvSaUs7zFcSDvVIQ13jxS5n3nX', model: 'command-a-03-2025', provider: 'cohere' }
        ]
    },
    
    // Google Sheets Column Names - مطابق تماماً للكود الأصلي
    SHEET_COLUMNS: {
        DEVICES: [
            'id', 'customer_name', 'customer_phone', 'customer_email', 
            'device_name', 'imei', 'problem', 'notes', 'opened_by',
            'status', 'date_created', 'last_update', 'repair_number',
            'device_code', 'price', 'problem_solved', 'delivered_by',
            'delivered_to_customer', 'handed_to_another_technician',
            'other_technician_name'
        ],
        TIMELINE: [
            'id', 'device_id', 'status', 'note', 'timestamp', 'performed_by'
        ]
    }
};

// بناء قائمة ALL_AI_KEYS
CONFIG.ALL_AI_KEYS = [...CONFIG.API_KEYS.COHERE];