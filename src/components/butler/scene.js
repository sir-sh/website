// The rig and its performance cues come from sir-sh/cli tools/butler.
import { Scene, OrthographicCamera, WebGLRenderer } from 'three';
import { butler } from './model';
import { acting } from './acting.mjs';

export function createScene(canvas) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) return null;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new OrthographicCamera(-5.4, 5.4, 4.5, -4.5, 0.1, 80);
  camera.position.z = 20;
  const animate = butler(scene);
  const control = acting();
  let mode = '';
  let nextOffer = 0.45;
  let gaze = 0;
  let failed = false;
  renderer.debug.onShaderError = () => { failed = true; };

  return {
    draw(time, width, phase, pointer, word) {
      if (failed || context.isContextLost()) return false;
      const w = Math.min(936, Math.round(width * Math.min(devicePixelRatio, 1.65)));
      if (canvas.width !== w) renderer.setSize(w, Math.round(w / 1.2), false);
      if (phase !== mode) {
        mode = phase;
        control.set(phase === 'result' ? 'idle' : phase, time);
        if (phase === 'result') control.present('board', time);
      }
      if (phase === 'idle' && time >= nextOffer) {
        control.present('split', time);
        nextOffer = time + 16;
      }
      if (word) control.word(time);
      const pose = control.pose(time, false);
      gaze += (pointer - gaze) * 0.13;
      if (phase === 'idle') {
        pose.yaw += gaze * 0.17 + 0.05 * Math.sin(time * 0.85);
        pose.dx += gaze * 0.41;
        pose.nod += 0.034 * Math.sin(time * 1.1);
      }
      animate(pose);
      renderer.render(scene, camera);
      return !failed && !context.isContextLost();
    },
    dispose() {
      scene.traverse(object => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      renderer.dispose();
    },
  };
}
