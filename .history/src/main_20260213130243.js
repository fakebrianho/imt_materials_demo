import './style.css'
import * as THREE from 'three'
import { addDefaultMeshes, addStandardMeshes } from './addDefaultMeshes'
import { addLight } from './addLight'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'

const scene = new THREE.Scene()
//(FOV, ASPECT RATIO, NEAR, FAR)
const camera = new THREE.PerspectiveCamera(
	75,
	window.innerWidth / window.innerHeight,
	0.1,
	100,
)
const renderer = new THREE.WebGLRenderer({ antialias: true })

const meshes = {}
const lights = {}

init()
function init() {
	// we do all our setup stuff
	renderer.setSize(window.innerWidth, window.innerHeight)
	document.body.appendChild(renderer.domElement)
	camera.position.z = 5

	lights.default = addLight()
	scene.add(lights.default)

	const keyLight = new THREE.DirectionalLight(0xffffff, 2)
	keyLight.position.set(5, 5, 5)
	scene.add(keyLight)
	const keyHelper = new THREE.DirectionalLightHelper(keyLight, 5)
	scene.add(keyHelper)

	const rimLight = new THREE.PointLight(0xff77ff, 5, 20)
	rimLight.position.set(-3, 2, 7)
	scene.add(rimLight)
	const rimLightHelper = new THREE.PointLightHelper(rimLight, 0.6)
	scene.add(rimLightHelper)

	const fillLight = new THREE.PointLight(0xffffff, 1)
	fillLight.position.set(2, 2, 2)
	scene.add(fillLight)
	const geometry = new THREE.TorusKnotGeometry(1.2, 0.25, 256, 64)

	//here we populate our meshes container
	meshes.default = addDefaultMeshes()
	meshes.default.position.x = 2

	meshes.standard = addStandardMeshes()
	meshes.standard.position.x = -2

	const phongMaterial = new THREE.MeshPhongMaterial({
		color: 0x3d9cff,
		emissive: 0x050816,
		specular: 0xffffff,
		shininess: 120,
		reflectivity: 1,
		flatShading: false,
	})
	meshes.phong = new THREE.Mesh(geometry, phongMaterial)
	meshes.phong.position.x = 0

	//add meshes to our scene
	scene.add(meshes.default)
	scene.add(meshes.standard)
	scene.add(meshes.phong)

	resize()
	animate()
}
function resize() {
	window.addEventListener('resize', () => {
		renderer.setSize(window.innerWidth, window.innerHeight)
		camera.aspect = window.innerWidth / window.innerHeight
		camera.updateProjectionMatrix()
	})
}

function animate() {
	requestAnimationFrame(animate)
	renderer.render(scene, camera)
	Object.values(meshes).forEach((mesh) => {
		mesh.rotation.y += 0.01
	})
	meshes.default.rotation.x += 0.01
	meshes.standard.rotation.y += 0.01
}
