import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { setupStoryLighting, prepareStoryModel } from '../lighting.js';

// MindAR and Three.js
const THREE = window.MINDAR.IMAGE.THREE;
const MindARThree = window.MINDAR.IMAGE.MindARThree;

// Load config.js from the main folder
await import("../config.js");

const CONFIG = window.NUNUK_CONFIG;

// Story pages
const STORY_PAGES = CONFIG.pages.map(page => ({
    index: page.page - 1,
    model: "../" + page.model,
    scale: page.scale,
    position: page.position,
    content: page.content
}));

// State
let currentLanguage = "en";
let activePageIndex = null;

const audioPlayer = new Audio();
const loadedModels = [];

let mindar;
let renderer;
let scene;
let camera;

const clock = new THREE.Clock();

// Rotation and zoom
const pointers = new Map();

const dragState = {
    dragging: false,
    lastX: 0,
    lastY: 0
};

const pinchState = {
    active: false,
    startDist: 0,
    startScale: 1
};

const ROTATE_SPEED = 0.006;
const MAX_PITCH = Math.PI / 3;
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 2.5;

// HTML elements
const uiBottom = document.getElementById("ui-bottom");
const scanHint = document.getElementById("scan-hint");
const pageTitleEl = document.getElementById("page-title");
const storyTextEl = document.getElementById("story-subtitle");
const replayBtn = document.getElementById("replay-btn");
const langButtons = document.querySelectorAll(".lang-btn");

// Audio folders
const LANG_FOLDER = {
    en: "en",
    ms: "bm",
    ds: "ds"
};

const LANG_SUFFIX = {
    en: "BI",
    ms: "BM",
    ds: "BD"
};

// Build audio path
function buildAudioSrc(index) {

    const pageNumber = index + 1;

    const folder = LANG_FOLDER[currentLanguage];
    const suffix = LANG_SUFFIX[currentLanguage];

    return `../assets/audio/${folder}/MS${pageNumber}-${suffix}.mp3`;
}

// Update story and audio
function updateUIAndAudio(index, autoPlay = true) {

    const pageData = STORY_PAGES[index];

    if (!pageData || !storyTextEl) return;

    const localized = pageData.content[currentLanguage];

    pageTitleEl.textContent = localized.title;
    storyTextEl.textContent = localized.text;

    audioPlayer.pause();

    audioPlayer.src = buildAudioSrc(index);

    console.log("Audio path:", audioPlayer.src);

    if (autoPlay) {

        audioPlayer.play().catch(error => {

            console.warn("Press Replay to play audio:", error);

        });

    }

}

// Play model animations
function playAllClips(modelItem) {

    modelItem.clips.forEach(clip => {

        modelItem.mixer.clipAction(clip).reset().play();

    });

}

// When page is detected
function onPageDetected(modelItem, index) {

    activePageIndex = index;

    scanHint.style.display = "none";
    uiBottom.style.display = "block";

    updateUIAndAudio(index, true);

    // Hide other models
    loadedModels.forEach(item => {

        item.model.visible = false;

        if (item.mixer) {

            item.mixer.stopAllAction();

        }

    });

    // Display current model
    modelItem.model.visible = true;

    modelItem.rotationGroup.rotation.set(0, 0, 0);

    modelItem.rotationGroup.scale.setScalar(1);

    playAllClips(modelItem);

    console.log("Page detected:", index + 1);

}

// When page is lost
function onPageLost(modelItem, index) {

    console.log("Page lost:", index + 1);

    if (activePageIndex === index) {

        activePageIndex = null;

        uiBottom.style.display = "none";
        scanHint.style.display = "block";

        audioPlayer.pause();
        audioPlayer.currentTime = 0;

    }

    modelItem.model.visible = false;

    if (modelItem.mixer) {

        modelItem.mixer.stopAllAction();

    }

}

// Get visible model
function getActiveModelItem() {

    return loadedModels.find(item => item.model.visible) || null;

}

// Calculate distance between fingers
function pointerDistance() {

    const pts = [...pointers.values()];

    return Math.hypot(

        pts[0].x - pts[1].x,

        pts[0].y - pts[1].y

    );

}

// Drag and zoom controls
function setupDragControls() {

    const container =
        document.querySelector("#ar-container") ||
        renderer.domElement;

    container.style.touchAction = "none";

    const isUiTap = event =>

        event.target.closest &&
        event.target.closest(
            ".lang-btn, #replay-btn, #ui-top, #ui-bottom"
        );

    // Pointer down
    container.addEventListener("pointerdown", event => {

        if (isUiTap(event)) return;

        const item = getActiveModelItem();

        if (!item) return;

        pointers.set(event.pointerId, {

            x: event.clientX,

            y: event.clientY

        });

        try {

            container.setPointerCapture(event.pointerId);

        } catch (_) {}

        if (pointers.size === 1) {

            dragState.dragging = true;

            dragState.lastX = event.clientX;

            dragState.lastY = event.clientY;

        } else if (pointers.size === 2) {

            dragState.dragging = false;

            pinchState.active = true;

            pinchState.startDist = pointerDistance();

            pinchState.startScale =
                item.rotationGroup.scale.x || 1;

        }

    });

    // Pointer move
    container.addEventListener("pointermove", event => {

        if (!pointers.has(event.pointerId)) return;

        pointers.set(event.pointerId, {

            x: event.clientX,

            y: event.clientY

        });

        const item = getActiveModelItem();

        if (!item) return;

        const group = item.rotationGroup;

        // Pinch zoom
        if (pointers.size === 2 && pinchState.active) {

            const newDist = pointerDistance();

            if (pinchState.startDist > 0) {

                let scale =
                    pinchState.startScale *
                    (newDist / pinchState.startDist);

                scale = Math.max(
                    ZOOM_MIN,
                    Math.min(ZOOM_MAX, scale)
                );

                group.scale.setScalar(scale);

            }

            return;

        }

        // Drag rotation
        if (pointers.size === 1 && dragState.dragging) {

            const dx = event.clientX - dragState.lastX;

            const dy = event.clientY - dragState.lastY;

            dragState.lastX = event.clientX;

            dragState.lastY = event.clientY;

            group.rotation.y += dx * ROTATE_SPEED;

            group.rotation.x += dy * ROTATE_SPEED;

            group.rotation.x = Math.max(

                -MAX_PITCH,

                Math.min(MAX_PITCH, group.rotation.x)

            );

        }

    });

    // Mouse wheel zoom
    container.addEventListener("wheel", event => {

        event.preventDefault();

        const item = getActiveModelItem();

        if (!item) return;

        const group = item.rotationGroup;

        let scale =
            group.scale.x *
            (event.deltaY < 0 ? 1.1 : 0.9);

        scale = Math.max(

            ZOOM_MIN,

            Math.min(ZOOM_MAX, scale)

        );

        group.scale.setScalar(scale);

    }, { passive: false });

    // End touch
    const endTouch = event => {

        pointers.delete(event.pointerId);

        if (pointers.size < 2) {

            pinchState.active = false;

        }

        if (pointers.size === 0) {

            dragState.dragging = false;

        } else {

            const remaining = [...pointers.values()][0];

            dragState.lastX = remaining.x;

            dragState.lastY = remaining.y;

            dragState.dragging = true;

        }

    };

    container.addEventListener("pointerup", endTouch);

    container.addEventListener("pointercancel", endTouch);

    container.addEventListener("pointerleave", endTouch);

}

// Language buttons
langButtons.forEach(button => {

    button.addEventListener("click", () => {

        langButtons.forEach(btn => {

            btn.classList.remove("active");

        });

        button.classList.add("active");

        currentLanguage = button.getAttribute("data-lang");

        if (activePageIndex !== null) {

            updateUIAndAudio(activePageIndex, true);

        }

    });

});

// Replay audio
if (replayBtn) {

    replayBtn.addEventListener("click", () => {

        if (activePageIndex !== null) {

            audioPlayer.currentTime = 0;

            audioPlayer.play().catch(console.warn);

        }

    });

}

// Start AR
async function startAR() {

    try {

        mindar = new MindARThree({

            container: document.querySelector("#ar-container"),

            imageTargetSrc: "../assets/targets/target1.mind",

            maxTrack: 1

        });

        scene = mindar.scene;

        camera = mindar.camera;

        renderer = mindar.renderer;

        const lighting = setupStoryLighting(THREE, renderer, scene, 'ar');

        // DRACO loader
        const dracoLoader = new DRACOLoader();

        dracoLoader.setDecoderPath(

            "../libs/three.js-r132/examples/js/libs/draco/gltf/"

        );

        // GLTF loader
        const gltfLoader = new GLTFLoader();

        gltfLoader.setDRACOLoader(dracoLoader);

        // Load all 12 story pages
        STORY_PAGES.forEach(pageData => {

            const anchor = mindar.addAnchor(pageData.index);

            gltfLoader.load(

                pageData.model,

                gltf => {

                    const model = gltf.scene;
                    prepareStoryModel(model);

                    model.scale.setScalar(pageData.scale);

                    model.position.set(...pageData.position);

                    model.visible = false;

                    // Rotation group
                    const rotationGroup = new THREE.Group();

                    rotationGroup.add(model);

                    anchor.group.add(rotationGroup);

                    // Animation mixer
                    const mixer = new THREE.AnimationMixer(model);

                    const clips = gltf.animations || [];

                    if (clips.length > 0) {

                        console.log(

                            "Animations loaded:",

                            clips.length

                        );

                        clips.forEach(clip => {

                            const action = mixer.clipAction(clip);

                            action.loop = THREE.LoopRepeat;

                            action.timeScale = 0.6;

                        });

                    } else {

                        console.log(

                            "No animation:",

                            pageData.model

                        );

                    }

                    const modelItem = {

                        model,

                        anchor,

                        mixer,

                        clips,

                        rotationGroup

                    };

                    loadedModels.push(modelItem);

                    anchor.onTargetFound = () => {
                        lighting.setPage(pageData.index + 1);

                        onPageDetected(

                            modelItem,

                            pageData.index

                        );

                    };

                    anchor.onTargetLost = () => {

                        onPageLost(

                            modelItem,

                            pageData.index

                        );

                    };

                    console.log(

                        "Model loaded:",

                        pageData.model

                    );

                },

                undefined,

                error => {

                    console.error(

                        "Failed to load:",

                        pageData.model,

                        error

                    );

                }

            );

        });

        // Start camera
        await mindar.start();

        setupDragControls();

        // Animation loop
        renderer.setAnimationLoop(() => {

            const delta = clock.getDelta();

            loadedModels.forEach(item => {

                if (item.model.visible && item.mixer) {

                    item.mixer.update(delta);

                }

            });

            renderer.render(scene, camera);

        });

    } catch (error) {

        console.error("AR Error:", error);

        if (scanHint) {

            scanHint.textContent =
                "Failed to start AR. Allow camera permission.";

        }

    }

}

startAR();