import * as THREE from "three";

var scene = new THREE.Scene();
var aspect = window.innerWidth / window.innerHeight;
var camera = new THREE.PerspectiveCamera(45, aspect, 10, 100000);

var light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(2, 3, 5);

var ambient = new THREE.AmbientLight(0xffffff, 0.3);

var renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

var loader = new THREE.TextureLoader();
var texture = await loader.loadAsync("textures/earth.jpg");
texture.colorSpace = THREE.SRGBColorSpace;

const DEG2RAD = Math.PI / 180;
const R_TERRE = 6378.1;

var geometry = new THREE.SphereGeometry(R_TERRE, 64, 32);
var material = new THREE.MeshPhongMaterial({ map: texture });
var sphere = new THREE.Mesh(geometry, material);

scene.add(sphere);
scene.add(light);
scene.add(ambient);
camera.position.set(0, 0, 20000);

function latLonToVector3(latitude, longitude, R = R_TERRE, h = 0) {
    const phi = latitude * DEG2RAD;
    const lambda = longitude * DEG2RAD;
    const r = R + h;
    return new THREE.Vector3(
        r * Math.cos(phi) * Math.cos(lambda),
        r * Math.sin(phi),
        -r * Math.cos(phi) * Math.sin(lambda),
    );
}

function animate() {
    sphere.rotation.y += 0.01;
    renderer.render(scene, camera);
}

renderer.setAnimationLoop(animate);
