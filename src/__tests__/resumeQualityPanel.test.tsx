import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe,expect,it} from 'vitest';
import {ResumeQualityPanel} from '../components/ResumeQualityPanel';

const metrics={
  currentParser:'3.0.0-preview',currentAudit:'1.0.0',attempts:4,extracted:3,extractionFailed:1,
  pending:0,activated:3,uploadErrors:1,reviewNeeded:2,autoCorrected:1,critical:1,unresolvedCritical:2,
  confirmationItems:3,providerFallbacks:1,employmentCorrections:1,checked:40,unsupported:0,identityRejected:0,
  audited:3,auditFlagged:2,verifiedChecks:0,verifiedCorrect:0,conflicts:1,accuracy:null,meanMs:25,
  aiCalls:0,aiFailures:0,reportedUsd:null,pricedCalls:0,
  patterns:{invalidFile:1},discrepancies:{employer:1},verifiedFields:[],providers:[],
  daily:[],weekly:[],monthly:[],versions:[],period:'2026-01-05'
};
describe('Super Admin resume quality',()=>{
  it('keeps missing independent results distinct from extraction rate',()=>{
    const html=renderToStaticMarkup(<ResumeQualityPanel data={metrics}/>);
    expect(html).toContain('Accuracy is unavailable');
    expect(html).toContain('Invalid File');
    expect(html).not.toContain('75.0%');
    expect(html).not.toContain('since server start');
    for(const label of ['Daily','Weekly','Monthly','Versions'])expect(html).toContain(label);
  });
  it('renders actual trend data, accuracy, errors and model cost coverage',()=>{
    const html=renderToStaticMarkup(<ResumeQualityPanel data={{...metrics,daily:[metrics],
      verifiedChecks:4,verifiedCorrect:3,accuracy:75,verifiedFields:[{field:'role',checked:4,incorrect:1}],
      providers:[{provider:'groq',model:'test-model',phase:'parse',calls:2,successful:1,meanMs:20,
        input:123,output:22,metered:1,priced:1,costUsd:0.0012}]}}/>);
    for(const value of ['2026-01-05','75.0%','test-model','0.001200','25 ms'])expect(html).toContain(value);
    expect(html).not.toContain('NaN');
  });
});
