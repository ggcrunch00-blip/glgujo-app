import { useState } from 'react'
import { ZONE_CFG } from '../constants'
import { ActivityHeader, InfoBanner, NavButtons, ZoneBadge, RevisitModal, pageWrap } from '../components/shared'

const TIPS = [
  { icon: '🎨', title: '감각으로 묘사하기', desc: '눈에 보이는 것, 들리는 소리, 피부로 느낀 것을 써보세요. 예) 손바닥이 땀으로 젖어 있었다.' },
  { icon: '💬', title: '대화 넣기', desc: '누군가 한 말을 직접 인용하면 생동감이 생겨요. 예) "야, 그거 진짜야?"라고 친구가 소리쳤다.' },
  { icon: '💭', title: '속마음 표현하기', desc: '그 순간 어떤 생각이 들었는지 써보세요. 예) \'이러면 안 되는데…\' 하고 마음속으로 중얼거렸다.' },
  { icon: '⏱️', title: '순서대로 쓰기', desc: "'먼저', '그 다음', '마침내' 같은 말로 사건의 흐름을 연결하세요." },
  { icon: '🔍', title: '구체적으로 쓰기', desc: "'좋았다' 대신 '가슴이 두근두근했다'처럼 느낌을 구체적으로 표현해 보세요." },
  { icon: '📍', title: '장면을 그리기', desc: '언제, 어디서 있었던 일인지 배경을 먼저 그려주세요. 독자가 눈앞에 그릴 수 있어요.' },
]

const ZONE_LABELS = { start: '처음', mid0: '가운데 ①', mid1: '가운데 ②', mid2: '가운데 ③', end: '끝' }

function ScaffoldPanel({ activity2Data }) {
  if (!activity2Data) {
    return (
      <div style={{ background: '#F9F8F5', border: '0.5px dashed #B4B2A9', borderRadius: 12, padding: '14px 16px', fontSize: 13, color: '#B4B2A9', textAlign: 'center' }}>
        활동 3에서 작성한 구조가 없어요.<br />직접 글을 써도 괜찮아요.
      </div>
    )
  }
  const items = [
    { key: 'start', zone: '처음', text: activity2Data.startText },
    { key: 'mid0',  zone: '가운데', text: activity2Data.mid?.[0] },
    { key: 'mid1',  zone: '가운데', text: activity2Data.mid?.[1] },
    { key: 'mid2',  zone: '가운데', text: activity2Data.mid?.[2] },
    { key: 'end',   zone: '끝', text: activity2Data.endText },
  ].filter(it => it.text?.trim())

  return (
    <div>
      <p style={{ fontSize: 12, fontWeight: 600, color: '#5F5E5A', marginBottom: 8 }}>✦ 내 구조 참고</p>
      {items.map(it => {
        const z = ZONE_CFG[it.zone]
        return (
          <div key={it.key} style={{ borderRadius: 8, overflow: 'hidden', marginBottom: 7 }}>
            <div style={{ background: z.hdr, padding: '5px 10px', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ZoneBadge zone={it.zone} size="sm" />
              <span style={{ fontSize: 11, color: z.txt }}>{ZONE_LABELS[it.key]}</span>
            </div>
            <div style={{ padding: '7px 10px', border: `1px solid ${z.border}`, borderTop: 'none', borderRadius: '0 0 8px 8px', background: '#fff', fontSize: 13, color: '#2C2C2A', lineHeight: 1.6 }}>
              {it.text}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function TipsPanel({ show, onToggle }) {
  return (
    <div style={{ marginTop: 16 }}>
      <button onClick={onToggle} style={{ display: 'flex', alignItems: 'center', gap: 6, border: 'none', background: 'none', cursor: 'pointer', padding: 0, marginBottom: show ? 10 : 0 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#5B2D8E' }}>✦ 생생하게 쓰는 팁</span>
        <span style={{ fontSize: 11, color: '#888780' }}>{show ? '▲ 접기' : '▼ 펼치기'}</span>
      </button>
      {show && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {TIPS.map((tip, i) => (
            <div key={i} style={{ background: '#F5F0FB', border: '1px solid #D6BBEF', borderRadius: 10, padding: '9px 12px' }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#5B2D8E', marginBottom: 3 }}>
                {tip.icon} {tip.title}
              </div>
              <div style={{ fontSize: 12, color: '#4A235A', lineHeight: 1.6 }}>{tip.desc}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ActivityWrite({ studentName, activity2Data, progressData, onPrev, onNext, onGoHome, isCompleted }) {
  const [essayText, setEssayText] = useState(progressData?.essayText ?? '')
  const [showTips, setShowTips] = useState(true)
  const [showRevisit, setShowRevisit] = useState(!!isCompleted)

  const charCount = essayText.trim().length
  const MIN_CHARS = 30
  const canGoNext = charCount >= MIN_CHARS

  function handleGoHome() {
    onGoHome?.({ essayText })
  }

  function handleRevisitReset() {
    setEssayText('')
    setShowRevisit(false)
  }

  return (
    <div style={pageWrap}>
      {showRevisit && <RevisitModal onContinue={() => setShowRevisit(false)} onReset={handleRevisitReset} />}
      <ActivityHeader
        step={5} label="6단계 중 다섯 번째" title="자세하게 쓰기"
        current={5} onGoHome={handleGoHome}
      />

      <InfoBanner>
        질문 사다리에서 잡은 구조를 바탕으로, 경험이 생생하게 드러나도록 자세하게 써보세요. 짧아도 괜찮아요!
      </InfoBanner>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: 20, alignItems: 'start' }}>
        {/* 왼쪽: 글쓰기 */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#444441' }}>내 글 쓰기</p>
            <span style={{ fontSize: 12, color: canGoNext ? '#27500A' : '#888780', fontWeight: canGoNext ? 600 : 400 }}>
              {charCount}자 {canGoNext ? '✓' : `/ 최소 ${MIN_CHARS}자`}
            </span>
          </div>
          <textarea
            value={essayText}
            onChange={e => setEssayText(e.target.value)}
            placeholder={`여기에 글을 써보세요.\n\n오른쪽의 내 구조를 참고하고, 팁을 활용해서 생생하게 표현해 보세요.`}
            rows={14}
            style={{
              fontFamily: 'inherit', fontSize: 15, lineHeight: 1.9,
              width: '100%', border: `1.5px solid ${canGoNext ? '#97C459' : '#D3D1C7'}`,
              borderRadius: 12, padding: '14px 16px', resize: 'vertical',
              outline: 'none', color: '#2C2C2A', background: '#fff',
              minHeight: 260, boxSizing: 'border-box', transition: 'border-color .2s',
            }}
          />
          {canGoNext && (
            <div style={{ marginTop: 8, background: '#EAF3DE', border: '1px solid #97C459', borderRadius: 8, padding: '8px 12px', fontSize: 13, color: '#27500A', fontWeight: 500 }}>
              🎉 잘 쓰고 있어요! 다음 단계로 이동할 수 있어요.
            </div>
          )}
        </div>

        {/* 오른쪽: 구조 참고 + 팁 */}
        <div style={{ position: 'sticky', top: '1rem' }}>
          <ScaffoldPanel activity2Data={activity2Data} />
          <TipsPanel show={showTips} onToggle={() => setShowTips(p => !p)} />
        </div>
      </div>

      <NavButtons
        onPrev={onPrev}
        onNext={() => onNext(essayText)}
        nextLabel="활동 6으로 →"
        nextDisabled={!canGoNext}
        hint={!canGoNext ? `${MIN_CHARS - charCount}자 더 쓰면 다음으로 이동해요.` : ''}
      />
    </div>
  )
}
