import "./vendor/devices-iphone14.css";

/** iPhone 14 Pro frame (devices.css, MIT) with live HTML on screen, scaled to the width you need. */
export function PhoneMockup({ width = 300, children, label }: { width?: number; children: React.ReactNode; label: string }) {
  const scale = width / 428;
  return (
    <div role="img" aria-label={label} style={{ width, height: 868 * scale }} className="relative">
      <div className="device device-iphone-14-pro absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }}>
        <div className="device-frame">
          <div className="device-screen overflow-hidden bg-white" aria-hidden>{children}</div>
        </div>
        <div className="device-stripe" /><div className="device-header" /><div className="device-sensors" /><div className="device-btns" /><div className="device-power" /><div className="device-home" />
      </div>
    </div>
  );
}
