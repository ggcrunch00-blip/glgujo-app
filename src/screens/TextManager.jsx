import { useState } from 'react'
import { BUILTIN_LABELS } from './Activity1'

const CUSTOM_KEY = 'glgujo-custom-texts'
const ZONES = ['처음', '가운데', '끝']
const ZONE_COLOR = { '처음': '#185FA5', '가운데': '#7B4F00', '끝': '#27500A' }
const ZONE_BG   = { '처음': '#E6F1FB', '가운데': '#FFF3E0', '끝': '#EAF3DE' }

function loadCustom() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]') } catch { return [] }
}

function saveCustom(list) {
  try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(list)) } catch { /* ignore */ }
}

function SentenceRow({ s, index, onChange, onDelete }) {
  return (
    <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
      <div style={{ flex: 1 }}>
        <input
          value={s.text}
          onChange={e => onChange(index, 'text', e.target.value)}
          placeholder={`문장 ${index + 1}`}
          style={{ width: '100%', fontFamily: 'inherit', fontSize: 13, border: '1px solid #D3D1C7', borderRadius: 7, padding: '7px 10px', outline: 'none', boxSizing: 'border-box', color: '#2C2C2A' }}
        />
      </div>
      <select
        value={s.ans}
        onChange={e => onChange(index, 'ans', e.target.value)}
        style={{ fontFamily: 'inherit', fontSize: 13, border: `1.5px solid ${s.ans ? ZONE_COLOR[s.ans] : '#D3D1C7'}`, borderRadius: 7, padding: '7px 8px', background: s.ans ? ZONE_BG[s.ans] : '#fff', color: s.ans ? ZONE_COLOR[s.ans] : '#888780', outline: 'none', cursor: 'pointer', fontWeight: s.ans ? 600 : 400 }}>
        <option value="">구간 선택</option>
        {ZONES.map(z => <option key={z} value={z}>{z}</option>)}
      </select>
      <button onClick={() => onDelete(index)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#B4B2A9', fontSize: 18, lineHeight: 1, padding: '4px 2px', flexShrink: 0 }}>×</button>
    </div>
  )
}

function NewTextForm({ onSave, onCancel }) {
  const [title, setTitle] = useState('')
  const [rows, setRows] = useState([{ text: '', ans: '' }])

  function addRow() { setRows(p => [...p, { text: '', ans: '' }]) }
  function deleteRow(i) { setRows(p => p.filter((_, idx) => idx !== i)) }
  function changeRow(i, field, val) { setRows(p => p.map((r, idx) => idx === i ? { ...r, [field]: val } : r)) }

  const canSave = title.trim() && rows.length > 0 && rows.every(r => r.text.trim() && r.ans)

  function handleSave() {
    const newText = {
      id: 'custom_' + Date.now(),
      label: title.trim(),
      cards: rows.map((r, i) => ({ id: 'c' + i, text: r.text.trim(), ans: r.ans, hl: [] })),
    }
    onSave(newText)
  }

  return (
    <div style={{ background: '#F9F8F5', border: '1px solid #D3D1C7', borderRadius: 12, padding: '16px 18px', marginTop: 12 }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#2C2C2A', marginBottom: 12 }}>새 글감 추가</div>

      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 12, color: '#5F5E5A', fontWeight: 600, display: 'block', marginBottom: 5 }}>글감 제목</label>
        <input
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="글감 이름을 입력하세요"
          style={{ width: '100%', fontFamily: 'inherit', fontSize: 14, border: '1px solid #D3D1C7', borderRadius: 8, padding: '8px 11px', outline: 'none', color: '#2C2C2A', boxSizing: 'border-box' }}
        />
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={{ fontSize: 12, color: '#5F5E5A', fontWeight: 600, display: 'block', marginBottom: 6 }}>문장 카드 ({rows.length}개)</label>
        {rows.map((r, i) => (
          <SentenceRow key={i} s={r} index={i} onChange={changeRow} onDelete={deleteRow} />
        ))}
        <button onClick={addRow} style={{ padding: '6px 14px', borderRadius: 7, border: '1px dashed #B4B2A9', background: '#fff', color: '#5F5E5A', fontSize: 12, cursor: 'pointer', marginTop: 4 }}>+ 문장 추가</button>
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button onClick={onCancel} style={{ flex: 1, padding: '9px', borderRadius: 8, border: '1.5px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>취소</button>
        <button onClick={handleSave} disabled={!canSave} style={{ flex: 2, padding: '9px', borderRadius: 8, border: 'none', background: canSave ? '#185FA5' : '#D3D1C7', color: '#fff', fontWeight: 700, fontSize: 13, cursor: canSave ? 'pointer' : 'not-allowed' }}>
          저장하기
        </button>
      </div>
    </div>
  )
}

export default function TextManager({ onBack }) {
  const [customTexts, setCustomTexts] = useState(loadCustom)
  const [showForm, setShowForm] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  function handleSave(newText) {
    const updated = [...customTexts, newText]
    setCustomTexts(updated)
    saveCustom(updated)
    setShowForm(false)
  }

  function handleDelete(id) {
    const updated = customTexts.filter(t => t.id !== id)
    setCustomTexts(updated)
    saveCustom(updated)
    setConfirmDeleteId(null)
  }

  const builtinEntries = Object.entries(BUILTIN_LABELS)

  return (
    <div style={{ minHeight: '100vh', background: '#F7F6F2', paddingBottom: '3rem' }}>
      <div style={{ maxWidth: 680, margin: '0 auto', padding: '1rem 1rem 0' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, paddingTop: 8 }}>
          <button onClick={onBack} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, color: '#5F5E5A', fontWeight: 600, padding: '6px 10px 6px 0', display: 'flex', alignItems: 'center', gap: 4 }}>
            ← 홈으로
          </button>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: '#2C2C2A', margin: 0 }}>글감 관리</h1>
            <p style={{ fontSize: 12, color: '#888780', margin: '2px 0 0' }}>내장 글감을 확인하고, 새 글감을 추가하거나 삭제할 수 있어요.</p>
          </div>
        </div>

        {/* Built-in texts */}
        <section style={{ marginBottom: 24 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#5F5E5A', marginBottom: 10 }}>내장 글감 <span style={{ fontWeight: 400, color: '#B4B2A9' }}>— 읽기 전용</span></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {builtinEntries.map(([key, label]) => (
              <div key={key} style={{ padding: '6px 14px', borderRadius: 20, background: '#EDEDEA', border: '1px solid #D3D1C7', fontSize: 13, color: '#5F5E5A', fontWeight: 500 }}>
                {label}
              </div>
            ))}
          </div>
        </section>

        {/* Custom texts */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#5F5E5A' }}>커스텀 글감 <span style={{ fontWeight: 400, color: '#B4B2A9' }}>({customTexts.length}개)</span></div>
            {!showForm && (
              <button onClick={() => setShowForm(true)} style={{ padding: '6px 14px', borderRadius: 20, border: '1.5px solid #185FA5', background: '#E6F1FB', color: '#185FA5', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                + 새 글감 추가
              </button>
            )}
          </div>

          {customTexts.length === 0 && !showForm && (
            <div style={{ padding: '20px', textAlign: 'center', background: '#fff', border: '1px dashed #D3D1C7', borderRadius: 12, color: '#B4B2A9', fontSize: 13 }}>
              아직 추가한 글감이 없어요.<br />위의 버튼을 눌러 새 글감을 추가해보세요.
            </div>
          )}

          {customTexts.map(t => (
            <div key={t.id} style={{ background: '#fff', border: '1px solid #E0DED8', borderRadius: 12, padding: '14px 16px', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#2C2C2A' }}>{t.label}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {confirmDeleteId === t.id ? (
                    <>
                      <button onClick={() => setConfirmDeleteId(null)} style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontSize: 12, cursor: 'pointer' }}>취소</button>
                      <button onClick={() => handleDelete(t.id)} style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#E24B4A', color: '#fff', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>삭제 확인</button>
                    </>
                  ) : (
                    <button onClick={() => setConfirmDeleteId(t.id)} style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #E0DED8', background: '#fff', color: '#B4B2A9', fontSize: 12, cursor: 'pointer' }}>삭제</button>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {t.cards.map((c, i) => (
                  <div key={i} style={{ padding: '3px 10px', borderRadius: 6, background: c.ans ? ZONE_BG[c.ans] : '#F9F8F5', border: `1px solid ${c.ans ? ZONE_COLOR[c.ans] + '55' : '#E0DED8'}`, fontSize: 11, color: c.ans ? ZONE_COLOR[c.ans] : '#888780' }}>
                    <span style={{ fontWeight: 600 }}>{c.ans || '?'}</span> · {c.text.length > 20 ? c.text.slice(0, 20) + '…' : c.text}
                  </div>
                ))}
              </div>
            </div>
          ))}

          {showForm && <NewTextForm onSave={handleSave} onCancel={() => setShowForm(false)} />}
        </section>
      </div>
    </div>
  )
}
