import { MultiMonitorDemo } from './multi-monitor-demo';

/** Секция с оригинальной иллюстрацией раскладки обоев на трёх экранах. */
export function DemoSection() {
  return (
    <section className="multi-demo-section" id="wallpaper-layouts">
      <MultiMonitorDemo />
    </section>
  );
}
