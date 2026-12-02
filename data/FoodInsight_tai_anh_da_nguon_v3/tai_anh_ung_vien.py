"""FoodInsight VN - download candidate images; review before publishing."""
import argparse, csv, hashlib, html, io, json, re, time, urllib.parse, urllib.request, urllib.error, shutil
from pathlib import Path
from email.utils import parsedate_to_datetime
from PIL import Image, ImageOps
ROOT = Path(__file__).resolve().parent
API = 'https://commons.wikimedia.org/w/api.php'
OPENVERSE_API = 'https://api.openverse.org/v1/images/'
COMMONS_HOSTS = {'commons.wikimedia.org','upload.wikimedia.org','thumb.wikimedia.org'}
OPENVERSE_HOSTS = {'api.openverse.org','live.staticflickr.com','cdn.stocksnap.io'}

def allowed(url, provider):
    u=urllib.parse.urlsplit(url)
    return u.scheme=='https' and not u.username and not u.password and u.port in (None,443) and (u.hostname in (COMMONS_HOSTS if provider=='commons' else OPENVERSE_HOSTS) or (provider=='openverse' and bool(re.fullmatch(r'(?:farm[0-9]+|live|c[0-9]+)\.staticflickr\.com',u.hostname or ''))))

def normalize_url(url):
    return 'https:'+url if url.startswith('//') else url

class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def __init__(self,provider): self.provider=provider
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not allowed(newurl,self.provider): raise ValueError('Redirect không hợp lệ: '+newurl)
        return super().redirect_request(req,fp,code,msg,headers,newurl)

FIELDS = ['folder','file','title','source','license','license_url','author','status']
EXTS = {'.webp','.jpg','.jpeg','.png'}
MAX_BYTES = 15_000_000
class StopDownload(Exception): pass

def write_json(path, data):
    tmp = path.with_suffix('.tmp'); tmp.write_text(json.dumps(data, ensure_ascii=False), encoding='utf-8'); tmp.replace(path)

def read_json(path, default):
    try: return json.loads(path.read_text(encoding='utf-8'))
    except (OSError, ValueError): return default

def retry_after(value):
    if not value: return 0
    try: return max(0,float(value))
    except ValueError:
        try: return max(0,parsedate_to_datetime(value).timestamp()-time.time())
        except (ValueError,TypeError,OverflowError): return 0

class Client:
    def __init__(self, root, delay, contact, provider='commons'):
        self.provider=provider; self.delay=delay; self.last=None; self.root=root; self.state=root/f'cooldown_{provider}.json'
        self.opener=urllib.request.build_opener(SafeRedirect(provider))
        self.headers={'User-Agent':f'FoodInsightVNStudentDemo/3.0 ({contact or "manual image review; educational project"})'}
    def wait(self):
        until=read_json(self.state,{}).get('until',0)
        remaining=until-time.time()
        if remaining>0:
            print(f'{self.provider} yêu cầu nghỉ thêm {remaining:.0f} giây. Dừng để tránh gửi quá nhiều yêu cầu.',flush=True)
            raise StopDownload('Đang trong thời gian giới hạn; hãy chạy lại sau.')
        if self.last is not None: time.sleep(max(0,self.delay-(time.monotonic()-self.last)))
    def cooldown(self, seconds, reason):
        write_json(self.state,{'until':time.time()+seconds,'reason':reason})
    def get(self,url):
        url=normalize_url(url)
        if not allowed(url,self.provider):
            raise ValueError('URL không thuộc nguồn cho phép: '+url)
        for attempt in range(2):
            self.wait(); self.last=time.monotonic()
            try:
                with self.opener.open(urllib.request.Request(url,headers=self.headers),timeout=35) as r:
                    if not allowed(r.geturl(),self.provider): raise ValueError('Redirect không hợp lệ')
                    data=r.read(MAX_BYTES+1)
                    if len(data)>MAX_BYTES: raise ValueError('File vượt giới hạn 15 MB')
                    return data
            except urllib.error.HTTPError as e:
                if e.code in (429,503):
                    wait=max(300 if self.provider=='openverse' else 120,retry_after(e.headers.get('Retry-After')))
                    self.cooldown(wait,f'HTTP {e.code}')
                    # Stop the entire batch on a rate limit, not merely this dish.
                    raise StopDownload(f'HTTP {e.code}: đã lưu thời gian nghỉ {wait:.0f} giây; chạy lại sau.') from e
                if e.code in (401,403):
                    self.cooldown(900,f'HTTP {e.code}')
                    raise StopDownload(f'HTTP {e.code}: kiểm tra quyền truy cập/User-Agent trước khi chạy lại.') from e
                if e.code not in (500,502,504) or attempt: raise
            except (urllib.error.URLError,TimeoutError,ConnectionError):
                if attempt: raise StopDownload('Không kết nối được nguồn ảnh; chạy lại khi mạng ổn định.')
            time.sleep(20)
    def search(self,term):
        if self.provider=='openverse': return self.search_openverse(term)
        args=dict(action='query',format='json',generator='search',gsrsearch=term,gsrnamespace=6,gsrlimit=8,prop='imageinfo',iiprop='url|mime|extmetadata',iiurlwidth=500,maxlag=5)
        data=json.loads(self.get(API+'?'+urllib.parse.urlencode(args)))
        if 'error' in data:
            if data['error'].get('code') in ('maxlag','ratelimited','readonly','cirrussearch-too-busy-error'):
                self.cooldown(120,'API busy'); raise StopDownload('Commons API đang bận; chạy lại sau.')
            raise ValueError(str(data['error']))
        return sorted(data.get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',999))


    def search_openverse(self,term):
        # Use only non-Wikimedia indexes, so this is an independent source.
        # Request Flickr and StockSnap photographs with permissive licenses.
        args=dict(q=term,page_size=12,source='flickr,stocksnap',license='by,by-sa,cc0,pdm',category='photograph',mature='false')
        data=json.loads(self.get(OPENVERSE_API+'?'+urllib.parse.urlencode(args)))
        if 'results' not in data:
            raise ValueError('Openverse không trả về danh sách kết quả: '+str(data.get('detail',data))[:250])
        pages=[]
        for item in data['results']:
            if item.get('source') not in ('flickr','stocksnap') or item.get('mature') is True: continue
            pid=str(item.get('id',''))
            if not re.fullmatch(r'[a-fA-F0-9-]{36}',pid): continue
            lic=item.get('license'); version=item.get('license_version') or ''
            name={'by':'CC BY','by-sa':'CC BY-SA','cc0':'CC0','pdm':'Public domain'}.get(lic)
            if not name: continue
            author=item.get('creator') or ''
            licurl=item.get('license_url') or ''
            landing=item.get('foreign_landing_url') or ''
            if not landing.startswith(('https://','http://')) or not licurl.startswith(('https://','http://')): continue
            if lic in ('by','by-sa') and not author: continue
            # Prefer the provider's original direct image to avoid thumbnail API quota.
            # Use the Openverse thumbnail for oversized files or unknown source hosts.
            original=normalize_url(item.get('url') or '')
            thumb=normalize_url(item.get('thumbnail') or '')
            size=item.get('filesize')
            if allowed(original,'openverse') and (not isinstance(size,(int,float)) or size<=MAX_BYTES): url=original
            elif allowed(thumb,'openverse'): url=thumb
            else: continue
            meta={'LicenseShortName':{'value':(name+' '+version).strip()},'LicenseUrl':{'value':licurl},'Artist':{'value':author}}
            pages.append({'pageid':pid,'title':item.get('title') or '', 'imageinfo':[{'thumburl':url,'descriptionurl':landing,'mime':'image/jpeg','extmetadata':meta}]})
        return pages

def clean(s): return html.unescape(re.sub('<[^>]*>','',s or '')).strip()
def val(meta,k): return clean(meta.get(k,{}).get('value',''))
def digest(im):
    copy=im.convert('RGB'); copy=copy.resize((64,64)); return hashlib.sha256(copy.tobytes()).hexdigest()
def load_image(path):
    with Image.open(path) as im: im.verify()
    with Image.open(path) as im:
        im=ImageOps.exif_transpose(im).convert('RGB'); im.load()
        if min(im.size)<300: raise ValueError('Kích thước dưới 300px')
        return im

def inventory(dest, quarantine=None):
    valid=[]; bad=[]; hashes=set()
    if not dest.is_dir(): return valid,bad,hashes
    for path in sorted(dest.iterdir()):
        if not path.is_file() or path.suffix.lower() not in EXTS: continue
        try:
            h=digest(load_image(path))
            if h in hashes: bad.append((path,'Ảnh trùng nội dung (64x64)')); continue
            hashes.add(h); valid.append(path)
        except (OSError,ValueError,Image.DecompressionBombError) as e:
            bad.append((path,str(e)))
    if quarantine:
        for path,why in bad:
            # Preserve duplicates as well; move only invalid/duplicate files to backup.
            target=quarantine/dest.name/path.name; target.parent.mkdir(parents=True,exist_ok=True)
            i=1
            while target.exists(): target=target.with_name(f'{path.stem}_{i}{path.suffix}');i+=1
            shutil.move(str(path),str(target));print('Backup:',path.name,why,flush=True)
    return valid,bad,hashes

# Use known names for add-ons and unambiguous synonyms, not generic unrelated foods.
EXTRA={'bun_them':'Vietnamese rice vermicelli noodles plain','bun_goi_them':'Vietnamese rice vermicelli noodles plain','mi_them':'plain wheat noodles','mi_goi_them':'plain wheat noodles','ca_vien_chien':'fried fish balls','cappuccino':'cappuccino coffee','banh_su_kem':'cream puff profiterole','cacao_nong':'hot chocolate drink','goi_du_du_thai':'som tam green papaya salad','com_tron_han_quoc':'bibimbap Korean rice','mien_tron_han_quoc':'japchae Korean glass noodles','tom_yum_hai_san':'tom yum seafood soup','kem_matcha':'matcha ice cream','americano_da':'iced americano coffee','nui_pho_mai':'macaroni and cheese','mi_tuong_den':'jajangmyeon Korean black bean noodles','sup_miso':'miso soup','trung_hap_kieu_nhat':'chawanmushi steamed egg','rau_lau':'hot pot vegetables','rau_lau_goi_them':'hot pot vegetables','nuoc_dung_goi_them':'soup broth bowl','ghe_hap':'steamed blue swimmer crab','banh_mochi':'Japanese mochi rice cake','ngheu_hap_sa':'Vietnamese lemongrass steamed clams','tra_hibiscus':'hibiscus tea','hojicha_latte':'hojicha latte','ga_kho_gung':'Vietnamese ginger braised chicken','nuoc_ngot':'soft drink glass','salad_ca_ngu':'tuna salad','salad_rau_cu':'vegetable salad','salad_uc_ga':'chicken breast salad','bun_chay':'Vietnamese vegetarian rice noodle soup','chao_bi_do_thit_ga':'chicken pumpkin rice porridge','sua_chua_nep_cam':'Vietnamese black sticky rice yogurt','xuc_xich_chien':'fried sausage'}
def terms(row):
    slug=row['folder']; values=[row['ten_mon'],EXTRA.get(slug,''),row.get('english_query','')]
    if slug.startswith(('ve_buffet_','buffet_')):
        style='hot pot' if 'lau' in slug else 'table barbecue grill'
        values.append(f'{style} buffet food restaurant'+(' seafood' if 'hai_san' in slug else ''))
    # Remove query terms that simply repeat one another.
    return list(dict.fromkeys(v.strip() for v in values if v and v.strip()))

def candidate(page):
    info=(page.get('imageinfo') or [{}])[0]; meta=info.get('extmetadata',{})
    license=val(meta,'LicenseShortName'); url=val(meta,'LicenseUrl'); artist=val(meta,'Artist')
    if not (re.match(r'^CC BY(?:-SA)?(?:\s|$)',license) or license.startswith(('CC0','Public domain','PD'))): return None
    if not info.get('descriptionurl') or not license: return None
    if license.startswith('CC BY') and not (url and artist): return None
    if info.get('mime') not in ('image/jpeg','image/png','image/webp'): return None
    # Use a standard-size thumbnail returned by the API; no manually rewritten URL.
    if not info.get('thumburl'): return None
    if not page.get('pageid'): return None
    return info,license,url,artist

def report(root,rows,out,per_dish,quarantine=False,attempts=None):
    results=[]
    for r in rows:
        slug=r['folder']; valid,bad,_=inventory(out/slug,root/'anh_loi_backup' if quarantine else None)
        results.append(dict(folder=slug,ten_mon=r['ten_mon'],so_dong=r.get('so_dong',''),so_anh_hop_le=len(valid),so_anh_thieu=max(0,per_dish-len(valid)),so_anh_loi_hoac_trung=len(bad),trang_thai='du_anh' if len(valid)>=per_dish else (attempts or {}).get(slug,'thieu_anh'),search_url=r.get('search_url',''),openverse_url=r.get('openverse_url','')))
    path=root/'bao_cao_anh.csv'
    with path.open('w',encoding='utf-8-sig',newline='') as f:
        w=csv.DictWriter(f,fieldnames=list(results[0]) if results else ['folder']);w.writeheader();w.writerows(results)
    print(f'Tổng: {len(results)} món | đủ: {sum(not x["so_anh_thieu"] for x in results)} | thiếu: {sum(bool(x["so_anh_thieu"]) for x in results)} | cần thêm: {sum(x["so_anh_thieu"] for x in results)} ảnh. Báo cáo: {path.name}',flush=True)
    return results

def run(a,root=ROOT,client=None):
    out=resolve_output(root,a.output)
    print('Thư mục ảnh:',out,flush=True)
    with (root/'danh_sach_578_mon.csv').open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f))
    if any(not re.fullmatch('[a-z0-9_]+',r['folder']) for r in rows): raise ValueError('Tên folder không hợp lệ')
    initial=report(root,rows,out,a.per_dish,a.quarantine_invalid)
    if a.scan_only: return
    missing={r['folder'] for r in initial if r['so_anh_thieu']}
    pending=[r for r in rows if r['folder'] in missing]
    # Resume from persistent progress: unattempted dishes first, then oldest attempts.
    state_path=root/f'tien_do_{a.source}.json'; state=read_json(state_path,{})
    pending.sort(key=lambda r:state.get(r['folder'],{}).get('time',0))
    if a.limit: pending=pending[:a.limit]
    if not pending: return
    client=client or Client(root,a.delay,a.contact,a.source)
    log=root/f'nguon_anh_{a.source}.csv'; attempts={}
    try:
        with log.open('a',encoding='utf-8',newline='') as f:
            w=csv.DictWriter(f,fieldnames=FIELDS)
            if f.tell()==0: w.writeheader();f.flush()
            for r in pending:
                slug=r['folder']; dest=out/slug; valid,_,hashes=inventory(dest); count=len(valid); seen=set(); new=0; status='khong_tim_du_anh'
                if count>=a.per_dish: continue
                try:
                    for term in (terms(r) if a.source=='commons' else list(reversed(terms(r)))):
                        if count>=a.per_dish: break
                        try: pages=client.search(term)
                        except StopDownload: raise
                        except (ValueError, OSError) as e: print('Lỗi tìm:',term,e,flush=True);status='loi_tim';continue
                        for page in pages:
                            if count>=a.per_dish: break
                            pid=page.get('pageid')
                            if pid in seen: continue
                            seen.add(pid); c=candidate(page)
                            if not c: continue
                            info,lic,licurl,artist=c; file=dest/f'{a.source}_{pid}.webp'
                            if file.exists(): continue # never overwrite existing files
                            try:
                                b=client.get(info['thumburl'])
                                with Image.open(io.BytesIO(b)) as check: check.verify()
                                with Image.open(io.BytesIO(b)) as source: im=ImageOps.exif_transpose(source).convert('RGB');im.load()
                                if min(im.size)<300: continue
                                im.thumbnail((960,960));dest.mkdir(parents=True,exist_ok=True)
                                tmp=file.with_suffix('.tmp')
                                try:
                                    im.save(tmp,'WEBP',quality=85); h=digest(load_image(tmp))
                                    if h in hashes: continue
                                    # Log provenance before committing the image; a crash may leave an orphan log, not an untracked image.
                                    w.writerow(dict(folder=slug,file=file.relative_to(root).as_posix() if file.is_relative_to(root) else str(file),title=page.get('title',''),source=info['descriptionurl'],license=lic,license_url=licurl,author=artist,status='can_duyet'));f.flush()
                                    tmp.replace(file);hashes.add(h);count+=1;new+=1
                                finally: tmp.unlink(missing_ok=True)
                            except StopDownload: raise
                            except (OSError,ValueError,Image.DecompressionBombError) as e: print('Lỗi ảnh:',slug,e,flush=True);status='loi_tai'
                    if count>=a.per_dish: status='du_anh'
                except StopDownload:
                    status='tam_dung_gioi_han';raise
                finally:
                    attempts[slug]=status;state[slug]={'time':time.time(),'status':status};write_json(state_path,state)
                    print(f'{slug}: +{new}, tổng {count}/{a.per_dish} ({status})',flush=True)
    except (StopDownload,KeyboardInterrupt) as e: print('\nDừng an toàn:',str(e) or 'Ctrl+C',flush=True)
    finally: report(root,rows,out,a.per_dish,False,attempts)

def resolve_output(root,explicit):
    if explicit: return Path(explicit).expanduser().resolve()
    own=root/'anh_ung_vien_commons'/'food'
    old=root.parent/'FoodInsight_anh_bo_sung_chua_day_du'/'anh_ung_vien_commons'/'food'
    previous=root.parent/'FoodInsight_sua_loi_tai_anh'/'anh_ung_vien_commons'/'food'
    existing=list(dict.fromkeys(p for p in (own,old,previous) if p.is_dir()))
    if len(existing)>1:
        nonempty=[p for p in existing if any(x.is_file() and x.suffix.lower() in EXTS for x in p.glob('*/*'))]
        if len(nonempty)>1: raise ValueError('Có nhiều kho ảnh. Chọn kho cần bổ sung bằng --output: '+ ' | '.join(map(str,nonempty)))
        if nonempty: return nonempty[0]
    return existing[0] if existing else own

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--source',choices=['openverse','commons'],default='openverse',help='openverse = Flickr/StockSnap; commons = Wikimedia')
    p.add_argument('--limit',type=int,default=30,help='Số món còn thiếu tối đa trong lượt này; 0 = tất cả')
    p.add_argument('--per-dish',type=int,choices=[1,2,3],default=2)
    p.add_argument('--delay',type=float,default=6,help='Khoảng cách tối thiểu giữa request (>= 5 giây)')
    p.add_argument('--contact',default='',help='Email hoặc URL liên hệ thật cho User-Agent Wikimedia (nên cung cấp)')
    p.add_argument('--output',default='',help='Đường dẫn food chứa các folder ứng viên đã tải')
    p.add_argument('--scan-only',action='store_true',help='Chỉ kiểm tra file ảnh, không truy cập mạng')
    p.add_argument('--quarantine-invalid',action='store_true',help='Chuyển ảnh lỗi/trùng sang anh_loi_backup, không xóa')
    a=p.parse_args()
    if a.limit<0 or a.delay<5: p.error('--limit >= 0, --delay >= 5')
    if '\n' in a.contact or '\r' in a.contact: p.error('Contact không hợp lệ')
    try: run(a)
    except ValueError as e: p.error(str(e))
if __name__=='__main__': main()
