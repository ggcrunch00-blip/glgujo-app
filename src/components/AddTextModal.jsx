import { useState } from 'react'

const CUSTOM_KEY = 'glgujo-custom-texts'
const ZONES = ['처음', '가운데', '끝']
const ZONE_COLOR = { '처음': '#185FA5', '가운데': '#7B4F00', '끝': '#27500A' }
const ZONE_BG   = { '처음': '#E6F1FB', '가운데': '#FFF3E0', '끝': '#EAF3DE' }

function splitSentences(text) {
  // Split on sentence-ending punctuation, keeping delimiter with the sentence
  const raw = text.split(/(?<=[.?!。])\s+/)
  return raw.map(s => s.trim()).filter(Boolean)
}

export default function AddTextModal({ onClose, onSave }) {
  const [step, setStep] = useState('input')   // 'input' | 'tag'
  const [raw, setRaw] = useState('')
  const [title, setTitle] = useState('')
  const [sentences, setSentences] = useState([])  // [{ text, ans }]

  function handleSplit() {
    const parts = splitSentences(raw)
    if (parts.length === 0) return
    setSentences(parts.map(t => ({ text: t, ans: '' })))
    setStep('tag')
  }

  function setAns(i, ans) {
    setSentences(prev => prev.map((s, idx) => idx === i ? { ...s, ans } : s))
  }

  function handleSave() {
    const newText = {
      id: 'custom_' + Date.now(),
      label: title.trim(),
      cards: sentences.map((s, i) => ({ id: 'c' + i, text: s.text, ans: s.ans, hl: [] })),
    }
    try {
      const existing = JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]')
      localStorage.setItem(CUSTOM_KEY, JSON.stringify([...existing, newText]))
    } catch { /* ignore */ }
    onSave(newText)
  }

  const allTagged = sentences.length > 0 && sentences.every(s => s.ans)
  const canSave = allTagged && title.trim().length > 0

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 16, width: '100%', maxWidth: 560, maxHeight: '90vh', display: 'flex', flexDirection: 'column', boxShadow: '0 8px 40px rgba(0,0,0,0.18)' }}>
        {/* Header */}
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #EBEBEB', display: 'flex', alignItems: 'center', gap: 12 }}>
          {step === 'tag' && (
            <button onClick={() => setStep('input')} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18, color: '#888', padding: 0, lineHeight: 1 }}>←</button>
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#2C2C2A' }}>내 글로 활동하기</div>
            <div style={{ fontSize: 12, color: '#888780', marginTop: 2 }}>
              {step === 'input' ? '글을 붙여넣거나 입력한 뒤 문장을 나눠보세요.' : '각 문장이 처음·가운데·끝 중 어디에 해당하는지 골라주세요.'}
            </div>
          </div>
          <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 20, color: '#888', padding: 0, lineHeight: 1 }}>×</button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 20px' }}>
          {step === 'input' ? (
            <>
              <textarea
                value={raw}
                onChange={e => setRaw(e.target.value)}
                placeholder="글을 여기에 붙여넣거나 직접 입력하세요. 문장 부호(. ? !)로 문장을 구분합니다."
                rows={8}
                style={{ width: '100%', fontFamily: 'inherit', fontSize: 14, lineHeight: 1.8, border: '1px solid #D3D1C7', borderRadius: 10, padding: '10px 12px', resize: 'vertical', outline: 'none', color: '#2C2C2A', boxSizing: 'border-box' }}
              />
              <div style={{ fontSize: 12, color: '#B4B2A9', marginTop: 4, textAlign: 'right' }}>{raw.length}자</div>
            </>
          ) : (
            <>
              {/* Title */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A', display: 'block', marginBottom: 6 }}>글감 제목</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="이 글감의 이름을 입력하세요 (예: 내가 쓴 일기)"
                  style={{ width: '100%', fontFamily: 'inherit', fontSize: 14, border: '1px solid #D3D1C7', borderRadius: 8, padding: '8px 11px', outline: 'none', color: '#2C2C2A', boxSizing: 'border-box' }}
                />
              </div>

              {/* Sentence tagging */}
              <div style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A', marginBottom: 8 }}>문장 분류 ({sentences.filter(s => s.ans).length}/{sentences.length} 완료)</div>
              {sentences.map((s, i) => (
                <div key={i} style={{ marginBottom: 10, background: s.ans ? ZONE_BG[s.ans] : '#F9F8F5', border: `1px solid ${s.ans ? ZONE_COLOR[s.ans] + '55' : '#E0DED8'}`, borderRadius: 10, padding: '10px 12px' }}>
                  <div style={{ fontSize: 13, color: '#2C2C2A', lineHeight: 1.7, marginBottom: 8 }}>{s.text}</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {ZONES.map(zone => (
                      <button key={zone} onClick={() => setAns(i, zone)}
                        style={{ flex: 1, padding: '5px 0', borderRadius: 6, border: `1.5px solid ${s.ans === zone ? ZONE_COLOR[zone] : '#D3D1C7'}`, background: s.ans === zone ? ZONE_BG[zone] : '#fff', color: s.ans === zone ? ZONE_COLOR[zone] : '#888780', fontSize: 12, fontWeight: s.ans === zone ? 700 : 400, cursor: 'pointer', transition: 'all .15s' }}>
                        {zone}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '12px 20px', borderTop: '1px solid #EBEBEB', display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1.5px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>취소</button>
          {step === 'input' ? (
            <button onClick={handleSplit} disabled={!raw.trim()} style={{ flex: 2, padding: '10px', borderRadius: 8, border: 'none', background: raw.trim() ? '#185FA5' : '#D3D1C7', color: '#fff', fontWeight: 700, fontSize: 14, cursor: raw.trim() ? 'pointer' : 'not-allowed' }}>
              문장 나누기 →
            </button>
          ) : (
            <button onClick={handleSave} disabled={!canSave} style={{ flex: 2, padding: '10px', borderRadius: 8, border: 'none', background: canSave ? '#185FA5' : '#D3D1C7', color: '#fff', fontWeight: 700, fontSize: 14, cursor: canSave ? 'pointer' : 'not-allowed' }}>
              {canSave ? '이 글로 활동하기 ✓' : '제목과 분류를 완성해주세요'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
