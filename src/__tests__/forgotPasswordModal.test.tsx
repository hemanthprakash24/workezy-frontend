import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ForgotPasswordModal } from '../components/ForgotPasswordModal';

describe('ForgotPasswordModal — 3-Step Security & Autofill Protection', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Step 1 (Reset Password email request) without any password or OTP inputs', () => {
    const html = renderToStaticMarkup(
      React.createElement(ForgotPasswordModal, {
        isOpen: true,
        onClose: () => {},
        defaultEmail: 'user@company.com',
        dark: true,
      })
    );
    expect(html).toContain('Reset Password');
    expect(html).toContain('Send Verification Code');
    expect(html).not.toContain('type="password"');
    expect(html).not.toContain('new-password');
    expect(html).not.toContain('one-time-code');
  });

  it('renders nothing when closed so sensitive state is not mounted in DOM', () => {
    const html = renderToStaticMarkup(
      React.createElement(ForgotPasswordModal, {
        isOpen: false,
        onClose: () => {},
      })
    );
    expect(html).toBe('');
  });
});
