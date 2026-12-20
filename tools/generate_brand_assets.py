from pathlib import Path
from PIL import Image,ImageDraw
root=Path('assets/images/icon');root.mkdir(exist_ok=True)
for state in range(1,4):
 color={1:'#8493A5',2:'#0078D4',3:'#00B6C8'}[state]
 # SVG sources are owned by NodeUnion; PNG/ICO are platform renderings.
 extra={1:'<path d="M30 43V30a18 18 0 0 1 34-8"/>',2:'<path d="M30 43V30a18 18 0 0 1 36 0v13"/>',3:'<path d="M30 43V30a18 18 0 0 1 36 0v13"/>'}[state]
 svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><g fill="none" stroke="{color}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">{extra}<rect x="20" y="43" width="56" height="43" rx="12"/>'
 svg+=('<path d="m35 63 9 9 17-19"/>' if state==3 else '<path d="M48 59v12"/>')+'</g></svg>'
 (root/f'status_{state}.svg').write_text(svg)
 for template in [False,True]:
  im=Image.new('RGBA',(192,192));d=ImageDraw.Draw(im);c='#000000' if template else color;w=14
  d.arc((60,24,132,96),180,355 if state==1 else 360, fill=c,width=w)
  d.line((60,60,60,88),fill=c,width=w)
  if state!=1:d.line((132,60,132,88),fill=c,width=w)
  d.rounded_rectangle((40,86,152,172),radius=24,outline=c,width=w)
  if state==3:d.line((70,126,88,144,122,106),fill=c,width=12,joint='curve')
  else:d.rounded_rectangle((90,118,102,144),radius=6,fill=c)
  name=f'status_{state}'+('_template' if template else '')
  im.resize((48,48),Image.Resampling.LANCZOS).save(root/(name+'.png'))
  if not template: im.save(root/(name+'.ico'),sizes=[(16,16),(24,24),(32,32),(48,48),(64,64)])
# Notification uses a simple white lock silhouette and no upstream geometry.
Path('android/service/src/main/res/drawable/ic.xml').write_text('''<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24"><path android:fillColor="#FFFFFFFF" android:pathData="M7,10V7a5,5 0,0 1,10 0v3h1a2,2 0,0 1,2 2v8a2,2 0,0 1,-2 2H6a2,2 0,0 1,-2 -2v-8a2,2 0,0 1,2 -2zM9,10h6V7a3,3 0,0 0,-6 0zM11,14v4h2v-4z" android:fillType="evenOdd"/></vector>''')
# Replace upstream empty-state illustrations with a uniform owned outline system.
for p in Path('assets/images/empty').glob('*.svg'):
 p.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180"><rect x="38" y="25" width="164" height="130" rx="24" fill="#0078D4" fill-opacity=".06"/><g fill="none" stroke="#0078D4" stroke-width="5" stroke-linecap="round"><rect x="91" y="80" width="58" height="46" rx="10"/><path d="M102 80V67a18 18 0 0 1 36 0v13M120 98v12M64 58h22M154 58h22M69 140h102"/></g></svg>')
# Platform resources that remain referenced by shortcuts and older splash themes.
import shutil
for directory in Path('android/app/src/main/res').glob('mipmap-*'):
    launcher = directory / 'launcher_icon.png'
    if not launcher.exists():
        continue
    for basename in ['ic_launcher', 'ic_launcher_round', 'ic_launcher_foreground']:
        old = directory / (basename + '.webp')
        if old.exists(): old.unlink()
        shutil.copy2(launcher, directory / (basename + '.png'))
Path('android/app/src/main/res/drawable/ic_launcher_foreground.xml').write_text(Path('android/service/src/main/res/drawable/ic.xml').read_text())
Path('android/app/src/main/res/values/ic_launcher_background.xml').write_text('<?xml version="1.0" encoding="utf-8"?><resources><color name="ic_launcher_background">#090A0F</color></resources>')
for p in Path('android/app/src/main/res/mipmap-anydpi-v26').glob('ic_launcher*.xml'):
    p.write_text(p.read_text().replace('<monochrome android:drawable="@mipmap/ic_launcher_foreground"/>', '<monochrome android:drawable="@drawable/ic_launcher_foreground"/>'))
# Android TV banner, produced from the retained NodeUnion source icon.
canvas = Image.new('RGB', (640, 360), '#090A0F')
logo = Image.open('assets/images/icon.png').convert('RGB'); logo.thumbnail((220, 220))
canvas.paste(logo, (24, 70))
from PIL import ImageFont
font = None
for font_name in ['/System/Library/Fonts/Supplemental/Arial.ttf', 'C:/Windows/Fonts/arial.ttf', 'DejaVuSans.ttf']:
    try:
        font = ImageFont.truetype(font_name, 51)
        break
    except OSError:
        pass
if font is None:
    font = ImageFont.load_default()
ImageDraw.Draw(canvas).text((260, 148), 'NodeUnion', font=font, fill='#E8F4FF')
canvas.resize((320, 180), Image.Resampling.LANCZOS).save('android/app/src/main/res/mipmap-xhdpi/ic_banner.png')
shutil.copy2('windows/runner/resources/app_icon.ico', 'assets/images/icon.ico')
