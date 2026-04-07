import { useState, useEffect } from 'react'
import { STORAGE_KEY } from './constants'
import Home from './screens/Home'
import Activity1 from './screens/Activity1'
import Activity2 from './screens/Activity2'
import Activity3 from './screens/Activity3'
import Activity4 from './screens/Activity4'
import ActivityBreak from './screens/ActivityBreak'
import ActivityWrite from './screens/ActivityWrite'
import TextManager from './screens/TextManager'

const DEFAULT_STATE = {
  screen: 'home',
  studentName: '',
  completed: {
    activity1: false,
    activityBreak: false,
    activity2: false,
    activity3: false,
    activityWrite: false,
    activity4: false,
  },
  activity2Data: null,           // { startText, mid, endText }
  activity4Data: null,           // { why, where, what, feeling }
  activity1Progress: null,       // { textKey, placement, checked, attemptCount, solvedKeys: [] }
  activityBreakProgress: null,   // { textKey, userBreaks, checked, attemptCount, solvedKeys: [] }
  activity3Progress: null,       // { text, colors }
  activityWriteProgress: null,   // { essayText }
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

  useEffect(() => { saveState(appState) }, [appState])

  function update(patch) {
    setAppState(prev => ({ ...prev, ...patch }))
  }

  function goTo(screen) { update({ screen }) }

  function handleReset() {
    if (window.confirm('이전 학생의 데이터가 모두 삭제됩니다. 처음부터 다시 시작할까요?')) {
      localStorage.removeItem(STORAGE_KEY)
      setAppState(DEFAULT_STATE)
    }
  }

  function markDone(activityId) {
    update({ completed: { ...appState.completed, [activityId]: true } })
  }

  /* ── 처음으로 핸들러 ── */
  function handleGoHomeFrom1(data) {
    update({ activity1Progress: data, screen: 'home' })
  }

  function handleGoHomeFromBreak(data) {
    update({ activityBreakProgress: data, screen: 'home' })
  }

  function handleGoHomeFromActivity(screen) {
    return () => goTo(screen === 'home' ? 'home' : screen)
  }

  function handleGoHomeFrom3(data) {
    // data: { text, colors } — sentences state serialised
    update({ activity3Progress: data, screen: 'home' })
  }

  function handleGoHomeFromWrite(data) {
    update({ activityWriteProgress: data, screen: 'home' })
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

  /* ── Activity 3 완료: activityWrite로 ── */
  function onActivity3Next() {
    setAppState(prev => ({
      ...prev,
      completed: { ...prev.completed, activity3: true },
      screen: 'activityWrite',
    }))
  }

  /* ── ActivityWrite 완료: activity4로, 에세이 저장 ── */
  function onActivityWriteNext(essayText) {
    setAppState(prev => ({
      ...prev,
      activityWriteProgress: { essayText },
      completed: { ...prev.completed, activityWrite: true },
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
          onReset={handleReset}
          onGoTextManager={() => goTo('textManager')}
        />
      )}
      {screen === 'activity1' && (
        <Activity1
          studentName={studentName}
          onPrev={() => goTo('home')}
          onNext={() => { markDone('activity1'); goTo('activityBreak') }}
          onGoHome={handleGoHomeFrom1}
          isCompleted={completed.activity1}
          progressData={appState.activity1Progress}
        />
      )}
      {screen === 'activityBreak' && (
        <ActivityBreak
          studentName={studentName}
          onPrev={() => goTo('activity1')}
          onNext={() => { markDone('activityBreak'); goTo('activity2') }}
          onGoHome={handleGoHomeFromBreak}
          isCompleted={completed.activityBreak}
          progressData={appState.activityBreakProgress}
        />
      )}
      {screen === 'activity2' && (
        <Activity2
          studentName={studentName}
          onPrev={() => goTo('activityBreak')}
          onNext={onActivity2Next}
          onGoHome={() => goTo('home')}
          isCompleted={completed.activity2}
          initialData={appState.activity2Data}
        />
      )}
      {screen === 'activity3' && (
        <Activity3
          studentName={studentName}
          initialText={activity3InitialText}
          onPrev={() => goTo('activity2')}
          onNext={onActivity3Next}
          onGoHome={handleGoHomeFrom3}
          isCompleted={completed.activity3}
          progressData={appState.activity3Progress}
        />
      )}
      {screen === 'activityWrite' && (
        <ActivityWrite
          studentName={studentName}
          activity2Data={activity2Data}
          progressData={appState.activityWriteProgress}
          onPrev={() => goTo('activity3')}
          onNext={onActivityWriteNext}
          onGoHome={handleGoHomeFromWrite}
          isCompleted={completed.activityWrite}
        />
      )}
      {screen === 'activity4' && (
        <Activity4
          studentName={studentName}
          onPrev={() => goTo('activityWrite')}
          onSubmit={onActivity4Submit}
          onHome={() => goTo('home')}
          onGoHome={() => goTo('home')}
          isCompleted={completed.activity4}
        />
      )}
      {screen === 'textManager' && (
        <TextManager onBack={() => goTo('home')} />
      )}
    </div>
  )
}
