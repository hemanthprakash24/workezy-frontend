import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {MemoryRouter} from 'react-router-dom';
import {describe,it,expect,vi} from 'vitest';
import api from '../api/client';
import {agencyApi,privateCvApi} from '../api/agencyApi';
import {ScreeningResults} from '../components/ScreeningResults';
import {RequirementCreate} from '../pages/agency/RequirementCreate';

vi.mock('../api/client',()=>({default:{get:vi.fn(),post:vi.fn()}}));

describe('HireSmart processing boundaries',()=>{
  it('renders manual activation without slot purchase or paid execution',()=>{
    const html=renderToStaticMarkup(<MemoryRouter><RequirementCreate/></MemoryRouter>);
    expect(html).toContain('Create Requirement');
    expect(html).toContain('Optional and free within your daily limit');
    expect(html).not.toContain('Available after activation');
    expect(html).not.toContain('Buy Slots');
    expect(html).not.toContain('Available Slots');
    expect(api.post).not.toHaveBeenCalled();
  });

  it('does not render original identities in a locked result panel',()=>{
    const html=renderToStaticMarkup(<ScreeningResults id="req" source="private_cv" labels={new Map([['subject','Original document owner']])}/>);
    expect(html).not.toContain('Original document owner');
    expect(html).not.toContain('subject');
    expect(html).not.toContain('Unlock one result');
  });

  it('scopes analysis and category grants to a requirement',async()=>{
    await agencyApi.analyzeJd('Role','Description',true,'req');
    expect(api.post).toHaveBeenCalledWith('/requirements/analyze-jd',expect.objectContaining({requirementId:'req'}));
    await agencyApi.unlockCategory('req','80_plus',1);
    expect(api.post).toHaveBeenCalledWith('/requirements/req/reveal-profiles',{scoreCategory:'80_plus',count:1});
  });

  it('places the selected requirement into the private upload form',async()=>{
    await privateCvApi.uploadResumes([],'req');
    const body=vi.mocked(api.post).mock.calls.at(-1)?.[1] as FormData;
    expect(body.get('requirementId')).toBe('req');
  });
});
