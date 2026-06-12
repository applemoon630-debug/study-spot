import { Cafe } from '../types';

export const MOCK_CAFES: Cafe[] = [
  {
    id: '1',
    name: '에이바우트커피 이화여대점',
    address: '서울특별시 서대문구 이화여대길 59',
    lat: 37.5595,
    lng: 126.9452,
    status: 'available',
    noiseLevel: 'low',
    hasOutlet: true,
    stayFriendly: true,
    imageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800',
    prediction: '오후 2시 전 방문 시 조용한 좌석 확보 가능',
    studyScore: 94,
    crowdOccupancy: 42,
    hourlyCrowdPrediction: [20, 25, 30, 42, 60, 65, 70, 75, 65, 50, 35, 20], // 09:00 - 20:00
    atmosphereCategory: 'focus',
    has24Hours: true,
    hasWindowSeats: true,
    hasLargeTables: true,
    wifiQualityRating: 'excellent',
    seatComfortRating: 4.8,
    lightingRating: 4.7,
    description: '공부와 작업을 위해 태어난 대형 프랜차이즈 공간입니다. 전 좌석 기둥/칸막이형 콘센트 설비와 최상의 무선 인터넷 환경을 갖추고 있으며, 시네마틱 백색소음이 특징인 최상의 카공 집중구역입니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1501339817302-ee4f8d7188ea?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r1', userName: '김이화', rating: 5, comment: '콘센트가 자리마다 설치되어 있어서 충전 스트레스가 없어요. 에어컨 필터도 위생적이에요!', date: '2026-06-08' },
      { id: 'r2', userName: '박신촌', rating: 5, comment: '완벽한 스터디룸 수준. 오후 되니까 팀플하는 분들도 오지만 1인칸은 조용합니다.', date: '2026-06-05' }
    ],
    menu: [
      { name: '아메리카노 (카공세트특가)', price: 2900, isRecommended: true },
      { name: '더블치즈 햄파니니 & 아메리카노', price: 5900, isRecommended: true },
      { name: '허니버터 브레드', price: 4500, isRecommended: false },
      { name: '바닐라 딜라이트 쉐이크', price: 4900, isRecommended: false }
    ],
    seatingZones: [
      { id: 'z1', name: '창가 1인 스터디석', occupancy: 'low', hasOutlet: true },
      { id: 'z2', name: '메인 큐레이팅 독서실석', occupancy: 'medium', hasOutlet: true },
      { id: 'z3', name: '중앙 라운드 공유 테이블', occupancy: 'high', hasOutlet: true }
    ],
    seats: [
      { id: 's1-1', name: '창가 01', x: 15, y: 15, hasOutlet: true, isOccupied: false, type: 'window' },
      { id: 's1-2', name: '창가 02', x: 35, y: 15, hasOutlet: true, isOccupied: true, type: 'window' },
      { id: 's1-3', name: '1인 몰입형 03', x: 15, y: 50, hasOutlet: true, isOccupied: false, type: 'standard' },
      { id: 's1-4', name: '1인 몰입형 04', x: 15, y: 75, hasOutlet: true, isOccupied: true, type: 'standard' },
      { id: 's1-5', name: '소파 피크 05', x: 80, y: 15, hasOutlet: false, isOccupied: false, type: 'sofa' },
      { id: 's1-6', name: '협업 테이블 06', x: 80, y: 50, hasOutlet: true, isOccupied: true, type: 'large_table' },
      { id: 's1-7', name: '협업 테이블 07', x: 80, y: 75, hasOutlet: true, isOccupied: false, type: 'large_table' }
    ]
  },
  {
    id: '2',
    name: '독수리다방',
    address: '서울특별시 서대문구 연세로 36 독수리빌딩 8층',
    lat: 37.5585,
    lng: 126.9363,
    status: 'moderate',
    noiseLevel: 'medium',
    hasOutlet: true,
    stayFriendly: true,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800',
    prediction: '전망 좋은 야외석 및 1인석은 혼잡도 증가 추세',
    studyScore: 88,
    crowdOccupancy: 65,
    hourlyCrowdPrediction: [15, 20, 35, 55, 65, 75, 80, 85, 70, 50, 25, 10],
    atmosphereCategory: 'quiet',
    has24Hours: false,
    hasWindowSeats: true,
    hasLargeTables: false,
    wifiQualityRating: 'good',
    seatComfortRating: 4.5,
    lightingRating: 4.8,
    description: '1970년대부터 지성인들의 아지트로 자리매김한 유서 깊은 북카페 스타일의 공간입니다. 잔잔한 클래식 선율과 우드톤 인테리어가 차분한 마음가짐을 만들어주며, 전방 탁 트인 신촌 조망이 자랑입니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1559925393-8be0ec41b504?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r3', userName: '이연세', rating: 5, comment: '차분한 음악과 고풍스러운 성당 느낌이라 혼자 정리하거나 책 읽기 편해요.', date: '2026-06-09' },
      { id: 'r3-2', userName: '조용히하자', rating: 4, comment: '역사적인 가치가 있는 만큼 디저트 가격은 조금 있지만 작업 능률은 좋습니다.', date: '2026-06-02' }
    ],
    menu: [
      { name: '블랙 독수리 (드립커피, 리필가능)', price: 6500, isRecommended: true },
      { name: '크림 더치 아인슈페너', price: 7500, isRecommended: true },
      { name: '수제 밀크티', price: 7000, isRecommended: false }
    ],
    seatingZones: [
      { id: 'z4', name: '야외 테라스 힐링구역', occupancy: 'high', hasOutlet: false },
      { id: 'z5', name: '개인 서재형 리딩 존', occupancy: 'low', hasOutlet: true }
    ],
    seats: [
      { id: 's2-1', name: '독수리 창가 01', x: 20, y: 15, hasOutlet: true, isOccupied: true, type: 'window' },
      { id: 's2-2', name: '리딩 독서석 02', x: 20, y: 50, hasOutlet: true, isOccupied: false, type: 'standard' },
      { id: 's2-3', name: '서재형 테이블 03', x: 50, y: 50, hasOutlet: true, isOccupied: true, type: 'standard' },
      { id: 's2-4', name: '서재형 테이블 04', x: 50, y: 75, hasOutlet: false, isOccupied: false, type: 'standard' },
      { id: 's2-5', name: '앤틱 서재 소파 05', x: 80, y: 15, hasOutlet: false, isOccupied: true, type: 'sofa' }
    ]
  },
  {
    id: '3',
    name: '카페 페라 이화여대점',
    address: '서울특별시 서대문구 이화여대8길 2',
    lat: 37.5588,
    lng: 126.9431,
    status: 'busy',
    noiseLevel: 'medium',
    hasOutlet: false,
    stayFriendly: false,
    imageUrl: 'https://images.unsplash.com/photo-1559925393-8be0ec41b504?auto=format&fit=crop&q=80&w=800',
    prediction: '타르트 한정 수량 조기 소진 예상 및 담소 인원 만석',
    studyScore: 50,
    crowdOccupancy: 88,
    hourlyCrowdPrediction: [20, 30, 50, 70, 90, 92, 88, 85, 75, 60, 40, 20],
    atmosphereCategory: 'aesthetic',
    has24Hours: false,
    hasWindowSeats: true,
    hasLargeTables: false,
    wifiQualityRating: 'fair',
    seatComfortRating: 3.5,
    lightingRating: 4.2,
    description: '부드럽고 품격 있는 클래식 딸기 타르트가 환상적인 이대 대표 디저트 명소입니다. 작업보다는 미식과 짧은 독서, 소중한 대화를 하기에 안성맞춤인 아늑한 유럽풍 무드가 빛납니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1559925393-8be0ec41b504?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r4', userName: '최딸기', rating: 4, comment: '딸기 타르트 치즈크림 베이스가 역대급입니다. 공부하기엔 좌석간격이나 충전 시설이 없어 비추하지만 디저트는 신의 손맛입니다.', date: '2026-06-03' }
    ],
    menu: [
      { name: '시그니처 딸기 타르트 (조각)', price: 7200, isRecommended: true },
      { name: '밀페유 쇼콜라 머랭파이', price: 6800, isRecommended: false },
      { name: '정통 로열 밀크 비엔나 커피', price: 6500, isRecommended: true }
    ],
    seatingZones: [
      { id: 'z6', name: '앤틱 인테리어 홀', occupancy: 'high', hasOutlet: false },
      { id: 'z7', name: '은밀한 내부 응접실', occupancy: 'high', hasOutlet: false }
    ],
    seats: [
      { id: 's3-1', name: '유럽식 윈도우 01', x: 25, y: 25, hasOutlet: false, isOccupied: true, type: 'window' },
      { id: 's3-2', name: '라운드 앤틱석 02', x: 25, y: 70, hasOutlet: false, isOccupied: true, type: 'standard' },
      { id: 's3-3', name: '가죽 벨벳 소파 03', x: 70, y: 30, hasOutlet: false, isOccupied: true, type: 'sofa' },
      { id: 's3-4', name: '가죽 벨벳 소파 04', x: 70, y: 65, hasOutlet: false, isOccupied: false, type: 'sofa' }
    ]
  },
  {
    id: '4',
    name: '파스쿠찌 신촌역점',
    address: '서울특별시 서대문구 신촌로 99',
    lat: 37.5562,
    lng: 126.9371,
    status: 'available',
    noiseLevel: 'high',
    hasOutlet: true,
    stayFriendly: true,
    imageUrl: 'https://images.unsplash.com/photo-1501339817302-ee4f8d7188ea?auto=format&fit=crop&q=80&w=800',
    prediction: '쾌적하고 자리가 상시 여유롭습니다.',
    studyScore: 82,
    crowdOccupancy: 15,
    hourlyCrowdPrediction: [10, 15, 20, 30, 45, 50, 50, 45, 40, 38, 30, 15],
    atmosphereCategory: 'work',
    has24Hours: false,
    hasWindowSeats: true,
    hasLargeTables: true,
    wifiQualityRating: 'excellent',
    seatComfortRating: 4.4,
    lightingRating: 4.0,
    description: '개방감이 뛰어나며 우수한 1인 작업용 대형 우드테이블이 여러 구역에 포진해 있는 신촌 한복판의 고성능 워크 라운지형 컴퍼니 카페입니다. 백스테이지 타이핑에 거부감이 없는 분위기입니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1501339817302-ee4f8d7188ea?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r5', userName: '카공족', rating: 4, comment: '시끄러운 소음이 백색소음처럼 들리는 특유의 편한 분위기가 있음. 전구역 빵빵하게 충전됩니다.', date: '2026-05-29' }
    ],
    menu: [
      { name: '에스프레소 콘파냐', price: 4500, isRecommended: false },
      { name: '젤라또 그라니따', price: 6300, isRecommended: true },
      { name: '핫 멜팅 카프레제 파니니', price: 6500, isRecommended: true }
    ],
    seatingZones: [
      { id: 'z8', name: '2층 멀티 플러그 스터디 존', occupancy: 'low', hasOutlet: true },
      { id: 'z9', name: '1층 퀵 오더 대기 소파', occupancy: 'low', hasOutlet: false }
    ],
    seats: [
      { id: 's4-1', name: '비즈니스 롱바 01', x: 20, y: 20, hasOutlet: true, isOccupied: false, type: 'large_table' },
      { id: 's4-2', name: '비즈니스 롱바 02', x: 40, y: 20, hasOutlet: true, isOccupied: true, type: 'large_table' },
      { id: 's4-3', name: '비즈니스 롱바 03', x: 60, y: 20, hasOutlet: true, isOccupied: false, type: 'large_table' },
      { id: 's4-4', name: '비즈니스 롱바 04', x: 80, y: 20, hasOutlet: true, isOccupied: false, type: 'large_table' },
      { id: 's4-5', name: '단일 파티션 05', x: 50, y: 55, hasOutlet: true, isOccupied: true, type: 'standard' },
      { id: 's4-6', name: '단일 파티션 06', x: 50, y: 80, hasOutlet: true, isOccupied: false, type: 'standard' }
    ]
  },
  {
    id: '5',
    name: '커피빈 이화여대점',
    address: '서울특별시 서대문구 이화여대길 45',
    lat: 37.5581,
    lng: 126.9455,
    status: 'moderate',
    noiseLevel: 'low',
    hasOutlet: true,
    stayFriendly: true,
    imageUrl: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=800',
    prediction: '전자기기 소음 차단 권장형 구역 운영 중',
    studyScore: 91,
    crowdOccupancy: 50,
    hourlyCrowdPrediction: [20, 25, 40, 50, 60, 65, 70, 72, 60, 48, 30, 15],
    atmosphereCategory: 'quiet',
    has24Hours: false,
    hasWindowSeats: true,
    hasLargeTables: false,
    wifiQualityRating: 'excellent',
    seatComfortRating: 4.9,
    lightingRating: 4.6,
    description: '벨벳 풍 쿠션 감을 지닌 가죽 소파 좌석과 조용한 사유가 어우러진 휴식 친화적 비즈니스 카페입니다. 소파석 아래 숨겨진 콘센트 배치와 차분한 조도로 인해 소수를 위한 하이 레벨 집중이 가능합니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r6', userName: '조용한게좋아', rating: 5, comment: '아메리카노보다 헤이즐넛 파우더 커피 한잔 마시고 푹신한 아치형 의자에 기대서 공부하기 최고조입니다.', date: '2026-06-04' }
    ],
    menu: [
      { name: '헤이즐넛 아이스 레귤러 아메리카노', price: 5800, isRecommended: true },
      { name: '시카고 치즈 케이크 밀크스노우', price: 6500, isRecommended: true },
      { name: '더블 초콜릿 파우더 블렌디드', price: 6300, isRecommended: false }
    ],
    seatingZones: [
      { id: 'z10', name: '중앙 실버 전원 큐브 존', occupancy: 'medium', hasOutlet: true },
      { id: 'z11', name: '코지 가죽소파 하이포션', occupancy: 'high', hasOutlet: true }
    ],
    seats: [
      { id: 's5-1', name: '가죽소파 헤드 01', x: 20, y: 20, hasOutlet: true, isOccupied: true, type: 'sofa' },
      { id: 's5-2', name: '가죽소파 헤드 02', x: 20, y: 50, hasOutlet: true, isOccupied: false, type: 'sofa' },
      { id: 's5-3', name: '라운드 벽체 03', x: 50, y: 35, hasOutlet: true, isOccupied: true, type: 'standard' },
      { id: 's5-4', name: '라운드 벽체 04', x: 50, y: 65, hasOutlet: true, isOccupied: false, type: 'standard' },
      { id: 's5-5', name: '수행 윈도우 05', x: 80, y: 50, hasOutlet: true, isOccupied: false, type: 'window' }
    ]
  },
  {
    id: '6',
    name: '스타벅스 이대R점',
    address: '서울특별시 서대문구 이화여대길 34 스타벅스 1호점 리저브',
    lat: 37.5574,
    lng: 126.9451,
    status: 'busy',
    noiseLevel: 'medium',
    hasOutlet: true,
    stayFriendly: true,
    imageUrl: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=800',
    prediction: '오후 내내 리저브 전력 및 대화 희망 고객 집중',
    studyScore: 78,
    crowdOccupancy: 82,
    hourlyCrowdPrediction: [30, 42, 60, 80, 85, 90, 85, 82, 75, 70, 50, 30],
    atmosphereCategory: 'aesthetic',
    has24Hours: false,
    hasWindowSeats: true,
    hasLargeTables: true,
    wifiQualityRating: 'excellent',
    seatComfortRating: 4.1,
    lightingRating: 4.5,
    description: '대한민국 최초의 스타벅스 지점이자 특색 있는 인테리어 디자인을 품은 프리미엄 리저브 전용 핫스팟입니다. 감성적인 백스테이지 사운드와 함께 영감을 얻는 코딩, 기획성 업무에 적극 권장됩니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r7', userName: '스벅러버', rating: 5, comment: '1호점이라는 상징에 리저브 바만의 특별함 전자기기 충전하기 좋은 편함까지 완벽합니다.', date: '2026-06-07' }
    ],
    menu: [
      { name: '리저브 다크 캬라멜 모카 아메리카노', price: 6500, isRecommended: true },
      { name: '리저브 바닐라 빈 라떼', price: 7000, isRecommended: true },
      { name: '오가닉 블루베리 스웨덴 바스크치즈케이크', price: 6900, isRecommended: false }
    ],
    seatingZones: [
      { id: 'z12', name: '바리스타 전면 리저브 스탠드', occupancy: 'high', hasOutlet: true },
      { id: 'z13', name: '2층 이화교정 전망 패브릭라운지', occupancy: 'high', hasOutlet: true }
    ],
    seats: [
      { id: 's6-1', name: '리저브 바 01', x: 20, y: 15, hasOutlet: true, isOccupied: true, type: 'large_table' },
      { id: 's6-2', name: '리저브 바 02', x: 35, y: 15, hasOutlet: true, isOccupied: true, type: 'large_table' },
      { id: 's6-3', name: '교정 윈도우 03', x: 15, y: 55, hasOutlet: true, isOccupied: true, type: 'window' },
      { id: 's6-4', name: '교정 윈도우 04', x: 45, y: 55, hasOutlet: true, isOccupied: false, type: 'window' },
      { id: 's6-5', name: '벽면 독립 소파 05', x: 80, y: 50, hasOutlet: true, isOccupied: false, type: 'sofa' }
    ]
  },
  {
    id: '7',
    name: '앤티크커피 신촌점',
    address: '서울특별시 서대문구 연세로5다길 22-1',
    lat: 37.5558,
    lng: 126.9348,
    status: 'moderate',
    noiseLevel: 'high',
    hasOutlet: false,
    stayFriendly: false,
    imageUrl: 'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&q=80&w=800',
    prediction: '화려한 플레이팅 디저트로 인한 밀집 현상 및 회전율 저하',
    studyScore: 48,
    crowdOccupancy: 70,
    hourlyCrowdPrediction: [15, 20, 45, 65, 75, 80, 85, 90, 80, 65, 45, 20],
    atmosphereCategory: 'aesthetic',
    has24Hours: false,
    hasWindowSeats: false,
    hasLargeTables: false,
    wifiQualityRating: 'fair',
    seatComfortRating: 3.2,
    lightingRating: 4.9,
    description: '눈과 입이 동시에 즐거운 압도적인 디자인 비주얼 크림 커피와 수제 예술 크로플 천국입니다. 오직 디자인 감성을 추구하여 주말 데이트, 인스타그램 사진 촬영에 어울리며 장시간 작업용으로는 가혹한 환경입니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1521017432531-fbd92d768814?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r8', userName: '디저트왕', rating: 5, comment: '아메바 같은 크림의 풍부함과 디테일한 유럽 궁전형 인테리어. 분위기 즐기기 탁월해요.', date: '2026-06-03' }
    ],
    menu: [
      { name: '시그니처 더티앤크림 수플레라떼', price: 6500, isRecommended: true },
      { name: '스노우 블랑 에스프레소', price: 7000, isRecommended: true },
      { name: '스트로베리 캐슬 크로플', price: 8500, isRecommended: false }
    ],
    seatingZones: [
      { id: 'z14', name: '플라워 샹들리에 메인 홀', occupancy: 'medium', hasOutlet: false },
      { id: 'z15', name: '자쿠지 가든 파티 룸', occupancy: 'high', hasOutlet: false }
    ],
    seats: [
      { id: 's7-1', name: '티 타임 앤틱 01', x: 20, y: 30, hasOutlet: false, isOccupied: false, type: 'standard' },
      { id: 's7-2', name: '샹들리에 가시광 02', x: 50, y: 30, hasOutlet: false, isOccupied: true, type: 'standard' },
      { id: 's7-3', name: '가든 소파 03', x: 80, y: 30, hasOutlet: false, isOccupied: true, type: 'sofa' },
      { id: 's7-4', name: '가든 소파 04', x: 80, y: 70, hasOutlet: false, isOccupied: false, type: 'sofa' }
    ]
  },
  {
    id: '8',
    name: '투썸플레이스 신촌역점',
    address: '서울특별시 서대문구 신촌로 107',
    lat: 37.5555,
    lng: 126.9378,
    status: 'available',
    noiseLevel: 'medium',
    hasOutlet: true,
    stayFriendly: true,
    imageUrl: 'https://images.unsplash.com/photo-1551887196-72e32aff7af0?auto=format&fit=crop&q=80&w=800',
    prediction: '3층 전용 쾌적 스터디존 상시 활용 최적기',
    studyScore: 92,
    crowdOccupancy: 38,
    hourlyCrowdPrediction: [10, 15, 25, 38, 48, 55, 60, 62, 58, 45, 32, 18],
    atmosphereCategory: 'work',
    has24Hours: false,
    hasWindowSeats: true,
    hasLargeTables: true,
    wifiQualityRating: 'excellent',
    seatComfortRating: 4.6,
    lightingRating: 4.4,
    description: '3층 전 층을 독서실 인프라형 독점 스터디 라운지로 특화 설계한 카공계의 바이블입니다. 넓은 우드슬랩 테이블, 눈에 거부감이 없는 전면 백색 데스크 램프, 수많은 듀얼 멀티탭으로 완비되어 장시간 깊고 끊김 없는 연구와 취업 준비에 이상적입니다.',
    galleryUrls: [
      'https://images.unsplash.com/photo-1551887196-72e32aff7af0?auto=format&fit=crop&q=80&w=800',
      'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&q=80&w=800'
    ],
    reviews: [
      { id: 'r9', userName: '투썸러', rating: 5, comment: '3층 올라가면 카페인지 시립도서관인지 헷갈릴 수준으로 집중 분위기 조성되어 감격이고 고맙습니다.', date: '2026-06-08' },
      { id: 'r9-2', userName: '박사과정생', rating: 5, comment: '노트북 충전 안 끊기고 속도 빠릅니다. 치즈케이크 세트 시키고 일하기 최고의 오아시스.', date: '2026-06-01' }
    ],
    menu: [
      { name: '스트로베리 초콜릿생크림 믹스', price: 6700, isRecommended: true },
      { name: '아메리카노 라운지 투샷', price: 4500, isRecommended: false },
      { name: '아이스박스 쿠키 피스 & 아프리카노 세트', price: 9800, isRecommended: true }
    ],
    seatingZones: [
      { id: 'z16', name: '3층 익스클루시브 스터디 센터', occupancy: 'low', hasOutlet: true },
      { id: 'z17', name: '2층 하이브리드 세무 테이블', occupancy: 'medium', hasOutlet: true }
    ],
    seats: [
      { id: 's8-1', name: '도서 테마 롱바 01', x: 20, y: 20, hasOutlet: true, isOccupied: false, type: 'large_table' },
      { id: 's8-2', name: '도서 테마 롱바 02', x: 20, y: 50, hasOutlet: true, isOccupied: false, type: 'large_table' },
      { id: 's8-3', name: '도서 테마 롱바 03', x: 20, y: 80, hasOutlet: true, isOccupied: true, type: 'large_table' },
      { id: 's8-4', name: '개인 칸막이 집중석 04', x: 50, y: 35, hasOutlet: true, isOccupied: true, type: 'standard' },
      { id: 's8-5', name: '개인 칸막이 집중석 05', x: 50, y: 65, hasOutlet: true, isOccupied: false, type: 'standard' },
      { id: 's8-6', name: '파노라마 윈도우 가죽체어 06', x: 80, y: 50, hasOutlet: true, isOccupied: false, type: 'window' }
    ]
  }
];

export const MOCK_STUDY_MATES: any[] = [
  { id: 's1', userName: '김이화', cafeName: '에이바우트커피 이대', statusMessage: '수학 전산기하학 과제 고군분투 중 💻 도움 필요해요!', timestamp: '3분 전' },
  { id: 's2', userName: '이연세', cafeName: '독수리다방 신촌', statusMessage: 'UX/UI 과제 논평 파트너 찾아용 ☕️ 테라스석입니다!', timestamp: '8분 전' },
  { id: 's3', userName: '박신촌', cafeName: '투썸플레이스 신촌역', statusMessage: 'SQLD 자격증 기출 문제 뽀개기 스터디 중 📚 화이팅', timestamp: '15분 전' },
  { id: 's4', userName: '정서강', cafeName: '파스쿠찌 신촌역', statusMessage: '피치액션 동아리 해커톤 데모데이 자료 편집 중 🔥', timestamp: '24분 전' }
];
