import * as THREE from 'three';

var scene = new THREE.Scene();
var aspect = window.innerWidth / window.innerHeight;
var camera = new THREE.PerspectiveCamera( 75, aspect, 0.1, 1000 );
var renderer = new THREE.WebGLRenderer();
renderer.setSize( window.innerWidth, window.innerHeight );
document.body.appendChild( renderer.domElement );

var loader = new THREE.TextureLoader();
var texture = await loader.loadAsync("textures/flower.jpg");

var geometry = new THREE.BoxGeometry( 1, 1, 1 );
var material = new THREE.MeshBasicMaterial({ map:texture });
var cube = new THREE.Mesh( geometry, material );

const rad = THREE.MathUtils.degToRad;

window.addEventListener("deviceorientation", (event) => {
    if (event.alpha === null) return;

    cube.rotation.order = 'ZXY';
    cube.rotation.x = rad(event.beta);
    cube.rotation.y = rad(event.gamma);
    cube.rotation.z = rad(event.alpha);
})

scene.add( cube );
camera.position.z = 5;

function animate() {
    renderer.render( scene, camera );
}

renderer.setAnimationLoop( animate );