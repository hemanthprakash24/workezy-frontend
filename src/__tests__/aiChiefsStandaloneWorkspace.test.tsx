import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { AiChiefsSidebar } from '../components/AiChiefsSidebar';
import { AiChiefsBusinessLogin } from '../pages/AiChiefsBusinessLogin';

afterEach(()=>useAuthStore.getState().logout());
describe('Independent AI Boardroom workspace',()=>{
  it('does not show HireSmart navigation to an AI Boardroom-only business account',()=>{
    useAuthStore.getState().setAuth('synthetic-test-token',{id:'synthetic',agencyId:'synthetic',email:'test@example.invalid',fullName:'Synthetic Owner',role:'agency_admin',productAccountType:'ai_chiefs_only'});
    const html=renderToStaticMarkup(<MemoryRouter initialEntries={['/agency/ai-ceo']}><AiChiefsSidebar/></MemoryRouter>);
    expect(html).toContain('AI Boardroom workspace navigation');expect(html).toContain('AI Chief Sales Officer');expect(html).toContain('My products');expect(html).not.toContain('Back to HireSmart');
  });
  it('renders the product-specific workspace login and checkout login directions',()=>{
    const workspace=renderToStaticMarkup(<MemoryRouter initialEntries={['/ai-chiefs/login?workspace=ai-ceo']}><AiChiefsBusinessLogin/></MemoryRouter>);
    expect(workspace).toContain('Sign in to workspace');expect(workspace).toContain('No HireSmart subscription required.');expect(workspace).not.toContain('Agency Login');expect(workspace).toContain('Forgot Password?');expect(workspace).toContain('OTP Login');
    const purchase=renderToStaticMarkup(<MemoryRouter initialEntries={['/ai-chiefs/login?purchase=ai-ceo&amp;period=annual']}><AiChiefsBusinessLogin/></MemoryRouter>);
    expect(purchase).toContain('Sign in and review plan');
  });
});
