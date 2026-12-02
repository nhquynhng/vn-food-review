import csv, io, json, tempfile, unittest, urllib.error
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock
from PIL import Image
import tai_anh_ung_vien as m

class Tests(unittest.TestCase):
    def test_urls(self):
        self.assertTrue(m.allowed(m.normalize_url('//thumb.wikimedia.org/wikipedia/commons/a.jpg'),'commons'))
        self.assertFalse(m.allowed('https://thumb.wikimedia.org.evil.com/a','commons'))
        self.assertTrue(m.allowed('https://live.staticflickr.com/1/a.jpg','openverse'))
        self.assertFalse(m.allowed('https://upload.wikimedia.org/a','openverse'))
    def test_openverse_mapping(self):
        with tempfile.TemporaryDirectory() as d:
            c=m.Client(Path(d),6,'','openverse')
            item=dict(id='12345678-1234-1234-1234-123456789012',source='flickr',title='Flan',license='by',license_version='4.0',license_url='https://creativecommons.org/licenses/by/4.0/',creator='Test',foreign_landing_url='https://www.flickr.com/photos/test/123',url='https://live.staticflickr.com/1/test.jpg')
            c.get=Mock(return_value=json.dumps({'results':[item,dict(item,source='wikimedia'),dict(item,license='by-nd')]}).encode())
            pages=c.search('flan'); self.assertEqual(len(pages),1);self.assertIsNotNone(m.candidate(pages[0]));self.assertIn('source=flickr%2Cstocksnap',c.get.call_args.args[0])
    def test_resume(self):
        with tempfile.TemporaryDirectory() as d:
            base=Path(d); root=base/'new';root.mkdir(); out=base/'FoodInsight_anh_bo_sung_chua_day_du'/'anh_ung_vien_commons'/'food'; dest=out/'banh_flan';dest.mkdir(parents=True)
            Image.new('RGB',(400,400),'red').save(dest/'old.webp');(dest/'bad.webp').write_bytes(b'invalid')
            self.assertEqual(m.resolve_output(root,''),out)
            with (root/'danh_sach_578_mon.csv').open('w',encoding='utf-8') as f:f.write('folder,ten_mon,english_query\nbanh_flan,Bánh flan,flan\n')
            c=Mock();c.search.return_value=[dict(pageid='12345678-1234-1234-1234-123456789012',title='Flan',imageinfo=[dict(thumburl='https://live.staticflickr.com/a.jpg',descriptionurl='https://www.flickr.com/a',mime='image/jpeg',extmetadata={'LicenseShortName':{'value':'CC0'}})])]
            b=io.BytesIO();Image.new('RGB',(400,400),'green').save(b,'JPEG');c.get.return_value=b.getvalue()
            a=SimpleNamespace(output='',per_dish=2,quarantine_invalid=True,scan_only=False,limit=0,source='openverse',delay=6,contact='')
            m.run(a,root,c);self.assertEqual(len(m.inventory(dest)[0]),2);self.assertTrue((root/'anh_loi_backup'/'banh_flan'/'bad.webp').exists());c.search.reset_mock();m.run(a,root,c);c.search.assert_not_called()
    def test_cooldown(self):
        with tempfile.TemporaryDirectory() as d:
            c=m.Client(Path(d),6,'','openverse');c.opener=Mock();c.opener.open.side_effect=urllib.error.HTTPError(m.OPENVERSE_API,429,'rate',{'Retry-After':'600'},None)
            with self.assertRaises(m.StopDownload):c.get(m.OPENVERSE_API)
            self.assertTrue(c.state.exists());self.assertEqual(c.opener.open.call_count,1)
            with self.assertRaises(m.StopDownload):c.get(m.OPENVERSE_API)
            self.assertEqual(c.opener.open.call_count,1)
if __name__=='__main__':unittest.main()
