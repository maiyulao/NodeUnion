#!/usr/bin/env bash
set -euo pipefail

bundle=build/linux/x64/release/bundle
for binary in NodeUnion NodeUnionCore; do
  test -x "$bundle/$binary"
done
work=$(mktemp -d "$RUNNER_TEMP/nodeunion.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
prefix="$PWD/artifacts/NodeUnion-${VERSION:?}-linux-x64"
root="$work/root"
app="$work/NodeUnion.AppDir"
mkdir -p "$app" "$root/opt" "$root/usr/bin" "$root/usr/share/"{applications,pixmaps}
cp -a "$bundle" "$root/opt/NodeUnion"
ln -s /opt/NodeUnion/NodeUnion "$root/usr/bin/NodeUnion"
cp assets/images/icon.png "$app/NodeUnion.png"
cat > "$app/NodeUnion.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=NodeUnion
Exec=NodeUnion %U
Icon=NodeUnion
Categories=Network;
StartupNotify=true
MimeType=x-scheme-handler/nodeunion;x-scheme-handler/clash;x-scheme-handler/clashmeta;x-scheme-handler/flclash;
DESKTOP
desktop-file-validate "$app/NodeUnion.desktop"
cp "$app/NodeUnion.desktop" "$root/usr/share/applications/"
cp "$app/NodeUnion.png" "$root/usr/share/pixmaps/"

mkdir -p "$work/rpm/"{BUILD,BUILDROOT,RPMS,SOURCES,SPECS,SRPMS}
cat > "$work/nodeunion.spec" <<SPEC
%global debug_package %{nil}
%global __os_install_post %{nil}
Name: jichanglianmeng
Version: $VERSION
Release: 1
Summary: NodeUnion network client
License: Other

%description
NodeUnion desktop network client.

%install
mkdir -p "%{buildroot}"
cp -a "$root/." "%{buildroot}/"

%files
/opt/NodeUnion
/usr/bin/NodeUnion
/usr/share/applications/NodeUnion.desktop
/usr/share/pixmaps/NodeUnion.png
SPEC
rpmbuild -bb --define "_topdir $work/rpm" "$work/nodeunion.spec"
cp "$work"/rpm/RPMS/x86_64/*.rpm "$prefix.rpm"
rpm -qpl "$prefix.rpm" > "$work/rpm.list"

mkdir "$root/DEBIAN"
cat > "$root/DEBIAN/control" <<DEB
Package: jichanglianmeng
Version: $VERSION
Architecture: amd64
Maintainer: NodeUnion <git@nodeunion.invalid>
Depends: libgtk-3-0, libayatana-appindicator3-1, libkeybinder-3.0-0, libsecret-1-0, libsqlite3-0
Section: net
Priority: optional
Description: NodeUnion desktop network client
DEB
dpkg-deb --root-owner-group --build "$root" "$prefix.deb"
dpkg-deb -c "$prefix.deb" > "$work/deb.list"

cp -a "$bundle/." "$app/"
ln -s NodeUnion "$app/AppRun"
ARCH=x86_64 APPIMAGE_EXTRACT_AND_RUN=1 "$RUNNER_TEMP/appimagetool" "$app" "$prefix.AppImage"
(cd "$work" && "$prefix.AppImage" --appimage-extract >/dev/null)
for binary in NodeUnion NodeUnionCore; do
  grep -Fx "/opt/NodeUnion/$binary" "$work/rpm.list"
  grep -F "./opt/NodeUnion/$binary" "$work/deb.list"
  test -x "$work/squashfs-root/$binary"
done
