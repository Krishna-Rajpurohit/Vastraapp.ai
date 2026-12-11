import { memo } from 'react'

// Static section header — never re-renders after initial mount.
const PhotoshootIntro = memo(function PhotoshootIntro() {
  return (
    <div className="flex flex-col items-start max-w-5xl mb-8 lg:mb-10">
      <div
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium tracking-wide mb-5"
        style={{
          background: 'rgba(21, 153, 206,0.1)',
          border: '1px solid rgba(21, 153, 206,0.25)',
          color: 'var(--gold)',
        }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: 'var(--gold)' }}
          aria-hidden="true"
        />
        AI Photoshoot Studio
      </div>

      <h2
        id="photoshoot-heading"
        className="mb-3 leading-[1.06] tracking-[-0.03em] text-[52px] sm:text-[60px] lg:text-[66px] xl:text-[76px] font-[280]"
        style={{ color: 'var(--text-primary)' }}
      >
        Your Fabric.{' '}
        <span className="font-[680]" style={{ color: 'var(--gold)' }}>
          Photographed
        </span>{' '}
        in Seconds.
      </h2>

      <p
        className="text-[17px] sm:text-[19px] lg:text-[21px] font-[350] tracking-[-0.01em] mb-4 max-w-[640px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        Pick a fabric, choose an angle, and generate a full marketing-ready
        photoshoot — no studio, no model, no wait.
      </p>

      <p
        className="text-[15px] sm:text-[16px] leading-[1.75] max-w-[640px]"
        style={{ color: 'var(--text-secondary)' }}
      >
        From hero shots to lifestyle editorials, Vastra's AI model styles,
        drapes, and shoots every fabric in your catalogue — delivering a
        complete seven-image campaign per design, ready to publish.
      </p>
    </div>
  )
})

export default PhotoshootIntro
