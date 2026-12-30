import axios from 'axios';
import { clearCyberCustomerSession } from '../store/cyberCustomerSession';

// The shared agency API interceptor must neither attach an agency JWT to Cyber requests,
// nor clear that portal when a standalone customer JWT has expired.
const cyberCustomerApi=axios.create({
  baseURL:import.meta.env.VITE_API_URL || '/api',
  headers:{'Content-Type':'application/json'},
});
cyberCustomerApi.interceptors.response.use(response=>response,error=>{
  if(error?.response?.status===401){
    const headers=error.config?.headers;
    const authorization=typeof headers?.get==='function'?headers.get('Authorization'):headers?.Authorization;
    if(typeof authorization==='string'&&authorization.startsWith('Bearer '))clearCyberCustomerSession(authorization.slice(7));
  }
  return Promise.reject(error);
});
export default cyberCustomerApi;