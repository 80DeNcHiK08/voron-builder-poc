import { createFileRoute } from '@tanstack/react-router'
import { Canvas } from '@react-three/fiber'

export const Route = createFileRoute('/viewer')({
  component: Viewer,
})

function Viewer() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">3D viewer</h1>
      <p className="text-sm text-slate-600">
        A placeholder cube to prove the WebGL stack. Real models come from the CAD pipeline.
      </p>
      <div className="h-96 rounded border border-slate-200 bg-white" data-testid="viewer">
        <Canvas camera={{ position: [2, 2, 3] }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[3, 5, 2]} />
          <mesh rotation={[0.4, 0.6, 0]}>
            <boxGeometry />
            <meshStandardMaterial color="#c2410c" />
          </mesh>
        </Canvas>
      </div>
    </section>
  )
}
