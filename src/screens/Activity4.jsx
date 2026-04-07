import { useState } from 'react'
import { ZONE_CFG } from '../constants'
import { ActivityHeader, InfoBanner, ZoneBadge, FillChecker, RevisitModal, pageWrap } from '../components/shared'

const FRAMES = [
  { zone: '처음',   hint: '배경·상황·등장인물 설명', parts: ['나는 ', 'start', '.'], keys: ['start'], placeholders: { start: '배경, 이유, 상황 등을 자유롭게' } },
  { zone: '가운데', hint: '가장 기억에 남는 한 가지', parts: ['그때 ', 'what', ' 한 일이 있었다.'], keys: ['what'], placeholders: { what: '일어난 일' } },
  { zone: '끝',     hint: '느낌이나 다짐',            parts: ['그 뒤로 나는 ', 'feeling', '.'], keys: ['feeling'], placeholders: { feeling: '느낌·다짐' } },
]

const FILL_ITEMS = [
  { label: '처음', key: 'start',   zone: '처음' },
  { label: '사건', key: 'what',    zone: '가운데' },
  { label: '느낌', key: 'feeling', zone: '끝' },
]

function buildSentence(frame, inputs) {
  return frame.parts.map(p => frame.keys.includes(p) ? (inputs[p] || `[${frame.placeholders[p]}]`) : p).join('')
}

function BlankInput({ value, placeholder, onChange }) {
  const [focused, setFocused] = useState(false)
  const width = Math.max(80, (value.length || placeholder.length) * 14 + 16)
  return (
    <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={{ display: 'inline-block', border: 'none', borderBottom: `2px solid ${focused || value ? '#185FA5' : '#B4B2A9'}`, background: 'transparent', outline: 'none', fontFamily: 'inherit', fontSize: 17, fontWeight: 500, color: '#185FA5', padding: '2px 4px', width, transition: 'border-color .2s, width .1s', verticalAlign: 'baseline' }}
    />
  )
}

function CompletedScreen({ inputs, studentName, onReset, onHome }) {
  const sentences = FRAMES.map(f => buildSentence(f, inputs))
  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: '1rem' }}>
      <div style={{ textAlign: 'center', padding: '1.5rem 1rem 1rem' }}>
        <div style={{ fontSize: 52, marginBottom: 12 }}>🎉</div>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#2C2C2A', marginBottom: 6 }}>모든 활동 완료!</h1>
        <p style={{ fontSize: 14, color: '#888780' }}>
          {studentName ? `${studentName} 님의 ` : ''}3문장이 완성됐어요.
        </p>
      </div>

      {FRAMES.map((f, i) => {
        const z = ZONE_CFG[f.zone]
        return (
          <div key={i} style={{ borderRadius: 14, overflow: 'hidden', marginBottom: 12 }}>
            <div style={{ background: z.hdr, padding: '8px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <ZoneBadge zone={f.zone} />
            </div>
            <div style={{ background: '#fff', border: `1px solid ${z.border}`, borderTop: 'none', borderRadius: '0 0 14px 14px', padding: '16px 20px', fontSize: 16, lineHeight: 1.8, color: '#2C2C2A', fontWeight: 500 }}>
              {sentences[i]}
            </div>
          </div>
        )
      })}

      <div style={{ background: 'linear-gradient(135deg,#E6F1FB,#E1F5EE)', border: '1px solid #9FE1CB', borderRadius: 14, padding: 20, marginTop: 8, textAlign: 'center' }}>
        <p style={{ fontSize: 14, color: '#085041', fontWeight: 600, marginBottom: 4 }}>✦ 선생님께 제출됐어요!</p>
        <p style={{ fontSize: 13, color: '#0F6E56' }}>내 3문장이 선생님 화면에 올라갔어요. 발표 준비를 해봐요.</p>
      </div>

      <div style={{ marginTop: 20, display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button onClick={onReset} style={{ padding: '10px 20px', borderRadius: 8, border: '1.5px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>다시 해보기</button>
        <button onClick={onHome} style={{ padding: '12px 28px', borderRadius: 10, border: 'none', background: '#185FA5', color: '#fff', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>홈으로 돌아가기</button>
      </div>
    </div>
  )
}

export default function Activity4({ studentName, onPrev, onSubmit, onHome, onGoHome, isCompleted }) {
  const [inputs, setInputs] = useState({ start: '', what: '', feeling: '' })
  const [submitted, setSubmitted] = useState(false)
  const [showExample, setShowExample] = useState(false)
  const [showRevisit, setShowRevisit] = useState(!!isCompleted)

  function handleRevisitReset() {
    setInputs({ start: '', what: '', feeling: '' }); setSubmitted(false); setShowRevisit(false)
  }

  const complete = Object.values(inputs).every(v => v.trim())
  const filledCount = Object.values(inputs).filter(v => v.trim()).length

  function setField(key, val) { setInputs(p => ({ ...p, [key]: val })) }
  function handleSubmit() { if (complete) { onSubmit(inputs); setSubmitted(true) } }
  function handleReset() { setInputs({ start: '', what: '', feeling: '' }); setSubmitted(false) }

  if (submitted) {
    return <CompletedScreen inputs={inputs} studentName={studentName} onReset={handleReset} onHome={onHome} />
  }

  return (
    <div style={pageWrap}>
      {showRevisit && <RevisitModal onContinue={() => setShowRevisit(false)} onReset={handleRevisitReset} />}
      <ActivityHeader step={6} label="마지막 단계" title="3문장으로 내 글 정리하기" current={6} onGoHome={onGoHome} />

      <div style={{ background: '#EFF6FD', border: '0.5px solid #B5D4F4', borderRadius: 10, padding: '9px 14px', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 13, color: '#0C447C', lineHeight: 1.6, flex: 1 }}>빈칸을 채우면 처음·가운데·끝이 담긴 3문장이 완성돼요. 짧고 간단하게 써봐요!</span>
        <button onClick={() => setShowExample(p => !p)} style={{ padding: '5px 12px', borderRadius: 20, border: '0.5px solid #85B7EB', background: showExample ? '#E6F1FB' : '#fff', color: '#185FA5', fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>
          {showExample ? '예시 숨기기' : '✦ 예시 보기'}
        </button>
      </div>

      {showExample && (
        <div style={{ background: '#FFF9C4', border: '1px solid #FAC775', borderRadius: 10, padding: '12px 16px', marginBottom: '1.25rem', fontSize: 13, color: '#7B6000', lineHeight: 2 }}>
          <strong>예시 1)</strong><br />
          나는 <u>지난 주말 친구들과 학교 운동장에서 축구를 하고 있었다</u>.<br />
          그때 <u>넘어졌지만 다시 일어나</u> 한 일이 있었다.<br />
          그 뒤로 나는 <u>포기하지 않는 것이 중요하다는 걸 알게 됐다</u>.<br /><br />
          <strong>예시 2)</strong><br />
          나는 <u>처음으로 혼자 동생을 돌봐야 했던 어느 토요일이 생각난다</u>.<br />
          그때 <u>동생이 울음을 멈추지 않아 어쩔 줄 몰랐던</u> 한 일이 있었다.<br />
          그 뒤로 나는 <u>부모님이 얼마나 대단한 분인지 새삼 느꼈다</u>.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: 16, alignItems: 'start' }}>
        {/* 3문장 프레임 */}
        <div>
          {FRAMES.map((frame, fi) => {
            const z = ZONE_CFG[frame.zone]
            return (
              <div key={fi} style={{ borderRadius: 14, overflow: 'hidden', marginBottom: 14 }}>
                <div style={{ background: z.hdr, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <ZoneBadge zone={frame.zone} />
                  <span style={{ fontSize: 12, color: z.txt, opacity: .8 }}>{frame.hint}</span>
                </div>
                <div style={{ padding: '18px 20px', fontSize: 17, lineHeight: 2.2, color: '#2C2C2A', border: `1px solid ${z.border}`, borderTop: 'none', borderRadius: '0 0 14px 14px', background: '#fff' }}>
                  {frame.parts.map((p, i) =>
                    frame.keys.includes(p)
                      ? <BlankInput key={i} value={inputs[p]} placeholder={frame.placeholders[p]} onChange={val => setField(p, val)} />
                      : <span key={i}>{p}</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* 미리보기 + 제출 */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A' }}>✦ 완성된 3문장</p>
            <span style={{ fontSize: 11, color: '#B4B2A9' }}>채울수록 채워져요</span>
          </div>

          {FRAMES.map((frame, i) => {
            const z = ZONE_CFG[frame.zone]
            return (
              <div key={i} style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 10 }}>
                <div style={{ background: z.hdr, padding: '7px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ZoneBadge zone={frame.zone} size="sm" />
                </div>
                <div style={{ padding: '12px 14px', border: `1px solid ${z.border}`, borderTop: 'none', borderRadius: '0 0 10px 10px', fontSize: 15, lineHeight: 1.8, minHeight: 44, wordBreak: 'break-all' }}>
                  {frame.parts.map((p, i) => {
                    if (!frame.keys.includes(p)) return <span key={i}>{p}</span>
                    const val = inputs[p]
                    return val
                      ? <strong key={i} style={{ color: '#185FA5' }}>{val}</strong>
                      : <span key={i} style={{ color: '#D3D1C7', fontStyle: 'italic' }}>[{frame.placeholders[p]}]</span>
                  })}
                </div>
              </div>
            )
          })}

          <div style={{ marginTop: 10 }}>
            <FillChecker items={FILL_ITEMS.map(item => ({ ...item, filled: !!inputs[item.key].trim() }))} />
          </div>

          {complete && (
            <div style={{ marginTop: 10, background: '#EAF3DE', border: '1px solid #97C459', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: '#27500A', fontWeight: 500 }}>
              🎉 3문장이 완성됐어요! 아래 버튼으로 제출해요.
            </div>
          )}

          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={onPrev} style={{ width: '100%', padding: '10px 20px', borderRadius: 8, border: '1.5px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontWeight: 600, fontSize: 14, cursor: 'pointer', textAlign: 'left' }}>← 이전</button>
            <button onClick={handleSubmit} disabled={!complete} style={{ width: '100%', padding: '14px', borderRadius: 10, border: 'none', background: complete ? '#185FA5' : '#D3D1C7', color: '#fff', fontWeight: 700, fontSize: 15, cursor: complete ? 'pointer' : 'not-allowed', textAlign: 'center' }}>
              {complete ? '선생님께 제출하기 ✓' : '빈칸을 모두 채워주세요'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
