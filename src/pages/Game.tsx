import GameScene from '@/components/game/GameScene';

export default function Index() {
  return (
    <div className="w-screen h-[100dvh] overflow-hidden" style={{ background: '#197f91' }}>
      <GameScene />
    </div>
  );
}
