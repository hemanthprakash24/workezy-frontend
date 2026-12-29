import {describe,it,expect,vi} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import api from '../api/client';
import {Dashboard,canCheck,shield} from '../api/cyberShield';
import {Catalog} from '../pages/agency/AddOns';
import {HireSmartSidebar} from '../components/HireSmartSidebar';
vi.mock('../api/client',()=>({default:{get:vi.fn(),post:vi.fn(async()=>({data:{}})),put:vi.fn(),delete:vi.fn()}}));

const data:Dashboard={
  owner:true,myStatus:'accepted',notice:'',examples:[],enabled:[1],plans:[],products:[],
  seats:[],incidents:[],devices:[{id:'demo-id',label:'Shop',kind:'computer'}],
  subscription:{active:true,expiresAt:'2099-01-01',plan:{name:'Personal',pricePaise:29900,employees:1,devices:1,months:1,code:'personal'}}
};
describe('CyberShield add-ons',()=>{
  it('renders Add-ons in the workspace and retains AI CEO',()=>{
    const html=renderToStaticMarkup(<MemoryRouter><HireSmartSidebar/></MemoryRouter>);
    expect(html).toContain('/agency/addons');
    expect(html).toContain('/agency/ai-ceo');
  });
  it('shows planned products, paid catalog and no checkout or protection claims',()=>{
    const html=renderToStaticMarkup(<MemoryRouter><Catalog data={{...data,plans:[data.subscription!.plan],products:[{name:'Supply',description:'Coming'}],subscription:null}}/></MemoryRouter>);
    for(const text of ['Supply','AI Chief Sales Officer','AI Finance Officer','AI Operations Officer','AI CEO','CyberShield AI','299.00','No subscription'])expect(html).toContain(text);
    expect(html).not.toMatch(/trial|free|subscribe now|protected/i);
  });
  it('requires an unexpired term, accepted seat, configured check and device',()=>{
    expect(canCheck(data,1)).toBe(true);
    expect(canCheck(data,2)).toBe(false);
    for(const state of [{subscription:null},{subscription:{...data.subscription!,expiresAt:'2001-01-01'}},{myStatus:'invited' as const},{devices:[]},{subscription:{...data.subscription!,active:false}}])
      expect(canCheck({...data,...state},1)).toBe(false);
  });
  it('uses a separate simulation endpoint with engine number only',async()=>{
    await shield.demo(3);
    expect(api.post).toHaveBeenCalledWith('/cybershield/demo',{engine:3});
  });
  it('submits only commercial policy fields when publishing',()=>{
    shield.save(data);
    expect(api.put).toHaveBeenCalledWith('/cybershield/admin',{enabled:[1],plans:[],products:[]});
  });
});
