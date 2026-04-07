import { useState, useRef, useEffect } from 'react'
import { ZONE_CFG } from '../constants'
import { ActivityHeader, InfoBanner, NavButtons, ZoneBadge, RevisitModal, pageWrap } from '../components/shared'
import AddTextModal from '../components/AddTextModal'

const ZONES = ['처음', '가운데', '끝']
const TC = { past: '#FFF59D', present: '#C8F5C8', future: '#BBDEFB' }
const TL = { past: '과거 (‑았/‑었)', present: '현재 (‑는/‑ㄴ)', future: '미래 (‑겠/‑것)' }
const TB = { past: '#7B6000', present: '#1B5E20', future: '#0D47A1' }

// ── 글감 배분 ────────────────────────────────────────────────────
// 비 오는 날의 우산        → 활동 1 TEXTS (난이도 하)
// 처음 탄 자전거           → 활동 1 TEXTS (난이도 하)
// 학예회 첫 무대           → 활동 1 TEXTS (난이도 하)
// 처음 간 캠핑             → 활동 1 TEXTS (난이도 하)
// 처음으로 혼자 버스를 탄 날 → 활동 1 TEXTS (난이도 하)
// 발표를 망친 날           → 활동 1 TEXTS (난이도 하)
// 강아지가 아팠던 밤       → 활동 1 TEXTS (난이도 하)
// 반 대표로 달리기를 한 날 → 활동 1 TEXTS (난이도 하)
// 내가 만든 특별한 계란말이 → 활동 2 HINTS_SETS (난이도 중)
// 동생 돌보기 대작전       → 활동 2 HINTS_SETS (난이도 중)
// 할머니 댁에서 혼자 잔 날 → 활동 2 HINTS_SETS (난이도 중)
// 포기하지 않고 오른 백록담 → 활동 3 SAMPLES (난이도 중)
// 잊지 못할 가을 운동회 계주 → 활동 3 SAMPLES (난이도 상)
// 우당탕탕 첫 가족 캠핑   → 활동 3 SAMPLES (난이도 상)
// ─────────────────────────────────────────────────────────────────

export const BUILTIN_LABELS = {
  umbrella:   '비 오는 날의 우산',
  bicycle:    '처음 탄 자전거',
  festival:   '학예회 첫 무대',
  camping:    '처음 간 캠핑',
  bus:        '처음으로 혼자 버스를 탄 날',
  speech:     '발표를 망친 날',
  dog:        '강아지가 아팠던 밤',
  run:        '반 대표로 달리기를 한 날',
}

const TEXTS = {
  // ── 내장 글감 (난이도 하) ────────────────────────────────────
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
      { id: 'b6', text: '바람이 뺨에 닿는 느낌이 이렇게 시원한지 처음 알았다.',                 ans: '끝',    hl: [{ w: '닿는', t: 'present' }, { w: '알았다', t: 'past' }] },
      { id: 'b7', text: '자전거를 타고 공원을 한 바퀴 돌았을 때 아빠가 손뼉을 쳐 주었다.',     ans: '가운데', hl: [{ w: '돌았을', t: 'past' }, { w: '쳐 주었다', t: 'past' }] },
      { id: 'b8', text: '넘어져도 다시 해 보길 잘했다는 생각이 들었고, 소풍 때 타고 가고 싶다.', ans: '끝',    hl: [{ w: '잘했다는', t: 'past' }, { w: '들었고', t: 'past' }, { w: '싶다', t: 'present' }] },
    ],
  },
  festival: {
    label: '학예회 첫 무대',
    cards: [
      { id: 'f1', text: '지난달 학예회 날, 나는 교실에서 발표 순서를 기다리고 있었다.',         ans: '처음',   hl: [{ w: '기다리고 있었다', t: 'past' }] },
      // f2: '고 생각했다' 표현 제거 — 문장이 더 자연스럽고 간결해짐
      { id: 'f2', text: '선생님과 함께 열심히 연습했기 때문에 자신감이 있었다.',                ans: '처음',   hl: [{ w: '연습했기', t: 'past' }] },
      { id: 'f3', text: '무대에 오르자마자 조명이 눈부시게 비췄다.',                             ans: '가운데', hl: [{ w: '비췄다', t: 'past' }] },
      { id: 'f4', text: '순간 대사가 하나도 생각나지 않아서 손발이 떨렸다.',                     ans: '가운데', hl: [{ w: '떨렸다', t: 'past' }] },
      { id: 'f5', text: '그때 관객석에서 엄마가 활짝 웃으며 손을 흔들었다.',                     ans: '가운데', hl: [{ w: '흔들었다', t: 'past' }] },
      { id: 'f6', text: '엄마 얼굴을 보자 기억이 되살아났고, 끝까지 대사를 외쳤다.',             ans: '가운데', hl: [{ w: '되살아났고', t: 'past' }, { w: '외쳤다', t: 'past' }] },
      { id: 'f7', text: '무대를 내려오면서 뿌듯한 마음이 가득 찼다.',                             ans: '끝',    hl: [{ w: '찼다', t: 'past' }] },
      { id: 'f8', text: '다음 학예회에도 꼭 참가하겠다고 마음속으로 다짐했다.',                   ans: '끝',    hl: [{ w: '참가하겠다고', t: 'future' }, { w: '다짐했다', t: 'past' }] },
    ],
  },
  camping: {
    label: '처음 간 캠핑',
    cards: [
      { id: 'c1', text: '지난 여름방학, 가족과 함께 처음으로 캠핑을 떠났다.',                 ans: '처음',   hl: [{ w: '떠났다', t: 'past' }] },
      { id: 'c2', text: '아빠가 캠핑 장비를 빌렸고, 강가 캠핑장을 예약했기 때문이다.',         ans: '처음',   hl: [{ w: '빌렸고', t: 'past' }, { w: '예약했기', t: 'past' }] },
      { id: 'c3', text: '텐트를 치는 데 한 시간이나 걸렸고, 중간에 기둥이 쓰러지기도 했다.', ans: '가운데', hl: [{ w: '걸렸고', t: 'past' }, { w: '했다', t: 'past' }] },
      { id: 'c4', text: '저녁에 아빠와 장작에 불을 피우고 소시지를 구워 먹었다.',              ans: '가운데', hl: [{ w: '먹었다', t: 'past' }] },
      // c5: 빗소리↔별(c6) 날씨 모순 해소 — 모닥불 장면으로 교체
      { id: 'c5', text: '밤에 아빠와 모닥불 옆에 앉아 도란도란 이야기를 나누었다.',            ans: '가운데', hl: [{ w: '나누었다', t: 'past' }] },
      { id: 'c6', text: '밖을 내다보니 하늘에 별이 쏟아질 것처럼 빛나고 있었다.',              ans: '가운데', hl: [{ w: '빛나고 있었다', t: 'past' }] },
      { id: 'c7', text: '이렇게 아름다운 밤하늘은 처음 본다는 생각이 들었다.',                 ans: '끝',    hl: [{ w: '본다는', t: 'present' }, { w: '들었다', t: 'past' }] },
      { id: 'c8', text: '내년 여름에도 꼭 다시 오겠다고 가족 모두 약속했다.',                  ans: '끝',    hl: [{ w: '오겠다고', t: 'future' }, { w: '약속했다', t: 'past' }] },
    ],
  },

  // ── 새 글감 (난이도 하) ──────────────────────────────────────
  bus: {
    label: '처음으로 혼자 버스를 탄 날',
    cards: [
      { id: 'bus1', text: '엄마가 갑자기 허리가 아파서, 학원이 끝나는 시간에 마중을 올 수 없다고 했다.',             ans: '처음',   hl: [{ w: '했다', t: 'past' }] },
      { id: 'bus2', text: '평소에는 늘 엄마가 기다리고 있었는데, 처음으로 혼자 버스를 타고 집에 가야 했다.',         ans: '처음',   hl: [{ w: '있었는데', t: 'past' }, { w: '했다', t: 'past' }] },
      { id: 'bus3', text: '버스 번호를 세 번이나 확인하고 올라탔다.',                                                 ans: '가운데', hl: [{ w: '탔다', t: 'past' }] },
      { id: 'bus4', text: '카드를 댔는데 기계에서 소리가 나지 않아 뒤에 줄 선 사람들에게 민망했다.',                  ans: '가운데', hl: [{ w: '댔는데', t: 'past' }] },
      { id: 'bus5', text: "기사 아저씨가 '다시 한 번 대봐요'라고 하셔서 꾹 눌렀더니 그제야 삑 소리가 났다.",          ans: '가운데', hl: [{ w: '났다', t: 'past' }] },
      { id: 'bus6', text: '자리에 앉아서 창밖을 내다보며 내릴 정류장을 계속 세었다.',                                  ans: '가운데', hl: [{ w: '세었다', t: 'past' }] },
      { id: 'bus7', text: "집에 돌아와서 엄마한테 '나 혼자 왔어!'라고 외쳤더니 엄마가 웃으며 칭찬해 주었다.",         ans: '끝',    hl: [{ w: '주었다', t: 'past' }] },
      { id: 'bus8', text: '무섭기도 했지만 뭔가 뿌듯한 기분이었다. 다음에는 덜 떨릴 것 같다.',                        ans: '끝',    hl: [{ w: '했지만', t: 'past' }, { w: '같다', t: 'present' }] },
    ],
  },
  speech: {
    label: '발표를 망친 날',
    cards: [
      { id: 'sp1', text: '국어 시간에 독서 감상 발표가 있었다.',                                                       ans: '처음',   hl: [{ w: '있었다', t: 'past' }] },
      { id: 'sp2', text: '이틀 동안 집에서 연습했기 때문에 그날 아침에는 별로 긴장이 되지 않았다.',                    ans: '처음',   hl: [{ w: '연습했기', t: 'past' }, { w: '않았다', t: 'past' }] },
      { id: 'sp3', text: '내 차례가 와서 일어섰는데, 갑자기 머릿속이 하얘지며 다음 말이 떠오르지 않았다.',             ans: '가운데', hl: [{ w: '않았다', t: 'past' }] },
      { id: 'sp4', text: "교실이 조용해지는 게 느껴지자 '잠깐만요'라고 말하고 종이를 내려다봤다.",                      ans: '가운데', hl: [{ w: '내려다봤다', t: 'past' }] },
      { id: 'sp5', text: '뒤에서 누군가 작게 웃는 소리가 들렸다.',                                                      ans: '가운데', hl: [{ w: '들렸다', t: 'past' }] },
      { id: 'sp6', text: '겨우 끝까지 읽었지만 목소리가 점점 작아졌다.',                                                ans: '가운데', hl: [{ w: '읽었지만', t: 'past' }, { w: '작아졌다', t: 'past' }] },
      { id: 'sp7', text: '자리에 앉으니 귀가 빨개지는 것 같았다.',                                                       ans: '끝',    hl: [{ w: '같았다', t: 'past' }] },
      { id: 'sp8', text: '다음 발표 때는 종이를 보지 않고 외워서 하기로 다짐했다.',                                      ans: '끝',    hl: [{ w: '다짐했다', t: 'past' }] },
    ],
  },
  dog: {
    label: '강아지가 아팠던 밤',
    cards: [
      { id: 'dog1', text: '화요일 저녁, 강아지 콩이가 밥을 먹지 않고 구석에 웅크려 꼼짝도 하지 않았다.',              ans: '처음',   hl: [{ w: '않았다', t: 'past' }] },
      { id: 'dog2', text: '만져 보니 코가 뜨거워서 엄마가 걱정스러운 얼굴로 동물병원에 전화를 했다.',                  ans: '처음',   hl: [{ w: '했다', t: 'past' }] },
      { id: 'dog3', text: '밤 아홉 시에 동물병원에 갔더니 수의사 선생님이 콩이를 진찰했다.',                            ans: '가운데', hl: [{ w: '갔더니', t: 'past' }] },
      { id: 'dog4', text: '결과는 장염이었고, 콩이는 주사를 맞아야 했다.',                                               ans: '가운데', hl: [{ w: '이었고', t: 'past' }, { w: '했다', t: 'past' }] },
      { id: 'dog5', text: '콩이가 주사를 맞을 때 작게 낑 소리를 냈다.',                                                  ans: '가운데', hl: [{ w: '냈다', t: 'past' }] },
      { id: 'dog6', text: '집에 돌아와서도 콩이 옆에 딱 붙어 앉아 밤새 배를 살짝살짝 만져 주었다.',                    ans: '가운데', hl: [{ w: '주었다', t: 'past' }] },
      { id: 'dog7', text: '다음 날 아침, 콩이가 밥을 다 먹고 꼬리를 흔들며 내 손등을 핥았다.',                         ans: '끝',    hl: [{ w: '핥았다', t: 'past' }] },
      { id: 'dog8', text: '콩이가 건강할 때 더 많이 산책을 시켜 줘야겠다고 생각했다.',                                  ans: '끝',    hl: [{ w: '생각했다', t: 'past' }, { w: '줘야겠다고', t: 'future' }] },
    ],
  },
  run: {
    label: '반 대표로 달리기를 한 날',
    cards: [
      { id: 'run1', text: '운동회 이틀 전, 선생님이 반 대표 달리기 선수를 뽑겠다고 했다.',                              ans: '처음',   hl: [{ w: '뽑겠다고', t: 'future' }, { w: '했다', t: 'past' }] },
      { id: 'run2', text: '별생각 없이 손을 들었다가 막상 손을 들고 나니 심장이 쿵 내려앉았다.',                        ans: '처음',   hl: [{ w: '들었다가', t: 'past' }, { w: '내려앉았다', t: 'past' }] },
      { id: 'run3', text: '출발선에 서니 옆에 선 아이들이 다 나보다 다리가 길어 보였다.',                               ans: '가운데', hl: [{ w: '보였다', t: 'past' }] },
      { id: 'run4', text: '출발 신호가 울리자 처음에는 잘 나갔는데, 반환점을 돌고 나서 숨이 차올랐다.',                ans: '가운데', hl: [{ w: '나갔는데', t: 'past' }, { w: '차올랐다', t: 'past' }] },
      { id: 'run5', text: '다리가 무거워지면서 옆 친구한테 조금씩 뒤처지기 시작했다.',                                  ans: '가운데', hl: [{ w: '시작했다', t: 'past' }] },
      { id: 'run6', text: '결승선을 통과했을 때 나는 세 명 중 두 번째였다.',                                             ans: '가운데', hl: [{ w: '통과했을', t: 'past' }, { w: '이었다', t: 'past' }] },
      { id: 'run7', text: '1등은 못 했지만 반 아이들이 내 이름을 불러 주었다.',                                         ans: '끝',    hl: [{ w: '했지만', t: 'past' }, { w: '주었다', t: 'past' }] },
      { id: 'run8', text: '내년에는 반환점에서 페이스를 줄이지 말아야겠다고 다짐했다.',                                  ans: '끝',    hl: [{ w: '다짐했다', t: 'past' }, { w: '말아야겠다고', t: 'future' }] },
    ],
  },

}

const CUSTOM_KEY = 'glgujo-custom-texts'

function loadCustomTexts() {
  try { return JSON.parse(localStorage.getItem(CUSTOM_KEY) || '[]') } catch { return [] }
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

export default function Activity1({ studentName, onPrev, onNext, onGoHome, isCompleted, progressData }) {
  const [textKey, setTextKey] = useState(progressData?.textKey ?? 'umbrella')
  const [shuffled] = useState(() =>
    Object.fromEntries(Object.entries(TEXTS).map(([k, v]) => [k, shuffle(v.cards)]))
  )
  const [customTexts, setCustomTexts] = useState(loadCustomTexts)
  const [shuffledCustom, setShuffledCustom] = useState(() => {
    const ct = loadCustomTexts()
    return Object.fromEntries(ct.map(t => [t.id, shuffle(t.cards)]))
  })
  const [placement, setPlacement] = useState(progressData?.placement ?? {})
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState(progressData?.checked ?? false)
  const [showHL, setShowHL] = useState(true)
  const [attemptCount, setAttemptCount] = useState(progressData?.attemptCount ?? 0)
  const [solvedKeys, setSolvedKeys] = useState(() => new Set(progressData?.solvedKeys ?? []))
  const [dragging, setDragging] = useState(null)
  const [showRevisit, setShowRevisit] = useState(!!isCompleted)
  const [showAddModal, setShowAddModal] = useState(false)
  const zoneRefs = useRef({})

  const isCustom = textKey.startsWith('custom_')
  const cards = isCustom ? (shuffledCustom[textKey] ?? []) : (shuffled[textKey] ?? [])
  const poolCards = cards.filter(c => !placement[c.id])
  const allPlaced = poolCards.length === 0 && cards.length > 0
  const score = checked && !isCustom ? cards.filter(c => placement[c.id] === c.ans).length : 0
  const canGoNext = isCustom
    ? checked
    : checked && (score === cards.length || attemptCount >= 2)

  useEffect(() => {
    if (!dragging) return
    function onMove(e) {
      const x = e.clientX ?? e.touches?.[0]?.clientX
      const y = e.clientY ?? e.touches?.[0]?.clientY
      if (x != null) setDragging(prev => prev ? { ...prev, x, y } : null)
    }
    function onUp(e) {
      const x = e.clientX ?? e.changedTouches?.[0]?.clientX
      const y = e.clientY ?? e.changedTouches?.[0]?.clientY
      if (x != null) {
        for (const [zone, ref] of Object.entries(zoneRefs.current)) {
          if (!ref) continue
          const rect = ref.getBoundingClientRect()
          if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
            setPlacement(p => ({ ...p, [dragging.id]: zone })); break
          }
        }
      }
      setDragging(null)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => { window.removeEventListener('pointermove', onMove); window.removeEventListener('pointerup', onUp) }
  }, [dragging?.id])

  function changeText(key) {
    setTextKey(key); setPlacement({}); setSelected(null); setChecked(false); setAttemptCount(0)
  }
  function tapCard(id) { if (checked || dragging) return; setSelected(p => p === id ? null : id) }
  function tapZone(zone) {
    if (!selected || checked) return
    setPlacement(p => { const n = { ...p }; if (n[selected] === zone) delete n[selected]; else n[selected] = zone; return n })
    setSelected(null)
  }
  function doCheck() {
    if (allPlaced && !checked) {
      setChecked(true)
      if (!isCustom) {
        setAttemptCount(c => c + 1)
        const newScore = cards.filter(c => placement[c.id] === c.ans).length
        if (newScore === cards.length) setSolvedKeys(prev => new Set([...prev, textKey]))
      }
    }
  }
  function doReset() { setPlacement({}); setSelected(null); setChecked(false) }
  function handleRevisitReset() { doReset(); setAttemptCount(0); setShowRevisit(false) }
  function handleGoHome() {
    onGoHome?.({ textKey, placement, checked, attemptCount, solvedKeys: [...solvedKeys] })
  }

  function onCardPointerDown(e, card) {
    if (checked) return
    e.preventDefault()
    setSelected(null)
    setDragging({ id: card.id, x: e.clientX, y: e.clientY, text: card.text })
  }

  function handleCustomTextAdded(newText) {
    const updated = loadCustomTexts()
    setCustomTexts(updated)
    setShuffledCustom(prev => ({ ...prev, [newText.id]: shuffle(newText.cards) }))
    setShowAddModal(false)
    changeText(newText.id)
  }

  const hint = !checked
    ? ''
    : !canGoNext
    ? `다시 하기를 한 번 더 누르면 다음으로 넘어갈 수 있어요. (${attemptCount}/2회)`
    : !isCustom && score !== cards.length
    ? '2번 시도했어요. 다음으로 이동할 수 있어요.'
    : ''

  function CardItem({ card }) {
    const isSel = selected === card.id
    const isDraggingCard = dragging?.id === card.id
    const isOk = (!isCustom && checked) ? placement[card.id] === card.ans : null
    return (
      <div
        onPointerDown={e => onCardPointerDown(e, card)}
        onClick={() => tapCard(card.id)}
        style={{
          background: isDraggingCard ? '#EFF6FD' : (isOk === true ? '#EAF3DE' : isOk === false ? '#FCEBEB' : isSel ? '#EFF6FD' : '#fff'),
          border: `${isSel && !checked ? 2 : 1}px solid ${isDraggingCard ? '#185FA5' : (isOk === true ? '#3B6D11' : isOk === false ? '#A32D2D' : isSel ? '#185FA5' : '#D3D1C7')}`,
          borderRadius: 10, padding: '9px 11px', marginBottom: 7,
          cursor: checked ? 'default' : 'grab',
          display: 'flex', alignItems: 'flex-start', gap: 8,
          fontSize: 14, lineHeight: 1.65, color: '#2C2C2A',
          userSelect: 'none', touchAction: 'none',
          opacity: isDraggingCard ? 0.45 : 1,
          transition: 'border-color .15s, background .15s, opacity .15s',
        }}
      >
        {!checked && <span style={{ color: '#B4B2A9', fontSize: 16, flexShrink: 0, marginTop: 1 }}>⠿</span>}
        <span style={{ flex: 1 }}><HL text={card.text} hl={card.hl ?? []} show={showHL && !isCustom} /></span>
        {isOk === true && <span style={{ flexShrink: 0, fontWeight: 700, fontSize: 15, color: '#3B6D11' }}>✓</span>}
        {isOk === false && (
          <>
            <span style={{ flexShrink: 0, fontWeight: 700, fontSize: 15, color: '#A32D2D' }}>✗</span>
            <span style={{ flexShrink: 0, fontSize: 11, color: '#085041', background: '#E1F5EE', border: '0.5px solid #9FE1CB', borderRadius: 20, padding: '2px 8px', whiteSpace: 'nowrap' }}>→ {card.ans}</span>
          </>
        )}
      </div>
    )
  }

  return (
    <div style={pageWrap}>
      {showRevisit && <RevisitModal onContinue={() => setShowRevisit(false)} onReset={handleRevisitReset} />}
      {showAddModal && <AddTextModal onClose={() => setShowAddModal(false)} onSave={handleCustomTextAdded} />}

      {dragging && (
        <div style={{
          position: 'fixed', left: dragging.x + 12, top: dragging.y - 20,
          pointerEvents: 'none', zIndex: 999,
          background: '#EFF6FD', border: '2px solid #185FA5', borderRadius: 10,
          padding: '8px 12px', fontSize: 13, color: '#2C2C2A',
          maxWidth: 260, opacity: 0.92, boxShadow: '0 4px 16px rgba(0,0,0,.22)',
        }}>
          {dragging.text.slice(0, 36)}{dragging.text.length > 36 ? '…' : ''}
        </div>
      )}

      <ActivityHeader step={1} label="6단계 중 첫 번째" title="문장 카드 분류하기" current={1} onGoHome={handleGoHome} />

      <InfoBanner color={selected ? 'blue' : 'gray'}>
        {selected ? '✦ 카드를 선택했어요! 아래 칸(처음 / 가운데 / 끝)을 탭하면 이동해요.' : '카드를 탭해 선택하거나 드래그해서 알맞은 칸에 놓으세요. 모두 배치하면 정답을 확인할 수 있어요.'}
      </InfoBanner>

      {/* 글감 선택 */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        {Object.entries(TEXTS).map(([key, val]) => {
          const isActive = textKey === key
          const isSolved = solvedKeys.has(key) && !isActive
          return (
            <button key={key} onClick={() => changeText(key)} style={{
              padding: '7px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .15s',
              border: isActive ? '1.5px solid #185FA5' : isSolved ? '1.5px solid #27500A' : '0.5px solid #D3D1C7',
              background: isActive ? '#185FA5' : isSolved ? '#EAF3DE' : '#fff',
              color: isActive ? '#fff' : isSolved ? '#27500A' : '#5F5E5A',
            }}>
              {isSolved ? '✓ ' : ''}{val.label}
            </button>
          )
        })}
        {customTexts.map(ct => (
          <button key={ct.id} onClick={() => changeText(ct.id)} style={{
            padding: '7px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500, cursor: 'pointer', transition: 'all .15s',
            border: textKey === ct.id ? '1.5px solid #7B4F00' : '0.5px solid #FFCC80',
            background: textKey === ct.id ? '#7B4F00' : '#FFF8F0',
            color: textKey === ct.id ? '#fff' : '#7B4F00',
          }}>
            {ct.label}
          </button>
        ))}
        <button onClick={() => setShowAddModal(true)} style={{
          padding: '7px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: 'pointer',
          border: '1.5px dashed #FFCC80', background: '#FFFAF0', color: '#7B4F00',
        }}>
          + 내 글 추가
        </button>
        {!isCustom && (
          <button onClick={() => setShowHL(p => !p)} style={{ marginLeft: 'auto', padding: '7px 14px', borderRadius: 20, border: '0.5px solid #D3D1C7', background: showHL ? '#FFF9C4' : '#fff', color: '#5F5E5A', fontSize: 12, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}>
            ✦ 시간 표현 {showHL ? '켜짐' : '꺼짐'}
          </button>
        )}
      </div>

      {/* 범례 */}
      {showHL && !isCustom && (
        <div style={{ display: 'flex', gap: 8, marginBottom: '1rem', flexWrap: 'wrap' }}>
          {Object.entries(TL).map(([t, label]) => (
            <span key={t} style={{ background: TC[t], color: TB[t], borderRadius: 20, padding: '3px 11px', fontSize: 11, fontWeight: 600 }}>{label}</span>
          ))}
        </div>
      )}

      {isCustom && (
        <div style={{ background: '#FFF3E0', border: '0.5px solid #FFCC80', borderRadius: 10, padding: '9px 14px', marginBottom: '1rem', fontSize: 13, color: '#7B4F00' }}>
          ✦ 내 글 활동 중 — 카드를 처음 / 가운데 / 끝 칸에 놓은 뒤 <strong>내 분류 저장하기</strong>를 눌러보세요.
        </div>
      )}

      {/* 2열 레이아웃 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.65fr)', gap: 14 }}>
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {ZONES.map(zone => {
            const z = ZONE_CFG[zone]
            const zCards = cards.filter(c => placement[c.id] === zone)
            const isTarget = !!selected && !checked
            const isDragOver = !!dragging && !checked
            return (
              <div key={zone} ref={el => { zoneRefs.current[zone] = el }} onClick={() => tapZone(zone)} style={{
                border: isTarget || isDragOver ? `2px dashed ${z.border}` : `1px solid ${z.border}`,
                borderRadius: 12, background: isTarget || isDragOver ? z.bg : '#fff',
                cursor: isTarget ? 'copy' : 'default', overflow: 'hidden', transition: 'all .15s',
              }}>
                <div style={{ background: z.hdr, padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <ZoneBadge zone={zone} />
                  <span style={{ fontSize: 11, color: z.txt, opacity: .8 }}>{z.desc}</span>
                  {zCards.length > 0 && <span style={{ marginLeft: 'auto', fontSize: 11, color: z.txt, fontWeight: 600 }}>{zCards.length}장</span>}
                </div>
                <div style={{ padding: zCards.length ? '10px 10px 4px' : '10px' }}>
                  {zCards.length === 0
                    ? <p style={{ margin: 0, textAlign: 'center', color: '#B4B2A9', fontSize: 12, padding: '8px 0' }}>{isTarget || isDragOver ? '여기에 놓기' : '카드를 여기에 놓으세요'}</p>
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
        {checked && !isCustom && (
          <div style={{ flex: 1, background: score === cards.length ? '#EAF3DE' : '#EFF6FD', border: `1px solid ${score === cards.length ? '#97C459' : '#85B7EB'}`, borderRadius: 10, padding: '10px 16px', fontSize: 14, fontWeight: 500, color: score === cards.length ? '#27500A' : '#0C447C' }}>
            {score === cards.length
              ? `🎉 완벽해요! ${cards.length}문장 모두 정확하게 분류했어요.`
              : `${score} / ${cards.length} 정답 — 빨간 카드의 올바른 위치를 확인해 보세요.`}
          </div>
        )}
        {checked && isCustom && (
          <div style={{ flex: 1, background: '#EAF3DE', border: '1px solid #97C459', borderRadius: 10, padding: '10px 16px', fontSize: 14, fontWeight: 500, color: '#27500A' }}>
            ✓ 분류가 저장됐어요! 다음 활동으로 이동하세요.
          </div>
        )}
        {checked && <button onClick={doReset} style={{ padding: '10px 20px', borderRadius: 8, border: '1.5px solid #185FA5', background: '#fff', color: '#185FA5', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>다시 하기</button>}
        {!checked && (
          <button onClick={doCheck} disabled={!allPlaced} style={{
            padding: '10px 24px', borderRadius: 8, border: 'none',
            background: allPlaced ? (isCustom ? '#7B4F00' : '#185FA5') : '#D3D1C7',
            color: '#fff', fontWeight: 600, fontSize: 14,
            cursor: allPlaced ? 'pointer' : 'not-allowed', transition: 'background .15s',
          }}>
            {!allPlaced ? `카드 ${poolCards.length}장 남음` : isCustom ? '내 분류 저장하기' : '정답 확인하기'}
          </button>
        )}
      </div>

      <NavButtons onPrev={onPrev} onNext={onNext} nextLabel="활동 2로 →" nextDisabled={!canGoNext} hint={hint} />
    </div>
  )
}
