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

const materialOrder = ['basic', 'phong', 'lambert', 'standard', 'physical']
const materialPositions = {
	basic: 0,
	phong: 10,
	lambert: 20,
	standard: 30,
	physical: 40,
}
let currentIndex = 0
let targetCameraX = 0

const controls = new OrbitControls(camera, renderer.domElement)

init()
function init() {
	// we do all our setup stuff
	renderer.setSize(window.innerWidth, window.innerHeight)
	document.body.appendChild(renderer.domElement)
	camera.position.z = 5

	const keyLight = new THREE.DirectionalLight(0xffffff, 2)
	keyLight.position.set(5, 5, 5)
	scene.add(keyLight)

	const rimLight = new THREE.PointLight(0xffffff, 5, 20)
	rimLight.position.set(-3, 2, 7)
	scene.add(rimLight)

	const fillLight = new THREE.PointLight(0xffffff, 1)
	fillLight.position.set(2, 2, 2)
	scene.add(fillLight)

	const geometry = new THREE.TorusKnotGeometry(1.2, 0.25, 256, 64)

	//here we populate our meshes container

	const basicMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 })
	meshes.basic = new THREE.Mesh(geometry, basicMaterial)

	const standardMaterial = new THREE.MeshStandardMaterial({
		color: 0xb873333,
		metalness: 1.0,
		roughness: 0.35,
		emissive: 0x0a0a0a,
		emissiveIntensity: 0.2,
	})
	meshes.standard = new THREE.Mesh(geometry, standardMaterial)
	meshes.standard.position.x = 30

	const phongMaterial = new THREE.MeshPhongMaterial({
		color: 0x3d9cff,
		emissive: 0x050816,
		specular: 0xffffff,
		shininess: 120,
		reflectivity: 1,
		flatShading: false,
	})
	meshes.phong = new THREE.Mesh(geometry, phongMaterial)
	meshes.phong.position.x = 10

	const lambertMaterial = new THREE.MeshLambertMaterial({
		color: 0x77aaff,
		emissive: 0x223355,
		emissiveIntensity: 0.3,
		flatShading: true,
	})
	meshes.lambert = new THREE.Mesh(geometry, lambertMaterial)
	meshes.lambert.position.x = 20

	const physicalMaterial = new THREE.MeshPhysicalMaterial({
		color: 0x66aaff,
		metalness: 0.0,
		roughness: 0.05,
		clearcoat: 1.0,
		clearcoatRoughness: 0.06,
		transmission: 1.0,
		ior: 1.5,
		thickness: 1.0,
		attenuationColor: 0x88ddff,
		attenuationDistance: 2.5,
		sheen: 1.0,
		sheenColor: 0xff66ff,
		sheenRoughness: 0.6,
		iridescence: 1.0,
		iridescenceIOR: 1.3,
		iridescenceThicknessRange: [100, 400],
	})
	meshes.physical = new THREE.Mesh(geometry, physicalMaterial)
	meshes.physical.position.x = 40

	//add meshes to our scene
	scene.add(meshes.basic)
	scene.add(meshes.standard)
	scene.add(meshes.phong)
	scene.add(meshes.lambert)
	scene.add(meshes.physical)

	// Nav buttons
	document.getElementById('prev-btn').addEventListener('click', () => {
		currentIndex =
			(currentIndex - 1 + materialOrder.length) % materialOrder.length
		targetCameraX = materialPositions[materialOrder[currentIndex]]
	})
	document.getElementById('next-btn').addEventListener('click', () => {
		currentIndex = (currentIndex + 1) % materialOrder.length
		targetCameraX = materialPositions[materialOrder[currentIndex]]
	})
	targetCameraX = materialPositions[materialOrder[currentIndex]]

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
	camera.position.x += (targetCameraX - camera.position.x) * 0.08
	controls.target.x = camera.position.x
	renderer.render(scene, camera)
	Object.values(meshes).forEach((mesh) => {
		mesh.rotation.y += 0.01
	})
}
