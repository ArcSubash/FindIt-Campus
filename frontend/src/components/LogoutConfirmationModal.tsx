import React from 'react'

interface LogoutConfirmationModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function LogoutConfirmationModal({ isOpen, onConfirm, onCancel }: LogoutConfirmationModalProps) {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: 24,
        padding: '32px 24px',
        width: '100%',
        maxWidth: 360,
        textAlign: 'center',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        animation: 'fadeIn 0.2s ease-out'
      }}>
        <div style={{
          width: 64, height: 64, borderRadius: '50%', background: 'var(--color-error-light, #fee2e2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px'
        }}>
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-error, #dc2626)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </div>
        <h2 style={{ margin: '0 0 8px', fontSize: 22, fontWeight: 700, color: 'var(--color-text)' }}>Sign Out</h2>
        <p style={{ margin: '0 0 24px', color: 'var(--color-text-secondary)', fontSize: 15, lineHeight: 1.5 }}>
          Are you sure you want to sign out of your account?
        </p>
        <div style={{ display: 'flex', gap: 12 }}>
          <button 
            onClick={onCancel}
            style={{
              flex: 1, padding: '14px 0', borderRadius: 12, border: 'none', background: 'var(--color-bg, #f3f4f6)',
              color: 'var(--color-text, #111827)', fontSize: 15, fontWeight: 600, cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button 
            onClick={onConfirm}
            style={{
              flex: 1, padding: '14px 0', borderRadius: 12, border: 'none', background: 'var(--color-error, #dc2626)',
              color: 'white', fontSize: 15, fontWeight: 600, cursor: 'pointer'
            }}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}
