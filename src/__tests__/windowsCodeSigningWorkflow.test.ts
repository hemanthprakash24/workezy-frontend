import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const windowsDir = path.resolve(__dirname, '../../clients/windows');
const workflowFile = path.resolve(__dirname, '../../.github/workflows/windows-code-signing.yml');

describe('Windows Cyber THaD code-signing workflow', () => {
  it('covers service, companion, installer scripts, SHA-256 timestamping, and verification', () => {
    const script = fs.readFileSync(path.join(windowsDir, 'sign-release.ps1'), 'utf8');
    expect(script).toContain('CyberShieldService.exe');
    expect(script).toContain('CyberShield.exe');
    expect(script).toContain('install-service.ps1');
    expect(script).toContain('uninstall-service.ps1');
    expect(script).toContain('/fd SHA256');
    expect(script).toContain('/tr ');
    expect(script).toContain('verify /pa /all');
    expect(script).toContain('windows-release-manifest.json');
    expect(script).not.toMatch(/Set-MpPreference|DisableRealtimeMonitoring|VerifiedAndReputablePolicyState/i);
  });

  it('defines CI workflow for Trusted Signing and PFX fallback with verification', () => {
    const yaml = fs.readFileSync(workflowFile, 'utf8');
    expect(yaml).toContain('build-service.ps1');
    expect(yaml).toContain('azure/trusted-signing-action');
    expect(yaml).toContain('sign-release.ps1 -Mode VerifyOnly');
    expect(yaml).toContain('windows-release-manifest.json');
  });
});
