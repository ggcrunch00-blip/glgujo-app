import { useState, useRef } from 'react'
import { ZONE_CFG } from '../constants'
import { ActivityHeader, InfoBanner, NavButtons, ZoneBadge, pageWrap } from '../components/shared'

const ZONES = ['처음', '가운데', '끝']
const TC = { past: '#FFF59D', present: '#C8F5C8', future: '#BBDEFB' }
const TL = { past: '과거 (‑았/‑었)', present: '현재 (‑는/‑ㄴ)', future: '미래 (‑겠/‑것)' }
const TB = { past: '#7B6000', present: '#1B5E20', future: '#0D47A1' }

const TEXTS = {
  umbrella: {
    label: '비 오는 날의 우산',
    cards: [
      { id: 'u1', text: '지난주 화요일, 나는 우산을 챙기지 않고 학교에 갔다.',              ans: '처음',   hl: [{ w: '갔다', t: 'past' }] },
      { id: 'u2', text: '아침에는 하늘이 맑았기 때문에 비가 올 줄 몰랐다.',                 ans: '처음',   hl: [{ w: '맑았기', t: 'past' }, { w: '몰랐다', t: 'past' }] },
      { id: 'u3', text: '점심시간이 지나자 갑자기 굵은 빗방울이 떨어지기 시작했다.',         ans: '가운데', hl: [{ w: '시작했다', t: 'past' }] },
      { id: 'u4', text: '나는 교문 앞에서 비가 그치기를 기다렸지만, 비는 점점 더 세게 내렸다.', ans: '가운데', hl: [{ w: '기다렸지만', t: 'past' }, { w: '내렸다', t: 'past' }] },
      { id: 'u5', text: "옆 반 친구 지호가 '같이 쓰고 가자'라며 우산을 내밀었다.",           ans: '가운데', hl: [{ w: '내밀었다', t: 'past' }] },
      { id: 'u6', text: '우리는 좁은 우산 아래를 걸었는데, 내 왼쪽 어깨는 다 젖어 버렸다.', ans: '가운데', hl: [{ w: '걸었는데', t: 'past' }, { w: '버렸다', t: 'past' }] },
      { id: 'u7', text: '집에 돌아와서 지호가 고마웠다는 생각이 들었다.',                    ans: '끝',    hl: [{ w: '고마웠다는', t: 'past' }, { w: '들었다', t: 'past' }] },
      { id: 'u8', text: '앞으로는 날씨를 미리 확인하고 우산을 챙겨 다니겠다고 다짐했다.',   ans: '끝',    hl: [{ w: '다니겠다고', t: 'future' }, { w: '다짐했다', t: 'past' }] },
    ],
  },
  bicycle: {
    label: '처음 탄 자전거',
    cards: [
      { id: 'b1', text: '지난 토요일, 아빠와 함께 공원에 나갔다.',                              ans: '처음',   hl: [{ w: '나갔다', t: 'past' }] },
      { id: 'b2', text: '아빠가 드디어 보조 바퀴를 떼어 주겠다고 했기 때문이다.',               ans: '처음',   hl: [{ w: '주겠다고', t: 'future' }, { w: '했기', t: 'past' }] },
      { id: 'b3', text: '처음에 아빠가 안장을 잡아 주며 천천히 밀어 주었다.',                   ans: '가운데', hl: [{ w: '밀어 주었다', t: 'past' }] },
      { id: 'b4', text: '아빠 손이 떨어진 순간 그만 옆으로 쓰러졌다.',                          ans: '가운데', hl: [{ w: '쓰러졌다', t: 'past' }] },
      { id: 'b5', text: '다시 올라타서 페달을 밟았고, 세 번째에 드디어 혼자 나아갔다.',          ans: '가운데', hl: [{ w: '밟았고', t: 'past' }, { w: '나아갔다', t: 'past' }] },
      { id: 'b6', text: '바람이 뺨에 닿는 느낌이 이렇게 시원한지 처음 알았다.',                 ans: '가운데', hl: [{ w: '닿는', t: 'present' }, { w: '알았다', t: 'past' }] },
      { id: 'b7', text: '자전거를 타고 공원을 한 바퀴 돌았을 때 아빠가 손뼉을 쳐 주었다.',     ans: '끝',    hl: [{ w: '돌았을', t: 'past' }, { w: '쳐 주었다', t: 'past' }] },
      { id: 'b8', text: '넘어져도 다시 해 보길 잘했다는 생각이 들었고, 소풍 때 타고 가고 싶다.', ans: '끝',    hl: [{ w: '잘했다는', t: 'past' }, { w: '들었고', t: 'past' }, { w: '싶다', t: 'present' }] },
    ],
  },
}

function shuffle(a) { return [...a].sort(() => Math.random() - 0.5) }

function HL({ text, hl, show }) {
  if (!show || !hl?.length) return <>{text}</>
  let parts = [{ t: text, type: null }]
  for (const { w, t } of hl) {
    const next = []
    for (const p of parts) {
      if (p.type !== null) { next.push(p); continue }
      const i = p.t.indexOf(w)
      if (i < 0) { next.push(p); continue }
      if (i > 0) next.push({ t: p.t.slice(0, i), type: null })
      next.push({ t: w, type: t })
      const rest = p.t.slice(i + w.length)
      if (rest) next.push({ t: rest, type: null })
    }
    parts = next
  }
  return (
    <>
      {parts.map((p, i) =>
        p.type
          ? <span key={i} style={{ background: TC[p.type], borderRadius: 3, padding: '1px 3px', fontWeight: 600 }}>{p.t}</span>
          : <span key={i}>{p.t}</span>
      )}
    </>
  )
}

export default function Activity1({ studentName, onPrev, onNext }) {
  const [textKey, setTextKey] = useState('umbrella')
  const [shuffled] = useState(() => ({
    umbrella: shuffle(TEXTS.umbrella.cards),
    bicycle: shuffle(TEXTS.bicycle.cards),
  }))
  const [placement, setPlacement] = useState({})
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState(false)
  const [showHL, setShowHL] = useState(true)
  const dragId = useRef(null)

  const cards = shuffled[textKey]
  const poolCards = cards.filter(c => !placement[c.id])
  const allPlaced = poolCards.length === 0
  const score = checked ? cards.filter(c => placement[c.id] === c.ans).length : 0

  function changeText(key) { setTextKey(key); setPlacement({}); setSelected(null); setChecked(false) }
  function tapCard(id) { if (checked) return; setSelected(p => p === id ? null : id) }
  function tapZone(zone) {
    if (!selected || checked) return
    setPlacement(p => { const n = { ...p }; if (n[selected] === zone) delete n[selected]; else n[selected] = zone; return n })
    setSelected(null)
  }
  function onDragStart(e, id) { dragId.current = id; e.dataTransfer.effectAllowed = 'move' }
  function onDrop(e, zone) { e.preventDefault(); if (!dragId.current || checked) return; setPlacement(p => ({ ...p, [dragId.current]: zone })); dragId.current = null }
  function onDragOver(e) { e.preventDefault() }
  function doCheck() { if (allPlaced && !checked) setChecked(true) }
  function doReset() { setPlacement({}); setSelected(null); setChecked(false) }

  function CardItem({ card }) {
    const isSel = selected === card.id
    const isOk = checked ? placement[card.id] === card.ans : null
    return (
      <div
        draggable={!checked}
        onDragStart={e => onDragStart(e, card.id)}
        onClick={() => tapCard(card.id)}
        style={{
          background: checked ? (isOk ? '#EAF3DE' : '#FCEBEB') : isSel ? '#EFF6FD' : '#fff',
          border: `${isSel && !checked ? 2 : 1}px solid ${checked ? (isOk ? '#3B6D11' : '#A32D2D') : isSel ? '#185FA5' : '#D3D1C7'}`,
          borderRadius: 10, padding: '9px 11px', marginBottom: 7,
          cursor: checked ? 'default' : 'grab',
          display: 'flex', alignItems: 'flex-start', gap: 8,
          fontSize: 14, lineHeight: 1.65, color: '#2C2C2A',
          userSelect: 'none', transition: 'border-color .15s, background .15s',
        }}
      >
        {!checked && <span style={{ color: '#B4B2A9', fontSize: 16, flexShrink: 0, marginTop: 1 }}>⠿</span>}
        <span style={{ flex: 1 }}><HL text={card.text} hl={card.hl} show={showHL} /></span>
        {checked && <span style={{ flexShrink: 0, fontWeight: 700, fontSize: 15, color: isOk ? '#3B6D11' : '#A32D2D' }}>{isOk ? '✓' : '✗'}</span>}
        {checked && !isOk && (
          <span style={{ flexShrink: 0, fontSize: 11, color: '#085041', background: '#E1F5EE', border: '0.5px solid #9FE1CB', borderRadius: 20, padding: '2px 8px', whiteSpace: 'nowrap' }}>
            → {card.ans}
          </span>
        )}
      </div>
    )
  }

  return (
    <div style={pageWrap}>
      <ActivityHeader step={1} label="4단계 중 첫 번째" title="문장 카드 분류하기" current={1} />

      <InfoBanner color={selected ? 'blue' : 'gray'}>
        {selected ? '✦ 카드를 선택했어요! 아래 칸(처음 / 가운데 / 끝)을 탭하면 이동해요.' : '카드를 탭해 선택하거나 드래그해서 알맞은 칸에 놓으세요. 모두 배치하면 정답을 확인할 수 있어요.'}
      </InfoBanner>

      {/* 글감 선택 + 하이라이트 토글 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        {Object.entries(TEXTS).map(([key, val]) => (
          <button key={key} onClick={() => changeText(key)} style={{
            padding: '7px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .15s',
            border: textKey === key ? '1.5px solid #185FA5' : '0.5px solid #D3D1C7',
            background: textKey === key ? '#185FA5' : '#fff',
            color: textKey === key ? '#fff' : '#5F5E5A',
          }}>
            {val.label}
          </button>
        ))}
        <button onClick={() => setShowHL(p => !p)} style={{ marginLeft: 'auto', padding: '7px 14px', borderRadius: 20, border: '0.5px solid #D3D1C7', background: showHL ? '#FFF9C4' : '#fff', color: '#5F5E5A', fontSize: 12, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
          ✦ 시간 표현 {showHL ? '켜짐' : '꺼짐'}
        </button>
      </div>

      {/* 범례 */}
      {showHL && (
        <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', flexWrap: 'wrap' }}>
          {Object.entries(TL).map(([t, label]) => (
            <span key={t} style={{ background: TC[t], color: TB[t], borderRadius: 20, padding: '3px 11px', fontSize: 11, fontWeight: 600 }}>{label}</span>
          ))}
        </div>
      )}

      {/* 2열 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.65fr)', gap: 14 }}>
        {/* 카드 풀 */}
        <div>
          <p style={{ margin: '0 0 7px', fontSize: 12, fontWeight: 600, color: '#5F5E5A' }}>
            {poolCards.length > 0 ? `문장 카드 (${poolCards.length}장)` : '✓ 모든 카드 배치 완료'}
          </p>
          <div style={{ minHeight: 100, background: '#F9F8F5', border: '0.5px dashed #B4B2A9', borderRadius: 12, padding: 10 }}>
            {poolCards.length === 0
              ? <p style={{ margin: 0, textAlign: 'center', color: '#B4B2A9', fontSize: 13, paddingTop: 28 }}>오른쪽 칸에서 카드를 확인하세요 →</p>
              : poolCards.map(c => <CardItem key={c.id} card={c} />)
            }
          </div>
        </div>

        {/* 분류 존 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ZONES.map(zone => {
            const z = ZONE_CFG[zone]
            const zCards = cards.filter(c => placement[c.id] === zone)
            const isTarget = !!selected && !checked
            return (
              <div key={zone} onClick={() => tapZone(zone)} onDrop={e => onDrop(e, zone)} onDragOver={onDragOver}
                style={{ border: isTarget ? `2px dashed ${z.border}` : `1px solid ${z.border}`, borderRadius: 12, background: isTarget ? z.bg : '#fff', cursor: isTarget ? 'copy' : 'default', overflow: 'hidden', transition: 'all .15s' }}>
                <div style={{ background: z.hdr, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ZoneBadge zone={zone} />
                  <span style={{ fontSize: 11, color: z.txt, opacity: .8 }}>{z.desc}</span>
                  {zCards.length > 0 && <span style={{ marginLeft: 'auto', fontSize: 11, color: z.txt, fontWeight: 600 }}>{zCards.length}장</span>}
                </div>
                <div style={{ padding: zCards.length ? '10px 10px 4px' : '10px' }}>
                  {zCards.length === 0
                    ? <p style={{ margin: 0, textAlign: 'center', color: '#B4B2A9', fontSize: 12, padding: '8px 0' }}>{isTarget ? '여기에 놓기' : '카드를 여기에 놓으세요'}</p>
                    : zCards.map(c => <CardItem key={c.id} card={c} />)
                  }
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 결과 / 버튼 */}
      <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        {checked && (
          <div style={{ flex: 1, background: score === cards.length ? '#EAF3DE' : '#EFF6FD', border: `1px solid ${score === cards.length ? '#97C459' : '#85B7EB'}`, borderRadius: 10, padding: '10px 16px', fontSize: 14, fontWeight: 500, color: score === cards.length ? '#27500A' : '#0C447C' }}>
            {score === cards.length ? `🎉 완벽해요! ${cards.length}문장 모두 정확하게 분류했어요.` : `${score} / ${cards.length} 정답 — 빨간 카드의 올바른 위치를 확인해 보세요.`}
          </div>
        )}
        {checked && <button onClick={doReset} style={{ padding: '10px 20px', borderRadius: 8, border: '1.5px solid #185FA5', background: '#fff', color: '#185FA5', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>다시 하기</button>}
        {!checked && (
          <button onClick={doCheck} disabled={!allPlaced} style={{ padding: '10px 24px', borderRadius: 8, border: 'none', background: allPlaced ? '#185FA5' : '#D3D1C7', color: '#fff', fontWeight: 600, fontSize: 14, cursor: allPlaced ? 'pointer' : 'not-allowed', transition: 'background .15s' }}>
            {allPlaced ? '정답 확인하기' : `카드 ${poolCards.length}장 남음`}
          </button>
        )}
      </div>

      <NavButtons
        onPrev={onPrev}
        onNext={onNext}
        nextLabel="활동 2로 →"
        nextDisabled={score !== cards.length || !checked}
        hint={!checked || score !== cards.length ? '정답을 모두 맞혀야 다음으로 이동해요' : ''}
      />
    </div>
  )
}
