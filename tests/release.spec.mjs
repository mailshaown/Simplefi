import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
let server, url;
const base=resolve('out');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.ico':'image/x-icon','.txt':'text/plain'};
test.beforeAll(async()=>{
  server=createServer(async(req,res)=>{
    try {
      const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(!pathname.startsWith('/Simplefi/')){res.writeHead(404).end();return;}
      let file=resolve(base,'.'+pathname.slice('/Simplefi'.length));
      if(file!==base&&!file.startsWith(base+sep)){res.writeHead(403).end();return;}
      if((await stat(file)).isDirectory())file=resolve(file,'index.html');
      const data=await readFile(file);
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'}).end(data);
    } catch {res.writeHead(404).end();}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  url='http://127.0.0.1:'+server.address().port+'/Simplefi/';
});
test.afterAll(async()=>{if(server)await new Promise(r=>server.close(r));});
test('workspace bundles, theme and calculator navigation',async({page})=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(url);
  await expect(page.getByRole('heading',{name:'Money made simple.'})).toBeVisible();
  await page.getByRole('button',{name:'Dark',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-sf-theme','dark');
  await page.getByRole('button',{name:'Auto',exact:true}).click();
  await expect(page.locator('html')).toHaveAttribute('data-sf-theme','auto');
  await page.locator('#nav-bundles').click();
  await page.getByRole('button',{name:/Homebuyer Readiness/}).click();
  await expect(page.locator('#workspace-active-status')).toContainText('Homebuyer Readiness');
  await page.locator('#workspace-customize-btn').click();
  await page.locator('#workspace-select-all-btn').click();
  await expect(page.locator('#workspace-active-status')).toContainText('10');
  await page.locator('#workspace-clear-btn').click();
  await expect(page.locator('#workspace-empty-state')).toBeVisible();
  await page.locator('#nav-all').click();
  await expect(page.locator('#snapshot-title')).toBeAttached();
  await page.locator('#nav-focus').click();
  await expect(page.locator('#focus-select option')).toHaveCount(10);
  expect(errors).toEqual([]);
});
for(const theme of ['Light','Dark']){
  test('WCAG automated scan '+theme,async({page},testInfo)=>{
    await page.goto(url);
    await page.getByRole('button',{name:theme,exact:true}).click();
    const failures=[];
    async function scan(view){
      const r=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();
      await testInfo.attach(view+'-'+theme,{body:JSON.stringify(r.violations,null,2),contentType:'application/json'});
      for(const v of r.violations) console.log(JSON.stringify({view,theme,rule:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
      failures.push(...r.violations.map(v=>view+': '+v.id+' ('+v.nodes.length+' nodes)'));
    }
    for(const view of ['hub','bundles','workspace','all','settings','focus']){
      await page.locator('#nav-'+view).click();
      await scan(view);
    }
    for(const option of await page.locator('#focus-select option').evaluateAll(nodes=>nodes.map(n=>n.value))){
      await page.locator('#focus-select').selectOption(option);
      await scan('focus-'+option);
    }
    expect(failures).toEqual([]);
  });
}
test('mobile reflow at 320 CSS pixels',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(url);
  for(const view of ['hub','bundles','workspace','all','settings','focus']){
    await page.locator('#nav-'+view).click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  }
});
