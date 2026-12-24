// Finds a browser and a Python for the page tests. CHROME and PYTHON override what it picks.
const {chromium}=require('playwright-core');
const launch=()=>chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chrome'});
module.exports={launch,PY:process.env.PYTHON||'python'};
