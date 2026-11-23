import { getTranslations } from 'next-intl/server';

const featureOrder = [
  'surfaces',
  'scenes',
  'playlists',
  'automations',
  'import',
  'bend',
  'displays',
  'energy',
] as const;

type FeatureKey = (typeof featureOrder)[number];

function FeatureVisual({ feature }: { feature: FeatureKey }) {
  return (
    <div className={`lw-anim lw-anim-${feature}`} aria-hidden="true">
      {feature === 'surfaces' && (
        <div className="lw-anim-scene">
          <span className="lw-anim-layer lw-anim-layer-back" />
          <span className="lw-anim-layer lw-anim-layer-mid" />
          <span className="lw-anim-layer lw-anim-layer-front" />
        </div>
      )}
      {feature === 'scenes' && (
        <div className="lw-anim-scene lw-anim-displays">
          <span className="lw-anim-screen lw-anim-screen-main" />
          <span className="lw-anim-screen lw-anim-screen-side" />
          <span className="lw-anim-spark" />
        </div>
      )}
      {feature === 'playlists' && (
        <div className="lw-anim-scene lw-anim-playlist">
          <span className="lw-anim-card lw-anim-card-a" />
          <span className="lw-anim-card lw-anim-card-b" />
          <span className="lw-anim-card lw-anim-card-c" />
        </div>
      )}
      {feature === 'automations' && (
        <div className="lw-anim-scene lw-anim-clock">
          <span className="lw-anim-ring" />
          <span className="lw-anim-hand lw-anim-hand-hour" />
          <span className="lw-anim-hand lw-anim-hand-minute" />
          <span className="lw-anim-dot" />
        </div>
      )}
      {feature === 'import' && (
        <div className="lw-anim-scene lw-anim-import">
          <span className="lw-anim-tray" />
          <span className="lw-anim-file lw-anim-file-a" />
          <span className="lw-anim-file lw-anim-file-b" />
          <span className="lw-anim-arrow" />
        </div>
      )}
      {feature === 'bend' && (
        <div className="lw-anim-scene lw-anim-bend">
          <span className="lw-anim-lid" />
          <span className="lw-anim-base" />
          <span className="lw-anim-glowline" />
        </div>
      )}
      {feature === 'displays' && (
        <div className="lw-anim-scene lw-anim-extended">
          <span className="lw-anim-monitor lw-anim-monitor-left" />
          <span className="lw-anim-monitor lw-anim-monitor-center" />
          <span className="lw-anim-monitor lw-anim-monitor-right" />
          <span className="lw-anim-extend-beam" />
        </div>
      )}
      {feature === 'energy' && (
        <div className="lw-anim-scene lw-anim-battery">
          <span className="lw-anim-battery-body">
            <span className="lw-anim-battery-fill" />
          </span>
          <span className="lw-anim-battery-cap" />
        </div>
      )}
    </div>
  );
}

/** Сетка возможностей с анимированными визуалами. */
export async function FeaturesSection() {
  const t = await getTranslations('landing.features');
  const benefits = await getTranslations('home.benefits.items');

  return (
    <section className="lw-section">
      <div className="lw-inner">
        <div className="lw-header" data-animate>
          <span className="section-label">{t('label')}</span>
          <h2 className="lw-heading">
            {t('title')}
            <br />
            <span className="heading-gradient">{t('titleAccent')}</span>
          </h2>
          <p className="lw-subheading">{t('subtitle')}</p>
        </div>

        <div className="lw-grid" data-stagger>
          {featureOrder.map((key) => (
            <div key={key} className="lw-item" data-stagger-child>
              <FeatureVisual feature={key} />
              <div className="lw-text">
                <div className="lw-title">{benefits(`${key}.title`)}</div>
                <div className="lw-description">{benefits(`${key}.description`)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
