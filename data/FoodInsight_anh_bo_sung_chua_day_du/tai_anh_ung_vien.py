"""Fetch licensed Wikimedia Commons candidates, never auto-assign to production."""
import argparse, csv, io, json, re, time, html, urllib.parse, urllib.request
import urllib.error
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parent
API='https://commons.wikimedia.org/w/api.php'
HEADERS={'User-Agent':'FoodInsightVNStudentDemo/1.0 (manual image review; Wikimedia Commons API)'}
last_request = 0.0
class RateLimited(RuntimeError):
    pass
def get(url):
    global last_request
    for attempt in range(4):
        time.sleep(max(0, 3 - (time.monotonic() - last_request)))
        last_request = time.monotonic()
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers=HEADERS), timeout=25) as r:
                return r.read(15_000_001)
        except urllib.error.HTTPError as error:
            if error.code != 429:
                raise
            retry_after = error.headers.get('Retry-After', '')
            try:
                delay = float(retry_after)
            except ValueError:
                try:
                    delay = (parsedate_to_datetime(retry_after) - datetime.now(timezone.utc)).total_seconds()
                except (ValueError, TypeError):
                    delay = 0
            delay = max(delay, 15 * 2 ** attempt)
            if attempt == 3 or delay > 60:
                raise RateLimited(f'Nguồn ảnh đang giới hạn truy cập. Dừng lượt tải; thử lại sau ít nhất {int(delay)} giây.') from error
            print(f'HTTP 429: chờ {int(delay)} giây rồi thử lại...', flush=True)
            time.sleep(delay)
def search(q):
    args=dict(action='query',format='json',generator='search',gsrsearch=q,gsrnamespace=6,gsrlimit=6,prop='imageinfo',iiprop='url|mime|extmetadata',iiurlwidth=960)
    return list(json.loads(get(API+'?'+urllib.parse.urlencode(args))).get('query',{}).get('pages',{}).values())
def clean(s): return html.unescape(re.sub('<[^>]*>','',s or '')).strip()
def val(meta,k): return clean(meta.get(k,{}).get('value',''))
def main():
    p=argparse.ArgumentParser();p.add_argument('--limit',type=int,default=40,help='Number of dishes to search; 0 = all');p.add_argument('--per-dish',type=int,default=2,choices=[1,2,3]);a=p.parse_args()
    with (ROOT/'danh_sach_578_mon.csv').open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f))
    rows=rows[:a.limit] if a.limit else rows
    fields=['folder','file','title','source','license','license_url','author','status']
    log=ROOT/'nguon_anh_commons.csv';exists=log.exists()
    with log.open('a',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=fields)
        if not exists:w.writeheader()
        for r in rows:
            slug=r['folder'];dest=ROOT/'anh_ung_vien_commons'/'food'/slug
            existing = len(list(dest.glob('*.webp'))) if dest.exists() else 0
            if existing >= a.per_dish:continue
            needed = a.per_dish - existing
            count=0; seen=set()
            for term in dict.fromkeys(x for x in [r['ten_mon'],r['english_query']] if x):
                try: pages=search(term)
                except RateLimited as e:
                    print(e, flush=True)
                    return
                except Exception as e:print('Loi tim:',term,e);time.sleep(2);continue
                for page in sorted(pages,key=lambda x:x.get('index',999)):
                    if count>=needed:break
                    if page.get('pageid') in seen:continue
                    seen.add(page.get('pageid'))
                    info=page.get('imageinfo',[{}])[0];meta=info.get('extmetadata',{});lic=val(meta,'LicenseShortName');licurl=val(meta,'LicenseUrl')
                    if not (lic.startswith(('CC BY','CC0','Public domain','PD'))):continue
                    if info.get('mime') not in ('image/jpeg','image/png','image/webp'):continue
                    try:
                        b=get(info.get('thumburl') or info['url'])
                        if len(b)>15_000_000:continue
                        im=Image.open(io.BytesIO(b)).convert('RGB')
                        if min(im.size)<300:continue
                        im.thumbnail((960,960));dest.mkdir(parents=True,exist_ok=True)
                        file=dest/f"commons_{page['pageid']}.webp"
                        if file.exists():continue
                        im.save(file,'WEBP',quality=85);count+=1
                        w.writerow(dict(folder=slug,file=file.relative_to(ROOT).as_posix(),title=page.get('title'),source=info.get('descriptionurl',''),license=lic,license_url=licurl,author=val(meta,'Artist'),status='can_duyet'));f.flush();time.sleep(0.7)
                    except RateLimited as e:
                        print(e, flush=True)
                        return
                    except Exception as e: print('Loi tai:',slug,e)
                if count>=needed:break
                time.sleep(1)
            print(slug,':',count,'anh moi (can duyet)');time.sleep(0.7)
if __name__=='__main__':main()
