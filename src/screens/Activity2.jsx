import { useState, useRef, useEffect } from 'react'
import { ZONE_CFG } from '../constants'
import { ActivityHeader, InfoBanner, NavButtons, ZoneBadge, PreviewZone, FillChecker, pageWrap } from '../components/shared'

const HINTS = {
  start: '예) 지난 주말, 친구 민준이와 함께 학교 운동장에 나갔다. 오랜만에 축구를 하기로 약속했기 때문이다.',
  mid: [
    '예) 먼저 운동장에 도착해 준비 운동을 했다. 그런데 공을 차다가 그만 넘어지고 말았다.',
    '예) 무릎에서 피가 났지만 참고 계속 경기를 했다. 민준이가 걱정하며 밴드를 가져다주었다.',
    '예) 결국 우리 팀이 3대 2로 이겼다. 다쳐도 이기니까 기분이 정말 좋았다.',
  ],
  end: '예) 그 일이 있고 나서 다쳐도 포기하지 않는 것이 중요하다는 것을 알게 됐다. 다음에는 더 열심히 하고 싶다.',
}

function AutoTA({ value, onChange, placeholder, rows = 2 }) {
  const ref = useRef(null)
  useEffect(() => {
    if (ref.current) { ref.current.style.height = 'auto'; ref.current.style.height = ref.current.scrollHeight + 'px' }
  }, [value])
  const [focused, setFocused] = useState(false)
  return (
    <textarea ref={ref} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={{ fontFamily: 'inherit', fontSize: 14, lineHeight: 1.7, width: '100%', border: `1px solid ${focused ? '#185FA5' : '#D3D1C7'}`, borderRadius: 8, padding: '9px 11px', resize: 'none', outline: 'none', background: '#fff', color: '#2C2C2A', transition: 'border-color .15s', overflow: 'hidden', boxShadow: focused ? '0 0 0 3px rgba(24,95,165,.12)' : 'none' }}
    />
  )
}

function CharCount({ text, max }) {
  const n = text.length
  return <div style={{ fontSize: 11, color: n > max * 0.9 ? '#E24B4A' : '#B4B2A9', textAlign: 'right', marginTop: 3 }}>{n} / {max}자</div>
}

function HintBox({ text }) {
  return <div style={{ background: '#F9F8F5', border: '0.5px solid #D3D1C7', borderRadius: 8, padding: '8px 11px', fontSize: 12, color: '#5F5E5A', lineHeight: 1.6, marginTop: 6 }}>{text}</div>
}

function SectionWrap({ zone, title, children }) {
  const z = ZONE_CFG[zone]
  return (
    <div style={{ borderRadius: 12, overflow: 'hidden', marginBottom: 12 }}>
      <div style={{ background: z.hdr, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <ZoneBadge zone={zone} />
        <span style={{ fontSize: 13, fontWeight: 600, color: z.txt }}>{title}</span>
      </div>
      <div style={{ padding: '12px 14px', background: '#fff', border: `1px solid ${z.border}`, borderTop: 'none', borderRadius: '0 0 12px 12px' }}>
        {children}
      </div>
    </div>
  )
}

const MID_LABELS = [
  { n: '①', label: '먼저 어떤 일이 있었나요?' },
  { n: '②', label: '그 다음에는 어떻게 됐나요?' },
  { n: '③', label: '마지막으로 어떤 일이 있었나요?' },
]

export default function Activity2({ studentName, onPrev, onNext }) {
  const [startText, setStartText] = useState('')
  const [mid, setMid] = useState(['', '', ''])
  const [endText, setEndText] = useState('')
  const [showHint, setShowHint] = useState(false)

  const complete = startText.trim() && mid.every(t => t.trim()) && endText.trim()
  const filled = [startText, ...mid, endText].filter(t => t.trim()).length

  function setMidItem(i, val) { setMid(prev => { const n = [...prev]; n[i] = val; return n }) }

  const previewText = {
    처음: startText.trim(),
    가운데: mid.filter(t => t.trim()).join(' '),
    끝: endText.trim(),
  }

  const fillItems = [
    { label: '처음', filled: !!startText.trim(), zone: '처음' },
    { label: '①', filled: !!mid[0].trim(), zone: '가운데' },
    { label: '②', filled: !!mid[1].trim(), zone: '가운데' },
    { label: '③', filled: !!mid[2].trim(), zone: '가운데' },
    { label: '끝', filled: !!endText.trim(), zone: '끝' },
  ]

  return (
    <div style={pageWrap}>
      <ActivityHeader step={2} label="4단계 중 두 번째" title="질문 사다리로 구조 잡기" current={2} />

      <div style={{ background: '#F1EFE8', border: '0.5px solid #D3D1C7', borderRadius: 10, padding: '9px 14px', marginBottom: '1.25rem', fontSize: 13, color: '#5F5E5A', lineHeight: 1.6, display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ flex: 1 }}>질문에 답하다 보면 글의 뼈대가 완성돼요. 짧게 써도 괜찮아요.</span>
        <button onClick={() => setShowHint(p => !p)} style={{ padding: '5px 12px', borderRadius: 20, border: '0.5px solid #D3D1C7', background: showHint ? '#FFF9C4' : '#fff', color: showHint ? '#7B6000' : '#5F5E5A', fontSize: 11, fontWeight: 500, cursor: 'pointer', whiteSpace: 'nowrap' }}>
          {showHint ? '✦ 예시 숨기기' : '✦ 예시 보기'}
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 16, alignItems: 'start' }}>
        {/* 입력 */}
        <div>
          <SectionWrap zone="처음" title="왜 이 일이 시작됐나요?">
            <p style={{ margin: '0 0 8px', fontSize: 12, color: '#888780' }}>어디서? 누구랑? 왜 시작됐는지 배경을 써주세요.</p>
            <AutoTA value={startText} onChange={setStartText} placeholder="예) 지난 주말, 친구와 함께 학교 운동장에 갔다. 오랜만에 축구를 하기로 했기 때문이다." rows={3} />
            <CharCount text={startText} max={150} />
            {showHint && <HintBox text={HINTS.start} />}
          </SectionWrap>

          <SectionWrap zone="가운데" title="무슨 일이 있었나요?">
            <p style={{ margin: '0 0 10px', fontSize: 12, color: '#888780' }}>일어난 일을 순서대로 세 가지 써주세요.</p>
            {MID_LABELS.map((item, i) => {
              const z = ZONE_CFG['가운데']
              return (
                <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: z.badge, color: z.badgeTxt, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0, marginTop: 2 }}>
                    {item.n}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 600, color: z.txt }}>{item.label}</p>
                    <AutoTA value={mid[i]} onChange={val => setMidItem(i, val)} placeholder="여기에 쓰세요..." rows={2} />
                    <CharCount text={mid[i]} max={120} />
                    {showHint && <HintBox text={HINTS.mid[i]} />}
                  </div>
                </div>
              )
            })}
          </SectionWrap>

          <SectionWrap zone="끝" title="그래서 어떻게 됐나요?">
            <p style={{ margin: '0 0 8px', fontSize: 12, color: '#888780' }}>그 일을 겪고 난 뒤 마음·생각이 어떻게 달라졌나요? 다짐이 있다면 적어도 좋아요.</p>
            <AutoTA value={endText} onChange={setEndText} placeholder="예) 그 일이 있고 나서 포기하지 않는 것이 중요하다는 걸 알았다. 다음에는 더 열심히 하겠다고 다짐했다." rows={3} />
            <CharCount text={endText} max={150} />
            {showHint && <HintBox text={HINTS.end} />}
          </SectionWrap>
        </div>

        {/* 미리보기 */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A' }}>✦ 내 글의 뼈대 미리보기</p>
            <span style={{ fontSize: 11, color: '#B4B2A9' }}>입력할수록 채워져요</span>
          </div>
          <PreviewZone zone="처음"   text={previewText.처음}   placeholder="왜, 어디서, 누구랑 시작됐는지 입력하면 여기 나와요." />
          <PreviewZone zone="가운데" text={previewText.가운데} placeholder="①②③에 내용을 입력하면 여기에 이어져요." />
          <PreviewZone zone="끝"    text={previewText.끝}    placeholder="느낌·다짐을 입력하면 여기 나와요." />

          <div style={{ marginTop: 10 }}>
            <FillChecker items={fillItems} />
          </div>

          {complete && (
            <div style={{ marginTop: 10, background: '#EAF3DE', border: '1px solid #97C459', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: '#27500A', fontWeight: 500 }}>
              🎉 다 채웠어요! 이 뼈대를 바탕으로 활동 3에서 글을 점검해봐요.
            </div>
          )}
        </div>
      </div>

      <NavButtons
        onPrev={onPrev}
        onNext={() => onNext({ startText, mid, endText })}
        nextLabel="활동 3으로 →"
        nextDisabled={!complete}
        hint={!complete ? '모든 칸을 채우면 다음으로 이동해요' : ''}
      />
    </div>
  )
}
