let selectedObject = null; // for pointer hover
let raycaster, pointer;
let objectWorldPos = new THREE.Vector3();
let clickedObject = null; // for clicked object
let look = defaultTarget.clone(); // current camera target position
let zoomed = false;

const dict = {
    'poster': 'poster-popup',
    'screen_1': 'monitor-popup',
    'shrimpbowl': 'shrimpbowl-popup',
    'blender_cube': 'blender-popup',
    'cat': 'cat-popup',
    'books_1': 'book-popup',
    'books_2': 'book-popup',
    'books_3': 'book-popup',
    'books_4': 'book-popup',
    'books_5': 'book-popup',
    'book': 'book-popup',
    // 'crochet_basket': 'crochet-popup'

}

/* https://github.com/mrdoob/three.js/blob/master/examples/webgl_geometry_terrain_raycast.html*/
function objectHover(event) {
    if (!gltf) return; // model not loaded yet

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const intersects = raycaster.intersectObject(gltf.scene, true);

    if (intersects.length > 0) {
        console.log('Pointer is over the model', intersects[0].object.name);
        selectedObject = intersects[0].object;
    } else {
        console.log('Pointer is not over the model');
        selectedObject = null;
    }
}
window.addEventListener('pointermove', objectHover, false)

function clickObject(event) {
     console.log('click target:', event.target.tagName, event.target.className || event.target.id,
                '| selectedObject:', selectedObject?.name);
    if (event.target.closest('.popup, #backButton')) return; 
    if (selectedObject) { // object can't be null
        if (selectedObject.name in dict && !zoomed && !intro) {
            clickedObject = selectedObject;
            // objectWorldPos.copy(objPositions[clickedObject.name]);
            clickedObject.getWorldPosition(objectWorldPos);

            let zoomcam = new THREE.Vector3(); // camera position on zoom
            let lookTarget = new THREE.Vector3(); // target zoom camera angles to
            switch (clickedObject.name) { // not elegant + quite redundant but works for now 
                case 'poster':
                    zoomcam.set(objectWorldPos.x+0.5, objectWorldPos.y + 0.1, objectWorldPos.z + 1);
                    lookTarget.set(objectWorldPos.x + 0.5, objectWorldPos.y+0.1, objectWorldPos.z);
                    zoomIn(zoomcam, lookTarget);
                    break;
                case 'screen_1':
                    zoomcam.set(objectWorldPos.x+0, objectWorldPos.y + 0.1, objectWorldPos.z + 0.7);
                    lookTarget.set(objectWorldPos.x+0, objectWorldPos.y+0.1, objectWorldPos.z);
                    zoomIn(zoomcam, lookTarget);
                    break;
                case 'shrimpbowl':
                    zoomcam.set(objectWorldPos.x+0.3, objectWorldPos.y + 0.4, objectWorldPos.z + 0.6);
                    lookTarget.set(objectWorldPos.x+0.3, objectWorldPos.y+0.3, objectWorldPos.z);
                    zoomIn(zoomcam, lookTarget);
                    break;
                case 'blender_cube':
                    zoomcam.set(objectWorldPos.x-0.3, objectWorldPos.y+0.4, objectWorldPos.z + 0.7);
                    lookTarget.set(objectWorldPos.x-0.3, objectWorldPos.y+0.3, objectWorldPos.z);
                    zoomIn(zoomcam, lookTarget);
                    break;
                case 'cat':
                    zoomcam.set(objectWorldPos.x+0.5, objectWorldPos.y + 0.1, objectWorldPos.z + 1);
                    lookTarget.set(objectWorldPos.x+0.5, objectWorldPos.y, objectWorldPos.z);
                    zoomIn(zoomcam, lookTarget);
                    break;
                case 'books_1':
                case 'books_2':
                case 'books_3':
                case 'books_4':
                case 'books_5':
                case 'book':
                    // zoomcam.set(objectWorldPos.x, objectWorldPos.y + 0.1, objectWorldPos.z + 1);
                    // lookTarget.set(objectWorldPos.x, objectWorldPos.y, objectWorldPos.z);
                    // zoomIn(zoomcam, lookTarget);
                    // playOnce('bookAction');
                    // playReverse('bookAction');
                    break;
            }
            console.log('clicked object:', selectedObject.name);
        }
        return;
    }
}
window.addEventListener('click', clickObject, false);

// zooms in to camera position, then angles correctly 
function zoomIn(cameraPos, lookatPos) {
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(look);

    gsap.to(camera.position, {
        x: cameraPos.x, y: cameraPos.y, z: cameraPos.z,
        duration: 2, 
        ease: 'power2.inOut'
    });
        gsap.to(look, {
        x: lookatPos.x, y: lookatPos.y, z: lookatPos.z,
        duration: 2,
        ease: 'power2.inOut',
        onUpdate: () => camera.lookAt(look)
    });
    handlePopup(clickedObject.name);
    zoomed = true;
    console.log('zoomed', look);
}

// always zooms out to default position
async function zoomOut() {
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(look);

    gsap.to(camera.position, {
     x: defaultCameraPos.x, y: defaultCameraPos.y, z: defaultCameraPos.z,
      duration: 2,
      ease: 'power2.inOut'
    });
    gsap.to(look, {
        x: defaultTarget.x, y: defaultTarget.y, z: defaultTarget.z,
        duration: 2,
        ease: 'power2.inOut',
        onUpdate: () => camera.lookAt(look),
    });

    // https://netizenorg.github.io/netnet-standard-library/docs/#dom/getAll
    nn.getAll('.popup').forEach(async popup => {
        popup.css('opacity', 0);
        await nn.sleep(1000);
        popup.css('display', 'none');
    })

    nn.get('#backButton').css('opacity', 0);
    await nn.sleep(1000);
    nn.get('#backButton').css('display', 'none');
    
    // alert('thie function ran');
    //console.log('zoomout camera at: ', camera.position);
    zoomed = false;
    console.log('zoomed out look: ', look);
  }

function goBack(event) {
    if (event.key === 'Escape') {
        zoomOut();
    }
}
window.addEventListener('keydown', goBack, false);

async function handlePopup(objectName) {
    if (objectName in dict) {
        nn.get('#' + dict[objectName]).css('display', 'block');
        await nn.sleep(10);
        nn.get('#' + dict[objectName]).css('opacity', 1);
        nn.get('#' + dict[objectName]).css('pointer-events', 'auto');
        console.log("popup handled: ", objectName);
    } else {
        console.log("popup not handled for ", objectName);
    }   
    nn.get('#backButton').css('display', 'block');
    await nn.sleep(10);
    nn.get('#backButton').css('opacity', 1);
}