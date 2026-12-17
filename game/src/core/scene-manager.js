/** Named scenes. Only one is current. Each scene may implement enter, exit, update and render. */
export function createSceneManager() {
  const scenes = new Map();
  let current = null;
  let name = null;

  return {
    register(sceneName, scene) {
      scenes.set(sceneName, scene);
    },
    go(sceneName, params) {
      const next = scenes.get(sceneName);
      if (!next) throw new Error(`Unknown scene ${sceneName}`);
      current?.exit?.();
      current = next;
      name = sceneName;
      current.enter?.(params);
    },
    update(dt) {
      current?.update?.(dt);
    },
    render(alpha) {
      current?.render?.(alpha);
    },
    get name() {
      return name;
    },
  };
}
