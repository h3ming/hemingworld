let mixer;
const clock = new THREE.Clock();
const actions = {}; // animations

// loads animations and plays looping ones here; help from claude
function loadAnimations() {
    if (gltf.scene) {
        mixer = new THREE.AnimationMixer(gltf.scene);
        gltf.animations.forEach((clip) => {
            actions[clip.name] = mixer.clipAction(clip);
        });

    console.log('animations:', gltf.animations.map((c) => c.name));

    actions['idleCube']?.play();
    }
}

// helper function from claude
// play once and hold the last frame
async function playOnce(name) {
    const action = actions[name];
    if (!action) return;
    action.setLoop(THREE.LoopOnce);
    action.clampWhenFinished = true;
    action.timeScale = 1;
    action.reset().play();
    
}

// helper function from claude
function playReverse(name) {
    const action = actions[name];
    if (!action) return;
    action.setLoop(THREE.LoopOnce);
    action.clampWhenFinished = true;
    action.timeScale = -1;
    if (action.time === 0) action.time = action.getClip().duration; // started from the beginning
    action.paused = false;
    action.play();
}
