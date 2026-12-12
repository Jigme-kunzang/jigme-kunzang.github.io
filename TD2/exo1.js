import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

var scene = new THREE.Scene();
var aspect = window.innerWidth / window.innerHeight;
var camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);

var light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(2, 3, 5);

var renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

var loader = new THREE.TextureLoader();
var texture = await loader.loadAsync("textures/flower.jpg");

var geometry = new THREE.BoxGeometry(1, 1, 1);
var material = new THREE.MeshBasicMaterial({ map: texture });
var cube = new THREE.Mesh(geometry, material);
cube.position.y = 1.8;

var gltfLoader = new GLTFLoader();
var gltf = await gltfLoader.loadAsync("models/steampunk_camera.glb");
var model = gltf.scene;
model.position.y = -1.2;

const rad = THREE.MathUtils.degToRad;

let capteurActif = false;

window.addEventListener("deviceorientation", (event) => {
    if (event.alpha === null) return;
    capteurActif = true;
    cube.rotation.order = "ZXY";
    cube.rotation.x = rad(event.beta);
    cube.rotation.y = rad(event.gamma);
    cube.rotation.z = rad(event.alpha);
});

scene.add(cube);
scene.add(model);
scene.add(light);
camera.position.z = 5;

function animate() {
    if (!capteurActif) {
        cube.rotation.x += 0.01;
        cube.rotation.y += 0.01;
    }
    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);
