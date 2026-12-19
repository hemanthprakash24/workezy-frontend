import React from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { CandidateDashboard } from './src/pages/candidate/CandidateDashboard';
import { candidateApi } from './src/api/candidateApi';
import { useAuthStore } from './src/store/authStore';
import {groundResume} from '../backend/src/services/resumeEvidence';
const raw='Mila Reed\nmila@example.invalid\nSummary\nBuilt scheduling systems and maintained warehouse reporting tools.\nTarget role: Operations Analyst\nExperience\nNorth Studio | Analyst | Jan 2021 - Jan 2024\n- Built reporting tools using SQL.\nPersonal Projects\nShift Planner | May 2025\nSkills: SQL, Inventory planning';
const profile=groundResume(raw,{fullName:'Mila Reed',email:'mila@example.invalid',projects:[],skills:[],education:[]} as any);
const candidate={...profile,originalFileName:'sample.pdf',resumeIntelligence:profile.intelligence,preferences:{},consent:{}};
useAuthStore.setState({isAuthenticated:true});
candidateApi.getProfile=async()=>({data:{success:true,candidate,projects:profile.projects,skills:{
 all:profile.skills,currentProjectSkills:[],previousProjectSkills:profile.skills.filter(s=>s.category==='previous_project'),
 generalSkills:profile.skills.filter(s=>s.category==='general')}}} as any);
candidateApi.getApplications=async()=>({data:{success:true,applications:[]}} as any);
createRoot(document.getElementById('app')!).render(<MemoryRouter><CandidateDashboard/></MemoryRouter>);
