/// Ignore isolated warm-up spikes, but downgrade sustained GPU or frame latency.
class RasterQualityMonitor {
  int _frames = 0;
  int _slow = 0;
  bool add({required Duration raster, required Duration total}) {
    _frames++;
    if (raster.inMicroseconds > 24000 || total.inMicroseconds > 48000) _slow++;
    if (_frames < 60) return false;
    final downgrade = _slow / _frames > .6;
    _frames = 0;
    _slow = 0;
    return downgrade;
  }
}
