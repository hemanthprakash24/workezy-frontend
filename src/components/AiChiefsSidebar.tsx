import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Bot, Brain, BriefcaseBusiness, CreditCard, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
export function AiChiefsSidebar(){
  const {logout}=useAuthStore();
  return <aside aria-label="AI Boardroom workspace navigation" className="w-full shrink-0 border-b border-violet-200 bg-white p-4 lg:w-64 lg:border-b-0 lg:border-r lg:min-h-screen">
    <Link to="/ai-chiefs" className="flex gap-2 items-center text-xl font-extrabold text-violet-800"><Bot className="h-6 w-6"/>AI Boardroom</Link>
    <p className="text-xs text-slate-600 mt-1">Workezzy business leadership workspace</p>
    <nav className="mt-4 flex flex-wrap lg:flex-col gap-2">
      {([{to:'/agency/my-work',label:'My Work Portal',icon:BriefcaseBusiness},{to:'/agency/ai-ceo',label:'AI CEO',icon:Brain},{to:'/agency/ai-cso',label:'AI Chief Sales Officer',icon:Bot},{to:'/my-products',label:'My products',icon:BriefcaseBusiness},{to:'/ai-chiefs',label:'Plans and subscriptions',icon:CreditCard}]).map(item=><NavLink key={item.to} to={item.to} end className={({isActive})=>`flex gap-2 items-center rounded-lg px-3 py-2 text-sm font-semibold ${isActive?'bg-violet-100 text-violet-900':'text-slate-700 hover:bg-slate-100'}`}><item.icon className="h-4 w-4"/>{item.label}</NavLink>)}
      <button type="button" onClick={logout} className="flex gap-2 items-center px-3 py-2 text-sm font-semibold text-slate-700"><LogOut className="h-4 w-4"/>Sign out</button>
    </nav>
  </aside>;
}
