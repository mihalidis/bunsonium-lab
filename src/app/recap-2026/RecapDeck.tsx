'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import PixelSprite from '@/components/PixelSprite'
import styles from './RecapDeck.module.css'
import {
  ATTRIBUTES, BOSS, CLAUDE_COMMITS, CLAUDE_ESTIMATED, CLOUD, DAILY_COMMITS, GUILDS, HERO,
  HOURLY_COMMITS, JIRA_CLOSED, MODELS, MONTHS, MOTO, ORB, PAL, PALETTE, PEAK_DAY, PEAK_HOUR,
  POTIONS, PULL_REQUESTS, RIDER, SIDE_QUESTS, SWORD, TOOLS, WEAPONS,
} from './data'

const BOSS_LEVEL = 3
const CHART_HEIGHT = 40

/** 2815 → "2.815". Written by hand so server and browser always agree. */
const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
const pad = (n: number) => String(n).padStart(2, '0')
const max = (values: number[]) => Math.max(...values)

/* ── Sound: plain functions over one mutable object, so effects need no dependencies ── */

type Audio = { ctx: AudioContext | null; on: boolean }

function ensureAudio(audio: Audio) {
  try {
    audio.ctx = audio.ctx ?? new AudioContext()
    void audio.ctx.resume()
  } catch {
    audio.ctx = null
  }
}

function beep(audio: Audio, freq: number, dur = 0.08, when = 0) {
  if (!audio.on || !audio.ctx) return
  const osc = audio.ctx.createOscillator()
  const gain = audio.ctx.createGain()
  const t = audio.ctx.currentTime + when
  osc.type = 'square'
  osc.frequency.setValueAtTime(freq, t)
  gain.gain.setValueAtTime(0.06, t)
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur)
  osc.connect(gain).connect(audio.ctx.destination)
  osc.start(t)
  osc.stop(t + dur)
}

const tune = (audio: Audio, notes: number[]) => notes.forEach((f, i) => beep(audio, f, 0.1, i * 0.09))

/* ── Small pieces ── */

function BarRow({ name, value, of, color, label }: { name: string; value: number; of: number; color: string; label?: string }) {
  return (
    <div className={styles.row}>
      <span>{name}</span>
      <span className={styles.track}>
        <i style={{ width: `${(value / of) * 100}%`, '--c': color } as CSSProperties} />
      </span>
      <span className={styles.rowValue}>{label ?? fmt(value)}</span>
    </div>
  )
}

function MonthBars({ values, className, hideZero }: { values: number[]; className: string; hideZero?: boolean }) {
  const top = max(values)
  return (
    <div className={`${styles.monthBars} ${className}`}>
      {values.map((v, i) => (
        <div key={MONTHS[i][0]}>
          <span>{hideZero && !v ? '' : v}</span>
          <i style={{ height: `${(v / top) * 100}%` }} />
          <span>{MONTHS[i][0]}</span>
        </div>
      ))}
    </div>
  )
}

/* ── Scenery: every level is a stop on the same road ── */

const HILL_PX = 5

/** A seamless strip of column heights: every wave fits the strip a whole number of times. */
const ridge = (length: number, base: number, waves: [amp: number, cycles: number, shift: number][]) =>
  Array.from({ length }, (_, x) =>
    Math.round(base + waves.reduce((sum, [amp, cycles, shift]) => sum + amp * Math.sin((x / length) * cycles * 2 * Math.PI + shift), 0)),
  )

/** Sharp mountains: two triangle waves whose periods both divide the length. */
const peaks = (length: number, base: number, waves: [amp: number, period: number, shift: number][]) =>
  Array.from({ length }, (_, x) =>
    Math.round(base + waves.reduce((sum, [amp, period, shift]) => sum + amp * (1 - Math.abs(((x + shift) % period) - period / 2) / (period / 2)), 0)),
  )

/** A row of pine trees, one every `step` columns, of slightly different heights. */
const pines = (length: number, step: number, base: number, tall: number) =>
  Array.from({ length }, (_, x) => {
    const fromTrunk = Math.abs((x % step) - Math.floor(step / 2))
    return base + Math.max(0, tall + ((Math.floor(x / step) * 7) % 6) - 3 * fromTrunk)
  })

const FAR_HILLS = ridge(160, 14, [[7, 3, 1], [4, 7, 2], [2, 13, 0]])
const NEAR_HILLS = ridge(224, 8, [[4, 2, 0], [2, 5, 1], [1, 11, 2]])
const FAR_PEAKS = peaks(160, 6, [[16, 40, 0], [6, 16, 5]])
const NEAR_PEAKS = peaks(240, 3, [[9, 60, 20], [4, 24, 0]])
const FAR_PINES = pines(216, 9, 5, 10)
const NEAR_PINES = pines(240, 12, 2, 12)

/** Square-pixel hills that tile across any width instead of stretching. */
function Hills({ id, heights, className }: { id: string; heights: number[]; className: string }) {
  const rows = max(heights)
  return (
    <svg className={className} width="100%" height={rows * HILL_PX} shapeRendering="crispEdges">
      <defs>
        <pattern id={id} width={heights.length * HILL_PX} height={rows * HILL_PX} patternUnits="userSpaceOnUse">
          {heights.map((h, x) => (
            <rect key={x} x={x * HILL_PX} y={(rows - h) * HILL_PX} width={HILL_PX} height={h * HILL_PX} />
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

const ORB_R = 14
const SUN_BANDS = ['#fff6d6', '#ffe9b8', '#ffd9a6', '#ffc4a0', '#ffb0a0']
const MOON_BANDS = ['#f6f3ff', '#e9e4fb', '#d9d3f3']

/** A pixel disc, one rect per row, shaded top to bottom. */
function Orb({ bands, className }: { bands: string[]; className: string }) {
  return (
    <svg className={className} viewBox={`0 0 ${ORB_R * 2} ${ORB_R * 2}`} shapeRendering="crispEdges">
      {Array.from({ length: ORB_R * 2 }, (_, y) => {
        const dy = y + 0.5 - ORB_R
        const half = Math.round(Math.sqrt(ORB_R * ORB_R - dy * dy))
        return (
          <rect key={y} x={ORB_R - half} y={y} width={half * 2} height="1"
            fill={bands[Math.floor((y / (ORB_R * 2)) * bands.length)]} />
        )
      })}
    </svg>
  )
}

type SceneProps = {
  /** Unique per level; the hill patterns are named after it. */
  id: string
  /** A theme class that sets the sky and hill colours. */
  theme: string
  far?: number[]
  near?: number[]
  stars?: boolean
  sun?: boolean
  moon?: boolean
  clouds?: boolean
  /** The road strip with the hero riding past. The title screen draws its own ground. */
  road?: boolean
  /** Shifts the rider along the road so the levels are not in step. */
  delay?: number
}

function Scene({ id, theme, far = FAR_HILLS, near = NEAR_HILLS, stars, sun, moon, clouds, road = true, delay = 0 }: SceneProps) {
  return (
    <div className={`${styles.scenery} ${theme} ${road ? '' : styles.noRoad}`} aria-hidden="true">
      {stars && <div className={styles.stars} />}
      {moon && <Orb bands={MOON_BANDS} className={styles.moon} />}
      {sun && <Orb bands={SUN_BANDS} className={styles.sun} />}
      {clouds && (
        <>
          <PixelSprite rows={CLOUD} palette={PALETTE} className={`${styles.cloud} ${styles.cloudA}`} />
          <PixelSprite rows={CLOUD} palette={PALETTE} className={`${styles.cloud} ${styles.cloudB}`} />
          <PixelSprite rows={CLOUD} palette={PALETTE} className={`${styles.cloud} ${styles.cloudC}`} />
        </>
      )}
      <Hills id={`recap-far-${id}`} heights={far} className={styles.hillsFar} />
      <Hills id={`recap-near-${id}`} heights={near} className={styles.hillsNear} />
      {road && (
        <div className={styles.road} style={{ '--delay': `${-delay}s` } as CSSProperties}>
          <PixelSprite rows={RIDER} palette={PALETTE} className={styles.rider} />
        </div>
      )}
    </div>
  )
}

const dayColor = (v: number) => (v >= 25 ? PALETTE.r : v >= 15 ? PALETTE.o : v >= 8 ? PALETTE.y : PALETTE.m)

const tileColor = (v: number) => (v >= 220 ? '#f0607c' : v >= 150 ? '#ffb05c' : v >= 90 ? '#cfcbe6' : '#7ed99a')

/* ── The deck ── */

export default function RecapDeck({ fontClassName }: { fontClassName: string }) {
  const deckRef = useRef<HTMLElement>(null)
  const audioRef = useRef<Audio>({ ctx: null, on: true })
  const curRef = useRef(0)
  const [cur, setCur] = useState(0)
  const [soundOn, setSoundOn] = useState(true)
  const [bossDown, setBossDown] = useState(false)
  // The levels stay locked until PRESS START; the ref is for handlers that outlive a render.
  const startedRef = useRef(false)
  const [started, setStarted] = useState(false)

  const sections = () => Array.from(deckRef.current?.querySelectorAll('section') ?? [])

  const go = (i: number) => {
    if (!startedRef.current) return
    const secs = sections()
    const target = secs[Math.max(0, Math.min(secs.length - 1, i))]
    target?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  const setSound = (on: boolean) => {
    audioRef.current.on = on
    setSoundOn(on)
  }

  const toggleSound = () => {
    ensureAudio(audioRef.current)
    setSound(!audioRef.current.on)
    tune(audioRef.current, [523, 659, 784])
  }

  const start = () => {
    ensureAudio(audioRef.current)
    setSound(true)
    startedRef.current = true
    setStarted(true)
    tune(audioRef.current, [392, 523, 659, 784])
    setTimeout(() => go(1), 250)
  }

  // Track which level is on screen: moves the HUD, plays the level sounds, drains the boss.
  useEffect(() => {
    const deck = deckRef.current
    if (!deck) return
    const secs = Array.from(deck.querySelectorAll('section'))
    const last = secs.length - 1
    const audio = audioRef.current

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting || e.intersectionRatio <= 0.55) continue
          const i = secs.indexOf(e.target as HTMLElement)
          if (i === BOSS_LEVEL) setBossDown(true)
          if (i === curRef.current) continue
          curRef.current = i
          setCur(i)
          beep(audio, i === last ? 1047 : 392 + i * 40, 0.09)
          if (i === BOSS_LEVEL) tune(audio, [196, 185, 175, 165])
          if (i === last) tune(audio, [523, 659, 784, 1047])
        }
      },
      { root: deck, threshold: [0.56] },
    )
    secs.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  // Sound starts on, but browsers only let audio play after a click, tap or key press,
  // so the audio context is created on the first one.
  useEffect(() => {
    const unlock = () => ensureAudio(audioRef.current)
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key)) {
        e.preventDefault()
        go(curRef.current + 1)
      } else if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) {
        e.preventDefault()
        go(curRef.current - 1)
      } else if (e.key === 'Enter' && curRef.current === 0 && !(e.target as HTMLElement).closest('a, button')) {
        // A focused link or button already handles Enter itself.
        start()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // go and start only read refs, so the first render's copies stay correct.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const lastLevel = 11
  const days = DAILY_COMMITS.length
  const claudeBars = CLAUDE_COMMITS.map((v, i) => CLAUDE_ESTIMATED[i] ?? v)

  return (
    <div className={`${styles.page} ${fontClassName}`} lang="tr">
      <header className={styles.hud} aria-label="Oyun durumu">
        <Link href="/" className={styles.back} aria-label="Bunsonium Lab ana sayfasına dön">◀ LAB</Link>
        <span className={styles.px} style={{ color: 'var(--pk)' }}>P1</span>
        <span className={styles.lvl}>LVL {pad(cur)}/{pad(lastLevel)}</span>
        <span className={styles.xp} aria-hidden="true"><i style={{ width: `${(cur / lastLevel) * 100}%` }} /></span>
        <button type="button" aria-pressed={soundOn} onClick={toggleSound}>SES: {soundOn ? 'AÇIK' : 'KAPALI'}</button>
      </header>

      {started && (
        <div className={styles.nav}>
          <button type="button" aria-label="Önceki level" onClick={() => go(curRef.current - 1)}>▲</button>
          <button type="button" aria-label="Sonraki level" onClick={() => go(curRef.current + 1)}>▼</button>
        </div>
      )}

      <main className={`${styles.deck} ${started ? '' : styles.locked}`} ref={deckRef}>

        {/* ── Başlangıç ─────────────────────────── */}
        <section className={styles.s0} aria-label="Başlangıç">
          <Scene id="start" theme={styles.dusk} stars sun clouds road={false} />
          <div className={styles.intro}>
            <span className={styles.tag}>SAVE FILE · 2026 · 16 ARALIK</span>
            <h1>PINAR&apos;S<br />QUEST 2026</h1>
            <p className={styles.sub}>1.522 XP · 225 GÜN · 139 GÖREV</p>
            <button className={styles.start} type="button" onClick={start}>PRESS START ▶</button>
          </div>
          <div className={styles.ground}>
            <div className={styles.hero}>
              <PixelSprite rows={HERO} palette={PALETTE} label="Kahraman karakter" className={styles.heroSprite} />
              <PixelSprite rows={MOTO} palette={PALETTE} label="Motosiklet" className={styles.motoSprite} />
            </div>
          </div>
        </section>

        {/* ── Level 1 · Toplam ──────────────────── */}
        <section aria-label="Toplam">
          <Scene id="l1" theme={styles.night} stars moon delay={3} />
          <span className={styles.tag}>LEVEL 1 · KAYIT DOSYASI</span>
          <h2>Bu yıl 1.522 kez<br />&ldquo;kaydet&rdquo;e bastın.</h2>
          <p>Her sütun bir gün, yüksekliği de o gün attığın commit sayısı. Yaz sonuna doğru grafik yükselip bir dağ silsilesine dönüşüyor.</p>
          <svg
            className={styles.year}
            viewBox={`0 0 ${days} ${CHART_HEIGHT}`}
            preserveAspectRatio="none"
            shapeRendering="crispEdges"
            role="img"
            aria-label="2026 boyunca günlük commit sayıları"
          >
            {DAILY_COMMITS.map((v, i) => {
              if (!v) return null
              const h = Math.max(1, Math.round((v / PEAK_DAY) * (CHART_HEIGHT - 2)))
              return <rect key={i} x={i} y={CHART_HEIGHT - h} width="1" height={h} fill={dayColor(v)} />
            })}
          </svg>
          <div className={styles.axis}><span>OCA</span><span>NİS</span><span>TEM</span><span>EKİ</span><span>ARA</span></div>
          <div className={styles.grid}>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>1.522</span>commit, merge&apos;ler hariç</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>225</span>aktif gün</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>12</span>günlük en uzun combo, 10 Nisan&apos;da bitti</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>+610K</span>satır eklendi, 165 bin satır silindi</div>
          </div>
        </section>

        {/* ── Level 2 · Dünya haritası ──────────── */}
        <section aria-label="Dünya haritası">
          <Scene id="l2" theme={styles.sea} clouds sun delay={11} />
          <span className={styles.tag}>LEVEL 2 · DÜNYA HARİTASI</span>
          <h2>12 bölge vardı.<br />Ağustos lav doluydu.</h2>
          <div className={styles.map}>
            {MONTHS.map(([m, v]) => (
              <div key={m} className={`${styles.tile} ${v >= 220 ? styles.hot : ''}`} style={{ background: tileColor(v) }}>
                <span>{m}</span>
                <b>{v}</b>
              </div>
            ))}
          </div>
          <div className={styles.legend}>
            <span><i style={{ background: '#7ed99a' }} />çimen &lt;90</span>
            <span><i style={{ background: '#cfcbe6' }} />taş 90–150</span>
            <span><i style={{ background: '#ffb05c' }} />kum 150–220</span>
            <span><i style={{ background: '#f0607c' }} />lav 220+</span>
          </div>
          <p>Ocak ve Şubat ısınma turu gibi geçmiş. Temmuzdan itibaren tempo ikiye katlanıyor ve Ekim&apos;e kadar o seviyede kalıyor.</p>
        </section>

        {/* ── Level 3 · Boss savaşı ─────────────── */}
        <section className={styles.s3} aria-label="Boss savaşı">
          <Scene id="l3" theme={styles.volcano} far={FAR_PEAKS} near={NEAR_PEAKS} delay={19} />
          <span className={styles.tag} style={{ color: 'var(--pe)' }}>LEVEL 3 · BOSS SAVAŞI</span>
          <div className={styles.arena}>
            <PixelSprite rows={BOSS} palette={PALETTE} label="Pixel boss canavarı" className={styles.boss} />
            <div>
              <h2>26–28 Ağustos:<br />95 vuruş, 3 gün.</h2>
              <div className={styles.box}>
                <div className={styles.px} style={{ fontSize: 10 }}>BOSS · AĞUSTOS SONU</div>
                <div className={styles.hp}><i style={{ width: bossDown ? '0%' : '100%' }} /></div>
                <div className={styles.px} style={{ fontSize: 9, color: 'var(--lg)' }}>HP 0/35 · YENİLDİ</div>
                <p>Yılın en yoğun günü <b>28 Ağustos&apos;tu: 35 commit</b>. Ondan önceki iki günde de 30&apos;ar commit var. Yılın en yoğun ayı olan Ağustos, bu üç günde zirve yaptı.</p>
              </div>
            </div>
          </div>
        </section>

        {/* ── Level 4 · Gece ve gündüz ──────────── */}
        <section className={styles.s4} aria-label="Gece ve gündüz">
          <Scene id="l4" theme={styles.cycle} stars moon sun delay={7} />
          <span className={styles.tag} style={{ color: 'var(--wh)' }}>LEVEL 4 · GECE / GÜNDÜZ DÖNGÜSÜ</span>
          <h2>Güç saatin: 14:00</h2>
          <div className={styles.clock} role="img" aria-label="Saatlere göre commit dağılımı">
            {HOURLY_COMMITS.map((v, h) => (
              <i
                key={h}
                title={`${pad(h)}:00 · ${v}`}
                className={h === PEAK_HOUR ? styles.peak : h < 6 || h > 21 ? styles.night : undefined}
                style={{ height: `${Math.max(2, (v / max(HOURLY_COMMITS)) * 100)}%` }}
              />
            ))}
          </div>
          <div className={styles.hours}><span>00</span><span>06</span><span>12</span><span>18</span></div>
          <div className={styles.grid}>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>175</span>commit 14:00&apos;te, günün zirvesi</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>29</span>gece yarısından sonra: az ama var</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>29</span>hafta sonu commit&apos;i, dinlenme bonusu kazanıldı</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>ÇAR</span>haftanın en güçlü günü (334)</div>
          </div>
        </section>

        {/* ── Level 5 · Envanter ────────────────── */}
        <section aria-label="Envanter">
          <Scene id="l5" theme={styles.forest} far={FAR_PINES} near={NEAR_PINES} stars delay={15} />
          <span className={styles.tag}>LEVEL 5 · ENVANTER</span>
          <h2>Ana silahın: Vue.</h2>
          <p>Silahlar, değişen dosya sayısına göre sıralandı. İksirler de commit türlerin.</p>
          <div className={styles.inv}>
            {WEAPONS.map(([name, files, color]) => (
              <div key={name} className={styles.slot}>
                <PixelSprite rows={SWORD} palette={PALETTE} tint={color} />
                <span className={styles.px}>{name}</span>
                {fmt(files)} dosya
              </div>
            ))}
          </div>
          <div className={styles.inv}>
            {POTIONS.map(([type, commits, color]) => (
              <div key={type} className={styles.slot} style={{ borderColor: color }}>
                <PixelSprite rows={ORB} palette={PALETTE} tint={color} />
                <span className={styles.px}>{type}</span>
                {fmt(commits)} iksir
              </div>
            ))}
          </div>
          <div className={styles.box} style={{ textAlign: 'center' }}>
            <div className={styles.px} style={{ fontSize: 10, color: 'var(--lg)' }}>YILIN KELİMESİ</div>
            <div className={styles.word}>mobile</div>
            <p style={{ margin: 'auto' }}>Commit mesajlarında 180 kez geçiyor. Ardından enhance, event, layout, product ve cart geliyor.</p>
          </div>
        </section>

        {/* ── Level 6 · Görev günlüğü ───────────── */}
        <section className={styles.s6} aria-label="Görev günlüğü">
          <Scene id="l6" theme={styles.meadow} clouds sun delay={23} />
          <span className={styles.tag} style={{ color: 'var(--ye)' }}>LEVEL 6 · GÖREV GÜNLÜĞÜ (JIRA)</span>
          <h2 style={{ textShadow: '3px 3px 0 var(--k)' }}>139 görev tamamlandı.<br />72 canavar kesildi.</h2>
          <div className={styles.split}>
            <div className={styles.box}>
              <div className={styles.px} style={{ fontSize: 9, color: 'var(--lg)', marginBottom: 10 }}>AYLARA GÖRE KAPANAN İŞLER</div>
              <MonthBars values={JIRA_CLOSED} className={styles.jiraBars} />
              <div className={styles.grid} style={{ marginTop: 14 }}>
                <div className={styles.stat}><span className={styles.n} style={{ color: 'var(--rd)' }}>72</span>bug</div>
                <div className={styles.stat}><span className={styles.n} style={{ color: 'var(--bl)' }}>67</span>task</div>
                <div className={styles.stat}><span className={styles.n}>8</span>görev tek günde, 3 Aralık</div>
              </div>
            </div>
            <div className={styles.box}>
              <div className={styles.quest}><div className={styles.px}>EN UZUN GÖREV</div>Bir performans iyileştirme görevi geçen sonbaharda açılmış, <b>351 gün sonra</b> kapanmış.</div>
              <div className={styles.quest} style={{ borderColor: 'var(--rd)' }}><div className={styles.px}>EN TUHAF CANAVAR</div>Tek tıklamada aynı parçayı <b>yaklaşık 1.800 kez</b> çizip tarayıcıyı çökerten bir liste sayfası hatası.</div>
              <div className={styles.quest} style={{ borderColor: 'var(--lm)' }}><div className={styles.px}>TEKRARLAYAN BÖLGELER</div>İki konu tekrar tekrar karşına çıktı: biri <b>13</b>, diğeri <b>11 görevde</b>.</div>
              <div className={styles.quest} style={{ borderColor: 'var(--pk)' }}><div className={styles.px}>KIRMIZI ALARM</div><b>9 acil işi</b> kapattın.</div>
            </div>
          </div>
        </section>

        {/* ── Bonus level · Pull request seferleri ─ */}
        <section className={styles.sp} aria-label="Pull request seferleri">
          <Scene id="bonus" theme={styles.bonus} far={FAR_PEAKS} clouds delay={5} />
          <span className={styles.tag} style={{ color: 'var(--pe)' }}>BONUS LEVEL · SEFERLER (BITBUCKET)</span>
          <h2>209 sefere çıktın.<br />208&apos;inden zaferle döndün.</h2>
          <div className={styles.box}>
            <div className={styles.px} style={{ fontSize: 9, color: 'var(--lg)', marginBottom: 10 }}>AYLARA GÖRE AÇTIĞIN PULL REQUEST&apos;LER · E-COMMERCE</div>
            <MonthBars values={PULL_REQUESTS} className={styles.prBars} hideZero />
            <p>En yoğun ay <b>Nisan: 39 PR</b>. Ağustos&apos;tan sonra Bitbucket&apos;taki seferler neredeyse duruyor; commit&apos;lerin ise aynı aylarda zirve yapıyor, yani savaş başka cephelere taşınmış.</p>
          </div>
          <div className={styles.grid}>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>208</span>PR merge edildi, sadece 1&apos;i reddedildi</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>6</span>PR tek günde: 10 Şubat ve 20 Nisan</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>15:00</span>en çok PR açtığın saat (32)</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>SALI</span>sefer günü: 58 PR</div>
          </div>
        </section>

        {/* ── Level 7 · Loncalar ve yan görevler ── */}
        <section aria-label="Loncalar ve yan görevler">
          <Scene id="l7" theme={styles.space} stars moon delay={13} />
          <span className={styles.tag}>LEVEL 7 · LONCALAR VE YAN GÖREVLER</span>
          <h2>19 dünyada iz bıraktın.</h2>
          <div className={styles.split}>
            <div className={styles.box}>
              <div className={styles.px} style={{ fontSize: 10, color: 'var(--or)', marginBottom: 12 }}>ANA LONCALAR</div>
              <div className={styles.bars}>
                {GUILDS.map(([repo, commits, color]) => (
                  <BarRow key={repo} name={repo} value={commits} of={GUILDS[0][1]} color={color} />
                ))}
              </div>
            </div>
            <div className={styles.box}>
              <div className={styles.px} style={{ fontSize: 10, color: 'var(--pk)', marginBottom: 12 }}>YAN GÖREVLER</div>
              <div className={styles.chips}>
                {SIDE_QUESTS.map(([repo, commits]) => (
                  <span key={repo}>{repo}<em>{commits}</em></span>
                ))}
              </div>
              <p style={{ marginTop: 12 }}>Listede <b>Pixeltape</b>, <b>Piksel Pak</b> ve <b>GhostyRaffle</b> var. Pixel aşkın commit geçmişine de yansımış.</p>
            </div>
          </div>
        </section>

        {/* ── Level 8 · Ekip arkadaşı ───────────── */}
        <section className={styles.s8} aria-label="Ekip arkadaşı">
          <Scene id="l8" theme={styles.party} sun clouds delay={21} />
          <span className={styles.tag} style={{ color: 'var(--wh)' }}>LEVEL 8 · EKİBE YENİ ÜYE KATILDI</span>
          <div className={styles.party}>
            <PixelSprite rows={PAL} palette={PALETTE} label="Claude yol arkadaşı" className={styles.partyPal} />
            <h2 style={{ textShadow: '3px 3px 0 var(--k)' }}>Claude, bütün yıl<br />senin yanındaydı.</h2>
          </div>
          <div className={styles.box}>
            <div className={styles.px} style={{ fontSize: 9, color: 'var(--lg)', marginBottom: 10 }}>CLAUDE İLE ATILAN COMMIT&apos;LER, AYLARA GÖRE</div>
            <MonthBars values={claudeBars} className={styles.claudeBars} />
            <p>Yıl boyunca tempo adım adım arttı ve Eylül&apos;de <b>222 commit</b> ile zirve yaptı. Commit&apos;lerinin yaklaşık <b>üçte ikisinde</b> Claude seninle birlikteydi.</p>
            <p style={{ fontSize: 14, color: 'var(--lg)' }}>Not: Yılın ilk yedi ayında farklı bir bilgisayar kullandığın için o dönemin Claude verilerine erişilemedi. Ocak–Temmuz sütunları tahmini rakamlardır.</p>
          </div>
        </section>

        {/* ── Level 9 · Son 30 gün ──────────────── */}
        <section aria-label="Son 30 günün tam kaydı">
          <Scene id="l9" theme={styles.fog} clouds delay={9} />
          <span className={styles.tag}>LEVEL 9 · SİS KALKTI: SON 30 GÜN</span>
          <h2>Haritanın tamamı<br />açılan tek bölgesi.</h2>
          <p>Claude Code eski oturum kayıtlarını siliyor. Bu yüzden 16 Kasım – 16 Aralık arası tam ayrıntıyla kayıtlı, yılın geri kalanı ise sis altında.</p>
          <div className={styles.grid}>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>832</span>prompt</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>190</span>oturum, 23 aktif gün</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>1,8 MR</span>token cache&apos;ten okundu</div>
            <div className={`${styles.box} ${styles.stat}`}><span className={styles.n}>8,0 M</span>token çıktı üretildi</div>
          </div>
          <div className={styles.split}>
            <div className={styles.box}>
              <div className={styles.px} style={{ fontSize: 10, color: 'var(--or)', marginBottom: 12 }}>BÜYÜ KİTABI · ARAÇLAR</div>
              <div className={styles.bars}>
                {TOOLS.map(([name, calls]) => (
                  <BarRow key={name} name={name} value={calls} of={TOOLS[0][1]} color="#ffb05c" />
                ))}
              </div>
            </div>
            <div className={styles.box}>
              <div className={styles.px} style={{ fontSize: 10, color: 'var(--pk)', marginBottom: 12 }}>PARTİ · MODELLER</div>
              <div className={styles.bars}>
                {MODELS.map(([name, percent, color]) => (
                  <BarRow key={name} name={name} value={percent} of={100} color={color} label={`%${String(percent).replace('.', ',')}`} />
                ))}
              </div>
              <p style={{ marginTop: 12 }}>En çok prompt yazdığın saatler <b>16:00 ve 17:00</b>. En çok çalıştığın proje <b>Kommunity</b> (457 prompt).</p>
            </div>
          </div>
        </section>

        {/* ── Level 10 · Karakter kartı ─────────── */}
        <section className={styles.s10} aria-label="Karakter kartı">
          <Scene id="l10" theme={styles.dusk} stars sun clouds delay={17} />
          <span className={styles.tag}>LEVEL 10 · KARAKTER KARTI</span>
          <div className={styles.card}>
            <div className={styles.cardTop}>
              <PixelSprite rows={HERO} palette={PALETTE} label="Kahraman karakter" className={styles.cardSprite} />
              <div>
                <div className={styles.px} style={{ fontSize: 10, color: 'var(--lg)' }}>PINAR · LV 26</div>
                <h3>Sınıf: Sepet Şövalyesi</h3>
                <p style={{ fontSize: 15 }}>Mobil web&apos;de checkout savaşları veren, Vue kılıcı taşıyan ve yanında hep bir Claude dolaşan frontend savaşçısı.</p>
              </div>
            </div>
            <div className={`${styles.bars} ${styles.attr}`}>
              {ATTRIBUTES.map(([name, score, color, label]) => (
                <BarRow key={name} name={name} value={score} of={100} color={color} label={label} />
              ))}
            </div>
            <div className={styles.px} style={{ fontSize: 9, color: 'var(--lg)', lineHeight: 2 }}>1.522 XP · 225 GÜN · 139 GÖREV · 209 SEFER · 19 DÜNYA</div>
          </div>
          <div className={styles.saved}>GAME SAVED ✓ · CONTINUE 2027?</div>
          <p style={{ fontSize: 13, color: 'var(--wh)', textAlign: 'center' }}>Kaynaklar: yerel git geçmişi (29 repo, merge&apos;ler hariç), Jira&apos;da sana atanıp 2026&apos;da kapanan işler, Bitbucket&apos;ta açtığın pull request&apos;ler ve Claude Code kayıtları. Veriler 16 Aralık 2026 tarihli.</p>
        </section>

      </main>
    </div>
  )
}
