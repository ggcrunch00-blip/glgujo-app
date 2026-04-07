import { useState } from 'react'
import { ZONE_CFG } from '../constants'
import { ActivityHeader, InfoBanner, NavButtons, ZoneBadge, RevisitModal, pageWrap } from '../components/shared'

const SAMPLES = [
  {
    label: '포기하지 않고 오른 백록담',
    text: `지난 여름방학, 우리 가족은 한라산 백록담에 오르는 것을 목표로 제주도 여행을 떠났다. 평소에 운동을 좋아하지 않아서 '과연 오를 수 있을까?' 하는 걱정이 앞섰다. 처음에는 맑은 공기를 마시며 숲길을 걷는 것이 상쾌했다. 한두 시간이 지나자 다리가 무거워지고 숨이 턱 끝까지 차올랐다. '아빠, 저 못 가겠어요' 하며 울상을 지으니 아빠가 손을 꽉 잡으며 격려해 주셨다. 물을 한 모금 마시고 다시 힘을 내어 한 발 한 발 발걸음을 옮겼다. 드디어 귓가에 시원한 바람이 불고 눈앞에 백록담의 탁 트인 풍경이 나타났다. 포기하지 않고 끝까지 노력하면 무엇이든 이룰 수 있다는 것을 깨달았다.`,
  },
  {
    label: '잊지 못할 가을 운동회 계주',
    text: `10월 운동회에서 나는 청군 5학년 이어달리기 대표 선수로 뽑혔다. 반 친구들의 기대를 한 몸에 받아서 쉬는 시간마다 바통 주고받기 연습을 했다. 우리 청군이 1등을 유지하던 중, 세 번째 선수 지민이가 미끄러져 넘어졌다. 백군 선수들이 순식간에 우리를 앞질러 갔다. 나는 바통을 이어받자마자 이를 꽉 깨물고 죽을힘을 다해 달렸다. 귀 옆으로 쌩쌩 바람 소리가 들렸고, 반 친구들의 응원 소리가 나를 밀어주는 것 같았다. 간발의 차이로 2등으로 결승선을 통과했지만, 친구들이 달려와 어깨를 두드려 주었다. 경기엔 졌지만 한마음으로 달린 이 운동회가 가장 멋진 기억으로 남을 것 같다.`,
  },
  {
    label: '우당탕탕 첫 가족 캠핑',
    text: `지난달, 우리 가족은 처음으로 텐트를 사서 캠핑을 떠났다. 숲속에서 고기를 구워 먹고 별을 볼 생각에 일주일 전부터 들떠 있었다. 텐트를 치기 시작하자마자 굵은 빗방울이 떨어지기 시작했다. 아빠와 엄마는 비를 맞으며 허둥지둥 텐트를 쳤고, 나와 동생은 짐이 젖지 않게 지켰다. 바비큐 계획이 물거품이 되어 텐트 안에서 라면을 끓여 먹었다. 좁은 텐트 안에 옹기종기 모여 무서운 이야기를 나누고 카드게임도 했다. 다음 날 아침, 비가 갠 뒤의 캠핑장은 흙냄새와 풀내음으로 가득해 상쾌했다. 계획대로 되지 않아도 가족과 함께라면 어떤 상황이든 재미있는 추억이 된다는 것을 배웠다.`,
  },
]

const COLOR_CFG = {
  처음:   { bg: '#FFF9C4', border: '#FAC775', txt: '#7B6000', dot: '#F9A825', label: '처음 (노랑)' },
  가운데: { bg: '#C8F5C8', border: '#97C459', txt: '#1B5E20', dot: '#639922', label: '가운데 (초록)' },
  끝:     { bg: '#FFD6D6', border: '#F09595', txt: '#791F1F', dot: '#E24B4A', label: '끝 (빨강)' },
}
const TOOLS = ['처음', '가운데', '끝', '지우기']
const TOOL_STYLE = {
  처음:   { bg: '#FFF9C4', activeBorder: '#FAC775', activeBg: '#FFF176' },
  가운데: { bg: '#C8F5C8', activeBorder: '#97C459', activeBg: '#A5D6A7' },
  끝:     { bg: '#FFD6D6', activeBorder: '#F09595', activeBg: '#EF9A9A' },
  지우기: { bg: '#F1EFE8', activeBorder: '#B4B2A9', activeBg: '#E0DED8' },
}

function splitSentences(text) {
  const t = text.trim()
  const results = []
  let buf = ''
  for (let i = 0; i < t.length; i++) {
    buf += t[i]
    const c = t[i], next = t[i + 1]
    if (c === '.' || c === '?' || c === '!' || c === '。') {
      if (!next || next === ' ' || next === '\n') {
        results.push(buf.trim()); buf = ''
        if (next === ' ' || next === '\n') i++
      }
    } else if (c === '\n' && buf.trim()) {
      results.push(buf.trim()); buf = ''
    }
  }
  if (buf.trim()) results.push(buf.trim())
  return results.filter(Boolean).map((text, i) => ({ id: i, text, color: null }))
}

function getStats(sentences) {
  const total = sentences.length
  const counts = { 처음: 0, 가운데: 0, 끝: 0, uncolored: 0 }
  sentences.forEach(s => { if (s.color) counts[s.color]++; else counts.uncolored++ })
  const colored = total - counts.uncolored
  const pct = {
    처음:   colored ? Math.round(counts.처음   / total * 100) : 0,
    가운데: colored ? Math.round(counts.가운데 / total * 100) : 0,
    끝:     colored ? Math.round(counts.끝     / total * 100) : 0,
  }
  return { ...counts, total, colored, pct }
}

function getFeedback(stats) {
  const { 처음: s, 가운데: m, 끝: e, uncolored, colored, total } = stats
  if (colored === 0) return []
  const items = []
  if (s === 0) items.push({ type: 'warn', text: '노랑(처음)이 없어요 — 언제, 어디서, 왜 시작됐는지 배경 문장을 추가해 보세요.' })
  if (e === 0) items.push({ type: 'warn', text: '빨강(끝)이 없어요 — 일기처럼 사실만 나열된 글이에요. 느낌이나 다짐 문장을 추가해 보세요.' })
  if (m <= 1 && total > 3) items.push({ type: 'warn', text: '초록(가운데)이 너무 적어요 — 일어난 일의 과정을 더 자세히 써보세요.' })
  if (uncolored > 0) items.push({ type: 'info', text: `색을 칠하지 않은 문장이 ${uncolored}개 남아 있어요.` })
  if (items.length === 0 && uncolored === 0) {
    items.push({ type: 'ok', text: s >= 1 && m >= 2 && e >= 1 ? '균형이 잘 잡힌 글이에요! 처음·가운데·끝이 고루 있어요.' : '모든 문장에 색을 칠했어요! 분포를 확인해 보세요.' })
  }
  return items
}

/* ── 입력 단계 ── */
function InputPhase({ onStart }) {
  const [text, setText] = useState('')
  const [showSamples, setShowSamples] = useState(false)
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#444441' }}>내가 쓴 글 붙여넣기</p>
          <button onClick={() => setShowSamples(p => !p)} style={{ padding: '6px 14px', borderRadius: 20, border: '0.5px solid #D3D1C7', background: showSamples ? '#F1EFE8' : '#fff', color: '#5F5E5A', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
            {showSamples ? '예시 닫기' : '예시 글 불러오기'}
          </button>
        </div>
        {showSamples && (
          <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
            {SAMPLES.map((s, i) => (
              <button key={i} onClick={() => { setText(s.text); setShowSamples(false) }}
                style={{ padding: '6px 14px', borderRadius: 20, border: '1px solid #185FA5', background: '#E6F1FB', color: '#185FA5', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
                {s.label}
              </button>
            ))}
          </div>
        )}
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder="여기에 내가 쓴 글을 붙여넣거나 직접 써주세요..." style={{ fontFamily: 'inherit', fontSize: 14, lineHeight: 1.8, width: '100%', border: '1px solid #D3D1C7', borderRadius: 10, padding: '12px 14px', resize: 'vertical', outline: 'none', color: '#2C2C2A', background: '#fff', minHeight: 160 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
          <span style={{ fontSize: 12, color: '#888780' }}>문장 부호(. ? !)를 기준으로 자동으로 나뉘어요.</span>
          <button onClick={() => text.trim() && onStart(text)} disabled={!text.trim()} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: text.trim() ? '#185FA5' : '#D3D1C7', color: '#fff', fontWeight: 700, fontSize: 14, cursor: text.trim() ? 'pointer' : 'not-allowed' }}>형광펜 칠하기 시작 →</button>
        </div>
      </div>
      <div style={{ background: '#F9F8F5', border: '0.5px dashed #B4B2A9', borderRadius: 12, padding: 16 }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A', marginBottom: 12 }}>색깔 안내</p>
        {Object.entries(COLOR_CFG).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <div style={{ width: 36, height: 18, borderRadius: 4, background: v.bg, border: `1px solid ${v.border}`, flexShrink: 0 }} />
            <div>
              <span style={{ fontSize: 13, fontWeight: 600, color: v.txt }}>{v.label}</span>
              <span style={{ fontSize: 12, color: '#888780', marginLeft: 6 }}>{k === '처음' ? '배경·시작' : k === '가운데' ? '일어난 일의 과정' : '느낌·다짐'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── 색칠 단계 ── */
function ColorPhase({ sentences, setSentences, tool, setTool, onBack, onNext }) {
  const stats = getStats(sentences)
  const feedback = getFeedback(stats)
  const allColored = stats.uncolored === 0 && sentences.length > 0
  const fbStyle = { ok: ['#27500A', '#EAF3DE', '#97C459', '#639922'], warn: ['#791F1F', '#FEF5F5', '#F09595', '#E24B4A'], info: ['#0C447C', '#EFF6FD', '#85B7EB', '#378ADD'] }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)', gap: 16, alignItems: 'start' }}>
      <div>
        {/* 툴바 */}
        <div style={{ background: '#fff', border: '1px solid #E8E6E0', borderRadius: 12, padding: '10px 12px', marginBottom: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#888780', marginRight: 4 }}>색 선택</span>
            {TOOLS.map(t => {
              const ts = TOOL_STYLE[t]
              const isActive = tool === t
              return (
                <button key={t} onClick={() => setTool(t)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 8, border: `${isActive ? 2 : 1.5}px solid ${isActive ? ts.activeBorder : 'transparent'}`, background: isActive ? ts.activeBg : ts.bg, color: t === '지우기' ? '#5F5E5A' : COLOR_CFG[t]?.txt, fontSize: 13, fontWeight: 600, cursor: 'pointer', boxShadow: isActive ? '0 2px 8px rgba(0,0,0,.1)' : 'none' }}>
                  {t === '지우기' ? <span>✕</span> : <span style={{ display: 'inline-block', width: 14, height: 14, borderRadius: 3, background: COLOR_CFG[t].bg, border: `1px solid ${COLOR_CFG[t].border}` }} />}
                  {t}
                </button>
              )
            })}
            <div style={{ marginLeft: 'auto' }}>
              {stats.uncolored === 0
                ? <span style={{ fontSize: 12, color: '#27500A', fontWeight: 600 }}>✓ 모든 문장 완료</span>
                : <span style={{ fontSize: 12, color: '#888780' }}>남은 문장 <strong style={{ color: '#2C2C2A' }}>{stats.uncolored}개</strong></span>}
            </div>
          </div>
          <p style={{ marginTop: 8, fontSize: 12, color: '#B4B2A9' }}>색을 선택하고 문장을 클릭하면 색이 칠해져요. 같은 색을 다시 클릭하면 지워져요.</p>
        </div>

        {/* 문장 */}
        <div style={{ background: '#FDFCFB', border: '1px solid #E8E6E0', borderRadius: 12, padding: '16px 18px', lineHeight: 2.2, fontSize: 15, minHeight: 200 }}>
          {sentences.map(s => {
            const c = s.color ? COLOR_CFG[s.color] : null
            return (
              <span key={s.id} onClick={() => setSentences(prev => prev.map(x => x.id !== s.id ? x : { ...x, color: tool === '지우기' ? null : x.color === tool ? null : tool }))}
                style={{ display: 'inline', borderRadius: 4, padding: '2px 1px', cursor: 'pointer', background: c ? c.bg : 'transparent', lineHeight: 2, transition: 'background .15s' }}>
                {s.text}{' '}
              </span>
            )
          })}
        </div>

        <div style={{ display: 'flex', gap: 12, marginTop: 10, flexWrap: 'wrap' }}>
          {Object.entries(COLOR_CFG).map(([k, v]) => (
            <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ display: 'inline-block', width: 28, height: 14, borderRadius: 3, background: v.bg, border: `1px solid ${v.border}` }} />
              <span style={{ fontSize: 12, color: v.txt, fontWeight: 500 }}>{v.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 분석 패널 */}
      <div style={{ position: 'sticky', top: '1rem' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A', marginBottom: 10 }}>✦ 실시간 분석</p>
        <div style={{ background: '#fff', border: '1px solid #E8E6E0', borderRadius: 12, padding: '14px 14px 10px' }}>
          <p style={{ fontSize: 12, color: '#888780', marginBottom: 12 }}>색칠된 문장 분포 (전체 {stats.total}문장)</p>
          {['처음', '가운데', '끝'].map(k => {
            const c = COLOR_CFG[k]
            return (
              <div key={k} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: c.dot }} />
                    <span style={{ fontSize: 13, fontWeight: 600, color: c.txt }}>{c.label}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: c.txt }}>{stats[k]}문장 · {stats.pct[k]}%</span>
                </div>
                <div style={{ height: 8, borderRadius: 4, background: '#F1EFE8', overflow: 'hidden' }}>
                  <div style={{ height: '100%', borderRadius: 4, background: c.dot, width: `${stats.pct[k]}%`, transition: 'width .4s' }} />
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ marginTop: 12 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A', marginBottom: 8 }}>점검 결과</p>
          {stats.colored === 0
            ? <div style={{ background: '#F9F8F5', border: '0.5px dashed #B4B2A9', borderRadius: 10, padding: 14, textAlign: 'center', fontSize: 13, color: '#B4B2A9' }}>문장에 색을 칠하면 여기에 피드백이 나와요.</div>
            : feedback.map((f, i) => {
                const [tc, bg, brd, dot] = fbStyle[f.type]
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '9px 12px', borderRadius: 8, background: bg, border: `1px solid ${brd}`, fontSize: 13, lineHeight: 1.55, marginBottom: 7 }}>
                    <div style={{ width: 12, height: 12, borderRadius: '50%', background: dot, flexShrink: 0, marginTop: 2 }} />
                    <span style={{ color: tc }}>{f.text}</span>
                  </div>
                )
              })
          }
        </div>

        {allColored && feedback.some(f => f.type === 'ok') && (
          <div style={{ marginTop: 12, background: '#EAF3DE', border: '1px solid #97C459', borderRadius: 10, padding: '12px 14px' }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#27500A', marginBottom: 4 }}>🎉 점검 완료!</p>
            <p style={{ fontSize: 12, color: '#3B6D11' }}>이제 활동 5로 이동해서 자세하게 써봐요.</p>
          </div>
        )}

        <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button onClick={onBack} style={{ width: '100%', padding: '10px 20px', borderRadius: 8, border: '1.5px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontWeight: 600, fontSize: 14, cursor: 'pointer', textAlign: 'left' }}>← 글 다시 입력</button>
          <button onClick={onNext} disabled={!allColored} style={{ width: '100%', padding: '10px 24px', borderRadius: 8, border: 'none', background: allColored ? '#185FA5' : '#D3D1C7', color: '#fff', fontWeight: 700, fontSize: 14, cursor: allColored ? 'pointer' : 'not-allowed' }}>
            활동 5로 →
          </button>

          {!allColored && <p style={{ fontSize: 11, color: '#888780', textAlign: 'center' }}>모든 문장에 색을 칠하면 다음으로 이동해요</p>}
        </div>
      </div>
    </div>
  )
}

export default function Activity3({ studentName, initialText = '', onPrev, onNext, onGoHome, isCompleted, progressData }) {
  const [phase, setPhase] = useState(() => {
    if (progressData?.text) return 'color'
    if (initialText) return 'color'
    return 'input'
  })
  const [sentences, setSentences] = useState(() => {
    if (progressData?.text) {
      const base = splitSentences(progressData.text)
      const colors = progressData.colors ?? {}
      return base.map(s => ({ ...s, color: colors[s.id] ?? null }))
    }
    if (initialText) return splitSentences(initialText)
    return []
  })
  const [tool, setTool] = useState('처음')
  const [showRevisit, setShowRevisit] = useState(!!isCompleted)

  function handleRevisitReset() {
    setPhase('input'); setSentences([]); setTool('처음'); setShowRevisit(false)
  }

  function handleGoHome() {
    if (sentences.length > 0) {
      const text = sentences.map(s => s.text).join(' ')
      const colors = Object.fromEntries(sentences.map(s => [s.id, s.color]))
      onGoHome?.({ text, colors })
    } else {
      onGoHome?.({})
    }
  }

  return (
    <div style={pageWrap}>
      {showRevisit && <RevisitModal onContinue={() => setShowRevisit(false)} onReset={handleRevisitReset} />}
      <ActivityHeader step={4} label="6단계 중 네 번째" title="형광펜으로 내 글 점검하기" current={4} onGoHome={handleGoHome} />
      <InfoBanner>활동 2에서 만든 글이나 직접 쓴 글을 붙여넣으세요. 문장 단위로 나눠서 형광펜으로 칠할 수 있어요.</InfoBanner>

      {phase === 'input'
        ? <InputPhase onStart={text => { setSentences(splitSentences(text)); setPhase('color') }} />
        : <ColorPhase sentences={sentences} setSentences={setSentences} tool={tool} setTool={setTool} onBack={() => setPhase('input')} onNext={onNext} />
      }

      {phase === 'input' && (
        <div style={{ marginTop: '1.5rem' }}>
          <button onClick={onPrev} style={{ padding: '10px 20px', borderRadius: 8, border: '1.5px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>← 이전</button>
        </div>
      )}
    </div>
  )
}
