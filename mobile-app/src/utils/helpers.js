import { format, parseISO, differenceInMinutes } from 'date-fns';

/**
 * Format a date object or timestamp to string
 */
export const formatDate = (date, formatStr = 'dd/MM/yyyy') => {
    if (!date) return '-';

    try {
        if (date?.toDate) {
            // Firestore Timestamp
            return format(date.toDate(), formatStr);
        } else if (typeof date === 'string') {
            return format(parseISO(date), formatStr);
        } else {
            return format(date, formatStr);
        }
    } catch (error) {
        console.error('Error formatting date:', error);
        return '-';
    }
};

/**
 * Format datetime with time
 */
export const formatDateTime = (date) => {
    return formatDate(date, 'dd/MM/yyyy HH:mm');
};

/**
 * Calculate duration in minutes between two dates
 */
export const calculateDuration = (startTime, endTime) => {
    if (!startTime || !endTime) return null;

    try {
        const start = startTime?.toDate ? startTime.toDate() : new Date(startTime);
        const end = endTime?.toDate ? endTime.toDate() : new Date(endTime);
        return differenceInMinutes(end, start);
    } catch (error) {
        console.error('Error calculating duration:', error);
        return null;
    }
};

/**
 * Format duration in minutes to human-readable string
 */
export const formatDuration = (minutes) => {
    if (!minutes && minutes !== 0) return '-';

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0) {
        return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
};

/**
 * Generate unique test drive ID: DDMMYYYY_SLNO
 */
export const generateTestDriveId = (sequenceNumber) => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();
    const slno = String(sequenceNumber).padStart(3, '0');

    return `${day}${month}${year}_${slno}`;
};

/**
 * Get today's date key for counter: DDMMYYYY
 */
export const getTodayKey = () => {
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = now.getFullYear();

    return `${day}${month}${year}`;
};

/**
 * Format phone number
 */
export const formatPhoneNumber = (phone) => {
    if (!phone) return '-';

    // Remove all non-numeric characters
    const cleaned = phone.replace(/\D/g, '');

    // Format as +91 XXXXX XXXXX for Indian numbers
    if (cleaned.length === 10) {
        return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
    }

    return phone;
};

/**
 * Validate phone number (Indian format)
 */
export const isValidPhoneNumber = (phone) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length === 10 && /^[6-9]\d{9}$/.test(cleaned);
};

/**
 * Validate email
 */
export const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Truncate text
 */
export const truncateText = (text, maxLength = 50) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
};

/**
 * Get initials from name
 */
export const getInitials = (name) => {
    if (!name) return '?';

    const parts = name.trim().split(' ');
    if (parts.length === 1) {
        return parts[0].charAt(0).toUpperCase();
    }

    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};
