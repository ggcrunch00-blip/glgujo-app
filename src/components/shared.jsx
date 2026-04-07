import { ZONE_CFG } from '../constants'

/* ── 활동 번호 진행 점 ── */
export function ProgressDots({ current, total = 6 }) {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          style={{
            width: 9, height: 9, borderRadius: '50%',
            background: i < current ? '#185FA5' : '#D3D1C7',
            transition: 'background .2s',
          }}
        />
      ))}
      <span style={{ fontSize: 12, color: '#888780', marginLeft: 4 }}>
        {current} / {total}
      </span>
    </div>
  )
}

/* ── 활동 헤더 ── */
export function ActivityHeader({ step, label, title, current, total, onGoHome }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '1.25rem', flexWrap: 'wrap', gap: 8,
    }}>
      <div>
        <p style={{
          margin: '0 0 3px', fontSize: 11, fontWeight: 600,
          color: '#888780', letterSpacing: '.08em', textTransform: 'uppercase',
        }}>
          활동 {step} · {label}
        </p>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: '#2C2C2A' }}>
          {title}
        </h1>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        {onGoHome && (
          <button onClick={onGoHome} style={{
            fontSize: 12, color: '#888780', border: '0.5px solid #D3D1C7',
            borderRadius: 20, padding: '4px 12px', background: '#fff',
            cursor: 'pointer', fontFamily: 'inherit',
          }}>
            처음으로
          </button>
        )}
        <ProgressDots current={current} total={total} />
      </div>
    </div>
  )
}

/* ── 존 배지 ── */
export function ZoneBadge({ zone, size = 'md' }) {
  const z = ZONE_CFG[zone]
  const padding = size === 'sm' ? '2px 9px' : '3px 11px'
  const fontSize = size === 'sm' ? 12 : 13
  return (
    <span style={{
      background: z.badge, color: z.badgeTxt,
      fontWeight: 700, fontSize, borderRadius: 20, padding,
      display: 'inline-block',
    }}>
      {zone}
    </span>
  )
}

/* ── 존 섹션 래퍼 ── */
export function ZoneSection({ zone, title, children }) {
  const z = ZONE_CFG[zone]
  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
      <div style={{
        background: z.hdr, padding: '10px 14px',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <ZoneBadge zone={zone} />
        {title && (
          <span style={{ fontSize: 13, fontWeight: 600, color: z.txt }}>
            {title}
          </span>
        )}
      </div>
      <div style={{
        padding: '12px 14px', background: '#fff',
        border: `1px solid ${z.border}`,
        borderTop: 'none', borderRadius: '0 0 12px 12px',
      }}>
        {children}
      </div>
    </div>
  )
}

/* ── 미리보기 존 ── */
export function PreviewZone({ zone, text, placeholder }) {
  const z = ZONE_CFG[zone]
  return (
    <div style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 10 }}>
      <div style={{
        background: z.hdr, padding: '7px 12px',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <ZoneBadge zone={zone} size="sm" />
        {text && (
          <span style={{ fontSize: 11, color: z.txt, opacity: .7 }}>
            {text.length}자
          </span>
        )}
      </div>
      <div style={{
        padding: '10px 12px', minHeight: 48,
        border: `1px solid ${z.border}`,
        borderTop: 'none', borderRadius: '0 0 10px 10px',
      }}>
        {text
          ? <p style={{ margin: 0, fontSize: 14, lineHeight: 1.75, color: '#2C2C2A', whiteSpace: 'pre-wrap' }}>{text}</p>
          : <p style={{ margin: 0, fontSize: 13, color: '#B4B2A9', fontStyle: 'italic' }}>{placeholder}</p>
        }
      </div>
    </div>
  )
}

/* ── 네비게이션 버튼 ── */
export function NavButtons({ onPrev, onNext, nextLabel = '다음 활동으로 →', nextDisabled = false, hint = '' }) {
  return (
    <div style={{
      marginTop: '1.5rem',
      display: 'flex', justifyContent: 'space-between',
      alignItems: 'center', gap: 10, flexWrap: 'wrap',
    }}>
      <button onClick={onPrev} style={outlineBtn}>
        ← 이전
      </button>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        {hint && !nextDisabled && (
          <span style={{ fontSize: 12, color: '#888780' }}>{hint}</span>
        )}
        {nextDisabled && hint && (
          <span style={{ fontSize: 12, color: '#888780' }}>{hint}</span>
        )}
        <button
          onClick={onNext}
          disabled={nextDisabled}
          style={{
            ...primaryBtn,
            background: nextDisabled ? '#D3D1C7' : '#185FA5',
            cursor: nextDisabled ? 'not-allowed' : 'pointer',
          }}
        >
          {nextLabel}
        </button>
      </div>
    </div>
  )
}

/* ── 안내 배너 ── */
export function InfoBanner({ children, color = 'gray' }) {
  const colors = {
    gray:  { bg: '#F1EFE8', border: '#D3D1C7', txt: '#5F5E5A' },
    blue:  { bg: '#EFF6FD', border: '#B5D4F4', txt: '#0C447C' },
    green: { bg: '#EAF3DE', border: '#97C459',  txt: '#27500A' },
  }
  const c = colors[color] || colors.gray
  return (
    <div style={{
      background: c.bg, border: `0.5px solid ${c.border}`,
      borderRadius: 10, padding: '9px 14px', marginBottom: '1.25rem',
      fontSize: 13, color: c.txt, lineHeight: 1.6,
    }}>
      {children}
    </div>
  )
}

/* ── 완성도 체커 ── */
export function FillChecker({ items }) {
  const filledCount = items.filter(i => i.filled).length
  const allFilled = filledCount === items.length
  return (
    <div style={{
      background: '#F9F8F5', border: '0.5px solid #D3D1C7',
      borderRadius: 10, padding: '10px 12px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A' }}>채워진 칸</span>
        <span style={{ fontSize: 12, fontWeight: 700, color: allFilled ? '#3B6D11' : '#185FA5' }}>
          {filledCount} / {items.length}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 5 }}>
        {items.map((item, i) => {
          const z = ZONE_CFG[item.zone]
          return (
            <div key={i} style={{
              flex: 1, textAlign: 'center', padding: '5px 4px',
              borderRadius: 7,
              background: item.filled ? z.badge : '#F1EFE8',
              transition: 'background .2s',
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: item.filled ? z.badgeTxt : '#B4B2A9' }}>
                {item.label}
              </div>
              <div style={{ fontSize: 14, marginTop: 1 }}>
                {item.filled ? '✓' : '·'}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ── 완료 활동 재진입 모달 ── */
export function RevisitModal({ onContinue, onReset }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 200,
      background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '28px 28px 24px',
        maxWidth: 360, width: '100%',
        boxShadow: '0 8px 32px rgba(0,0,0,.2)',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 44, marginBottom: 10 }}>✅</div>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#2C2C2A', margin: '0 0 8px' }}>
          이미 완료한 활동이에요
        </h2>
        <p style={{ fontSize: 14, color: '#888780', margin: '0 0 24px', lineHeight: 1.6 }}>
          이어서 볼까요, 아니면 처음부터 다시 할까요?
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button onClick={onReset} style={{
            padding: '10px 20px', borderRadius: 8,
            border: '1.5px solid #D3D1C7', background: '#fff',
            color: '#5F5E5A', fontWeight: 600, fontSize: 14, cursor: 'pointer',
          }}>
            처음부터
          </button>
          <button onClick={onContinue} style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: '#185FA5', color: '#fff', fontWeight: 700,
            fontSize: 14, cursor: 'pointer',
          }}>
            계속하기
          </button>
        </div>
      </div>
    </div>
  )
}

/* 공통 버튼 스타일 */
export const primaryBtn = {
  padding: '10px 24px', borderRadius: 8, border: 'none',
  background: '#185FA5', color: '#fff', fontWeight: 700,
  fontSize: 14, cursor: 'pointer', transition: 'background .15s',
}

export const outlineBtn = {
  padding: '10px 20px', borderRadius: 8,
  border: '1.5px solid #D3D1C7', background: '#fff',
  color: '#5F5E5A', fontWeight: 600, fontSize: 14, cursor: 'pointer',
}

/* 공통 레이아웃 */
export const pageWrap = {
  maxWidth: 900, margin: '0 auto', padding: '1.25rem 1rem',
}

export const twoCol = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)',
  gap: 16, alignItems: 'start',
}
