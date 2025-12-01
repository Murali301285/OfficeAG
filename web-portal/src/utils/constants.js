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
    [TEST_DRIVE_STATUS.IN_PROGRESS]: 'bg-blue-100 text-blue-800 border-blue-200',
    [TEST_DRIVE_STATUS.COMPLETED]: 'bg-green-100 text-green-800 border-green-200',
    [TEST_DRIVE_STATUS.QUOTATION_SENT]: 'bg-purple-100 text-purple-800 border-purple-200',
    [TEST_DRIVE_STATUS.BOOKED]: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    [TEST_DRIVE_STATUS.LOST]: 'bg-red-100 text-red-800 border-red-200',
};

// Date format
export const DATE_FORMAT = 'dd/MM/yyyy';
export const DATETIME_FORMAT = 'dd/MM/yyyy HH:mm';

// Pagination
export const ITEMS_PER_PAGE = 10;

// File upload limits
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const MAX_VOICE_SIZE = 10 * 1024 * 1024; // 10MB

// Allowed file types
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
export const ALLOWED_DOCUMENT_TYPES = [...ALLOWED_IMAGE_TYPES, 'application/pdf'];
export const ALLOWED_AUDIO_TYPES = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/m4a'];

// Storage paths
export const STORAGE_PATHS = {
    CUSTOMERS: 'customers',
    DOCUMENTS: 'documents',
    VEHICLES: 'vehicles',
    FEEDBACK: 'feedback',
};

// ID Format
export const ID_FORMAT = 'DDMMYYYY_SLNO'; // e.g., 20112025_001

// Chart colors
export const CHART_COLORS = {
    primary: '#0ea5e9',
    secondary: '#d946ef',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
};
