import { useState, useEffect } from 'react'
import { STORAGE_KEY } from './constants'
import Home from './screens/Home'
import Activity1 from './screens/Activity1'
import Activity2 from './screens/Activity2'
import Activity3 from './screens/Activity3'
import Activity4 from './screens/Activity4'

const DEFAULT_STATE = {
  screen: 'home',
  studentName: '',
  completed: { activity1: false, activity2: false, activity3: false, activity4: false },
  activity2Data: null,   // { startText, mid, endText }
  activity4Data: null,   // { why, where, what, feeling }
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? { ...DEFAULT_STATE, ...JSON.parse(raw) } : DEFAULT_STATE
  } catch {
    return DEFAULT_STATE
  }
}

function saveState(state) {
  try {
    const { screen: _s, ...persist } = state
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persist))
  } catch { /* ignore */ }
}

export default function App() {
  const [appState, setAppState] = useState(loadState)

  // 상태 변경 시 localStorage 저장
  useEffect(() => { saveState(appState) }, [appState])

  function update(patch) {
    setAppState(prev => ({ ...prev, ...patch }))
  }

  function goTo(screen) { update({ screen }) }

  function markDone(activityId) {
    update({ completed: { ...appState.completed, [activityId]: true } })
  }

  /* ── Activity 2 완료: 데이터 저장 후 Activity 3으로 ── */
  function onActivity2Next(data) {
    setAppState(prev => ({
      ...prev,
      activity2Data: data,
      completed: { ...prev.completed, activity2: true },
      screen: 'activity3',
    }))
  }

  /* ── Activity 3 완료 ── */
  function onActivity3Next() {
    setAppState(prev => ({
      ...prev,
      completed: { ...prev.completed, activity3: true },
      screen: 'activity4',
    }))
  }

  /* ── Activity 4 제출 ── */
  function onActivity4Submit(data) {
    setAppState(prev => ({
      ...prev,
      activity4Data: data,
      completed: { ...prev.completed, activity4: true },
    }))
  }

  /* Activity 2에서 만든 글 → Activity 3으로 전달 */
  const activity3InitialText = appState.activity2Data
    ? [
        appState.activity2Data.startText,
        ...appState.activity2Data.mid,
        appState.activity2Data.endText,
      ]
        .filter(Boolean)
        .join(' ')
    : ''

  const { screen, studentName, completed, activity2Data } = appState

  return (
    <div style={{ minHeight: '100vh', background: '#F7F6F2', paddingBottom: '2rem' }}>
      {screen === 'home' && (
        <Home
          studentName={studentName}
          setStudentName={name => update({ studentName: name })}
          completed={completed}
          onGoActivity={id => goTo(id)}
        />
      )}
      {screen === 'activity1' && (
        <Activity1
          studentName={studentName}
          onPrev={() => goTo('home')}
          onNext={() => { markDone('activity1'); goTo('activity2') }}
        />
      )}
      {screen === 'activity2' && (
        <Activity2
          studentName={studentName}
          onPrev={() => goTo('activity1')}
          onNext={onActivity2Next}
        />
      )}
      {screen === 'activity3' && (
        <Activity3
          studentName={studentName}
          initialText={activity3InitialText}
          onPrev={() => goTo('activity2')}
          onNext={onActivity3Next}
        />
      )}
      {screen === 'activity4' && (
        <Activity4
          studentName={studentName}
          onPrev={() => goTo('activity3')}
          onSubmit={onActivity4Submit}
          onHome={() => goTo('home')}
        />
      )}
    </div>
  )
}
