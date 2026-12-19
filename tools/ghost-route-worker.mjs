/** One slice of the 1,008-mission ghost replay. Parent prints and writes the proof. */
import { parentPort, workerData } from 'node:worker_threads';
import { runGhostRoute } from '../game/src/levels/ghost-route-runner.js';

for (const spec of workerData.missions) {
  const result = runGhostRoute(spec.id, spec.hour, { wingId: spec.wing, nightId: spec.night });
  parentPort.postMessage({
    id: spec.id,
    wing: spec.wing,
    hour: spec.hour,
    night: spec.night,
    pass: result.pass,
    timeSec: result.timeSec,
    maxSuspicion: result.maxSuspicion,
    alerts: result.alerts,
    failReason: result.failReason,
    closestCall: result.closestCall,
    path: result.path,
    photos: result.photos,
    parSeconds: result.parSeconds,
  });
}
