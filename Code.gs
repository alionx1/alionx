// ============================================
// Google Apps Script Backend - AK Ultra Maintenance System
// ============================================

// Configuration
const CONFIG = {
    SPREADSHEET_ID: '', // سيتم تعيينه تلقائياً
    SHEET_NAMES: {
        DEVICES: 'Devices',
        TIMELINE: 'Timeline',
        CONFIG: 'Config'
    }
};

// ============================================
// INITIALIZATION - إنشاء قاعدة البيانات تلقائياً
// ============================================

function doGet() {
    return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: 'AK Ultra API is running',
        version: '1.0.0'
    })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
    try {
        const params = JSON.parse(e.postData.contents);
        const action = params.action;
        const payload = params.payload || {};
        
        initializeSpreadsheet();
        
        let result;
        
        switch(action) {
            // Device Operations
            case 'GET_DEVICES':
                result = getDevices();
                break;
            case 'GET_DEVICE':
                result = getDevice(payload.id);
                break;
            case 'ADD_DEVICE':
                result = addDevice(payload);
                break;
            case 'UPDATE_DEVICE':
                result = updateDevice(payload.id, payload);
                break;
            case 'DELETE_DEVICE':
                result = deleteDevice(payload.id);
                break;
            
            // Timeline Operations
            case 'GET_DEVICE_TIMELINE':
                result = getDeviceTimeline(payload.device_id);
                break;
            case 'ADD_TIMELINE_ENTRY':
                result = addTimelineEntry(payload);
                break;
            
            // Search and Filter
            case 'SEARCH_DEVICES':
                result = searchDevices(payload.query);
                break;
            case 'FILTER_DEVICES':
                result = filterDevices(payload);
                break;
            
            // Status Operations
            case 'UPDATE_STATUS':
                result = updateDeviceStatus(payload.id, payload.status, payload.note);
                break;
            case 'ADD_SOLUTION':
                result = addSolution(payload.id, payload.solution, payload.price);
                break;
            case 'TRANSFER_DEVICE':
                result = transferDevice(payload.id, payload.new_technician, payload.reason);
                break;
            case 'DELIVER_DEVICE':
                result = deliverDevice(payload.id, payload.price, payload.delivered_by, payload.notes);
                break;
            
            // Statistics
            case 'GET_STATISTICS':
                result = getStatistics();
                break;
            case 'GET_TECHNICIANS_STATS':
                result = getTechniciansStats();
                break;
            case 'GET_PROFIT_REPORT':
                result = getProfitReport(payload.period);
                break;
            
            // AI Operations
            case 'ASK_AI':
                result = askAI(payload.query);
                break;
            
            // Import/Export
            case 'IMPORT_INITIAL_DATA':
                result = importInitialData(payload.data);
                break;
            case 'EXPORT_ALL_DATA':
                result = exportAllData();
                break;
            
            // System
            case 'GET_SYSTEM_INFO':
                result = getSystemInfo();
                break;
            case 'VALIDATE_CONNECTION':
                result = { success: true, message: 'Connection successful' };
                break;
            
            default:
                result = { success: false, error: `Unknown action: ${action}` };
        }
        
        return ContentService
            .createTextOutput(JSON.stringify(result))
            .setMimeType(ContentService.MimeType.JSON);
            
    } catch (error) {
        console.error('Error in doPost:', error);
        return ContentService
            .createTextOutput(JSON.stringify({
                success: false,
                error: error.toString()
            }))
            .setMimeType(ContentService.MimeType.JSON);
    }
}

// ============================================
// SPREADSHEET INITIALIZATION
// ============================================

function initializeSpreadsheet() {
    let spreadsheet;
    
    if (CONFIG.SPREADSHEET_ID) {
        spreadsheet = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
    } else {
        const files = DriveApp.getFilesByName('AK_Ultra_Maintenance_System');
        if (files.hasNext()) {
            spreadsheet = files.next();
            CONFIG.SPREADSHEET_ID = spreadsheet.getId();
        } else {
            spreadsheet = SpreadsheetApp.create('AK_Ultra_Maintenance_System');
            CONFIG.SPREADSHEET_ID = spreadsheet.getId();
        }
    }
    
    // Create Devices sheet
    let devicesSheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAMES.DEVICES);
    if (!devicesSheet) {
        devicesSheet = spreadsheet.insertSheet(CONFIG.SHEET_NAMES.DEVICES);
        const headers = [
            'id', 'customer_name', 'customer_phone', 'customer_email', 
            'device_name', 'imei', 'problem', 'notes', 'opened_by',
            'status', 'date_created', 'last_update', 'repair_number',
            'device_code', 'price', 'problem_solved', 'delivered_by',
            'delivered_to_customer', 'handed_to_another_technician',
            'other_technician_name'
        ];
        devicesSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        devicesSheet.setFrozenRows(1);
    }
    
    // Create Timeline sheet
    let timelineSheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAMES.TIMELINE);
    if (!timelineSheet) {
        timelineSheet = spreadsheet.insertSheet(CONFIG.SHEET_NAMES.TIMELINE);
        const headers = ['id', 'device_id', 'status', 'note', 'timestamp', 'performed_by'];
        timelineSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
        timelineSheet.setFrozenRows(1);
    }
    
    // Create Config sheet
    let configSheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAMES.CONFIG);
    if (!configSheet) {
        configSheet = spreadsheet.insertSheet(CONFIG.SHEET_NAMES.CONFIG);
        configSheet.getRange(1, 1, 1, 2).setValues([['key', 'value']]);
        configSheet.getRange(2, 1, 1, 2).setValues([['last_import', new Date().toISOString()]]);
    }
    
    return spreadsheet;
}

function getDevicesSheet() {
    initializeSpreadsheet();
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_NAMES.DEVICES);
}

function getTimelineSheet() {
    initializeSpreadsheet();
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID).getSheetByName(CONFIG.SHEET_NAMES.TIMELINE);
}

// ============================================
// DEVICE OPERATIONS
// ============================================

function getDevices() {
    try {
        const sheet = getDevicesSheet();
        const data = sheet.getDataRange().getValues();
        
        if (data.length <= 1) {
            return { success: true, data: [] };
        }
        
        const headers = data[0];
        const devices = [];
        
        for (let i = 1; i < data.length; i++) {
            const device = {};
            for (let j = 0; j < headers.length; j++) {
                device[headers[j]] = data[i][j];
            }
            devices.push(device);
        }
        
        return { success: true, data: devices };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function getDevice(deviceId) {
    try {
        const sheet = getDevicesSheet();
        const data = sheet.getDataRange().getValues();
        
        if (data.length <= 1) {
            return { success: false, error: 'Device not found' };
        }
        
        const headers = data[0];
        const idIndex = headers.indexOf('id');
        
        for (let i = 1; i < data.length; i++) {
            if (data[i][idIndex] === deviceId) {
                const device = {};
                for (let j = 0; j < headers.length; j++) {
                    device[headers[j]] = data[i][j];
                }
                return { success: true, data: device };
            }
        }
        
        return { success: false, error: 'Device not found' };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function addDevice(deviceData) {
    try {
        const sheet = getDevicesSheet();
        const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        
        const newId = 'DEV_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 5);
        
        const row = [];
        for (let i = 0; i < headers.length; i++) {
            const header = headers[i];
            if (header === 'id') {
                row.push(newId);
            } else if (deviceData[header] !== undefined) {
                row.push(deviceData[header]);
            } else {
                row.push('');
            }
        }
        
        sheet.appendRow(row);
        
        return { success: true, data: { id: newId, ...deviceData } };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function updateDevice(deviceId, updates) {
    try {
        const sheet = getDevicesSheet();
        const data = sheet.getDataRange().getValues();
        
        if (data.length <= 1) {
            return { success: false, error: 'Device not found' };
        }
        
        const headers = data[0];
        const idIndex = headers.indexOf('id');
        let rowIndex = -1;
        
        for (let i = 1; i < data.length; i++) {
            if (data[i][idIndex] === deviceId) {
                rowIndex = i;
                break;
            }
        }
        
        if (rowIndex === -1) {
            return { success: false, error: 'Device not found' };
        }
        
        // Update each field
        for (const [key, value] of Object.entries(updates)) {
            const colIndex = headers.indexOf(key);
            if (colIndex !== -1) {
                sheet.getRange(rowIndex + 1, colIndex + 1).setValue(value);
            }
        }
        
        // Update last_update
        const lastUpdateIndex = headers.indexOf('last_update');
        if (lastUpdateIndex !== -1) {
            sheet.getRange(rowIndex + 1, lastUpdateIndex + 1).setValue(new Date().toISOString());
        }
        
        return { success: true, message: 'Device updated successfully' };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function deleteDevice(deviceId) {
    try {
        const sheet = getDevicesSheet();
        const data = sheet.getDataRange().getValues();
        
        if (data.length <= 1) {
            return { success: false, error: 'Device not found' };
        }
        
        const headers = data[0];
        const idIndex = headers.indexOf('id');
        let rowIndex = -1;
        
        for (let i = 1; i < data.length; i++) {
            if (data[i][idIndex] === deviceId) {
                rowIndex = i;
                break;
            }
        }
        
        if (rowIndex === -1) {
            return { success: false, error: 'Device not found' };
        }
        
        sheet.deleteRow(rowIndex + 1);
        
        return { success: true, message: 'Device deleted successfully' };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

// ============================================
// TIMELINE OPERATIONS
// ============================================

function getDeviceTimeline(deviceId) {
    try {
        const sheet = getTimelineSheet();
        const data = sheet.getDataRange().getValues();
        
        if (data.length <= 1) {
            return { success: true, data: [] };
        }
        
        const headers = data[0];
        const deviceIdIndex = headers.indexOf('device_id');
        const entries = [];
        
        for (let i = 1; i < data.length; i++) {
            if (data[i][deviceIdIndex] === deviceId) {
                const entry = {};
                for (let j = 0; j < headers.length; j++) {
                    entry[headers[j]] = data[i][j];
                }
                entries.push(entry);
            }
        }
        
        // Sort by timestamp descending
        entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        return { success: true, data: entries };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function addTimelineEntry(entry) {
    try {
        const sheet = getTimelineSheet();
        const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        
        const newId = 'TL_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 5);
        
        const row = [];
        for (let i = 0; i < headers.length; i++) {
            const header = headers[i];
            if (header === 'id') {
                row.push(newId);
            } else if (header === 'timestamp' && !entry.timestamp) {
                row.push(new Date().toISOString());
            } else if (entry[header] !== undefined) {
                row.push(entry[header]);
            } else {
                row.push('');
            }
        }
        
        sheet.appendRow(row);
        
        return { success: true, data: { id: newId, ...entry } };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

// ============================================
// SEARCH AND FILTER
// ============================================

function searchDevices(query) {
    try {
        const devices = getDevices().data || [];
        
        if (!query) {
            return { success: true, data: devices };
        }
        
        const q = query.toLowerCase();
        const results = devices.filter(device => {
            return (
                (device.customer_name && device.customer_name.toLowerCase().includes(q)) ||
                (device.customer_phone && device.customer_phone.includes(q)) ||
                (device.repair_number && device.repair_number.toLowerCase().includes(q)) ||
                (device.device_code && device.device_code.toLowerCase().includes(q)) ||
                (device.device_name && device.device_name.toLowerCase().includes(q)) ||
                (device.imei && device.imei.includes(q))
            );
        });
        
        return { success: true, data: results };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function filterDevices(filters) {
    try {
        let devices = getDevices().data || [];
        
        if (filters.status && filters.status !== 'all') {
            devices = devices.filter(d => d.status === filters.status);
        }
        
        if (filters.technician && filters.technician !== 'all') {
            devices = devices.filter(d => d.opened_by === filters.technician || d.other_technician_name === filters.technician);
        }
        
        if (filters.dateFrom) {
            const fromDate = new Date(filters.dateFrom);
            devices = devices.filter(d => new Date(d.date_created) >= fromDate);
        }
        
        if (filters.dateTo) {
            const toDate = new Date(filters.dateTo);
            toDate.setHours(23, 59, 59);
            devices = devices.filter(d => new Date(d.date_created) <= toDate);
        }
        
        return { success: true, data: devices };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

// ============================================
// STATUS OPERATIONS
// ============================================

function updateDeviceStatus(deviceId, status, note) {
    try {
        const updateResult = updateDevice(deviceId, { status: status });
        
        if (updateResult.success) {
            if (note) {
                addTimelineEntry({
                    device_id: deviceId,
                    status: status,
                    note: note,
                    performed_by: 'System'
                });
            }
            return { success: true, message: 'Status updated successfully' };
        }
        
        return updateResult;
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function addSolution(deviceId, solution, price) {
    try {
        const updates = {
            problem_solved: solution,
            price: price || null
        };
        
        return updateDevice(deviceId, updates);
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function transferDevice(deviceId, newTechnician, reason) {
    try {
        const device = getDevice(deviceId).data;
        
        const updates = {
            opened_by: newTechnician,
            handed_to_another_technician: true,
            other_technician_name: newTechnician,
            notes: (device.notes || '') + `\n[${new Date().toISOString()}] تم التحويل إلى ${newTechnician}. ${reason ? 'السبب: ' + reason : ''}`
        };
        
        const updateResult = updateDevice(deviceId, updates);
        
        if (updateResult.success) {
            addTimelineEntry({
                device_id: deviceId,
                status: 'تم تحويل الجهاز',
                note: `تم التحويل إلى ${newTechnician} - ${reason || 'بدون سبب'}`,
                performed_by: 'System'
            });
        }
        
        return updateResult;
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function deliverDevice(deviceId, price, deliveredBy, notes) {
    try {
        const updates = {
            price: price,
            delivered_by: deliveredBy,
            delivered_to_customer: true,
            status: 'delivered'
        };
        
        const updateResult = updateDevice(deviceId, updates);
        
        if (updateResult.success && notes) {
            addTimelineEntry({
                device_id: deviceId,
                status: 'تم تسليم الجهاز',
                note: notes,
                performed_by: deliveredBy
            });
        }
        
        return updateResult;
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

// ============================================
// STATISTICS
// ============================================

function getStatistics() {
    try {
        const devices = getDevices().data || [];
        
        const today = new Date().toDateString();
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        
        const stats = {
            total: devices.length,
            newToday: devices.filter(d => new Date(d.date_created).toDateString() === today).length,
            inProgress: devices.filter(d => ['in_progress', 'received', 'diagnosing', 'repairing', 'testing'].includes(d.status)).length,
            delivered: devices.filter(d => d.status === 'delivered').length,
            rejected: devices.filter(d => d.status === 'rejected').length,
            totalProfit: devices.reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0),
            monthlyProfit: devices
                .filter(d => new Date(d.date_created) >= monthStart && d.status === 'delivered')
                .reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0)
        };
        
        return { success: true, data: stats };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function getTechniciansStats() {
    try {
        const devices = getDevices().data || [];
        const techniciansList = ['مهندس حسام', 'حسن محمد', 'زياد خالد', 'رضا بودي', 'يوسف محمد', 'علي خالد'];
        
        const technicians = techniciansList.map(name => {
            const techDevices = devices.filter(d => d.opened_by === name || d.other_technician_name === name);
            return {
                name: name,
                total: techDevices.length,
                inProgress: techDevices.filter(d => ['in_progress', 'received', 'diagnosing', 'repairing', 'testing'].includes(d.status)).length,
                finished: techDevices.filter(d => d.status === 'delivered').length,
                profit: techDevices.reduce((sum, d) => sum + (parseFloat(d.price) || 0), 0)
            };
        });
        
        return { success: true, data: technicians };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function getProfitReport(period) {
    try {
        const devices = getDevices().data || [];
        const deliveredDevices = devices.filter(d => d.status === 'delivered' && d.price);
        
        const months = {};
        const monthNames = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 
                           'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        
        deliveredDevices.forEach(device => {
            const date = new Date(device.last_update || device.date_created);
            const monthKey = `${date.getFullYear()}-${date.getMonth()}`;
            const monthName = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;
            
            if (!months[monthKey]) {
                months[monthKey] = { month: monthName, count: 0, total: 0 };
            }
            
            months[monthKey].count++;
            months[monthKey].total += parseFloat(device.price) || 0;
        });
        
        const report = Object.values(months).sort((a, b) => {
            const [monthA, yearA] = a.month.split(' ');
            const [monthB, yearB] = b.month.split(' ');
            return yearB - yearA || monthB - monthA;
        });
        
        return { success: true, data: report };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

// ============================================
// AI OPERATIONS
// ============================================

function askAI(query) {
    // This function can be extended to call external AI APIs
    // For now, return a basic response
    return {
        success: true,
        data: {
            response: `سؤالك: "${query}"\n\nللحصول على إجابة دقيقة، يرجى استخدام المساعد الذكي Alion في الواجهة الرئيسية.`
        }
    };
}

// ============================================
// IMPORT/EXPORT OPERATIONS
// ============================================

function importInitialData(data) {
    try {
        const sheet = getDevicesSheet();
        
        if (!data || !Array.isArray(data)) {
            return { success: false, error: 'Invalid data format' };
        }
        
        const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
        
        for (const device of data) {
            const row = [];
            for (let i = 0; i < headers.length; i++) {
                const header = headers[i];
                if (device[header] !== undefined) {
                    row.push(device[header]);
                } else if (header === 'id' && !device.id) {
                    row.push('DEV_' + new Date().getTime() + '_' + Math.random().toString(36).substr(2, 5));
                } else {
                    row.push('');
                }
            }
            sheet.appendRow(row);
        }
        
        // Update config
        const configSheet = initializeSpreadsheet().getSheetByName(CONFIG.SHEET_NAMES.CONFIG);
        const configData = configSheet.getDataRange().getValues();
        let lastImportRow = -1;
        
        for (let i = 0; i < configData.length; i++) {
            if (configData[i][0] === 'last_import') {
                lastImportRow = i + 1;
                break;
            }
        }
        
        if (lastImportRow !== -1) {
            configSheet.getRange(lastImportRow, 2).setValue(new Date().toISOString());
        }
        
        return { success: true, message: `Imported ${data.length} devices successfully` };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

function exportAllData() {
    try {
        const devices = getDevices().data || [];
        const timeline = getTimelineSheet().getDataRange().getValues();
        
        return {
            success: true,
            data: {
                devices: devices,
                timeline: timeline,
                exportDate: new Date().toISOString()
            }
        };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}

// ============================================
// SYSTEM OPERATIONS
// ============================================

function getSystemInfo() {
    try {
        const devicesCount = getDevices().data?.length || 0;
        const timelineCount = getTimelineSheet().getLastRow() - 1;
        
        return {
            success: true,
            data: {
                version: '2.0.0',
                devicesCount: devicesCount,
                timelineEntries: timelineCount,
                lastUpdate: new Date().toISOString(),
                spreadsheetId: CONFIG.SPREADSHEET_ID
            }
        };
    } catch (error) {
        return { success: false, error: error.toString() };
    }
}