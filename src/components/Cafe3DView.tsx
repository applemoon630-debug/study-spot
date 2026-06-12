import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, Text } from '@react-three/drei';
import { Cafe } from '../types';
import { Coffee, ChevronLeft } from 'lucide-react';

const DeskModel = ({ color }: { color: string }) => (
  <group>
    {/* Table Top */}
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[4, 0.1, 2.5]} />
      <meshStandardMaterial color="#f3f4f6" />
    </mesh>
    {/* Table Legs */}
    <mesh position={[-1.8, -0.5, -1.1]}>
      <boxGeometry args={[0.05, 1, 0.05]} />
      <meshStandardMaterial color="#374151" />
    </mesh>
    <mesh position={[1.8, -0.5, -1.1]}>
      <boxGeometry args={[0.05, 1, 0.05]} />
      <meshStandardMaterial color="#374151" />
    </mesh>
    <mesh position={[-1.8, -0.5, 1.1]}>
      <boxGeometry args={[0.05, 1, 0.05]} />
      <meshStandardMaterial color="#374151" />
    </mesh>
    <mesh position={[1.8, -0.5, 1.1]}>
      <boxGeometry args={[0.05, 1, 0.05]} />
      <meshStandardMaterial color="#374151" />
    </mesh>

    {/* Laptop Representation */}
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <group position={[0, 0.1, 0]}>
        <mesh rotation={[-0.1, 0, 0]} position={[0, 0, -0.5]}>
          <boxGeometry args={[1.2, 0.05, 0.8]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>
        <mesh rotation={[Math.PI / 3, 0, 0]} position={[0, 0.4, -0.9]}>
          <boxGeometry args={[1.2, 0.05, 0.8]} />
          <meshStandardMaterial color="#000" />
        </mesh>
      </group>
    </Float>

    {/* Coffee Cup */}
    <mesh position={[1.2, 0.2, 0.5]}>
      <cylinderGeometry args={[0.15, 0.1, 0.3]} />
      <meshStandardMaterial color="#fff" />
    </mesh>
  </group>
);

export const Cafe3DView = ({ cafe, onBack }: { cafe: Cafe; onBack: () => void }) => {
  return (
    <div className="fixed inset-0 bg-white z-[60] flex flex-col">
      <div className="absolute top-6 left-6 z-10 flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-3 bg-black text-white rounded-2xl shadow-xl active:scale-95 transition-transform"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="bg-white/90 backdrop-blur-md px-5 py-2 rounded-2xl border border-gray-100 shadow-lg">
          <h2 className="font-bold text-lg">{cafe.name} - 3D 미리보기</h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">가상 공간 작업 구역 레이아웃</p>
        </div>
      </div>

      <div className="flex-1 bg-gradient-to-b from-gray-50 to-gray-200">
        <Canvas shadows dpr={[1, 2]}>
          <PerspectiveCamera makeDefault position={[5, 5, 5]} fov={50} />
          <OrbitControls 
            enablePan={false} 
            minDistance={4} 
            maxDistance={8} 
            autoRotate 
            autoRotateSpeed={0.5}
            makeDefault 
          />
          
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#4b5563" />

          <DeskModel color={cafe.status === 'available' ? '#22c55e' : '#f59e0b'} />

          <Text
            position={[0, 1.5, -2]}
            fontSize={0.4}
            color="#000"
            font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuGkyMZhrib2Bg-4.ttf"
          >
            {cafe.name}
          </Text>

          <ContactShadows position={[0, -0.5, 0]} opacity={0.4} scale={10} blur={2} far={4} color="#000" />
          <Environment preset="city" />
        </Canvas>
      </div>

      <div className="p-8 bg-white border-t border-gray-100 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">분위기 테마</p>
          <h3 className="text-xl font-bold">{cafe.noiseLevel === 'low' ? '고요한 숲' : '활기찬 도시'}</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-xs font-bold text-gray-400">조작 방법</p>
            <p className="text-xs font-medium text-gray-600">드래그로 회전 | 줌으로 확대</p>
          </div>
          <div className="w-12 h-12 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-200">
            <Coffee size={24} />
          </div>
        </div>
      </div>
    </div>
  );
};
