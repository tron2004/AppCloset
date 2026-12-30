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
            await ctx.add_init_script("localStorage.getItem('ferys.perfil') || localStorage.setItem('ferys.perfil', JSON.stringify({ closet: 'mujer', regalo: true }))")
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
            # prenda digital: molde corto teñido de rosa, se corrige con un toque, se guarda, y las prendas viejas se convierten solas
            bl = "S.items.find(i=>i.cat==='blusas')"
            check(await pg.evaluate(f"!!{bl}.dig && {bl}.molde.manga==='corta' && S.items.every(i=>i.dig)"), 'todas las prendas tienen versión digital y la blusa salió de manga corta')
            check(await pg.evaluate("Promise.all(Object.entries(AJUSTES).flatMap(([c, l]) => l.reduce((v, [k, o]) => v.flatMap(m => o.map(x => ({ ...m, [k]: x[0] }))), [{}]).map(m => fetch('moldes/' + MOLDE[c](m) + '.png').then(r => r.ok)))).then(a => a.length > 20 && a.every(Boolean))"), 'están todos los moldes de mujer')
            check(await pg.evaluate("!N.uid && !Object.keys(N.pend).length && cajaNube().includes('Entrar')"), 'sin entrar con cuenta, nada se sube y la app sigue igual')
            check(await pg.evaluate(f"loadImg({bl}.dig).then(i=>{{ const x=lienzo(200,550).getContext('2d'); x.drawImage(i,0,0); const [r,g,b]=x.getImageData(99,320,1,1).data; return r>200 && r>g+30 && r>b+15 }})"), 'el molde toma el color de la foto')
            antes = await pg.evaluate(f"{bl}.dig")
            await pg.evaluate(f"S.sheet={bl}.id; render()"); await pg.click('[data-a="molde"][data-v="larga"]'); await pg.wait_for_function("d=>S.items.find(i=>i.cat==='blusas').dig!==d", arg=antes)
            await pg.click('[data-a="molde"][data-k="foto"][data-v="1"]'); await pg.wait_for_function(f"{bl}.dig===null")
            await pg.evaluate(f"(async()=>{{ const b={bl}; delete b.molde; delete b.dig; await DB.put('items', b); S.sheet=null; await loadAll(); render(); }})()"); await pg.wait_for_function(f"{bl}.dig")
            check(await pg.evaluate(f"DB.all('items').then(a=>a.find(i=>i.cat==='blusas').dig.startsWith('data:image/png'))"), 'las prendas ya guardadas se convierten solas')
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
            check(not await pg.evaluate("Object.values(todayLook()).some(id=>id && byId(id).laundry)"), 'el outfit de hoy no trae ropa en lavandería')
            await pg.click('[data-a="go"][data-v="closet"]'); await pg.click('[data-a="laundryAll"]'); await pg.wait_for_timeout(200)
            await pg.click('.nav [data-v="looks"]'); await pg.click('[data-a="ltab"][data-v="diario"]'); await pg.wait_for_timeout(300)
            check(await pg.locator('[data-a="dDay"] img').count() >= 1, 'diario muestra la foto en el calendario')
            await shot(pg, '08-diario')
            await pg.click('.nav [data-v="looks"]'); await pg.click('[data-a="ltab"][data-v="semana"]'); await pg.wait_for_timeout(300)
            check(await pg.locator('[data-a="wOpen"]').count() == 7, 'plan de 7 días')
            await shot(pg, '06-semana')
            check(await pg.evaluate("(()=>{ S.items.forEach(i=>i.laundry=i.cat==='blusas'); ensureWeek(false); const [h,...f]=S.week.days, bl=S.items.find(i=>i.laundry).id, ok=h.look.top!==bl && f.every(d=>d.look.top===bl); S.items.forEach(i=>i.laundry=false); return ok })()"), 'plan: hoy evita la lavandería y los demás días no cambian')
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
            await pg.route('https://*.workers.dev/**', fake_ia)  # el Worker de fábrica, simulado
            await pg.fill('#msg', 'cuéntame algo bonito'); await pg.press('#msg', 'Enter'); await pg.clock.run_for(1500); await pg.wait_for_timeout(600)
            last = await pg.evaluate("S.chat[S.chat.length-1]")
            check(last.get('ai') and last['text'] == 'Hola desde la IA' and last['look'] and last['look']['shoes'] is None, 'IA responde y se validan las prendas')
            await pg.unroute('https://*.workers.dev/**', fake_ia)  # vuelve a quedar bloqueado: simula que la IA falla
            await pg.fill('#msg', 'que me pongo hoy'); await pg.press('#msg', 'Enter'); await pg.clock.run_for(1500); await pg.wait_for_timeout(600)
            last = await pg.evaluate("S.chat[S.chat.length-1]")
            check(not last.get('ai') and last['from'] == 'pet', 'si la IA falla, contesta lo programado')
            await shot(pg, '03-chat')
            await pg.click('.nav [data-v="looks"]'); await pg.wait_for_timeout(300); await shot(pg, '04-looks')
            await pg.reload(); await pg.clock.run_for(1500); await pg.wait_for_timeout(1000)
            check(await pg.evaluate("S.items.length") == 5, 'datos persisten al recargar')
            # ocasión Deporte y palabras del chat (prendas de mentira, solo en memoria)
            r = await pg.evaluate("""(() => {
              const real = S.items, semana = S.week, mk = (id, cat, occ) => ({ id, cat, occ, color: 'Negro', brand: '', clima: 'todo' }), out = {};
              S.items = [...Array.from({ length: 10 }, (_, i) => mk('b' + i, 'blusas', [])), mk('v', 'vestidos', []), mk('p', 'pantalones', []), mk('gt', 'blusas', ['deporte']), mk('gp', 'pantalones', ['deporte'])];
              const veces = occ => Array.from({ length: 60 }, () => suggest(occ));
              out.deporte = veces('deporte').every(l => l.top === 'gt' && l.bottom === 'gp');
              out.otras = ['cita', 'trabajo', 'evento'].every(o => veces(o).every(l => l.top !== 'gt' && l.bottom !== 'gp'));
              S.items = S.items.filter(i => !i.occ.length); out.sinVestido = veces('deporte').every(l => l.top !== 'v');
              S.weather = { t: 20, code: 0, at: Date.now() };
              const calor = t => petReply(t).text.includes('con calor');
              out.maleta = !calor('Armar maleta para 3 días') && !calor('maleta para viaje con Mario') && calor('maleta para el mar');
              out.occ = [['voy a entrenar', 'deporte'], ['outfit para el gimnasio', 'deporte'], ['look unico para la boda', 'evento'], ['ropa para la uni', 'trabajo'], ['una cita', 'cita']].every(([t, o]) => occOf(norm(t)) === o);
              out.intro = petReply('que me pongo para el gym').text.startsWith('¡A moverse!');
              // outfit del día
              S.week = null; const j = () => JSON.stringify(todayLook()), a = j();
              S.items.push(mk('nueva', 'blusas', [])); out.guardar = j() === a;
              S.weather.t = 31; out.calentoAlMediodia = j() === a;
              // elegido sin conocer el clima (invierno = frío): al llegar 30° deja la ropa de frío, una sola vez
              S.items.push({ ...mk('frio', 'blusas', []), clima: 'frio' });
              out.llegaElClima = Array.from({ length: 30 }, () => { S.weather = null; S.week = null; todayLook(); S.week.days[0].look.top = 'frio'; S.weather = { t: 30, code: 0, at: Date.now() }; const x = j(); S.weather.t = 12; S.week = LS.get('week', null); return !x.includes('"frio"') && j() === x; }).every(Boolean);
              out.trabajoChip = !!petReply('Para el trabajo').look && !!petReply('voy al gym').look;
              const top = todayLook().top; S.items = S.items.filter(i => i.id !== top); out.borrada = todayLook().top !== top;
              S.items = real; S.week = semana; LS.set('week', semana); S.weather = LS.get('weather', null);
              return out; })()""")
            for k, v in r.items(): check(v, 'reglas: ' + k)
            hoy = "JSON.stringify(todayLook())"
            antes = await pg.evaluate(hoy); iguales = True
            for _ in range(3):
                await pg.reload(); await pg.clock.run_for(1500); await pg.wait_for_timeout(500); iguales = iguales and await pg.evaluate(hoy) == antes
            check(iguales, 'el outfit del día no cambia al recargar')
            for _ in range(12):
                await pg.click('[data-a="otra"]')
                if await pg.evaluate(hoy) != antes: break
            otra = await pg.evaluate(hoy); await pg.reload(); await pg.clock.run_for(1500); await pg.wait_for_timeout(500)
            check(otra != antes and await pg.evaluate(hoy) == otra, 'Otra idea le gana al plan y se queda')
            await pg.clock.set_system_time(datetime.datetime(2027, 1, 24, 8, 0, 0)); await pg.evaluate("S.week.days=S.week.days.slice(0,1); document.dispatchEvent(new Event('visibilitychange'))")
            check(await pg.evaluate("S.week.days[0].date") == '2027-01-24' and await pg.evaluate("S.weather") is None, 'al amanecer se renuevan outfit y clima')
            await pg.click('[data-a="add"] >> nth=0'); await pg.set_input_files('input[data-in="photo"]', os.path.join(FIX, 'blusa.jpg')); await pg.clock.run_for(3000); await pg.wait_for_timeout(1500)
            check(await pg.locator('text=PRECIO').count() == 0 and await pg.locator('[data-a="aOcc"]').count() == 5, 'agregar prenda: sin precio y con 5 ocasiones')
            if SHOTS: await pg.screenshot(path=os.path.join(SHOTS, '12-agregar.png'), full_page=True)
            pg2 = await ctx.new_page(); pg2.on('pageerror', lambda e: errs.append(str(e)))
            await pg2.clock.install(time=datetime.datetime(2027, 1, 23, 9, 0, 0))
            await pg2.goto(f'http://localhost:{PORT}/'); await pg2.clock.run_for(2000); await pg2.wait_for_timeout(500)
            check(await pg2.locator('.surp').count() == 1, 'sorpresa del 23 aparece')
            t = await pg2.locator('.surp h1').inner_text(); check('17 meses' in t, f'conteo de meses: {t}')
            await shot(pg2, '05-sorpresa')
            # el perfil de Fer cambiado a hombre no hereda sus mensajes, y al regresar a mujer sí vuelven
            for closet, espera in [('hombre', False), ('mujer', True)]:
                c5 = await b.new_context(); p5 = await c5.new_page(); p5.on('pageerror', lambda e: errs.append(str(e))); env = []
                async def ia5(r, env=env): env.append(r.request.post_data_json); await r.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body='{"texto":"Hola","animo":"feliz","perfil":true}')
                await p5.route(lambda u: 'localhost' not in u, lambda r: r.abort()); await p5.route('https://*.workers.dev/**', lambda r: ia5(r) if r.request.method == 'POST' else r.fulfill(status=204, headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'}))
                await p5.add_init_script("localStorage.setItem('ferys.perfil', JSON.stringify({ closet: '%s', regalo: true, edad: 25 }))" % closet)
                await p5.clock.install(time=datetime.datetime(2027, 1, 23, 9, 0, 0)); await p5.goto(f'http://localhost:{PORT}/'); await p5.wait_for_selector('.nav')
                await p5.evaluate("petAnswer('cuéntame algo de moda').then(() => 1)")
                check(await p5.evaluate("!!todaySurprise()") == espera and bool(env) and env[-1]['perfil']['regalo'] == espera and ('meses' in env[-1]) == espera, f'marca de Fer con closet de {closet}: ' + ('conserva sus mensajes' if espera else 'sin mensajes ni Petunia')); await c5.close()
            # preguntas de una en una y "Lo que sé de ti"
            c4 = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); p4 = await c4.new_page(); p4.on('pageerror', lambda e: errs.append(str(e)))
            await p4.add_init_script("localStorage.getItem('ferys.perfil') || localStorage.setItem('ferys.perfil', JSON.stringify({ closet: 'mujer', edad: 25, estilo: ['neutros'], ama: ['Azul', 'Beige'], evita: ['Lila'], semana: 'escuela', termo: 3 }))")
            await p4.route(lambda u: 'localhost' not in u, lambda r: r.abort())
            await p4.add_locator_handler(p4.locator('[data-a="celebrated"]'), lambda l: l.click(), no_wait_after=True)
            await p4.goto(f'http://localhost:{PORT}/'); await p4.wait_for_selector('.nav')
            await p4.evaluate("""(async () => { const f = await (await fetch('petunia/feliz.png')).blob(), mk = (id, cat, color) => ({ id, cat, color, occ: [], brand: '', clima: 'todo', img: f });
              for (const i of [mk('a', 'blusas', 'Rojo'), mk('b', 'blusas', 'Blanco'), mk('p', 'pantalones', 'Verde'), mk('q', 'pantalones', 'Negro'), mk('z', 'zapatos', 'Negro')]) await DB.put('items', i);
              await loadAll(); S.look = { top: 'a', bottom: 'p', coat: null, shoes: 'z', bag: null }; S.occ = 'trabajo'; go('armar'); })()""")
            await p4.click('[data-a="like"][data-v="-1"]'); await p4.wait_for_selector('[data-a="pregSi"]'); await shot(p4, '50-pregunta')
            await p4.click('[data-a="pregSi"][data-v="prenda"]'); await p4.wait_for_selector('[data-a="pregSi"][data-v="a"]'); await shot(p4, '51-prenda'); await p4.click('[data-a="pregSi"][data-v="a"]')
            check(await p4.evaluate("!S.preg && S.prefs.menos.a === 1 && Array.from({ length: 300 }, () => suggest('casual').top).filter(x => x === 'a').length < 60"), 'la prenda que incomoda casi no se sugiere')
            await p4.click('[data-a="like"][data-v="-1"]'); check(await p4.evaluate("!S.preg"), 'máximo una pregunta al día')
            check(await p4.evaluate("(() => { const d = n => { const x = new Date(Date.now() - n * 864e5); return x.toISOString().slice(0, 10); }; LS.set('preguntas', [d(2), d(4)]); quiza(S.look, 'casual'); const a = !S.preg; LS.set('preguntas', [d(2), d(9)]); quiza(S.look, 'trabajo'); const b = !!S.preg; S.preg = { look: { top: 'b', bottom: 'q' }, occ: 'trabajo' }; pregSi('occ'); return a && b && S.prefs.occ['b|trabajo'] === 1; })()"), 'máximo dos preguntas por semana')
            await p4.evaluate("learn({ top: 'b', bottom: 'q' }, 2); S.celebrate = null; go('ajustes')"); await p4.click('[data-v="saber"]')
            if SHOTS: await p4.screenshot(path=os.path.join(SHOTS, '52-saber.png'), full_page=True)
            await p4.click('[data-a="saberQuita"][data-t="ama"][data-v="Azul"]'); await p4.click('[data-a="saberQuita"][data-t="menos"]'); await p4.click('[data-a="saberQuita"][data-t="termo"]')
            check(await p4.evaluate("LS.get('perfil').ama.join() === 'Beige' && !LS.get('perfil').termo && !LS.get('prefs').menos.a && document.documentElement.scrollWidth <= 390"), 'lo que se quita se olvida de verdad')
            await p4.click('[data-a="saberNada"]'); await p4.click('.sheet [data-k="1"]'); await p4.wait_for_timeout(200); check(await p4.evaluate("!Object.keys(LS.get('prefs').pairs).length && LS.get('perfil').ama.length === 1"), 'olvidar lo aprendido conserva lo que contó')
            # persona nueva: cuestionario, versión de hombre, y nada de Fer
            c3 = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2); p3 = await c3.new_page(); p3.on('pageerror', lambda e: errs.append(str(e)))
            await p3.route('https://esm.sh/**', lambda r: r.fulfill(status=200, content_type='application/javascript', headers={'Access-Control-Allow-Origin': '*'}, body=FAKE_BG))
            await p3.route('https://*.workers.dev/**', lambda r: r.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body='{"texto":"Hola Fery","animo":"feliz"}'))
            await p3.add_locator_handler(p3.locator('[data-a="celebrated"]'), lambda l: l.click(), no_wait_after=True)
            await p3.clock.install(time=datetime.datetime(2027, 1, 23, 9, 0, 0)); await p3.goto(f'http://localhost:{PORT}/'); sigue = '[data-a="pfSigue"]'
            check(await p3.locator('.nav').count() == 0 and await p3.is_disabled(sigue), 'persona nueva: primero contesta quién es')
            await shot(p3, '20-perfil'); await p3.click('[data-a="pf"][data-v="hombre"]'); await p3.click(sigue)
            await p3.fill('[data-in="pfNombre"]', 'Luis'); check(await p3.is_disabled(sigue), 'la edad es obligatoria'); await p3.fill('[data-in="pfEdad"]', '25'); await shot(p3, '21-perfil'); await p3.click(sigue)
            for v in ['neutros', 'comodo', 'color']: await p3.click(f'[data-a="pf"][data-v="{v}"]')
            check(await p3.evaluate('S.nuevo.estilo.join()') == 'neutros,comodo', 'máximo dos estilos'); await shot(p3, '22-perfil'); await p3.click(sigue)
            await p3.click('[data-a="pf"][data-v="Azul"]'); await shot(p3, '23-perfil'); await p3.click(sigue); await p3.click('[data-a="pf"][data-v="Rosa"]'); await p3.click(sigue)
            await p3.click('[data-a="pf"][data-v="escuela"]'); await p3.click(sigue); await p3.click('[data-a="pf"][data-v="3"]'); await shot(p3, '26-perfil'); await p3.click(sigue); await p3.wait_for_selector('.nav')
            for f, cat in [('blusa.jpg', 'blusas'), ('pantalon.jpg', 'pantalones'), ('zapatos.jpg', 'tenis'), ('abrigo.jpg', 'abrigos'), ('blusa.jpg', 'camisas')]:
                await p3.click('.nav [data-v="inicio"]'); await p3.click('[data-a="add"] >> nth=0'); await p3.set_input_files('input[data-in="photo"]', os.path.join(FIX, f)); await p3.clock.run_for(3000); await p3.wait_for_function('S.add.cut && !S.add.busy')
                await p3.click(f'[data-a="aCat"][data-v="{cat}"]'); await p3.wait_for_timeout(300)
                if cat == 'tenis' and SHOTS: await p3.screenshot(path=os.path.join(SHOTS, '27-agregar-hombre.png'), full_page=True)
                await p3.click('[data-a="saveItem"]'); await p3.wait_for_function('!S.add')
            check(await p3.evaluate("S.items.length === 5 && S.items.every(i => i.dig)"), 'hombre: prenda digital en playera, pantalón, tenis, chamarra y camisa')
            check(await p3.evaluate("(async () => { const i = S.items[0], bien = i.dig; i.dig = 'viejo'; delete i.cuerpo; await vestirPendientes(); return i.dig === bien && i.cuerpo === 2; })()"), 'hombre: la ropa guardada se ajusta al avatar nuevo')
            check(await p3.evaluate("Promise.all([...HAIRS.flatMap(h => { S.settings.hair = h[0]; return avSprite().base; }), ...AV_ACC.map(a => accSrc(a.id)), ...Object.keys(CARA_PERRO).map(e => 'mascotas/togo/navidad/' + CARA_PERRO[e] + '.png')].map(u => fetch(u).then(r => r.ok))).then(a => (S.settings.hair = 'suelto', a.every(Boolean)))"), 'hombre: están todos los peinados, accesorios y el disfraz de Navidad')
            await p3.evaluate("S.celebrate=null; S.lookAcc=[]; go('armar')"); await p3.click('[data-a="hair"][data-v="rizado"]'); await p3.click('[data-a="avAcc"][data-v="gorra"]')
            check(await p3.evaluate("hairNow() === 'rizado' && S.lookAcc.join() === 'gorra'"), 'hombre: cambia de peinado y conserva la gorra'); await p3.click('[data-a="hair"][data-v="chongo"]')
            check(await p3.evaluate("hairNow() === 'chongo' && !S.lookAcc.length"), 'hombre: el chongo quita la gorra'); await p3.click('[data-a="hair"][data-v="fade"]')
            fuga = await p3.evaluate("Promise.all([...Object.keys(CARA_PERRO), 'feliz'].map(e => fetch(petSrc(e)).then(r => r.ok ? '' : 'sin imagen ' + e))).then(a => a.filter(Boolean))")
            for v in ['inicio', 'armar', 'chat', 'closet', 'looks', 'ajustes', 'logros', 'stats', 'compra', 'inspo', 'saber']:
                await p3.evaluate(f"S.celebrate=null; go('{v}')"); await p3.wait_for_timeout(250); await shot(p3, '30-' + v)
                t = await p3.inner_text('#app'); fuga += [f'{v}: {w}' for w in ['Petunia', 'PETUNIA', 'iau', 'gatita', 'Fery ', 'amor', 'blusa', 'Blusa', 'vestido', 'falda', 'undefined'] if w in t]
                if await p3.evaluate('document.documentElement.scrollWidth') > 390: fuga.append(v + ': se desborda')
            check(not fuga, 'hombre: ninguna pantalla trae textos de Fer ' + '; '.join(fuga))
            check(await p3.evaluate("!todaySurprise() && !S.surp && !ACH.some(a => a[0] === 'amor')"), 'hombre: el 23 no salen los mensajes de Mario')
            r = await p3.evaluate("""(async () => {
              const mk = (id, cat, color) => ({ id, cat, color, occ: [], brand: '', clima: 'todo' }), real = S.items, out = {};
              S.items = [mk('a', 'blusas', 'Azul'), mk('r', 'blusas', 'Rosa'), mk('c', 'camisas', 'Azul'), mk('s', 'shorts', 'Negro'), mk('p', 'pantalones', 'Negro'), mk('t', 'tenis', 'Blanco'), mk('z', 'zapatos', 'Negro')];
              const veces = (o, k, id) => Array.from({ length: 300 }, () => suggest(o)[k]).filter(x => x === id).length;
              out.gustos = veces('casual', 'top', 'a') > 5 * veces('casual', 'top', 'r');
              out.evento = veces('evento', 'top', 'c') > 150 && veces('evento', 'bottom', 's') < 30 && veces('evento', 'shoes', 'z') > 150;
              out.deporte = veces('deporte', 'top', 'c') < 30 && veces('deporte', 'shoes', 't') > 250;
              out.friolento = band(18) === 'frio';
              out.semanaEscuela = (ensureWeek(true), S.week.days.every(d => d.occ === 'casual'));
              S.items = real; out.workerViejo = !(await petAnswer('cuéntame algo')).ai;
              S.perfil.edad = 17; out.workerViejoSeApaga = !iaOn(); S.iaFail = ''; out.menorSinIA = !iaOn(); S.perfil.edad = 25; out.adultoConIA = iaOn();
              return out; })()""")
            for k, v in r.items(): check(v, 'hombre: ' + k)
            await p3.evaluate("S.look={...todayLook()}; openShare(S.look,'casual',{})"); await p3.wait_for_function('S.shareImg && S.shareImg.url'); await shot(p3, '40-compartir')
            await b.close()
    finally:
        srv.terminate()
    check(not errs, 'sin errores de JavaScript' + ('' if not errs else ': ' + ' | '.join(errs[:3])))
    sys.exit(1 if fails else 0)

asyncio.run(main())
