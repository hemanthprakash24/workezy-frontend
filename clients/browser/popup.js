import {address} from './address.js';
const field=document.querySelector('#address');
const note=document.querySelector('#note');
async function show() {
    try {
        const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
        field.value=address(tab?.url);
    } catch { field.value=''; }
    note.textContent=field.value?
      'Only the origin is shown. No path, query, fragment or credentials are included. Nothing was submitted.':
      'Open a web page and try again. This page cannot be shared.';
    field.addEventListener('click',()=>field.select());
}
show();
