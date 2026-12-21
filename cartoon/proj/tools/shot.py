import asyncio, json, sys
from playwright.async_api import async_playwright
items=json.load(open(sys.argv[1])); out=sys.argv[2]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':2000,'height':1400})
        pg.on("pageerror", lambda e: print("ERR", e))
        await pg.set_content("<html><body style='margin:0'></body></html>")
        await pg.evaluate("window.ITEMS=%s"%json.dumps(items))
        await pg.add_script_tag(content=open('sheet.js').read())
        await pg.wait_for_function("window.DONE === true", timeout=60000)
        el=await pg.query_selector('canvas'); await el.screenshot(path=out); await b.close()
asyncio.run(main())
