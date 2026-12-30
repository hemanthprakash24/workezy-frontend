#!/usr/bin/env node
import { exec } from 'node:child_process';
const url = process.argv[2] === 'candidate'
  ? 'https://www.workezzy.co.in/candidate/login'
  : 'https://www.workezzy.co.in/agency';
const cmd = process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`;
exec(cmd, (err) => {
  if (err) console.log(`Open in browser: ${url}`);
});
