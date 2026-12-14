"""Prueba de humo de Fery's: recorre los flujos principales en un navegador con tamaño de iPhone.
Uso: python tests/smoke.py  (requiere: pip install playwright && playwright install chromium)
"""
import asyncio, os, subprocess, sys, time, datetime
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIX = os.path.join(ROOT, 'tests', 'fixtures')
PORT = 8790
CHROME = os.environ.get('CHROME_PATH')
FAKE_BG = """export default async function(blob){ const bm=await createImageBitmap(blob); const c=new OffscreenCanvas(bm.width,bm.height); const x=c.getContext('2d'); x.drawImage(bm,0,0); const d=x.getImageData(0,0,c.width,c.height); for(let i=0;i<d.data.length;i+=4){ const r=d.data[i],g=d.data[i+1],b=d.data[i+2]; if(Math.abs(r-235)<14&&Math.abs(g-235)<14&&Math.abs(b-230)<14) d.data[i+3]=0; } x.putImageData(d,0,0); return await c.convertToBlob({type:'image/png'}); }"""
SHOTS = os.environ.get('SHOTS')  # carpeta opcional para capturas

async def shot(pg, name):
    if SHOTS: await pg.screenshot(path=os.path.join(SHOTS, name + '.png'))

async def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', ROOT], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1); errs = []; fails = []
    def check(cond, msg):
        print(('OK   ' if cond else 'FALLA ') + msg)
        if not cond: fails.append(msg)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(**({'executable_path': CHROME} if CHROME else {}), args=['--no-sandbox'])
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('https://esm.sh/**', lambda r: r.fulfill(status=200, content_type='application/javascript', headers={'Access-Control-Allow-Origin': '*'}, body=FAKE_BG))
            await pg.route('https://*.workers.dev/**', lambda r: r.abort())  # nunca gastar la cuota real de Gemini en pruebas
            await pg.route('https://api.open-meteo.com/**', lambda r: r.fulfill(status=200, content_type='application/json', body='{"current":{"temperature_2m":14,"weather_code":3},"daily":{"time":[],"temperature_2m_max":[],"temperature_2m_min":[],"weather_code":[]}}'))
            await pg.clock.install(time=datetime.datetime(2027, 1, 22, 9, 0, 0))
            celebs = []
            async def dismiss(loc):
                celebs.append(1); await loc.click()
            await pg.add_locator_handler(pg.locator('[data-a="celebrated"]'), dismiss, no_wait_after=True)
            await pg.goto(f'http://localhost:{PORT}/'); await pg.clock.run_for(1500)
            await pg.wait_for_selector('h1', timeout=8000); check(await pg.locator('h1').count() > 0, 'Inicio carga')
            for f, cat, brand in [('blusa.jpg', 'blusas', 'Zara'), ('pantalon.jpg', 'pantalones', 'Mango'), ('zapatos.jpg', 'zapatos', 'Massimo Dutti'), ('abrigo.jpg', 'abrigos', 'Zara'), ('falda.jpg', 'faldas', 'Mango')]:
                await pg.click('[data-a="add"] >> nth=0'); await pg.set_input_files('input[data-in="photo"]', os.path.join(FIX, f)); await pg.clock.run_for(3000); await pg.wait_for_timeout(1500)
                await pg.click(f'[data-a="aCat"][data-v="{cat}"]'); await pg.fill('input[data-in="brand"]', brand)
                await pg.click('[data-a="saveItem"]'); await pg.wait_for_timeout(600)
                await pg.click('.nav [data-v="inicio"]'); await pg.wait_for_timeout(200)
            n = await pg.evaluate("S.items.length"); check(n == 5, f'5 prendas guardadas ({n})')
            cut = await pg.evaluate("S.items.filter(i=>i.img && i.img.type==='image/png').length"); check(cut == 5, 'fondo quitado en todas')
            await shot(pg, '01-inicio')
            await pg.click('.nav [data-v="armar"]'); await pg.wait_for_timeout(300)
            check(await pg.locator('.av img').count() >= 3, 'avatar vestido en Armar')
            await shot(pg, '02-armar')
            sl = await pg.evaluate("(()=>{const r=[...document.querySelectorAll('.scrollx')].find(e=>e.querySelector('[data-a=avAcc]')); r.scrollLeft=150; const v=r.scrollLeft; r.querySelectorAll('[data-a=avAcc]')[5].click(); return v})()")
            await pg.wait_for_timeout(300)
            sl2 = await pg.evaluate("[...document.querySelectorAll('.scrollx')].find(e=>e.querySelector('[data-a=avAcc]')).scrollLeft")
            check(sl > 0 and abs(sl2 - sl) < 2, f'la fila de accesorios no regresa al inicio ({sl} -> {sl2})')
            await pg.evaluate("S.lookAcc=[]; render()")
            await pg.click('[data-a="saveLook"]'); await pg.click('[data-a="wear"]'); await pg.wait_for_timeout(400)
            check(await pg.locator('.sheet').count() == 1, 'pide foto del outfit al ponérselo')
            await pg.set_input_files('input[data-in="wearPhoto"]', os.path.join(FIX, 'blusa.jpg')); await pg.wait_for_function('S.wears.some(w=>w.photo)', timeout=8000)
            check(await pg.evaluate("S.wears.some(w=>w.photo)"), 'foto del outfit guardada')
            await pg.click('[data-a="shareLook"]'); await pg.wait_for_timeout(2500)
            check(await pg.evaluate("!!(S.shareImg && S.shareImg.blob && S.shareImg.blob.size > 20000)"), 'imagen para compartir generada')
            await shot(pg, '07-compartir')
            await pg.click('button[data-a="closeShare"]')
            await pg.click('[data-a="like"][data-v="1"]'); await pg.wait_for_timeout(200)
            check(await pg.evaluate("Object.keys(S.prefs.pairs).length") > 0, 'Me encanta guarda el gusto')
            await pg.click('.nav [data-v="closet"]'); await pg.click('[data-a="cat"][data-c="blusas"]'); await pg.click('[data-a="item"]'); await pg.click('[data-a="eLaundry"]'); await pg.wait_for_timeout(200)
            await pg.click('button[data-a="closeSheet"]')
            sug = await pg.evaluate("Array.from({length:20},()=>suggest().top).filter(x=>x===S.items.find(i=>i.cat==='blusas').id).length")
            check(sug == 0, 'prenda en lavandería no se sugiere')
            await pg.click('[data-a="go"][data-v="closet"]'); await pg.click('[data-a="laundryAll"]'); await pg.wait_for_timeout(200)
            await pg.click('.nav [data-v="looks"]'); await pg.click('[data-a="ltab"][data-v="diario"]'); await pg.wait_for_timeout(300)
            check(await pg.locator('[data-a="dDay"] img').count() >= 1, 'diario muestra la foto en el calendario')
            await shot(pg, '08-diario')
            await pg.click('.nav [data-v="looks"]'); await pg.click('[data-a="ltab"][data-v="semana"]'); await pg.wait_for_timeout(300)
            check(await pg.locator('[data-a="wOpen"]').count() == 7, 'plan de 7 días')
            await shot(pg, '06-semana')
            for extra in os.environ.get('EXTRA_STEPS', '').split(';'):
                if extra: await pg.evaluate(extra)
            await pg.click('.nav [data-v="closet"]'); await pg.click('[data-a="go"][data-v="stats"]'); await pg.wait_for_timeout(300)
            check(await pg.locator('text=TU PALETA').count() == 1, 'estadísticas del closet')
            await shot(pg, '10-numeros')
            await pg.click('.nav [data-v="closet"]'); await pg.click('[data-a="go"][data-v="compra"]'); await pg.set_input_files('input[data-in="compraPhoto"]', os.path.join(FIX, 'falda.jpg')); await pg.clock.run_for(3000); await pg.wait_for_timeout(1500)
            check(await pg.locator('[data-a="compraWish"]').count() == 1, '¿Me lo compro? da veredicto')
            await shot(pg, '11-compra')
            await pg.click('[data-a="compraWish"]'); await pg.wait_for_timeout(400)
            check(await pg.evaluate("S.wish.length") == 1, 'lista de deseos guarda')
            await pg.click('.nav [data-v="closet"]'); await pg.click('[data-a="go"][data-v="inspo"]'); await pg.set_input_files('input[data-in="inspoPhoto"]', os.path.join(FIX, 'abrigo.jpg')); await pg.wait_for_timeout(800)
            check(await pg.evaluate("S.inspo.length && S.inspo[0].pal.length") > 0, 'inspiración detecta colores')
            await pg.click('[data-a="recrear"]'); await pg.wait_for_timeout(300)
            check(await pg.evaluate("S.view") == 'armar', 'recrear abre el look en Armar')
            await pg.click('.nav [data-v="inicio"]'); await pg.click('[data-a="go"][data-v="logros"]'); await pg.wait_for_timeout(400)
            xp = await pg.evaluate("S.game.xp"); check(xp > 50, f'XP acumulada ({xp})')
            check(await pg.evaluate("!!S.game.unlocked.primera"), 'logro Primera prenda desbloqueado')
            check(len(celebs) > 0, f'celebraciones mostradas ({len(celebs)})')
            await shot(pg, '09-logros')
            await pg.click('.nav [data-v="chat"]'); await pg.wait_for_timeout(300)
            for q in ['hola', 'que me pongo para una cena', 'que combina con mi blusa rosa', 'arma mi maleta para 3 dias']:
                await pg.fill('#msg', q); await pg.press('#msg', 'Enter'); await pg.clock.run_for(1500); await pg.wait_for_timeout(200)
            pets = await pg.evaluate("S.chat.filter(m=>m.from==='pet').length"); check(pets == 4, f'Petunia contesta en el chat ({pets})')
            async def fake_ia(route):
                import json as _j
                body = _j.loads(route.request.post_data or '{}'); cl = body.get('closet', [])
                top = next((c['id'] for c in cl if c['tipo'] == 'blusa'), None); bot = next((c['id'] for c in cl if c['tipo'] == 'falda'), None)
                await route.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=_j.dumps({'texto': 'Hola desde la IA', 'animo': 'guino', 'outfit': {'top': top, 'bottom': bot, 'shoes': 'inventado'}}))
            await pg.route('https://petunia-ia.test/**', fake_ia)
            await pg.evaluate("S.settings.iaUrl='https://petunia-ia.test/'")
            await pg.fill('#msg', 'cuéntame algo bonito'); await pg.press('#msg', 'Enter'); await pg.clock.run_for(1500); await pg.wait_for_timeout(600)
            last = await pg.evaluate("S.chat[S.chat.length-1]")
            check(last.get('ai') and last['text'] == 'Hola desde la IA' and last['look'] and last['look']['shoes'] is None, 'IA responde y se validan las prendas')
            await pg.unroute('https://petunia-ia.test/**'); await pg.route('https://petunia-ia.test/**', lambda r: r.abort())
            await pg.fill('#msg', 'que me pongo hoy'); await pg.press('#msg', 'Enter'); await pg.clock.run_for(1500); await pg.wait_for_timeout(600)
            last = await pg.evaluate("S.chat[S.chat.length-1]")
            check(not last.get('ai') and last['from'] == 'pet', 'si la IA falla, contesta lo programado')
            await pg.evaluate("S.settings.iaUrl=''")
            await shot(pg, '03-chat')
            await pg.click('.nav [data-v="looks"]'); await pg.wait_for_timeout(300); await shot(pg, '04-looks')
            await pg.reload(); await pg.clock.run_for(1500); await pg.wait_for_timeout(1000)
            check(await pg.evaluate("S.items.length") == 5, 'datos persisten al recargar')
            pg2 = await ctx.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)))
            await pg2.clock.install(time=datetime.datetime(2027, 1, 23, 9, 0, 0))
            await pg2.goto(f'http://localhost:{PORT}/'); await pg2.clock.run_for(2000); await pg2.wait_for_timeout(500)
            check(await pg2.locator('.surp').count() == 1, 'sorpresa del 23 aparece')
            t = await pg2.locator('.surp h1').inner_text(); check('17 meses' in t, f'conteo de meses: {t}')
            await shot(pg2, '05-sorpresa')
            await b.close()
    finally:
        srv.terminate()
    check(not errs, 'sin errores de JavaScript' + ('' if not errs else ': ' + ' | '.join(errs[:3])))
    sys.exit(1 if fails else 0)

asyncio.run(main())
