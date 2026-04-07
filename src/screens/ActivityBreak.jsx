import { useState } from 'react'
import { ZONE_CFG } from '../constants'
import { ActivityHeader, NavButtons, ZoneBadge, PreviewZone, RevisitModal, pageWrap } from '../components/shared'

const PASSAGES = {
  picnic: {
    label: '봄 소풍',
    sentences: [
      '지난 봄, 우리 반은 학교 뒷산으로 봄 소풍을 갔다.',
      '선생님이 미리 준비해 주신 지도를 들고 신나게 출발했다.',
      '산길을 오르는데 갑자기 친구 다은이가 발을 헛디뎌 넘어졌다.',
      '나는 가방에서 반창고를 꺼내 다은이의 무릎에 붙여 주었다.',
      '상처를 돌보고 나서 우리는 다시 함께 정상을 향해 걸었다.',
      '정상에 도착하니 나무 그늘 아래에서 도시락을 먹는 것이 꿀맛이었다.',
      '집으로 돌아오는 길에 다은이가 고맙다며 과자를 나누어 주었다.',
      '남을 도울 때 내 마음도 함께 따뜻해진다는 것을 알게 됐다.',
    ],
    breaks: [1, 5],
  },
  cooking: {
    label: '처음 요리',
    sentences: [
      '어머니 생신날, 나는 처음으로 혼자 미역국을 끓여 드리기로 했다.',
      '요리책을 펴 놓고 재료를 하나씩 꼼꼼히 준비했다.',
      '미역을 물에 불리고 두부도 깍둑썰기로 준비를 마쳤다.',
      '처음에 미역이 너무 많아 냄비가 넘칠 뻔했다.',
      '간장을 넣으려다 실수로 두 배나 쏟아 버려 짭짤해졌다.',
      '당황하지 않고 물을 더 넣어 가며 맛을 조금씩 맞추었다.',
      '드디어 완성된 미역국을 어머니 앞에 조심스럽게 내밀었다.',
      '요리는 실수해도 포기하지 않으면 완성할 수 있다는 걸 느꼈다.',
    ],
    breaks: [2, 5],
  },
  race: {
    label: '달리기 대회',
    sentences: [
      '운동회 날 아침, 나는 달리기 대표로 뽑혀 가슴이 두근거렸다.',
      '전날 밤 일찍 자고 아침밥도 든든히 먹고 나왔다.',
      '출발 신호가 울리자 나는 힘껏 앞으로 내달렸다.',
      '반환점을 돌 때 옆 반 선수가 앞서 나가 마음이 조급해졌다.',
      '숨이 차고 다리가 무거웠지만 이를 악물고 속도를 올렸다.',
      '마지막 10미터에서 힘을 쥐어짜 결국 2등으로 결승선을 끊었다.',
      '숨을 헐떡이며 트랙 옆에 앉아 친구들의 응원 소리를 들었다.',
      '1등이 아니어도 최선을 다한 것이 뿌듯하고 자랑스러웠다.',
      '다음에는 꼭 1등을 하겠다는 다짐을 마음속으로 새겼다.',
    ],
    breaks: [1, 6],
  },
}

function getZone(sentIdx, sortedBreaks) {
  if (sortedBreaks.length === 0) return null
  if (sentIdx <= sortedBreaks[0]) return '처음'
  if (sortedBreaks.length < 2 || sentIdx <= sortedBreaks[1]) return '가운데'
  return '끝'
}

export default function ActivityBreak({ studentName, onPrev, onNext, onGoHome, isCompleted, progressData }) {
  const [textKey, setTextKey] = useState(progressData?.textKey ?? 'picnic')
  const [userBreaks, setUserBreaks] = useState(progressData?.userBreaks ?? [])
  const [checked, setChecked] = useState(progressData?.checked ?? false)
  const [attemptCount, setAttemptCount] = useState(progressData?.attemptCount ?? 0)
  const [solvedKeys, setSolvedKeys] = useState(() => new Set(progressData?.solvedKeys ?? []))
  const [showRevisit, setShowRevisit] = useState(!!isCompleted)

  const passage = PASSAGES[textKey]
  const { sentences, breaks: correctBreaks } = passage
  const sortedBreaks = [...userBreaks].sort((a, b) => a - b)

  const score = checked ? sortedBreaks.filter(b => correctBreaks.includes(b)).length : 0
  const canGoNext = checked && (score === 2 || attemptCount >= 2)

  function changeText(key) { setTextKey(key); setUserBreaks([]); setChecked(false) }

  function toggleBreak(gapIdx) {
    if (checked) return
    setUserBreaks(prev =>
      prev.includes(gapIdx)
        ? prev.filter(b => b !== gapIdx)
        : prev.length >= 2 ? prev : [...prev, gapIdx]
    )
  }

  function doCheck() {
    if (userBreaks.length === 2 && !checked) {
      setChecked(true)
      setAttemptCount(c => c + 1)
      const newScore = sortedBreaks.filter(b => correctBreaks.includes(b)).length
      if (newScore === 2) setSolvedKeys(prev => new Set([...prev, textKey]))
    }
  }

  function doReset() { setUserBreaks([]); setChecked(false) }

  function handleRevisitReset() { doReset(); setAttemptCount(0); setShowRevisit(false) }

  function handleGoHome() {
    onGoHome?.({ textKey, userBreaks, checked, attemptCount, solvedKeys: [...solvedKeys] })
  }

  const previewText = {
    처음: sortedBreaks.length > 0 ? sentences.slice(0, sortedBreaks[0] + 1).join(' ') : '',
    가운데: sortedBreaks.length === 2
      ? sentences.slice(sortedBreaks[0] + 1, sortedBreaks[1] + 1).join(' ')
      : sortedBreaks.length === 1 ? sentences.slice(sortedBreaks[0] + 1).join(' ') : '',
    끝: sortedBreaks.length === 2 ? sentences.slice(sortedBreaks[1] + 1).join(' ') : '',
  }

  const hint = !checked
    ? ''
    : !canGoNext
    ? `다시 하기를 한 번 더 누르면 다음으로 넘어갈 수 있어요. (${attemptCount}/2회)`
    : score < 2 ? '2번 시도했어요. 다음으로 이동할 수 있어요.' : ''

  return (
    <div style={pageWrap}>
      {showRevisit && <RevisitModal onContinue={() => setShowRevisit(false)} onReset={handleRevisitReset} />}
      <ActivityHeader step={2} label="6단계 중 두 번째" title="줄 나누기 연습" current={2} onGoHome={handleGoHome} />

      <div style={{ background: '#FFF3E0', border: '0.5px solid #FFCC80', borderRadius: 10, padding: '9px 14px', marginBottom: '1.25rem', fontSize: 13, color: '#7B4F00', lineHeight: 1.6 }}>
        ✦ 글을 읽고 문장 사이의 <strong>점선을 클릭</strong>해서 <strong>처음 / 가운데 / 끝</strong>이 나뉘는 곳에 줄바꿈 표시를 두 곳 놓아보세요.
      </div>

      {/* 글감 선택 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {Object.entries(PASSAGES).map(([key, p]) => {
          const isActive = textKey === key
          const isSolved = solvedKeys.has(key) && !isActive
          return (
            <button key={key} onClick={() => changeText(key)} style={{
              padding: '7px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer',
              border: isActive ? '1.5px solid #7B4F00' : isSolved ? '1.5px solid #27500A' : '0.5px solid #D3D1C7',
              background: isActive ? '#7B4F00' : isSolved ? '#EAF3DE' : '#fff',
              color: isActive ? '#fff' : isSolved ? '#27500A' : '#5F5E5A', transition: 'all .15s',
            }}>
              {isSolved ? '✓ ' : ''}{p.label}
            </button>
          )
        })}
        <span style={{ marginLeft: 'auto', fontSize: 12, color: '#B4B2A9' }}>줄바꿈 표시 {userBreaks.length} / 2</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.2fr) minmax(0,1fr)', gap: 16, alignItems: 'start' }}>

        {/* 왼쪽: 문장 + 갭 */}
        <div style={{ background: '#FDFCFB', border: '1px solid #E8E6E0', borderRadius: 12, padding: '16px 14px' }}>
          {sentences.map((sent, i) => {
            const zone = getZone(i, sortedBreaks)
            const z = zone ? ZONE_CFG[zone] : null
            const hasBreak = userBreaks.includes(i)
            const isCorrect = checked && hasBreak && correctBreaks.includes(i)
            const isWrong = checked && hasBreak && !correctBreaks.includes(i)
            const isMissed = checked && !hasBreak && correctBreaks.includes(i)

            return (
              <div key={i}>
                {/* 문장 */}
                <div style={{
                  padding: '9px 12px', borderRadius: 8, fontSize: 14, lineHeight: 1.7, color: '#2C2C2A',
                  background: z ? z.bg : '#fff',
                  border: `1px solid ${z ? z.border : '#E8E6E0'}`,
                  marginBottom: 3, transition: 'background .2s, border-color .2s',
                  display: 'flex', gap: 8, alignItems: 'flex-start',
                }}>
                  {zone && <ZoneBadge zone={zone} size="sm" />}
                  <span style={{ flex: 1 }}>{sent}</span>
                </div>

                {/* 갭 (마지막 문장 제외) */}
                {i < sentences.length - 1 && (
                  <div
                    onClick={() => toggleBreak(i)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      height: 26, marginBottom: 3, padding: '0 6px',
                      cursor: checked ? 'default' : 'pointer',
                      borderRadius: 6,
                      background: hasBreak
                        ? (isWrong ? '#FCEBEB' : '#EAF3DE')
                        : isMissed ? '#FFF9C4' : 'transparent',
                      transition: 'background .15s',
                    }}
                  >
                    <div style={{
                      flex: 1, height: hasBreak || isMissed ? 2 : 1, borderRadius: 1,
                      background: hasBreak
                        ? (isWrong ? '#E24B4A' : '#3B6D11')
                        : isMissed ? '#FAC775' : '#D3D1C7',
                      borderTop: !hasBreak && !isMissed ? '1px dashed #D3D1C7' : 'none',
                    }} />
                    <span style={{
                      fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
                      color: hasBreak
                        ? (isWrong ? '#A32D2D' : '#27500A')
                        : isMissed ? '#7B6000' : '#C4C2BA',
                    }}>
                      {hasBreak
                        ? (checked ? (isWrong ? '✗ 틀린 위치' : '✓ 정확해요') : '▼ 줄바꿈')
                        : isMissed ? '← 여기서 나눠야 해요'
                        : !checked && userBreaks.length < 2 ? '· · · 클릭해서 나누기' : '· · ·'}
                    </span>
                    <div style={{
                      flex: 1, height: hasBreak || isMissed ? 2 : 1, borderRadius: 1,
                      background: hasBreak
                        ? (isWrong ? '#E24B4A' : '#3B6D11')
                        : isMissed ? '#FAC775' : '#D3D1C7',
                    }} />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* 오른쪽: 미리보기 */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A' }}>✦ 구간 미리보기</p>
            <span style={{ fontSize: 11, color: '#B4B2A9' }}>줄바꿈 위치에 따라 채워져요</span>
          </div>
          <PreviewZone zone="처음"   text={previewText.처음}   placeholder="첫 번째 ▼ 위 문장들이 여기 나와요." />
          <PreviewZone zone="가운데" text={previewText.가운데} placeholder="▼ 와 ▼ 사이 문장들이 여기 나와요." />
          <PreviewZone zone="끝"    text={previewText.끝}    placeholder="두 번째 ▼ 아래 문장들이 여기 나와요." />

          {checked && (
            <div style={{
              marginTop: 10,
              background: score === 2 ? '#EAF3DE' : '#EFF6FD',
              border: `1px solid ${score === 2 ? '#97C459' : '#85B7EB'}`,
              borderRadius: 10, padding: '10px 12px',
              fontSize: 13, fontWeight: 500,
              color: score === 2 ? '#27500A' : '#0C447C',
            }}>
              {score === 2
                ? '🎉 완벽해요! 두 곳 모두 정확하게 나눴어요.'
                : `${score} / 2 정답 — 빨간 위치를 다시 확인해 보세요.`}
            </div>
          )}
        </div>
      </div>

      {/* 확인/리셋 버튼 */}
      <div style={{ marginTop: '1.25rem', display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end', flexWrap: 'wrap' }}>
        {checked && (
          <button onClick={doReset} style={{ padding: '10px 20px', borderRadius: 8, border: '1.5px solid #185FA5', background: '#fff', color: '#185FA5', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
            다시 하기
          </button>
        )}
        {!checked && (
          <button onClick={doCheck} disabled={userBreaks.length < 2} style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: userBreaks.length >= 2 ? '#185FA5' : '#D3D1C7',
            color: '#fff', fontWeight: 600, fontSize: 14,
            cursor: userBreaks.length >= 2 ? 'pointer' : 'not-allowed',
          }}>
            {userBreaks.length < 2 ? `▼ 표시 ${userBreaks.length}/2 필요` : '정답 확인하기'}
          </button>
        )}
      </div>

      <NavButtons
        onPrev={onPrev}
        onNext={onNext}
        nextLabel="활동 3으로 →"
        nextDisabled={!canGoNext}
        hint={hint}
      />
    </div>
  )
}
