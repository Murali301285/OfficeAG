import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', cancelText = 'Cancel', type = 'danger' }) => {
    if (!isOpen) return null;

    const typeStyles = {
        danger: 'btn-danger',
        warning: 'bg-gradient-to-r from-orange-600 to-orange-700 hover:from-orange-700 hover:to-orange-800 text-white font-semibold px-6 py-2.5 rounded-lg shadow-md hover:shadow-lg transition-all duration-200 active:scale-95',
        primary: 'btn-primary',
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            ></div>

            {/* Dialog */}
            <div className="flex min-h-full items-center justify-center p-4">
                <div
                    className="glass-card max-w-md w-full animate-slide-up"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-6">
                        {/* Icon */}
                        <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full bg-red-100">
                            <AlertTriangle className="text-red-600" size={24} />
                        </div>

                        {/* Title */}
                        <h3 className="text-xl font-bold text-slate-900 text-center mb-2">
                            {title}
                        </h3>

                        {/* Message */}
                        <p className="text-slate-600 text-center mb-6">{message}</p>

                        {/* Actions */}
                        <div className="flex items-center space-x-3">
                            <button onClick={onClose} className="btn-secondary flex-1">
                                {cancelText}
                            </button>
                            <button onClick={onConfirm} className={`${typeStyles[type]} flex-1`}>
                                {confirmText}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
