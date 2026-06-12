import * as React from 'react';
import { useState, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Map as MapIcon, List, Filter, Star, Zap, Volume2, Coffee, ChevronLeft, 
  MapPin, Battery, Wind, Box, Sparkles, MessageSquare, Users, Moon, Sun, Send, 
  CheckCircle, ShieldAlert, Award, Clock, ArrowRight, Share2, Info, Plus, ThumbsUp, Wifi, Calendar
} from 'lucide-react';
import { Cafe, FilterState, CafeStatus, AppView, User, StudyMate, Seat, AtmosphereCategory, WifiQuality } from './types';
import { MOCK_CAFES, MOCK_STUDY_MATES } from './data/mockCafes';
import { getCafeRecommendation } from './services/geminiService';

const Cafe3DView = React.lazy(() => import('./components/Cafe3DView').then(module => ({ default: module.Cafe3DView })));

// --- Constants ---
const CENTER = { lat: 37.558, lng: 126.942 };
const MAP_CONTAINER_STYLE = {
  width: '100%',
  height: '100%',
  borderRadius: '24px'
};

const MAP_OPTIONS = {
  disableDefaultUI: true,
  zoomControl: false,
  styles: [
    {
      "featureType": "poi.business",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "featureType": "transit",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "featureType": "poi.park",
      "elementType": "geometry",
      "stylers": [{ "color": "#e8f5e9" }]
    }
  ]
};

const getStatusColor = (status: CafeStatus) => {
  switch (status) {
    case 'available': return 'bg-emerald-500';
    case 'moderate': return 'bg-amber-500';
    case 'busy': return 'bg-rose-500';
    default: return 'bg-neutral-400';
  }
};

const getStatusText = (status: CafeStatus) => {
  switch (status) {
    case 'available': return '여유';
    case 'moderate': return '보통';
    case 'busy': return '혼잡';
    default: return '알 수 없음';
  }
};

const getAtmosphereLabel = (category: AtmosphereCategory) => {
  switch (category) {
    case 'focus': return '독서실형 초집중 구역';
    case 'quiet': return '잔잔한 대화 & 고요함';
    case 'work': return '타이핑 및 노트북 작업 최적화';
    case 'conversation': return '대화 및 팀 프로젝트 권장';
    case 'aesthetic': return '풍경 & 디저트 감성 공간';
  }
};

const getAtmosphereBadge = (category: AtmosphereCategory) => {
  switch (category) {
    case 'focus': return { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-700 dark:text-emerald-300', label: 'Focus Zone' };
    case 'quiet': return { bg: 'bg-blue-50 dark:bg-blue-500/10', text: 'text-blue-700 dark:text-blue-300', label: 'Quiet Zone' };
    case 'work': return { bg: 'bg-indigo-50 dark:bg-indigo-500/10', text: 'text-indigo-700 dark:text-indigo-300', label: 'Work Friendly' };
    case 'conversation': return { bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-700 dark:text-amber-300', label: 'Co-Working' };
    case 'aesthetic': return { bg: 'bg-purple-50 dark:bg-purple-500/10', text: 'text-purple-700 dark:text-purple-300', label: 'Aesthetic' };
  }
};

// --- Google Maps Config ---
const getDistanceInMeters = (lat1: number, lng1: number, lat2: number = CENTER.lat, lng2: number = CENTER.lng) => {
  const R = 6371e3; // metres
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lng2 - lng1) * Math.PI) / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
};

const getFormattedDistance = (lat: number, lng: number) => {
  const meters = getDistanceInMeters(lat, lng);
  if (meters < 1000) {
    return `${meters}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
};

const API_KEY =
  (process.env as any).GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';

const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY' && API_KEY.trim() !== '';

// Native Google Maps script loader for React 19 compatibility
const loadGoogleMapsScript = (callback: () => void) => {
  if (window.google && window.google.maps) {
    callback();
    return;
  }
  const existingScript = document.getElementById('google-maps-script');
  if (existingScript) {
    existingScript.addEventListener('load', () => callback());
    return;
  }
  const script = document.createElement('script');
  script.id = 'google-maps-script';
  script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}`;
  script.async = true;
  script.defer = true;
  script.onload = () => {
    callback();
  };
  document.head.appendChild(script);
};

// --- Google Map Component ---
const GoogleMapComponent = ({ cafes, onSelectCafe }: { cafes: Cafe[], onSelectCafe: (cafe: Cafe) => void }) => {
  const mapContainerRef = React.useRef<HTMLDivElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [map, setMap] = useState<any>(null);
  const [mapsLoadError, setMapsLoadError] = useState(false);

  useEffect(() => {
    if (!hasValidKey) return;

    // Capture global Google Maps auth failure
    (window as any).gm_authFailure = () => {
      setMapsLoadError(true);
    };

    loadGoogleMapsScript(() => {
      setIsLoaded(true);
    });

    return () => {
      delete (window as any).gm_authFailure;
    };
  }, []);

  useEffect(() => {
    if (isLoaded && mapContainerRef.current && !map && hasValidKey && !mapsLoadError) {
      const google = window.google;
      const mapInstance = new google.maps.Map(mapContainerRef.current, {
        center: CENTER,
        zoom: 15,
        ...MAP_OPTIONS
      });
      setMap(mapInstance);
    }
  }, [isLoaded, map, mapsLoadError]);

  // Update markers
  useEffect(() => {
    if (!map || !hasValidKey || mapsLoadError) return;
    const google = window.google;
    const markerInstances: any[] = [];

    cafes.forEach(cafe => {
      const marker = new google.maps.Marker({
        position: { lat: cafe.lat, lng: cafe.lng },
        map: map,
        title: cafe.name,
        icon: {
          url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="40" height="40" rx="14" fill="#FFFFFF" style="filter: drop-shadow(0px 4px 10px rgba(0, 0, 0, 0.15));"/>
              <circle cx="20" cy="20" r="12" fill="${cafe.status === 'available' ? '#10B981' : cafe.status === 'moderate' ? '#F59E0B' : '#EF4444'}"/>
              <circle cx="20" cy="20" r="6" fill="#FFFFFF" fill-opacity="0.9"/>
              <text x="20" y="36" font-family="sans-serif" font-size="7" font-weight="bold" fill="#1F2937" text-anchor="middle">${cafe.studyScore}</text>
            </svg>
          `)}`,
          scaledSize: new google.maps.Size(40, 40),
        }
      });

      marker.addListener('click', () => {
        onSelectCafe(cafe);
      });

      markerInstances.push(marker);
    });

    return () => {
      markerInstances.forEach(m => m.setMap(null));
    };
  }, [map, cafes, onSelectCafe, mapsLoadError]);

  if (!hasValidKey || mapsLoadError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-neutral-50 dark:bg-neutral-950 p-6 text-center select-none">
        <div className="max-w-md space-y-4">
          <div className="inline-flex p-3 bg-rose-500/10 text-rose-500 rounded-2xl">
            <ShieldAlert size={26} />
          </div>
          <div className="space-y-1">
            <h3 className="text-xs font-black text-neutral-800 dark:text-neutral-100 uppercase tracking-widest font-display">
              Google Maps API Key Required / Active
            </h3>
            <p className="text-[10px] text-neutral-400 dark:text-neutral-500 leading-normal max-w-sm mx-auto">
              위치 기반 지도를 완벽히 로드하려면 유효성이 입증된 API Key를 입력해야 하며, 구글 클라우드 콘솔에서 <strong>Maps JavaScript API</strong>가 정밀 활성화 상태여야 합니다.
            </p>
          </div>

          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800/60 p-4 rounded-2xl text-left shadow-sm">
            <div className="text-[10px] text-neutral-500 dark:text-neutral-400 space-y-2.5 font-sans">
              <div className="flex gap-2 items-start">
                <span className="shrink-0 flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500 text-white font-bold text-[9px]">1</span>
                <span>
                  <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="font-bold text-emerald-500 hover:underline">Google Cloud Console</a>에서 API 키를 발급받고 라이브러리를 활성화해 주세요.
                </span>
              </div>
              <div className="flex gap-2 items-start">
                <span className="shrink-0 flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500 text-white font-bold text-[9px]">2</span>
                <span>우측 상단의 <strong>설정(⚙️) &rarr; Secrets</strong> 탭으로 이동합니다.</span>
              </div>
              <div className="flex gap-2 items-start">
                <span className="shrink-0 flex items-center justify-center w-4 h-4 rounded-full bg-emerald-500 text-white font-bold text-[9px]">3</span>
                <span>여기에 <code>GOOGLE_MAPS_PLATFORM_KEY</code> 이름으로 값을 등록해 주세요.</span>
              </div>
            </div>
          </div>
          <p className="text-[9px] text-neutral-400">
            * 등록 시 애플리케이션이 자동으로 온디맨드 빌드 및 활성화되며 지도가 즉시 표출됩니다.
          </p>
        </div>
      </div>
    );
  }

  if (!isLoaded) return (
    <div className="w-full h-full flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 rounded-3xl">
      <div className="text-center space-y-3">
        <Coffee className="animate-bounce text-emerald-500" size={32} />
        <p className="text-xs font-semibold text-neutral-400 dark:text-neutral-500">지도를 안전하게 로드하는 중...</p>
      </div>
    </div>
  );

  return (
    <div ref={mapContainerRef} style={MAP_CONTAINER_STYLE} />
  );
};

// --- Cafe Listing Card ---
const CafeCard = ({ cafe, onClick }: { cafe: Cafe; onClick: () => void }) => {
  const badgeInfo = getAtmosphereBadge(cafe.atmosphereCategory);
  const isVeryQuiet = cafe.crowdOccupancy < 20;
  
  return (
    <motion.div
      layout
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.99 }}
      onClick={onClick}
      className={`relative bg-white dark:bg-neutral-900 rounded-3xl p-5 border flex gap-4 cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 group ${
        isVeryQuiet 
          ? 'border-emerald-500/40 dark:border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.08)]' 
          : 'border-neutral-100 dark:border-neutral-800/80'
      }`}
    >
      {/* Elegant quiet-space background glow and border pulse radar */}
      {isVeryQuiet && (
        <>
          <span className="absolute inset-0 rounded-3xl border-2 border-emerald-500/35 dark:border-emerald-500/20 pointer-events-none animate-ping opacity-25" style={{ animationDuration: '3.5s' }} />
          <span className="absolute inset-0 rounded-3xl bg-emerald-500/[0.015] pointer-events-none animate-pulse" />
        </>
      )}

      <div className="relative w-28 h-28 shrink-0 overflow-hidden rounded-2xl bg-neutral-100 z-10">
        <img
          src={cafe.imageUrl}
          alt={cafe.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-2 left-2 bg-black/70 backdrop-blur-md text-white font-mono text-[9px] font-black px-2 py-1 rounded-full flex items-center gap-1">
          <Award size={9} className="text-emerald-400" /> Score {cafe.studyScore}
        </div>
        <div className={`absolute bottom-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-bold text-white shadow-sm flex items-center gap-1 ${getStatusColor(cafe.status)}`}>
          {getStatusText(cafe.status)} ({cafe.crowdOccupancy}%)
        </div>
      </div>
      
      <div className="flex flex-col justify-between flex-1 min-w-0 z-10">
        <div>
          <div className="flex items-start justify-between gap-1">
            <h3 className="font-bold text-neutral-900 dark:text-neutral-50 text-base leading-snug truncate group-hover:text-emerald-500 transition-colors">{cafe.name}</h3>
          </div>
          <div className="flex items-center justify-between text-[11px] text-neutral-400 dark:text-neutral-500 font-medium mt-1 gap-2">
            <span className="flex items-center gap-1 min-w-0 truncate">
              <MapPin size={11} className="text-neutral-300 shrink-0" /> {cafe.address}
            </span>
            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 dark:border-emerald-500/5 px-1.5 py-0.5 rounded-lg flex items-center gap-0.5">
              ~{getFormattedDistance(cafe.lat, cafe.lng)}
            </span>
          </div>
          <div className="flex flex-wrap gap-1 mt-2">
            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${badgeInfo?.bg} ${badgeInfo?.text}`}>
              {badgeInfo?.label}
            </span>
            {isVeryQuiet && (
              <span className="text-[9px] font-bold bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full flex items-center gap-1.5 border border-emerald-500/20 dark:border-emerald-500/10">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> 초고요 (여유)
              </span>
            )}
            {cafe.has24Hours && (
              <span className="text-[9px] font-bold bg-neutral-50 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 px-2 py-0.5 rounded-full border border-neutral-100 dark:border-neutral-700/50">
                24시
              </span>
            )}
            {cafe.hasLargeTables && (
              <span className="text-[9px] font-bold bg-neutral-50 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 px-2 py-0.5 rounded-full">
                대형테이블
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-neutral-50 dark:border-neutral-800/50 pt-2 mt-2">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Battery size={11} className="text-neutral-400" />
              <span className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400">{cafe.hasOutlet ? '전원 완비' : '콘센트 부족'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Wifi size={11} className="text-neutral-400" />
              <span className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400">초고속</span>
            </div>
          </div>
          <span className="text-[10px] font-bold text-emerald-500 flex items-center gap-0.5">
            자세히 보기 <ArrowRight size={10} />
          </span>
        </div>
      </div>
    </motion.div>
  );
};

// --- Interactive Seating Map & Outlet Finder ---
const InteractiveFloorPlan = ({ 
  cafe, 
  selectedSeat, 
  onSelectSeat, 
  onToggleSeatReservation 
}: { 
  cafe: Cafe; 
  selectedSeat: Seat | null; 
  onSelectSeat: (seat: Seat) => void; 
  onToggleSeatReservation: (seatId: string) => void;
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest ml-1">
          실시간 좌석 배치 및 멀티탭 매핑 (Outlet Finder)
        </h4>
        <div className="flex gap-3 text-[9px] font-bold text-neutral-400">
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> 사용가능</span>
          <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-neutral-300 dark:bg-neutral-700" /> 사용중</span>
          <span className="flex items-center gap-1"><Battery size={10} className="text-emerald-500" /> 콘센트 인접</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* SVG/HTML Grid Floorplan Rendering */}
        <div className="md:col-span-2 bg-neutral-50 dark:bg-neutral-950 rounded-3xl p-6 relative aspect-[1.4/1] overflow-hidden border border-neutral-100 dark:border-neutral-800">
          {/* Floor outline decorations */}
          <div className="absolute inset-4 border border-dashed border-neutral-200 dark:border-neutral-800 rounded-2xl flex items-center justify-center">
            <span className="text-[10px] font-black tracking-widest text-neutral-200 dark:text-neutral-800 uppercase pointer-events-none">STUDY ZONE FLOORPLAN</span>
          </div>

          {/* Entrance */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 bg-white dark:bg-neutral-900 px-4 py-1 border-t border-x border-neutral-200 dark:border-border rounded-t-xl text-[9px] font-bold text-neutral-400 uppercase tracking-widest">
            ENTRANCE (입구)
          </div>

          {/* Counter Service */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 py-2 bg-white dark:bg-neutral-900 rounded-xl border border-neutral-100 dark:border-neutral-800 shadow-sm text-center flex flex-col justify-center items-center">
            <span className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400 flex items-center gap-1">
              <Coffee size={10} className="text-neutral-400" /> 카운터 & 픽업
            </span>
            <div className="w-12 h-1 bg-neutral-100 dark:bg-neutral-800 rounded mt-1" />
          </div>

          {/* Render seats as interactive dots */}
          {cafe.seats.map((seat) => (
            <motion.button
              key={seat.id}
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectSeat(seat)}
              className={`absolute w-10 h-10 rounded-2xl flex flex-col justify-center items-center shadow-sm border-2 transition-all cursor-pointer
                ${seat.isOccupied 
                  ? 'bg-neutral-200 dark:bg-neutral-800 border-neutral-300 dark:border-neutral-700 text-neutral-500' 
                  : selectedSeat?.id === seat.id
                    ? 'bg-emerald-500 text-white border-emerald-600 shadow-emerald-500/20 shadow-md scale-110'
                    : 'bg-white dark:bg-neutral-900 border-emerald-200 dark:border-emerald-800 text-neutral-800 dark:text-neutral-100 hover:border-emerald-500'
                }`}
              style={{ left: `${seat.x}%`, top: `${seat.y}%`, transform: 'translate(-50%, -50%)' }}
            >
              <span className="text-[8px] font-black leading-none">{seat.name.replace('우리', '').trim()}</span>
              {seat.hasOutlet && (
                <Battery size={9} className={`${seat.isOccupied ? 'text-neutral-400' : selectedSeat?.id === seat.id ? 'text-white' : 'text-emerald-500'} mt-0.5`} />
              )}
            </motion.button>
          ))}
        </div>

        {/* Selected Seat Stats Panel */}
        <div className="bg-white dark:bg-neutral-900 rounded-3xl p-5 border border-neutral-100 dark:border-neutral-800 flex flex-col justify-between space-y-4">
          {selectedSeat ? (
            <div className="space-y-4 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl">
                    <Award size={16} />
                  </span>
                  <div>
                    <h5 className="font-bold text-sm text-neutral-900 dark:text-white">{selectedSeat.name}</h5>
                    <p className="text-[10px] text-neutral-400 dark:text-neutral-500 font-bold uppercase tracking-wider">
                      {selectedSeat.type === 'window' ? '창가 1인석' : selectedSeat.type === 'large_table' ? '팀 협업 대형 테이블' : selectedSeat.type === 'sofa' ? '소파석' : '일반 개인석'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-3 pt-3 border-t border-neutral-100 dark:border-neutral-800/50">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-400 font-medium">사용 여부</span>
                    <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${selectedSeat.isOccupied ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500' : 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500'}`}>
                      {selectedSeat.isOccupied ? '사용중' : '사용가능'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-400 font-medium flex items-center gap-1">
                      <Battery size={12} /> 플러그 유무
                    </span>
                    <span className="font-bold text-neutral-800 dark:text-neutral-100">{selectedSeat.hasOutlet ? '배치되어 있음' : '없음'}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-neutral-400 font-medium flex items-center gap-1">
                      <Clock size={12} /> 가장 가까운 콘센트
                    </span>
                    <span className="font-bold text-emerald-500">{selectedSeat.hasOutlet ? '바로 앞 (0.1m)' : '가까운 콘센트 1.8m'}</span>
                  </div>
                  <div className="text-xs bg-neutral-50 dark:bg-neutral-950 p-3 rounded-2xl text-neutral-500 leading-relaxed mt-2 border border-neutral-100/50 dark:border-neutral-800/10">
                    {selectedSeat.hasOutlet 
                      ? '이 좌석은 작업 환경이 뛰어납니다. 넉넉한 멀티 플러그가 자리당 2구씩 배정되어 있습니다.' 
                      : '이 자리는 담소나 독서에 적합합니다. 전자기기 충전이 필요한 경우 다른 자리를 우선 고려해보세요.'}
                  </div>
                </div>
              </div>

              <button
                onClick={() => onToggleSeatReservation(selectedSeat.id)}
                className={`w-full py-3.5 rounded-2xl font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-2
                  ${selectedSeat.isOccupied 
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20' 
                    : 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/10'
                  }`}
              >
                {selectedSeat.isOccupied ? '테스트: 자리 비우기 및 퇴실' : '테스트: 임시 자리가방 두기'}
              </button>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <Info className="text-neutral-300 dark:text-neutral-700" size={32} />
              <div>
                <p className="font-bold text-sm text-neutral-800 dark:text-neutral-200">좌석 세부 분석</p>
                <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 leading-normal">
                  왼쪽 지도 레이아웃에서 원하시는 좌석을 클릭하시면, 콘센트 위치와의 실시간 거리를 확인할 수 있습니다.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// --- Custom Hourly Prediction Chart ---
const HourlyPredictionChart = ({ predictionList }: { predictionList: number[] }) => {
  const hours = ['09시', '10시', '11시', '12시', '13시', '14시', '15시', '16시', '17시', '18시', '19시', '20시'];
  
  // Find index of highest and lowest crowd occupancy to summarize recommendations
  const minIndex = predictionList.indexOf(Math.min(...predictionList));
  const minHour = hours[minIndex % hours.length];
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest ml-1">
          시간대별 평균 혼잡도 예측 (Live Crowd Prediction)
        </h4>
        <span className="text-[10px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold">
          추천 방문 시간: {minHour} 전후
        </span>
      </div>

      <div className="bg-neutral-50 dark:bg-neutral-950 p-5 rounded-3xl border border-neutral-100 dark:border-neutral-800 space-y-6">
        <div className="flex justify-between items-end h-28 pt-4 px-2 select-none">
          {predictionList.map((val, idx) => (
            <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
              {/* Tooltip on Hover */}
              <div className="absolute -top-6 bg-black text-white text-[8px] font-bold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                {val}% 혼잡
              </div>
              
              {/* Animated Bar */}
              <motion.div 
                initial={{ height: 0 }}
                animate={{ height: `${val}%` }}
                className={`w-full max-w-[12px] rounded-t-full transition-colors 
                  ${val < 40 
                    ? 'bg-emerald-400 dark:bg-emerald-500/60 group-hover:bg-emerald-500' 
                    : val < 75 
                      ? 'bg-amber-400 dark:bg-amber-500/60 group-hover:bg-amber-500' 
                      : 'bg-rose-400 dark:bg-rose-500/60 group-hover:bg-rose-500'}`}
              />
              
              <span className="text-[8px] font-bold text-neutral-400 dark:text-neutral-500 mt-2 block shrink-0">
                {hours[idx % hours.length]}
              </span>
            </div>
          ))}
        </div>
        
        <div className="bg-white dark:bg-neutral-900 rounded-2xl p-4 border border-neutral-100/50 dark:border-neutral-800/30 flex items-start gap-3">
          <Clock size={16} className="text-emerald-500 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-bold text-neutral-800 dark:text-neutral-100">원데이 혼잡 흐름 가이드</p>
            <p className="text-neutral-500 dark:text-neutral-400 leading-normal">
              이대-신촌 지역 시험기간 및 일반 오후 시간(14:00 - 18:00)에는 전체 혼잡도가 <strong className="text-rose-500 font-bold">최대 85% 이상</strong> 상승합니다. 안정적인 1인 코딩석 확보를 희망하시면 <span className="font-bold text-emerald-500 underline underline-offset-2">오전 11시 전 방문</span> 혹은 회전율이 오르는 <span className="font-bold text-emerald-500 underline underline-offset-2">오후 7시 이후 방문</span>이 생산성에 최적입니다.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Cafe Detailed Modal Page ---
const DetailView = ({ 
  cafe, 
  onBack, 
  onToggleFavorite, 
  onUpdateStatus, 
  onShow3D, 
  isFavorite,
  onAddNewReview
}: { 
  cafe: Cafe; 
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
  onUpdateStatus: (id: string, status: CafeStatus) => void;
  onShow3D: () => void;
  isFavorite: boolean;
  onAddNewReview: (cafeId: string, author: string, rating: number, comment: string) => void;
}) => {
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(cafe.seats[0] || null);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [localSeats, setLocalSeats] = useState<Seat[]>(cafe.seats);

  const [sessionDate, setSessionDate] = useState(() => {
    try {
      const today = new Date();
      const yyyy = today.getFullYear() || 2026;
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}T14:00`;
    } catch (e) {
      return '2026-06-12T14:00';
    }
  });
  const [sessionDuration, setSessionDuration] = useState('2');
  const [sessionTopic, setSessionTopic] = useState('개인 프로젝트 및 전공 학습');

  const googleCalendarUrl = useMemo(() => {
    try {
      const title = `[카공] ${cafe.name} - ${sessionTopic}`;
      const startDate = new Date(sessionDate);
      const durationHours = parseFloat(sessionDuration) || 2;
      const endDate = new Date(startDate.getTime() + durationHours * 60 * 60 * 1000);
      
      const formatGCalDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      };
      
      const startIso = formatGCalDate(startDate);
      const endIso = formatGCalDate(endDate);
      
      const details = `이대-신촌 지역 카공 최적 장소 "${cafe.name}"에서 진행되는 몰입 학습 세션입니다.\n\n- 분위기: ${getAtmosphereLabel(cafe.atmosphereCategory)}\n- 소음환경: ${cafe.noiseLevel === 'low' ? '조용함 (독서실 분위기)' : cafe.noiseLevel === 'medium' ? '보통 (적당한 대화)' : '활기참'}\n- 와이파이: ${cafe.wifiQualityRating === 'excellent' ? '매우 빠름' : '보통'}\n- 콘센트 유무: ${cafe.hasOutlet ? '배치됨' : '부족함'}\n\n생산성을 극대화해 보세요! (Powered by CafeSpot)`;
        
      return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startIso}/${endIso}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(cafe.address)}`;
    } catch (e) {
      return '#';
    }
  }, [cafe, sessionDate, sessionDuration, sessionTopic]);

  const handleDownloadICS = () => {
    try {
      const title = `[카공] ${cafe.name} - ${sessionTopic}`;
      const startDate = new Date(sessionDate);
      const durationHours = parseFloat(sessionDuration) || 2;
      const endDate = new Date(startDate.getTime() + durationHours * 60 * 60 * 1000);
      
      const formatICSDate = (date: Date) => {
        return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      };
      
      const startStr = formatICSDate(startDate);
      const endStr = formatICSDate(endDate);
      const stampStr = formatICSDate(new Date());
      const uid = `session-${cafe.id}-${Date.now()}@cafespot`;
      
      const escapeICSValue = (str: string) => {
        return str
          .replace(/\\/g, '\\\\')
          .replace(/;/g, '\\;')
          .replace(/,/g, '\\,')
          .replace(/\n/g, '\\n');
      };
      
      const details = `이대-신촌 지역 카공 최적 장소 ${cafe.name}에서 진행되는 몰입 학습 세션입니다.\n추천 점수: ${cafe.studyScore}점\n분위기 태그: ${getAtmosphereLabel(cafe.atmosphereCategory)}`;
      
      const icsLines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//CafeSpot//NONSGML Study Session Reminder//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:${uid}`,
        `DTSTAMP:${stampStr}`,
        `DTSTART:${startStr}`,
        `DTEND:${endStr}`,
        `SUMMARY:${escapeICSValue(title)}`,
        `DESCRIPTION:${escapeICSValue(details)}`,
        `LOCATION:${escapeICSValue(cafe.address)}`,
        'END:VEVENT',
        'END:VCALENDAR'
      ];
      
      const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `study-session-${cafe.id}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('ICS export failed', e);
    }
  };

  // Sync seats if cafe changes
  useEffect(() => {
    setLocalSeats(cafe.seats);
    setSelectedSeat(cafe.seats[0] || null);
  }, [cafe]);

  const handleToggleSeatReservation = (seatId: string) => {
    const updated = localSeats.map(s => {
      if (s.id === seatId) {
        const nextState = !s.isOccupied;
        return { ...s, isOccupied: nextState };
      }
      return s;
    });
    setLocalSeats(updated);
    // Synced detail state
    const target = updated.find(s => s.id === seatId);
    if (target) {
      setSelectedSeat(target);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    const author = reviewAuthor.trim() || '익명의 개발자';
    onAddNewReview(cafe.id, author, reviewRating, reviewComment.trim());
    setReviewSuccess(true);
    setReviewComment('');
    setReviewAuthor('');
    setTimeout(() => {
      setReviewSuccess(false);
    }, 4000);
  };

  const currentTotalRating = useMemo(() => {
    if (cafe.reviews.length === 0) return 0;
    return cafe.reviews.reduce((acc, r) => acc + r.rating, 0) / cafe.reviews.length;
  }, [cafe.reviews]);

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 26, stiffness: 220 }}
      className="fixed inset-0 bg-neutral-50 dark:bg-black z-50 flex flex-col h-full overflow-y-auto"
    >
      {/* Visual Image Header */}
      <div className="relative h-80 shrink-0">
        <img
          src={cafe.imageUrl}
          alt={cafe.name}
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-black/30" />
        
        {/* Buttons */}
        <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
          <button 
            onClick={onBack}
            className="p-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md rounded-2xl shadow-lg text-neutral-800 dark:text-white hover:scale-105 active:scale-95 transition-all"
          >
            <ChevronLeft size={20} />
          </button>
          <div className="flex gap-2">
            <button 
              onClick={onShow3D}
              className="p-3 bg-[#10B981] hover:bg-[#059669] text-white rounded-2xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 font-bold text-xs"
            >
              <Box size={16} /> 3D구역
            </button>
            <button 
              onClick={() => onToggleFavorite(cafe.id)}
              className="p-3 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md rounded-2xl shadow-lg text-neutral-800 dark:text-white hover:scale-105 active:scale-95 transition-all"
            >
              <Star size={20} className={isFavorite ? "fill-amber-400 text-amber-500" : "text-neutral-400"} />
            </button>
          </div>
        </div>

        {/* Cafe Meta Bottom Line */}
        <div className="absolute bottom-6 left-8 right-8 text-white space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase text-white bg-[#10B981] px-2.5 py-0.5 rounded-full tracking-wider animate-pulse">
              Study Spot Verified
            </span>
            <span className="text-xs font-bold text-neutral-300">이대역 6분 거리</span>
          </div>
          <h2 className="text-3xl font-bold tracking-tight">{cafe.name}</h2>
          <p className="text-neutral-300 flex items-center gap-1 text-xs font-medium">
            <MapPin size={12} className="text-emerald-400 shrink-0" /> {cafe.address}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto w-full p-6 space-y-8 pb-32">
        {/* Interactive Stats Dashboard Module (Study Score Meter) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Study Score Radial Visual Panel */}
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-3xl border border-neutral-100 dark:border-neutral-800 flex flex-col items-center justify-center text-center shadow-sm relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-emerald-500/10 dark:bg-emerald-500/5 blur-xl" />
            <h5 className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-4">학습 적합성 총계 (Study Score)</h5>
            
            {/* Round Gauge */}
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" className="stroke-neutral-100 dark:stroke-neutral-800 fill-none" strokeWidth="10" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  className="stroke-emerald-500 fill-none transition-all duration-1000" 
                  strokeWidth="10" 
                  strokeDasharray="251.2" 
                  strokeDashoffset={251.2 - (251.2 * cafe.studyScore) / 100}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-4xl font-black text-neutral-900 dark:text-neutral-50 tracking-tighter">{cafe.studyScore}</span>
                <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wide">STUDY SCORE</span>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-1 text-emerald-500 font-bold text-xs bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1 rounded-full">
              <Award size={14} /> 최상위 5% 몰입 공간
            </div>
          </div>

          {/* Detailed Breakdown Gauges */}
          <div className="md:col-span-2 bg-white dark:bg-neutral-900 p-6 rounded-3xl border border-neutral-100 dark:border-neutral-800 shadow-sm flex flex-col justify-between">
            <h5 className="text-[10px] font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-4">공간 구성 요소 상세 점수</h5>
            <div className="space-y-4 flex-1 flex flex-col justify-center">
              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-neutral-500 font-semibold flex items-center gap-1">소음 환경 ({cafe.noiseLevel})</span>
                  <span className="font-extrabold text-neutral-800 dark:text-neutral-100">{cafe.noiseLevel === 'low' ? '98점 (매우적합)' : '75점 (적당)'}</span>
                </div>
                <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: cafe.noiseLevel === 'low' ? '98%' : cafe.noiseLevel === 'medium' ? '75%' : '40%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-neutral-500 font-semibold flex items-center gap-1">콘센트 밀집도</span>
                  <span className="font-extrabold text-neutral-800 dark:text-neutral-100">{cafe.hasOutlet ? '95점 (전구역배치)' : '30점 (잔량부족)'}</span>
                </div>
                <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: cafe.hasOutlet ? '95%' : '30%' }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-neutral-500 font-semibold flex items-center gap-1">의자 편안함 & 테이블</span>
                  <span className="font-extrabold text-neutral-800 dark:text-neutral-100">{(cafe.seatComfortRating * 20).toFixed(0)}점</span>
                </div>
                <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${cafe.seatComfortRating * 20}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-neutral-500 font-semibold flex items-center gap-1">무선 인터넷 품질</span>
                  <span className="font-extrabold text-neutral-800 dark:text-neutral-100">{cafe.wifiQualityRating === 'excellent' ? '100점 (초고속5G)' : '80점 (일반)'}</span>
                </div>
                <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: cafe.wifiQualityRating === 'excellent' ? '100%' : '80%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Atmosphere Evaluation Classify Badge block */}
        <div className="bg-emerald-500/5 dark:bg-emerald-500/10 border-2 border-[#10B981]/20 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-emerald-500 text-white rounded-2xl shadow-lg shadow-emerald-500/10 shrink-0">
              <Sparkles size={22} />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">AI Atmosphere Analysis (분위기 정밀검증)</p>
              <h4 className="text-lg font-bold text-neutral-800 dark:text-white">이 카페는 "{getAtmosphereLabel(cafe.atmosphereCategory)}"입니다!</h4>
              <p className="text-xs text-neutral-500 leading-normal max-w-xl">
                {cafe.description}
              </p>
            </div>
          </div>
          <div className="flex md:flex-col justify-end gap-1.5 font-bold shrink-0">
            <span className="text-center text-[10px] text-neutral-400 dark:text-neutral-500 uppercase tracking-wide">학습 집중 적합성 검증성공</span>
            <span className="text-xs font-mono bg-[#10B981] text-white px-3 py-1 text-center rounded-lg shadow-sm">AI VERIFIED ✔</span>
          </div>
        </div>

        {/* Realtime Crowd Predict & Hour Chart */}
        <HourlyPredictionChart predictionList={cafe.hourlyCrowdPrediction} />

        {/* Interactive Spot floorplan Seat Grid selection */}
        <InteractiveFloorPlan 
          cafe={cafe} 
          selectedSeat={selectedSeat}
          onSelectSeat={setSelectedSeat}
          onToggleSeatReservation={handleToggleSeatReservation}
        />

        {/* Photo Gallery Scroll */}
        <div className="space-y-4">
          <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest ml-1">갤러리 및 공간 인프라</h4>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none no-scrollbar snap-x">
            {cafe.galleryUrls?.map((url, i) => (
              <div key={i} className="w-72 h-44 shrink-0 rounded-2xl overflow-hidden shadow-sm border border-neutral-100 dark:border-neutral-800 snap-center bg-neutral-100">
                <img src={url} alt={`Gallery ${i}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" referrerPolicy="no-referrer" />
              </div>
            ))}
          </div>
        </div>

        {/* 몰입 학습 세션 플래너 (Study Session Reminder Segment) */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800/80 p-6 rounded-3xl space-y-4 shadow-sm relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full bg-emerald-500/5 dark:bg-emerald-500/2 blur-xl" />
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <Calendar size={18} />
            </div>
            <div>
              <p className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest">Study Scheduler</p>
              <h4 className="text-sm font-bold text-neutral-800 dark:text-white">몰입 학습 세션 플래너</h4>
            </div>
          </div>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-normal">
            방문할 날짜와 계획 중인 공부 목표를 설정해 보세요. 캘린더에 일정을 추가하여 규칙적인 몰입 루틴을 만들어갑니다.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.55">
              <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">학습 시작 시간</label>
              <input 
                type="datetime-local" 
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="w-full text-xs p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-neutral-800 dark:text-neutral-100 font-medium"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">집중할 시간 (Duration)</label>
              <select
                value={sessionDuration}
                onChange={(e) => setSessionDuration(e.target.value)}
                className="w-full text-xs p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-neutral-800 dark:text-neutral-100 font-medium"
              >
                <option value="1">1시간 몰입</option>
                <option value="2">2시간 몰입 (기본)</option>
                <option value="3">3시간 고집중</option>
                <option value="4">4시간 하프코스</option>
                <option value="6">6시간 풀코인</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">오늘의 목표/과목</label>
              <input 
                type="text" 
                value={sessionTopic}
                onChange={(e) => setSessionTopic(e.target.value)}
                placeholder="예: 코딩테스트 준비, 시험 공부" 
                className="w-full text-xs p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-neutral-800 dark:text-neutral-100 font-medium"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <a 
              href={googleCalendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all text-center"
            >
              <Calendar size={14} /> Google 캘린더에 일정 추가
            </a>
            <button 
              onClick={handleDownloadICS}
              className="flex-1 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-100 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Clock size={14} /> iCal 파일 다운로드 (.ics)
            </button>
          </div>
        </div>

        {/* Reporting Live Crowd occupancy Segment */}
        <div className="space-y-3 p-5 rounded-3xl bg-neutral-100 dark:bg-neutral-900/60 border border-neutral-200/50 dark:border-neutral-800/20">
          <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest ml-1">커뮤니티 집단지성 실시간 제보</h4>
          <p className="text-xs text-neutral-400 leading-normal mb-3">
            현장에 계신가요? 제보해주시면 지역 카공 동료들에게 실시간으로 공유됩니다.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {(['available', 'moderate', 'busy'] as const).map(s => (
              <button
                key={s}
                onClick={() => onUpdateStatus(cafe.id, s)}
                className={`py-3.5 rounded-2xl text-[11px] font-black border-2 transition-all cursor-pointer
                  ${cafe.status === s 
                    ? `bg-[#10B981] text-white border-[#10B981] shadow-lg shadow-emerald-500/10` 
                    : 'bg-white dark:bg-neutral-900 text-neutral-500 border-neutral-100 dark:border-neutral-800/80 hover:bg-neutral-50'}`}
              >
                {s === 'available' ? '여유' : s === 'moderate' ? '보통' : '혼잡'}
              </button>
            ))}
          </div>
        </div>

        {/* Reviews Lists & Form Submit */}
        <div className="space-y-6 pt-4 border-t border-neutral-100 dark:border-neutral-800/60">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-lg flex items-center gap-2">이용 학우 생생 리뷰 ({cafe.reviews.length})</h4>
            <div className="flex items-center gap-1 text-amber-500 font-bold bg-amber-50 dark:bg-amber-500/10 px-3 py-1 rounded-full">
              <Star size={14} fill="currentColor" />
              <span className="text-xs">
                {currentTotalRating > 0 ? currentTotalRating.toFixed(1) : '이용가능'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cafe.reviews.map((review: any) => (
              <div key={review.id} className="bg-white dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800/60 rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs uppercase">
                      {review.userName[0]}
                    </div>
                    <div>
                      <p className="font-bold text-xs text-neutral-800 dark:text-neutral-100">{review.userName}</p>
                      <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-wider">{review.date}</p>
                    </div>
                  </div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star 
                        key={i} 
                        size={11} 
                        className={i < review.rating ? "text-amber-400 fill-amber-400" : "text-neutral-200 dark:text-neutral-800"} 
                      />
                    ))}
                  </div>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed italic">"{review.comment}"</p>
              </div>
            ))}
          </div>

          {/* New Review Post Form */}
          <form onSubmit={handleReviewSubmit} className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-6 rounded-3xl space-y-4">
            <h5 className="font-bold text-sm text-neutral-800 dark:text-white">직접 다녀오셨나요? 한마디 평 남기기</h5>
            
            {reviewSuccess && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle size={14} /> 작성해주신 생생한 정밀 검증 리뷰가 즉시 동기화되었습니다!
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">익명 닉네임</label>
                <input 
                  type="text" 
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="예: 과제하는이화인" 
                  className="w-full text-xs p-3 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-neutral-800 dark:text-neutral-100"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest text-right block">별점 부여</label>
                <div className="flex gap-1.5 justify-end py-2">
                  {[1, 2, 3, 4, 5].map(v => (
                    <button 
                      key={v}
                      type="button"
                      onClick={() => setReviewRating(v)}
                      className="cursor-pointer focus:outline-none"
                    >
                      <Star size={20} className={v <= reviewRating ? "text-amber-400 fill-amber-400" : "text-neutral-300"} />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">공간 분석 코멘트</label>
              <textarea 
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                required
                placeholder="테이블 흔들림 여부, 인접 전원 상태, 소음, 실내 온도 꿀팁을 적어주세요." 
                className="w-full text-xs p-4 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 text-neutral-800 dark:text-neutral-100"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-neutral-900 hover:bg-neutral-800 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-sm flex items-center justify-center gap-1.5"
            >
              제출 및 공간등록 완료
            </button>
          </form>
        </div>
      </div>
    </motion.div>
  );
};

// --- Main App Component ---
export default function App() {
  const [view, setView] = useState<AppView>('login');
  const [user, setUser] = useState<User | null>(null);
  const [selectedCafe, setSelectedCafe] = useState<Cafe | null>(null);
  const [show3D, setShow3D] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [cafes, setCafes] = useState<Cafe[]>(MOCK_CAFES);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Custom workspace goal states
  const [selectedGoal, setSelectedGoal] = useState<'all' | 'solo' | 'group' | 'laptop' | 'exam' | 'reading'>('all');
  const [recommendingGoal, setRecommendingGoal] = useState(false);
  const [matchJustification, setMatchJustification] = useState<string | null>(null);
  const [matchedCafe, setMatchedCafe] = useState<Cafe | null>(null);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('cafespot-favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Comprehensive Smart Filters State
  const [filters, setFilters] = useState<FilterState>({
    noiseLevel: 'all',
    hasOutlet: false,
    stayFriendly: false,
    has24Hours: false,
    hasWindowSeats: false,
    hasLargeTables: false,
    wifiQuality: 'all',
    minStudyScore: 0,
    atmosphere: 'all'
  });

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [sortBy, setSortBy] = useState<'distance' | 'studyScore' | 'crowdLevel'>('studyScore');

  useEffect(() => {
    localStorage.setItem('cafespot-favorites', JSON.stringify(favorites));
  }, [favorites]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setUser({ email: 'user@ewha.ac.kr', name: '이화인' });
    setView('map');
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setUser({ email: 'newuser@ewha.ac.kr', name: '신규회원' });
    setView('map');
  };

  const toggleFavorite = (id: string) => {
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  };

  const updateCafeStatus = (id: string, newStatus: CafeStatus) => {
    const currentOccupancy = newStatus === 'available' ? 25 : newStatus === 'moderate' ? 55 : 88;
    setCafes(prev => prev.map(c => c.id === id ? { ...c, status: newStatus, crowdOccupancy: currentOccupancy } : c));
    if (selectedCafe?.id === id) {
      setSelectedCafe(prev => prev ? { ...prev, status: newStatus, crowdOccupancy: currentOccupancy } : null);
    }
  };

  // Add reviews dynamically to state
  const handleAddNewReview = (cafeId: string, author: string, rating: number, comment: string) => {
    const newRevObj = {
      id: `rev-${Date.now()}`,
      userName: author,
      rating,
      comment,
      date: new Date().toISOString().split('T')[0]
    };

    setCafes(prev => prev.map(c => {
      if (c.id === cafeId) {
        return {
          ...c,
          reviews: [newRevObj, ...c.reviews]
        };
      }
      return c;
    }));

    if (selectedCafe?.id === cafeId) {
      setSelectedCafe(prev => prev ? {
        ...prev,
        reviews: [newRevObj, ...prev.reviews]
      } : null);
    }
  };

  // Personalized curation goal simulator & Match generator
  const triggerGoalCuration = (goal: typeof selectedGoal) => {
    setSelectedGoal(goal);
    if (goal === 'all') {
      setMatchedCafe(null);
      setMatchJustification(null);
      return;
    }

    setRecommendingGoal(true);
    
    setTimeout(() => {
      let idealId = '1'; // 에이바우트 (Focus) - default
      let justification = '';

      if (goal === 'solo' || goal === 'exam') {
        const top = cafes.find(c => c.atmosphereCategory === 'focus' || c.atmosphereCategory === 'quiet');
        idealId = top ? top.id : '1';
        justification = '이곳은 소음 지수가 매우 낮고, 1인 전용 몰입형 데스크 칸막이가 완전히 밀집해 있어 혼자 공부에 최고 효율을 제공합니다.';
      } else if (goal === 'group') {
        const top = cafes.find(c => c.hasLargeTables && c.atmosphereCategory !== 'quiet');
        idealId = top ? top.id : '4';
        justification = '대형 우드슬랩 협업 테이블이 설치되어 있으며 담소에 개방적이고 실시간 WiFi 응답이 뛰어나 팀워크 과제에 최적입니다.';
      } else if (goal === 'laptop') {
        const top = cafes.find(c => c.atmosphereCategory === 'work');
        idealId = top ? top.id : '8';
        justification = '전 좌석 인접 전원 개구 설계와 타건 백색소음 허용형 비즈니스 라운지 공간이 완비되어 막힘없는 코딩/작성이 추천됩니다.';
      } else if (goal === 'reading') {
        const top = cafes.find(c => c.atmosphereCategory === 'aesthetic' || c.atmosphereCategory === 'quiet');
        idealId = top ? top.id : '2';
        justification = '차분하고 안락한 우드 가구 매칭과 빈티지한 유럽풍 조명, 넓은 소파석이 눈을 편안하게 지지해주어 깊은 사유와 리딩에 이상적입니다.';
      }

      const match = cafes.find(c => c.id === idealId);
      if (match) {
        setMatchedCafe(match);
        setMatchJustification(justification);
      }
      setRecommendingGoal(false);
    }, 800);
  };

  // Advanced filters evaluation
  const filteredCafes = useMemo(() => {
    const result = cafes.filter(cafe => {
      // Name searches
      if (searchQuery.trim() && !cafe.name.toLowerCase().includes(searchQuery.toLowerCase()) && !cafe.address.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Core filters
      if (filters.noiseLevel !== 'all' && cafe.noiseLevel !== filters.noiseLevel) return false;
      if (filters.hasOutlet && !cafe.hasOutlet) return false;
      if (filters.stayFriendly && !cafe.stayFriendly) return false;
      if (filters.has24Hours && !cafe.has24Hours) return false;
      if (filters.hasWindowSeats && !cafe.hasWindowSeats) return false;
      if (filters.hasLargeTables && !cafe.hasLargeTables) return false;
      if (filters.wifiQuality !== 'all' && cafe.wifiQualityRating !== filters.wifiQuality) return false;
      if (cafe.studyScore < filters.minStudyScore) return false;
      if (filters.atmosphere !== 'all' && cafe.atmosphereCategory !== filters.atmosphere) return false;

      return true;
    });

    // Apply sorting
    return [...result].sort((a, b) => {
      if (sortBy === 'distance') {
        const distA = getDistanceInMeters(a.lat, a.lng);
        const distB = getDistanceInMeters(b.lat, b.lng);
        return distA - distB; // Ascending: Nearest first
      } else if (sortBy === 'studyScore') {
        return b.studyScore - a.studyScore; // Descending: Highest score first
      } else if (sortBy === 'crowdLevel') {
        return a.crowdOccupancy - b.crowdOccupancy; // Ascending: Most vacant (lowest occupancy) first
      }
      return 0;
    });
  }, [filters, cafes, searchQuery, sortBy]);

  const favoriteCafes = cafes.filter(c => favorites.includes(c.id));

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-50 font-sans selection:bg-[#10B981] selection:text-white overflow-x-hidden transition-colors duration-300">
      <AnimatePresence mode="wait">
        {view === 'login' && (
          <motion.div
            key="login"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-neutral-950 transition-colors"
          >
            <div className="w-full max-w-sm space-y-12">
              <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-[#10B981] text-white rounded-3xl flex items-center justify-center mx-auto shadow-[0_15px_35px_rgba(16,185,129,0.25)]">
                  <Coffee size={36} strokeWidth={2.5} />
                </div>
                <div className="space-y-1">
                  <h1 className="text-4xl font-black tracking-tight text-neutral-900 dark:text-white">CafeSpot</h1>
                  <span className="text-[10px] uppercase font-bold tracking-[0.16em] text-emerald-500">Premium Productivity Curator</span>
                  <p className="text-neutral-400 dark:text-neutral-500 text-xs mt-2 leading-relaxed">
                    대학생 및 원격 작업자를 위한 실시간 혼잡도,<br />콘센트 충전매핑, AI 분위기 측정 MVP
                  </p>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest ml-1">이대-신촌 대학 연동 계정</label>
                  <div className="space-y-2">
                    <input 
                      type="email" 
                      required
                      placeholder="학번 주소 (example@ewha.ac.kr)"
                      className="w-full p-4.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-xs text-neutral-800 dark:text-neutral-100 placeholder-neutral-300 dark:placeholder-neutral-700 transition-all"
                    />
                    <input 
                      type="password" 
                      required
                      placeholder="비밀번호"
                      className="w-full p-4.5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 font-medium text-xs text-neutral-800 dark:text-neutral-100 placeholder-neutral-300 dark:placeholder-neutral-700 transition-all"
                    />
                  </div>
                </div>
                
                <button 
                  type="submit"
                  className="w-full bg-[#10B981] hover:bg-[#059669] text-white py-4.5 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-sm transition-all"
                >
                  과제 장소 큐레이터 로그인하기
                </button>
              </form>

              <div className="text-center font-bold">
                <button 
                  onClick={() => setView('signup')}
                  className="text-xs text-neutral-400 hover:text-emerald-500 transition-colors uppercase tracking-widest"
                >
                  신규 등록이 필요하신가요? <span className="text-emerald-500 underline underline-offset-4 header-font">무료 가입</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'signup' && (
          <motion.div
            key="signup"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="min-h-screen flex flex-col items-center justify-center p-6 bg-white dark:bg-neutral-950 transition-colors"
          >
            <div className="w-full max-w-sm space-y-8">
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-neutral-900 dark:text-white">학우 계정 생성</h2>
                <p className="text-neutral-400 dark:text-neutral-500 text-xs">학교 연동계정으로 실시간 좌석 예약 시뮬을 경험해보세요.</p>
              </div>

              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest ml-1">이름</label>
                  <input 
                    type="text" 
                    required
                    placeholder="홍길동"
                    className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#10B981] text-xs text-neutral-800 dark:text-neutral-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest ml-1">대학교메일</label>
                  <input 
                    type="email" 
                    required
                    placeholder="example@ewha.ac.kr"
                    className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#10B981] text-xs text-neutral-800 dark:text-neutral-100"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-neutral-400 uppercase tracking-widest ml-1">비밀번호</label>
                  <input 
                    type="password" 
                    required
                    placeholder="8자 이상 숫자 혼합"
                    className="w-full p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#10B981] text-xs text-neutral-800 dark:text-neutral-100"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full bg-[#10B981] hover:bg-[#059669] text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all mt-2"
                >
                  큐레이터 커뮤니티 가입
                </button>
              </form>

              <div className="text-center font-bold">
                <button 
                  onClick={() => setView('login')}
                  className="text-xs text-neutral-400 hover:text-emerald-500"
                >
                  기존 연동 계정이 있으신가요? <span className="text-emerald-500">로그인하기</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {view !== 'login' && view !== 'signup' && (
          <motion.div
            key="main-app"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col min-h-screen"
          >
            {/* Top Navigation Bar with Emerald/Minimal Styling */}
            <nav className="fixed top-0 left-0 right-0 z-40 p-4 md:p-5">
              <div className="max-w-4xl mx-auto bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-3xl border border-neutral-100 dark:border-neutral-800 p-2 shadow-md flex items-center justify-between transition-colors">
                <div className="flex bg-neutral-100 dark:bg-neutral-950 p-1 rounded-2xl">
                  <button 
                    onClick={() => setView('map')}
                    className={`p-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${view === 'map' ? 'bg-white dark:bg-[#10B981] shadow-sm text-neutral-900 dark:text-white' : 'text-neutral-400 hover:text-neutral-600'}`}
                  >
                    <MapIcon size={12} /> Map Map
                  </button>
                  <button 
                    onClick={() => setView('list')}
                    className={`p-2 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer ${view === 'list' ? 'bg-white dark:bg-[#10B981] shadow-sm text-neutral-900 dark:text-white' : 'text-neutral-400 hover:text-neutral-600'}`}
                  >
                    <List size={12} /> List List
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className="p-2.5 bg-neutral-100 dark:bg-neutral-950 text-neutral-400 hover:text-emerald-500 rounded-xl transition-all cursor-pointer"
                  >
                    {darkMode ? <Sun size={14} /> : <Moon size={14} />}
                  </button>
                  <button 
                    onClick={() => setView('favorites')}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer ${view === 'favorites' ? 'bg-amber-500/10 text-amber-500' : 'bg-neutral-100 dark:bg-neutral-950 text-neutral-400'}`}
                  >
                    <Star size={14} fill={view === 'favorites' ? "currentColor" : "none"} />
                  </button>
                  <div className="w-px h-5 bg-neutral-200 dark:bg-neutral-800 mx-1" />
                  <button 
                    onClick={() => setView('ai')}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${view === 'ai' ? 'bg-emerald-500 text-white shadow-sm' : 'bg-neutral-100 dark:bg-neutral-950 text-neutral-400 hover:text-emerald-500'}`}
                  >
                    <Sparkles size={14} />
                    <span className="hidden md:inline text-[9px] font-black uppercase tracking-wider">AI 비서</span>
                  </button>
                  <button 
                    onClick={() => setView('feed')}
                    className={`p-2.5 rounded-xl transition-all cursor-pointer flex items-center gap-1 ${view === 'feed' ? 'bg-emerald-500 text-white' : 'bg-neutral-100 dark:bg-neutral-950 text-neutral-400 hover:text-emerald-500'}`}
                  >
                    <Users size={14} />
                    <span className="hidden md:inline text-[9px] font-black uppercase tracking-wider">메이트</span>
                  </button>
                </div>
              </div>
            </nav>

            <main className="pt-24 pb-20 px-4 max-w-4xl mx-auto w-full min-h-screen flex-1">
              <AnimatePresence mode="wait">
                
                {/* 1. HOME / MAP / SEARCH view */}
                {view === 'map' && (
                  <motion.div
                    key="map-view"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-6"
                  >
                    {/* Startup Hello & Stat bento cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Welcome message */}
                      <div className="md:col-span-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-6 text-white space-y-2 shadow-sm relative overflow-hidden">
                        <div className="absolute -right-12 -bottom-12 w-44 h-44 rounded-full bg-white/10 blur-2xl" />
                        <h2 className="text-xl md:text-2xl font-black tracking-tight leading-tight">어떤 작업 환경을 원하시나요?</h2>
                        <p className="text-xs text-white/80 max-w-md font-medium leading-normal">
                          이대-신촌 카공족을 위해 실시간 콘센트(Outlet Finder)와 시간대 혼잡도, 집중 온도를 인공지능 기반 분석으로 알려드립니다.
                        </p>
                        <div className="flex items-center gap-2 pt-2 text-[10px] bg-white/10 px-3 py-1 rounded-full w-fit">
                          <CheckCircle size={10} className="text-emerald-200" /> 실시간 분석 가동 중 (신촌권 8개 주요 카페 완비)
                        </div>
                      </div>

                      {/* Productivity stat card */}
                      <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-5 flex flex-col justify-between shadow-sm relative overflow-hidden">
                        <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">오늘의 신촌권 상태</span>
                        <div>
                          <div className="flex items-baseline gap-1 mt-2">
                            <span className="text-3xl font-black text-emerald-500">65%</span>
                            <span className="text-xs text-neutral-400 font-bold">오전 적합</span>
                          </div>
                          <p className="text-[10px] text-neutral-400 leading-normal mt-1">현재 학우들의 작업 이동 혼잡도는 보통 수준입니다.</p>
                        </div>
                      </div>
                    </div>

                    {/* Quick Search and Match filter */}
                    <div className="relative flex flex-col md:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="가게명이나 도로명으로 검색하기 (예: 에이바우트, 이화여대길)..."
                          className="w-full text-xs p-4 pl-12 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm text-neutral-800 dark:text-neutral-100"
                        />
                      </div>
                      <button
                        onClick={() => setFilterDrawerOpen(!filterDrawerOpen)}
                        className={`p-4 rounded-2xl text-xs font-bold border flex items-center justify-center gap-1.5 cursor-pointer shadow-sm transition-all
                          ${filterDrawerOpen 
                            ? 'bg-emerald-500 text-white border-emerald-500' 
                            : 'bg-white dark:bg-neutral-900 border-neutral-100 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'}`}
                      >
                        <Filter size={14} /> 정밀 스마트 필터 {Object.values(filters).filter(v => v !== 'all' && v !== false && v !== 0).length > 0 && <span className="bg-emerald-500 text-white dark:bg-white dark:text-emerald-600 text-[8px] w-4 h-4 flex items-center justify-center rounded-full">!</span>}
                      </button>
                    </div>

                    {/* Expandable Advanced Smart Filters Drawer */}
                    {filterDrawerOpen && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-3xl p-5 shadow-inner space-y-4"
                      >
                        <h4 className="text-xs font-black text-neutral-400 uppercase tracking-widest">Startup Smart Filters (상세 세부 지표설정)</h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                          {/* Noise level selection */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-neutral-400 block">소음 선호 수준</label>
                            <div className="flex bg-neutral-50 dark:bg-neutral-950 p-1 rounded-xl gap-1">
                              {(['all', 'low', 'medium'] as const).map(l => (
                                <button
                                  key={l}
                                  type="button"
                                  onClick={() => setFilters(f => ({ ...f, noiseLevel: l }))}
                                  className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${filters.noiseLevel === l ? 'bg-white dark:bg-neutral-800 shadow-sm text-emerald-500' : 'text-neutral-400 hover:text-neutral-600'}`}
                                >
                                  {l === 'all' ? '전체' : l === 'low' ? '고요' : '보통'}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Minimum Study Score slider */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-neutral-400 block justify-between flex">
                              <span>최저 몰입 점수 (Score)</span>
                              <span className="text-emerald-500 font-extrabold">{filters.minStudyScore}점 이상</span>
                            </label>
                            <input 
                              type="range" 
                              min="0" 
                              max="95" 
                              value={filters.minStudyScore} 
                              onChange={(e) => setFilters(f => ({ ...f, minStudyScore: parseInt(e.target.value) }))}
                              className="w-full accent-emerald-500 cursor-pointer h-1 rounded"
                            />
                          </div>

                          {/* Special atmosphere classifications */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-neutral-400 block">AI 분류 공간 분위기</label>
                            <select
                              value={filters.atmosphere}
                              onChange={(e) => setFilters(f => ({ ...f, atmosphere: e.target.value as any }))}
                              className="w-full text-[11px] p-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-neutral-800 dark:text-neutral-100 font-medium"
                            >
                              <option value="all">전체 분위기 보기</option>
                              <option value="focus">Focus Zone (독서실형)</option>
                              <option value="quiet">Quiet Zone (잔잔함)</option>
                              <option value="work">Work Friendly (노트북작업)</option>
                              <option value="conversation">Co-Working (팀플추천)</option>
                              <option value="aesthetic">Aesthetic (인생샷감성)</option>
                            </select>
                          </div>

                          {/* 정렬 옵션 (Sort By) */}
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-neutral-400 block">정렬 기준 (Sort By)</label>
                            <select
                              value={sortBy}
                              onChange={(e) => setSortBy(e.target.value as any)}
                              className="w-full text-[11px] p-2 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-neutral-800 dark:text-neutral-100 font-medium"
                            >
                              <option value="studyScore">몰입 추천 점수 (높은순)</option>
                              <option value="distance">남은 거리 기준 (가까운순)</option>
                              <option value="crowdLevel">실시간 혼잡도 (여유로운순)</option>
                            </select>
                          </div>
                        </div>

                        {/* Boolean checkboxes styling */}
                        <div className="flex flex-wrap gap-2 pt-2 border-t border-neutral-50 dark:border-neutral-800/60">
                          <button
                            onClick={() => setFilters(f => ({ ...f, hasOutlet: !f.hasOutlet }))}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1 cursor-pointer
                              ${filters.hasOutlet ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-neutral-100 dark:border-neutral-800'}`}
                          >
                            <Battery size={11} /> 전원 콘센트 완비
                          </button>
                          <button
                            onClick={() => setFilters(f => ({ ...f, has24Hours: !f.has24Hours }))}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1 cursor-pointer
                              ${filters.has24Hours ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-neutral-100 dark:border-neutral-800'}`}
                          >
                            <Clock size={11} /> 24시간 영업
                          </button>
                          <button
                            onClick={() => setFilters(f => ({ ...f, hasWindowSeats: !f.hasWindowSeats }))}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1 cursor-pointer
                              ${filters.hasWindowSeats ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-neutral-100 dark:border-neutral-800'}`}
                          >
                            창가 전망 확보
                          </button>
                          <button
                            onClick={() => setFilters(f => ({ ...f, hasLargeTables: !f.hasLargeTables }))}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1 cursor-pointer
                              ${filters.hasLargeTables ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-neutral-100 dark:border-neutral-800'}`}
                          >
                            대형 테이블 완비
                          </button>
                          <button
                            onClick={() => setFilters(f => ({ ...f, wifiQuality: f.wifiQuality === 'excellent' ? 'all' : 'excellent' }))}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border transition-all flex items-center gap-1 cursor-pointer
                              ${filters.wifiQuality === 'excellent' ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-neutral-50 dark:bg-neutral-950 text-neutral-500 border-neutral-100 dark:border-neutral-800'}`}
                          >
                            <Wifi size={11} /> 초고속 5G급 와이파이
                          </button>
                        </div>
                        
                        <div className="flex justify-between items-center text-[10px] text-neutral-400 pt-2 border-t border-neutral-100 dark:border-neutral-800/40">
                          <p>설정한 필터에 매칭된 카페: {filteredCafes.length}개</p>
                          <button 
                            onClick={() => {
                              setFilters({
                                noiseLevel: 'all',
                                hasOutlet: false,
                                stayFriendly: false,
                                has24Hours: false,
                                hasWindowSeats: false,
                                hasLargeTables: false,
                                wifiQuality: 'all',
                                minStudyScore: 0,
                                atmosphere: 'all'
                              });
                              setSortBy('studyScore');
                            }}
                            className="text-emerald-500 underline font-semibold focus:outline-none"
                          >
                            필터 일괄 초기화
                          </button>
                        </div>
                      </motion.div>
                    )}

                    {/* 2. Personalized Recommendation Goal Selector Picker */}
                    <div className="space-y-3">
                      <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest ml-1">
                        Personalized Recommendations (나의 집중 목표 맞춤형 찾기)
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                        {[
                          { id: 'solo', label: '1인 몰입공부', icon: <Coffee size={13} /> },
                          { id: 'group', label: '팀 프로젝트', icon: <Users size={13} /> },
                          { id: 'laptop', label: '노트북 타이핑', icon: <Battery size={13} /> },
                          { id: 'reading', label: '독서 및 사유', icon: <Wind size={13} /> },
                          { id: 'exam', label: '시험 벼락치기', icon: <Zap size={13} /> }
                        ].map((g) => (
                          <button
                            key={g.id}
                            onClick={() => triggerGoalCuration(g.id as any)}
                            className={`p-3 rounded-2xl text-xs font-bold border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer
                              ${selectedGoal === g.id 
                                ? 'bg-[#10B981] text-white border-[#10B981] shadow-md shadow-emerald-500/10' 
                                : 'bg-white dark:bg-neutral-900 border-neutral-100 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'}`}
                          >
                            {g.icon}
                            {g.label}
                          </button>
                        ))}
                      </div>

                      {/* AI Goal Curation recommendation Result widget */}
                      <AnimatePresence mode="wait">
                        {recommendingGoal && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="bg-emerald-500/5 border border-[#10B981]/20 p-5 rounded-3xl text-center space-y-2"
                          >
                            <Sparkles className="mx-auto text-emerald-500 animate-spin" size={24} />
                            <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">학업 공간 연동 데이터베이스 AI 분석 중...</p>
                          </motion.div>
                        )}

                        {!recommendingGoal && matchedCafe && matchJustification && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 p-5 rounded-3xl space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="p-2 bg-[#10B981] text-white rounded-xl">
                                  <Sparkles size={14} />
                                </span>
                                <div>
                                  <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-widest block">AI 매칭 분석 결과</span>
                                  <h4 className="text-sm font-extrabold text-neutral-800 dark:text-white">추천 카페: {matchedCafe.name}</h4>
                                </div>
                              </div>
                              <span className="text-[10px] bg-emerald-500 text-white font-mono px-2 py-0.5 rounded-full font-black">
                                98% MATCH MATCH
                              </span>
                            </div>

                            <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-normal">
                              {matchJustification}
                            </p>

                            <div className="flex justify-end">
                              <button 
                                onClick={() => setSelectedCafe(matchedCafe)}
                                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 underline flex items-center gap-1"
                              >
                                해당 추천 카페 좌석 및 정보 열기 <ArrowRight size={12} />
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Google Map Section */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest ml-1">지도로 한눈에 공간찾기</h4>
                        <span className="text-[10px] text-neutral-400">정렬 기준: 이화캠퍼스 근거리</span>
                      </div>
                      <div className="relative aspect-video sm:aspect-[2.1/1] bg-[#E5E5E0] dark:bg-neutral-900 rounded-[30px] overflow-hidden border-4 border-white dark:border-neutral-900 shadow-sm">
                        <GoogleMapComponent 
                          cafes={filteredCafes} 
                          onSelectCafe={setSelectedCafe} 
                        />
                      </div>
                    </div>

                    {/* Cafe listings */}
                    <div className="space-y-4">
                      <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest ml-1">
                        위치 기반 추천 카페 리스트 ({filteredCafes.length})
                      </h4>
                      <div className="grid gap-3">
                        {filteredCafes.map(cafe => (
                          <CafeCard key={cafe.id} cafe={cafe} onClick={() => setSelectedCafe(cafe)} />
                        ))}
                        {filteredCafes.length === 0 && (
                          <div className="bg-white dark:bg-neutral-900 rounded-3xl py-12 text-center space-y-3 border border-neutral-100 dark:border-neutral-800">
                            <Info className="mx-auto text-neutral-300" size={36} />
                            <p className="text-xs text-neutral-400 font-bold">원하시는 필터 지표에 맞는 카페가 없습니다.</p>
                            <button 
                              onClick={() => setFilters({
                                noiseLevel: 'all',
                                hasOutlet: false,
                                stayFriendly: false,
                                has24Hours: false,
                                hasWindowSeats: false,
                                hasLargeTables: false,
                                wifiQuality: 'all',
                                minStudyScore: 0,
                                atmosphere: 'all'
                              })}
                              className="text-xs text-emerald-500 font-semibold underline focus:outline-none"
                            >
                              필터 초기화
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 2. LIST ONLY EXPLORER view */}
                {view === 'list' && (
                  <motion.div
                    key="list-view"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black text-neutral-900 dark:text-white">학업 공간 리스트 검색</h2>
                      <p className="text-neutral-400 text-xs">필터 및 검색어를 활용하여 맞춤 공간을 골라 집중력을 올려보세요.</p>
                    </div>

                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="이로움, 독수리 등 카페 이름을 입력하세요..."
                        className="w-full text-xs p-4 pl-12 bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
                      />
                    </div>

                    <div className="grid gap-3">
                      {filteredCafes.map(cafe => (
                        <CafeCard key={cafe.id} cafe={cafe} onClick={() => setSelectedCafe(cafe)} />
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* 3. SAVED / FAVORITES SPACER view */}
                {view === 'favorites' && (
                  <motion.div
                    key="fav-view"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    <div className="space-y-1">
                      <h2 className="text-2xl font-black text-neutral-900 dark:text-white">나의 저장된 스터디 공간</h2>
                      <p className="text-neutral-400 text-xs">방문 전 혼잡도를 먼저 확인하고 효율적으로 가보세요.</p>
                    </div>

                    <div className="grid gap-3">
                      {favoriteCafes.map(cafe => (
                        <CafeCard key={cafe.id} cafe={cafe} onClick={() => setSelectedCafe(cafe)} />
                      ))}
                      {favoriteCafes.length === 0 && (
                        <div className="py-24 text-center space-y-4 bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-100 dark:border-neutral-800">
                          <Star className="mx-auto text-amber-300" size={48} fill="currentColor" />
                          <div>
                            <p className="font-extrabold text-sm text-neutral-800 dark:text-neutral-200">저장된 아지트가 없습니다.</p>
                            <p className="text-xs text-neutral-400 mt-1">자주 방문하는 대학교 앞 카공 아지트를 하트로 고정해보세요.</p>
                          </div>
                          <button 
                            onClick={() => setView('map')} 
                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold text-xs shadow-sm cursor-pointer"
                          >
                            공간 발견하러 지도 가기
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* 4. AI CHAT specialized curate view */}
                {view === 'ai' && (
                  <motion.div
                    key="ai-view"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="h-[calc(100vh-14rem)] bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 p-5 rounded-3xl shadow-sm flex flex-col"
                  >
                    <div className="border-b border-neutral-100 dark:border-neutral-800 pb-3 mb-4 flex items-center gap-2">
                      <span className="p-2 bg-emerald-500 text-white rounded-xl shadow-md shadow-emerald-500/10">
                        <Sparkles size={16} />
                      </span>
                      <div>
                        <h3 className="font-black text-sm text-neutral-800 dark:text-neutral-100">이대-신촌 전문 카공 AI 비서</h3>
                        <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">실시간 전원포트 및 소음환경 정밀 분석</p>
                      </div>
                    </div>
                    
                    <div className="flex-1 overflow-hidden">
                      <AIChat availableCafes={cafes} />
                    </div>
                  </motion.div>
                )}

                {/* 5. USER FEED companion view */}
                {view === 'feed' && (
                  <motion.div
                    key="feed-view"
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <SocialFeed />
                  </motion.div>
                )}

              </AnimatePresence>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail View Full Modal Drawer Layer */}
      <AnimatePresence>
        {selectedCafe && (
          <DetailView 
            cafe={selectedCafe} 
            onBack={() => setSelectedCafe(null)}
            onToggleFavorite={toggleFavorite}
            onUpdateStatus={updateCafeStatus}
            onShow3D={() => setShow3D(true)}
            isFavorite={favorites.includes(selectedCafe.id)}
            onAddNewReview={handleAddNewReview}
          />
        )}
      </AnimatePresence>

      {/* 3D view Frame Layer */}
      <AnimatePresence>
        {show3D && selectedCafe && (
          <React.Suspense fallback={
            <div className="fixed inset-0 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md z-[60] flex items-center justify-center">
              <div className="text-center space-y-4">
                <Coffee className="mx-auto text-emerald-500 animate-bounce" size={40} />
                <h3 className="font-extrabold text-sm text-neutral-800 dark:text-neutral-200">3D 공간 모델링 불러오는 중</h3>
                <p className="text-[10px] text-neutral-400">잠시만 기다려 주세요...</p>
              </div>
            </div>
          }>
            <Cafe3DView 
              cafe={selectedCafe} 
              onBack={() => setShow3D(false)} 
            />
          </React.Suspense>
        )}
      </AnimatePresence>

      {/* Bottom Nav padding help */}
      <div className="h-10" />
    </div>
  );
}

// --- Companion Student Feed Module ---
const SocialFeed = () => {
  const [mates, setMates] = useState<StudyMate[]>(MOCK_STUDY_MATES);
  const [mateInput, setMateInput] = useState('');
  const [myActivityCafe, setMyActivityCafe] = useState('에이바우트커피 이대');

  const handlePostMate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mateInput.trim()) return;

    const newMate: StudyMate = {
      id: `mate-${Date.now()}`,
      userName: '정석캠퍼스 학우',
      cafeName: myActivityCafe,
      statusMessage: mateInput.trim(),
      timestamp: '방금 전'
    };

    setMates([newMate, ...mates]);
    setMateInput('');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-black text-neutral-900 dark:text-white">스터디 메이트 동료들</h2>
        <p className="text-neutral-400 text-xs">지금 주변 대학교 앞 카페에서 어떤 학우가 함께 몰입하고 있을까요?</p>
      </div>

      {/* My simple status share widget */}
      <form onSubmit={handlePostMate} className="bg-white dark:bg-neutral-900 p-5 rounded-3xl border border-neutral-100 dark:border-neutral-800 space-y-4 shadow-sm">
        <h4 className="text-xs font-black text-neutral-400 dark:text-neutral-500 uppercase tracking-widest block">나의 카공 상태 소문내기</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1">
            <span className="text-[9px] text-neutral-400 uppercase tracking-wide">현재 위치 카페</span>
            <select 
              value={myActivityCafe} 
              onChange={(e) => setMyActivityCafe(e.target.value)}
              className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl max-w-full focus:outline-none"
            >
              <option value="에이바우트커피 이대">에이바우트커피 이화여대점</option>
              <option value="독수리다방 신촌">독수리다방</option>
              <option value="커피빈 이화여대">커피빈 이대점</option>
              <option value="스타벅스 이대R">스타벅스 이대R점</option>
              <option value="투썸플레이스 신촌역">투썸플레이스 신촌역점</option>
            </select>
          </div>
          <div className="space-y-1">
            <span className="text-[9px] text-neutral-400 uppercase tracking-wide">오늘의 작업/집중 목표코멘트</span>
            <input 
              type="text" 
              required
              value={mateInput}
              onChange={(e) => setMateInput(e.target.value)}
              placeholder="예: 3층에서 AI 프로토타입 작성 중입니다! 👋" 
              className="w-full p-2.5 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-emerald-500 text-xs"
            />
          </div>
        </div>
        <button 
          type="submit"
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-3.5 rounded-2xl font-bold text-xs"
        >
          현장 스터디 현황 등록하기
        </button>
      </form>

      <div className="grid gap-3">
        {mates.map((mate: StudyMate) => (
          <motion.div 
            key={mate.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-neutral-900 rounded-3xl p-5 border border-neutral-100 dark:border-neutral-800 shadow-sm flex gap-4 items-start"
          >
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-400 to-teal-500 text-white rounded-2xl flex items-center justify-center font-bold text-sm shrink-0">
              {mate.userName[0]}
            </div>
            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2 justify-between flex-wrap">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-extrabold text-xs text-neutral-800 dark:text-neutral-100">{mate.userName}</span>
                  <span className="text-[8px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-black uppercase">
                    {mate.cafeName}
                  </span>
                </div>
                <span className="text-[9px] text-neutral-400 font-medium">{mate.timestamp}</span>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed font-serif italic pt-1">
                "{mate.statusMessage}"
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- AIChat Curate chatbot helper ---
const AIChat = ({ availableCafes }: { availableCafes: Cafe[] }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'ai', text: string }[]>([
    { role: 'ai', text: '안녕하세요! 이대-신촌 지역의 최상급 집중 공간을 매칭해 드리는 인공지능 공간 비서입니다. 콘센트 개수, 와이파이 품질 등 가시는 조건에 맞춰 분석 답변을 드립니다! 어떤 카페를 알아볼까요?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (customQuery?: string) => {
    const activeQuery = customQuery || input;
    if (!activeQuery.trim() || loading) return;
    
    setMessages(prev => [...prev, { role: 'user', text: activeQuery }]);
    setInput('');
    setLoading(true);

    const recommendation = await getCafeRecommendation(activeQuery, availableCafes);
    setMessages(prev => [...prev, { role: 'ai', text: recommendation }]);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Quick query tags help */}
      <div className="flex gap-1.5 overflow-x-auto pb-1.5 no-scrollbar shrink-0 select-none">
        {[
          '콘센트 개수 많은 곳',
          '현재 가장 한산한 곳',
          '스타벅스 혼잡도 어때?',
          '시험공부 벼락치기 카페 추천'
        ].map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => handleSend(tag)}
            className="shrink-0 text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 hover:text-emerald-500 text-neutral-500 px-3 py-1.5 rounded-full border border-neutral-200/40 dark:border-neutral-700/60 transition-all cursor-pointer"
          >
            #{tag}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-3.5 overflow-y-auto pr-1 no-scrollbar text-xs leading-relaxed">
        {messages.map((m, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] p-4 rounded-2xl leading-normal text-xs font-semibold
              ${m.role === 'user' 
                ? 'bg-neutral-900 text-white dark:bg-[#10B981] shadow-sm' 
                : 'bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 text-neutral-700 dark:text-neutral-100'
              }`}
            >
              {m.text}
            </div>
          </motion.div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 px-4 py-3.5 rounded-2xl flex gap-1 items-center">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.15s]" />
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.3s]" />
            </div>
          </div>
        )}
      </div>

      <div className="relative mt-auto shrink-0 pt-2 border-t border-neutral-100 dark:border-neutral-800/60">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="오늘 어떤 집중 공간을 찾으시나요? 질의해주세요..."
          className="w-full text-xs p-4 pl-5 pr-14 bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:text-white"
        />
        <button 
          onClick={() => handleSend()}
          disabled={loading}
          className="absolute right-2 top-[55%] -translate-y-1/2 p-2.5 bg-neutral-900 dark:bg-[#10B981] text-white rounded-xl hover:scale-105 active:scale-95 transition-all text-xs font-bold cursor-pointer"
        >
          <Send size={14} />
        </button>
      </div>
    </div>
  );
};
