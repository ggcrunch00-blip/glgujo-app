export const ZONE_CFG = {
  처음: {
    bg: '#F0FAF6', border: '#5DCAA5', hdr: '#E1F5EE',
    txt: '#085041', badge: '#9FE1CB', badgeTxt: '#04342C',
    desc: '배경·시작이 나와요',
  },
  가운데: {
    bg: '#EFF6FD', border: '#85B7EB', hdr: '#E6F1FB',
    txt: '#0C447C', badge: '#B5D4F4', badgeTxt: '#042C53',
    desc: '일어난 일의 과정이에요',
  },
  끝: {
    bg: '#FEF5F5', border: '#F09595', hdr: '#FCEBEB',
    txt: '#791F1F', badge: '#F7C1C1', badgeTxt: '#501313',
    desc: '느낌·다짐이 나와요',
  },
}

export const ZONES = ['처음', '가운데', '끝']

export const ACTIVITY_META = [
  {
    id: 'activity1',
    num: 1,
    title: '문장 카드 분류하기',
    desc: '섞인 문장 카드를 처음·가운데·끝 세 칸에 드래그해서 분류해요.',
    icon: '📇',
    color: '#185FA5',
    lightBg: '#E6F1FB',
  },
  {
    id: 'activityBreak',
    num: 2,
    title: '줄 나누기 연습',
    desc: '줄바꿈 없는 글에서 두 곳을 골라 처음·가운데·끝을 나눠봐요.',
    icon: '✂️',
    color: '#7B4F00',
    lightBg: '#FFF3E0',
  },
  {
    id: 'activity2',
    num: 3,
    title: '질문 사다리로 구조 잡기',
    desc: '왜? → 무슨 일? → 그래서? 순서로 답하면 내 글의 뼈대가 완성돼요.',
    icon: '🪜',
    color: '#0F6E56',
    lightBg: '#E1F5EE',
  },
  {
    id: 'activity3',
    num: 4,
    title: '형광펜으로 내 글 점검하기',
    desc: '문장마다 색을 칠하고 처음·가운데·끝 비율을 확인해요.',
    icon: '🖌️',
    color: '#791F1F',
    lightBg: '#FCEBEB',
  },
  {
    id: 'activityWrite',
    num: 5,
    title: '자세하게 쓰기',
    desc: '질문 사다리 구조를 바탕으로 경험을 생생하게 풀어써요.',
    icon: '✏️',
    color: '#5B2D8E',
    lightBg: '#EDE7F6',
  },
  {
    id: 'activity4',
    num: 6,
    title: '3문장으로 정리하기',
    desc: '빈칸을 채워서 처음·가운데·끝이 담긴 나만의 3문장을 완성해요.',
    icon: '✍️',
    color: '#3B3489',
    lightBg: '#EEEDFE',
  },
]

// localStorage key
export const STORAGE_KEY = 'glgujo-v1'
