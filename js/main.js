// ============ SETUP========================
let intro = true; // change back later

async function enterSite() {
    
    nn.get("#intro").css('opacity', 0);
    await nn.sleep(2000);
    nn.get("#intro").css('display', 'none');
    intro = false;
}



function setup() {
    createScene();
    loadModel();

    console.log('Scene setup complete');
    console.log('Camera at ', camera.position);
    console.log('Set up look: ', look);
}

function animate() {
    if (mixer) mixer.update(clock.getDelta()); 
    camera.lookAt(look.x, look.y, look.z);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}

  window.addEventListener('load', setup)
  window.addEventListener('load', animate)