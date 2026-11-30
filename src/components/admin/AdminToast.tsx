import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { ToastMessage } from '../../types/admin';

interface AdminToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const AdminToast: React.FC<AdminToastProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const getIcon = () => {
            switch (toast.type) {
              case 'success':
                return (
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5 text-emerald-400">
                      <motion.path
                        d="M5 13l4 4L19 7"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.35, ease: 'easeOut' }}
                      />
                    </svg>
                  </span>
                );
              case 'warning':
                return <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />;
              case 'error':
                return <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />;
              default:
                return <Info className="w-5 h-5 text-sky-400 shrink-0" />;
            }
          };

          const getBorderColor = () => {
            switch (toast.type) {
              case 'success':
                return 'border-emerald-500/30 bg-emerald-950/85 text-emerald-100';
              case 'warning':
                return 'border-amber-500/30 bg-amber-950/85 text-amber-100';
              case 'error':
                return 'border-rose-500/30 bg-rose-950/85 text-rose-100';
              default:
                return 'border-sky-500/30 bg-slate-900/90 text-slate-100';
            }
          };

          return (
            <motion.div
              key={toast.id}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-2xl backdrop-blur-xl ${getBorderColor()}`}
            >
              {getIcon()}
              <div className="flex-1 text-xs">
                <p className="font-semibold text-sm">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 opacity-80 leading-relaxed">{toast.description}</p>
                )}
              </div>
              <button
                onClick={() => onDismiss(toast.id)}
                className="p-1 rounded-lg hover:bg-white/10 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                aria-label="Dismiss toast"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
