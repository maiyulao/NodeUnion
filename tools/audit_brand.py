"""Scan owned runtime files; legacy URI declarations and licenses are explicit exceptions."""
from pathlib import Path
import re,sys
roots=['core/tun','lib','arb','android/app/src','android/common/src','android/service/src','linux','windows','macos/Runner','macos/Runner.xcodeproj','services/helper/src']
exceptions={
 'lib/common/legacy_brand.dart':'upgrade compatibility map',
 'lib/main.dart':'license registration only',
 'android/app/src/main/AndroidManifest.xml':'legacy URI declaration',
 'macos/Runner/Info.plist':'legacy URI declaration',
 'windows/packaging/exe/inno_setup.iss':'owned legacy-service cleanup',
 'linux/packaging/appimage/make_config.yaml':'legacy URI declaration',
 'linux/packaging/deb/make_config.yaml':'legacy URI declaration',
 'linux/packaging/rpm/make_config.yaml':'legacy URI declaration',
}
errors=[]
for root in roots:
 for p in Path(root).rglob('*'):
  if not p.is_file() or any(x in p.parts for x in ['build','ephemeral','Pods','.dart_tool','.symlinks']):continue
  if p.suffix not in ['.go','.dart','.arb','.xml','.plist','.yaml','.txt','.cc','.h','.rs','.iss','.pbxproj','.cmake']:continue
  try:s=p.read_text()
  except (UnicodeError,OSError):continue
  for i,l in enumerate(s.splitlines(),1):
   if not re.search('flclash',l,re.I):continue
   reason=exceptions.get(p.as_posix())
   # Even exception files are only allowed to contain compatibility/attribution literals.
   if p.as_posix()=='lib/main.dart' and not ('FlClash source' in l or 'assets/licenses/flclash.txt' in l):reason=None
   if reason:print(f'allowed {p}:{i}: {reason}')
   else:errors.append(f'{p}:{i}')
for p in [Path('setup.dart'),Path('linux/CMakeLists.txt'),Path('windows/CMakeLists.txt')]:
 if re.search('flclash',p.read_text(),re.I):errors.append(str(p))
if errors:print('Unexpected brand references: '+', '.join(errors));sys.exit(1)
print('Owned runtime brand scan: PASS')
