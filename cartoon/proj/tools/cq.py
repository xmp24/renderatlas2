import asyncio,json,numpy as np,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(); pg.on("pageerror",lambda e:print("ERR",e))
        await pg.set_content("<html><body></body></html>"); await pg.add_script_tag(content=open('cq.js').read())
        await pg.wait_for_function("window.DONE===true",timeout=120000); r=await pg.evaluate("window.RES"); await b.close()
    a=np.array(r); med=a[:,1]
    print('p50 %.1f p90 %.1f p99 %.1f max %.1f (px/f @60fps, 1080w)'%(np.percentile(med,50),np.percentile(med,90),np.percentile(med,99),med.max()))
    acc=np.abs(np.diff(med)); print('acc p99 %.1f max %.1f'%(np.percentile(acc,99),acc.max()))
    print('static %%: %.1f'%(100*np.mean(med<0.15)))
    th=float(sys.argv[1]) if len(sys.argv)>1 else 70
    runs=[];cur=None
    for f,m,x in r:
        if m>th:
            if cur and f-cur[1]<=2: cur[1]=f; cur[2]=max(cur[2],m)
            else:
                cur=[f,f,m]; runs.append(cur)
    for s,e,m in runs: print('fast %.2f-%.2fs peak %.0f'%(s/60,e/60,m))
asyncio.run(main())
