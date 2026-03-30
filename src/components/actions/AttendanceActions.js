import axios from '@/components/api/axios';

export const getAttendanceStatus = (cb) =>
    axios.get('/attendance/status')
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

export const getAttendanceList = (params, cb) =>
    axios.get('/attendance/list', { params })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Export attendance report (.xlsx) for a date range (returns a Blob)
export const exportAttendance = (params, cb) =>
    axios.get('/attendance/export', { params, responseType: 'blob' })
        .then((response) => {
            cb(response.data, null, response.headers);
        })
        .catch((err) => {
            cb(null, err);
        });

export const toggleAttendance = (enabled, cb) =>
    axios.post('/attendance/toggle', { enabled })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

export const signinAttendance = (data, cb) => {
    // Create FormData if photo is included
    const formData = new FormData();
    
    Object.keys(data).forEach(key => {
        if (key === 'photo' && data[key] instanceof File) {
            formData.append(key, data[key]);
        } else if (data[key] !== null && data[key] !== undefined) {
            formData.append(key, data[key]);
        }
    });

    const config = {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    };

    return axios.post('/attendance/signin', formData, config)
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });
};

export const signoutAttendance = (cb) =>
    axios.post('/attendance/signout', null, { timeout: 60000 })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

export const signoutAllUsers = (data, cb) =>
    axios.post('/attendance/signout-all', data)
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// QR Code Management (Admin only)
export const generateQRCode = (data, cb) =>
    axios.post('/attendance/qr/generate', data)
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

export const getQRCode = (params, cb) =>
    axios.get('/attendance/qr/get', { params })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

export const refreshQRCode = (data, cb) =>
    axios.post('/attendance/qr/refresh', data)
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

export const listQRCodes = (params, cb) =>
    axios.get('/attendance/qr/list', { params })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Auto-generate QR code for BRANCH users
export const autoGenerateQRCode = (cb) =>
    axios.get('/attendance/qr/auto-generate')
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Get branch list with attendance details (for logistics users)
export const getAttendanceBranches = (cb) =>
    axios.get('/attendance/branches')
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Toggle branch-level attendance (for logistics users)
export const toggleBranchAttendance = (branchId, enabled, cb) =>
    axios.post('/attendance/branch/toggle', { branch_id: branchId, enabled })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Get branch users with attendance data (for view branch attendance users)
export const getBranchUsersAttendance = (params, cb) => {
    if (typeof params === 'function') {
        // Backward compatibility: if params is a callback function
        cb = params;
        params = {};
    }
    return axios.get('/attendance/branch-users', { params })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });
};

// Get users for selected branch (attendance admin dropdown)
export const getAttendanceUsers = (params, cb) =>
    axios.get('/attendance/users', { params })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Toggle attendance for a specific user (for view branch attendance users)
export const toggleUserAttendance = (userId, enabled, cb) =>
    axios.post('/attendance/user/toggle', { user_id: userId, enabled })
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Get previous day attendance (for BRANCH users)
export const getPreviousDayAttendance = (cb) =>
    axios.get('/attendance/previous-day')
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

// Get device IP address for QR code generation
export const getDeviceIP = (cb) =>
    axios.get('/attendance/device-ip')
        .then((response) => {
            cb(response.data, null);
        })
        .catch((err) => {
            cb(null, err);
        });

