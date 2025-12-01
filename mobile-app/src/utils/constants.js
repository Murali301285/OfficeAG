// Test Drive Status Options
export const TEST_DRIVE_STATUS = {
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
    QUOTATION_SENT: 'Quotation Sent',
    BOOKED: 'Booked',
    LOST: 'Lost',
};

export const STATUS_OPTIONS = Object.values(TEST_DRIVE_STATUS);

// User Roles
export const USER_ROLES = {
    ADMIN: 'admin',
    SALES_ENGINEER: 'sales_engineer',
};

// Status Colors for UI
export const STATUS_COLORS = {
    [TEST_DRIVE_STATUS.IN_PROGRESS]: '#3b82f6', // blue
    [TEST_DRIVE_STATUS.COMPLETED]: '#10b981', // green
    [TEST_DRIVE_STATUS.QUOTATION_SENT]: '#a855f7', // purple
    [TEST_DRIVE_STATUS.BOOKED]: '#059669', // emerald
    [TEST_DRIVE_STATUS.LOST]: '#ef4444', // red
};

// File upload limits
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_VOICE_SIZE = 10 * 1024 * 1024; // 10MB

// Allowed file types
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

// Storage paths
export const STORAGE_PATHS = {
    CUSTOMERS: 'customers',
    DOCUMENTS: 'documents',
    VEHICLES: 'vehicles',
    FEEDBACK: 'feedback',
};

// Colors
export const COLORS = {
    primary: '#0ea5e9',
    primaryDark: '#0284c7',
    secondary: '#d946ef',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
    white: '#ffffff',
    black: '#000000',
    gray: {
        50: '#f9fafb',
        100: '#f3f4f6',
        200: '#e5e7eb',
        300: '#d1d5db',
        400: '#9ca3af',
        500: '#6b7280',
        600: '#4b5563',
        700: '#374151',
        800: '#1f2937',
        900: '#111827',
    },
};
