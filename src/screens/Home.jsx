import { useState } from 'react'
import { ACTIVITY_META } from '../constants'

export default function Home({ studentName, setStudentName, completed, onGoActivity, onReset, onGoTextManager }) {
  const [nameInput, setNameInput] = useState(studentName)
  const [editingName, setEditingName] = useState(!studentName)

  function handleNameSubmit(e) {
    e.preventDefault()
    if (nameInput.trim()) {
      setStudentName(nameInput.trim())
      setEditingName(false)
    }
  }

  const allDone = ACTIVITY_META.every(a => completed[a.id])

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '2rem 1rem' }}>

      {/* 로고 / 타이틀 */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: 56, height: 56, borderRadius: 16,
          background: '#185FA5', color: '#fff', fontSize: 28, marginBottom: 12,
        }}>
          ✦
        </div>
        <h1 style={{ fontSize: 26, fontWeight: 700, color: '#2C2C2A', marginBottom: 4 }}>
          글의 구조 익히기
        </h1>
        <p style={{ fontSize: 14, color: '#888780' }}>
          처음 · 가운데 · 끝을 배우는 6가지 활동
        </p>
      </div>

      {/* 학생 이름 */}
      <div style={{
        background: '#fff', border: '0.5px solid #E8E6E0',
        borderRadius: 14, padding: '16px 20px', marginBottom: '1.5rem',
      }}>
        {editingName || !studentName ? (
          <form onSubmit={handleNameSubmit} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: '#888780', whiteSpace: 'nowrap' }}>내 이름</span>
            <input
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              placeholder="이름을 입력하세요"
              autoFocus
              style={{
                flex: 1, border: 'none', borderBottom: '1.5px solid #185FA5',
                background: 'transparent', outline: 'none',
                fontSize: 16, fontWeight: 500, color: '#2C2C2A',
                padding: '2px 4px',
              }}
            />
            <button type="submit" style={{
              padding: '7px 16px', borderRadius: 8, border: 'none',
              background: '#185FA5', color: '#fff', fontWeight: 600,
              fontSize: 13, cursor: 'pointer',
            }}>
              확인
            </button>
          </form>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: 13, color: '#888780' }}>안녕하세요, </span>
              <span style={{ fontSize: 16, fontWeight: 700, color: '#2C2C2A' }}>{studentName}</span>
              <span style={{ fontSize: 13, color: '#888780' }}> 님!</span>
            </div>
            <button onClick={() => setEditingName(true)} style={{
              padding: '4px 10px', borderRadius: 20, border: '0.5px solid #D3D1C7',
              background: '#fff', color: '#888780', fontSize: 11, cursor: 'pointer',
            }}>
              수정
            </button>
          </div>
        )}
      </div>

      {/* 활동 카드 목록 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: '1.5rem' }}>
        {ACTIVITY_META.map((activity, idx) => {
          const isDone = completed[activity.id]
          const isNext = !isDone && ACTIVITY_META.slice(0, idx).every(a => completed[a.id])
          const isLocked = !isDone && !isNext

          return (
            <button
              key={activity.id}
              onClick={() => studentName ? onGoActivity(activity.id) : null}
              disabled={!studentName}
              style={{
                background: '#fff',
                border: isDone
                  ? `1.5px solid ${activity.color}`
                  : isNext
                  ? `1.5px solid ${activity.color}`
                  : '0.5px solid #E8E6E0',
                borderRadius: 14,
                padding: '18px 16px',
                textAlign: 'left',
                cursor: studentName ? 'pointer' : 'not-allowed',
                opacity: isLocked ? 0.55 : 1,
                transition: 'all .15s',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* 완료 띠 */}
              {isDone && (
                <div style={{
                  position: 'absolute', top: 10, right: -24,
                  background: activity.color, color: '#fff',
                  fontSize: 10, fontWeight: 700, padding: '2px 32px',
                  transform: 'rotate(40deg)',
                  letterSpacing: '.05em',
                }}>
                  완료
                </div>
              )}
              {isNext && (
                <div style={{
                  position: 'absolute', top: 0, right: 0,
                  background: activity.lightBg,
                  color: activity.color,
                  fontSize: 10, fontWeight: 700, padding: '4px 10px',
                  borderRadius: '0 14px 0 8px',
                }}>
                  다음
                </div>
              )}
              <div style={{ fontSize: 28, marginBottom: 10 }}>{activity.icon}</div>
              <div style={{
                display: 'inline-block',
                background: activity.lightBg, color: activity.color,
                fontSize: 11, fontWeight: 700, borderRadius: 20,
                padding: '2px 8px', marginBottom: 7,
              }}>
                활동 {activity.num}
              </div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#2C2C2A', marginBottom: 5, lineHeight: 1.4 }}>
                {activity.title}
              </p>
              <p style={{ fontSize: 12, color: '#888780', lineHeight: 1.5 }}>
                {activity.desc}
              </p>
            </button>
          )
        })}
      </div>

      {/* 전체 완료 메시지 */}
      {allDone && (
        <div style={{
          background: 'linear-gradient(135deg,#E6F1FB,#E1F5EE)',
          border: '1px solid #9FE1CB', borderRadius: 14,
          padding: '18px 20px', textAlign: 'center',
        }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🎉</div>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#085041', marginBottom: 4 }}>
            모든 활동을 완료했어요!
          </p>
          <p style={{ fontSize: 13, color: '#0F6E56' }}>
            처음·가운데·끝 구조를 완벽하게 익혔어요. 수고했어요!
          </p>
        </div>
      )}

      {/* 수업 안내 */}
      {!studentName && (
        <div style={{
          background: '#FFF9C4', border: '1px solid #FAC775',
          borderRadius: 10, padding: '10px 14px',
          fontSize: 13, color: '#7B6000', textAlign: 'center',
        }}>
          이름을 먼저 입력해야 활동을 시작할 수 있어요.
        </div>
      )}

      {/* 글감 관리 + 다른 사람으로 시작 */}
      <div style={{ marginTop: '2.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
        <button
          onClick={onGoTextManager}
          style={{ padding: '8px 20px', borderRadius: 20, border: '1px solid #D3D1C7', background: '#fff', color: '#5F5E5A', fontSize: 13, fontWeight: 500, cursor: 'pointer' }}
        >
          글감 관리
        </button>
        {studentName && (
          <button
            onClick={onReset}
            style={{ background: 'transparent', border: 'none', color: '#B4B2A9', fontSize: 13, textDecoration: 'underline', cursor: 'pointer', padding: '4px 16px' }}
          >
            다른 사람으로 시작
          </button>
        )}
      </div>
    </div>
  )
}
