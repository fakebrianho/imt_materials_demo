import './style.css'
import * as THREE from 'three'
import gsap from 'gsap'
import { Pane } from 'tweakpane'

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
let pane = null

// const controls = new OrbitControls(camera, renderer.domElement)

function colorToParams(c) {
	return { r: c.r, g: c.g, b: c.b }
}

function refreshTweakPane() {
	if (pane) pane.dispose()
	pane = new Pane({ title: materialOrder[currentIndex] })
	pane.element.style.position = 'fixed'
	pane.element.style.top = '1rem'
	pane.element.style.right = '1rem'
	pane.element.style.zIndex = 100
	document.body.appendChild(pane.element)

	const mat = meshes[materialOrder[currentIndex]].material
	const colorOpts = { color: { type: 'float' } }

	// Common: color, wireframe, flatShading (all mesh materials support it)
	const params = {
		color: colorToParams(mat.color),
		wireframe: mat.wireframe,
		flatShading: mat.flatShading ?? false,
	}
	pane.addBinding(params, 'color', colorOpts).on('change', (ev) =>
		mat.color.setRGB(ev.value.r, ev.value.g, ev.value.b),
	)
	pane.addBinding(params, 'wireframe').on(
		'change',
		(ev) => (mat.wireframe = ev.value),
	)
	pane.addBinding(params, 'flatShading').on(
		'change',
		(ev) => (mat.flatShading = ev.value),
	)

	if (mat instanceof THREE.MeshLambertMaterial) {
		params.emissive = colorToParams(mat.emissive)
		params.emissiveIntensity = mat.emissiveIntensity
		pane.addBinding(params, 'emissive', colorOpts).on('change', (ev) =>
			mat.emissive.setRGB(ev.value.r, ev.value.g, ev.value.b),
		)
		pane.addBinding(params, 'emissiveIntensity', { min: 0, max: 2 }).on(
			'change',
			(ev) => (mat.emissiveIntensity = ev.value),
		)
	} else if (mat instanceof THREE.MeshPhongMaterial) {
		params.emissive = colorToParams(mat.emissive)
		params.specular = colorToParams(mat.specular)
		params.shininess = mat.shininess
		pane.addBinding(params, 'emissive', colorOpts).on('change', (ev) =>
			mat.emissive.setRGB(ev.value.r, ev.value.g, ev.value.b),
		)
		pane.addBinding(params, 'specular', colorOpts).on('change', (ev) =>
			mat.specular.setRGB(ev.value.r, ev.value.g, ev.value.b),
		)
		pane.addBinding(params, 'shininess', { min: 0, max: 200 }).on(
			'change',
			(ev) => (mat.shininess = ev.value),
		)
	} else if (mat instanceof THREE.MeshPhysicalMaterial) {
		// Check Physical BEFORE Standard (Physical extends Standard)
		params.metalness = mat.metalness
		params.roughness = mat.roughness
		params.emissive = colorToParams(mat.emissive)
		params.emissiveIntensity = mat.emissiveIntensity
		params.anisotropy = mat.anisotropy
		params.anisotropyRotation = mat.anisotropyRotation
		params.reflectivity = mat.reflectivity
		params.envMapIntensity = mat.envMapIntensity ?? 1
		params.clearcoat = mat.clearcoat
		params.clearcoatRoughness = mat.clearcoatRoughness
		params.clearcoatNormalScaleX = mat.clearcoatNormalScale?.x ?? 1
		params.clearcoatNormalScaleY = mat.clearcoatNormalScale?.y ?? 1
		params.transmission = mat.transmission
		params.dispersion = mat.dispersion ?? 0
		params.ior = mat.ior
		params.thickness = mat.thickness
		params.attenuationColor = colorToParams(mat.attenuationColor)
		params.attenuationDistance = mat.attenuationDistance
		params.sheen = mat.sheen
		params.sheenColor = colorToParams(mat.sheenColor)
		params.sheenRoughness = mat.sheenRoughness
		params.iridescence = mat.iridescence
		params.iridescenceIOR = mat.iridescenceIOR
		params.iridescenceThicknessMin = mat.iridescenceThicknessRange[0]
		params.iridescenceThicknessMax = mat.iridescenceThicknessRange[1]
		params.opacity = mat.opacity

		pane.addBinding(params, 'metalness', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.metalness = ev.value),
		)
		pane.addBinding(params, 'roughness', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.roughness = ev.value),
		)
		pane.addBinding(params, 'emissive', colorOpts).on('change', (ev) =>
			mat.emissive.setRGB(ev.value.r, ev.value.g, ev.value.b),
		)
		pane.addBinding(params, 'emissiveIntensity', { min: 0, max: 2 }).on(
			'change',
			(ev) => (mat.emissiveIntensity = ev.value),
		)
		pane.addBinding(params, 'anisotropy', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.anisotropy = ev.value),
		)
		pane.addBinding(params, 'anisotropyRotation', {
			min: -Math.PI,
			max: Math.PI,
			step: 0.01,
		}).on('change', (ev) => (mat.anisotropyRotation = ev.value))
		pane.addBinding(params, 'reflectivity', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.reflectivity = ev.value),
		)
		pane.addBinding(params, 'envMapIntensity', { min: 0, max: 2 }).on(
			'change',
			(ev) => (mat.envMapIntensity = ev.value),
		)
		pane.addBinding(params, 'clearcoat', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.clearcoat = ev.value),
		)
		pane.addBinding(params, 'clearcoatRoughness', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.clearcoatRoughness = ev.value),
		)
		pane.addBinding(params, 'clearcoatNormalScaleX', { min: 0, max: 2 }).on(
			'change',
			(ev) => (mat.clearcoatNormalScale.x = ev.value),
		)
		pane.addBinding(params, 'clearcoatNormalScaleY', { min: 0, max: 2 }).on(
			'change',
			(ev) => (mat.clearcoatNormalScale.y = ev.value),
		)
		pane.addBinding(params, 'transmission', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.transmission = ev.value),
		)
		pane.addBinding(params, 'dispersion', {
			min: 0,
			max: 0.1,
			step: 0.001,
		}).on('change', (ev) => (mat.dispersion = ev.value))
		pane.addBinding(params, 'ior', { min: 1, max: 2, step: 0.01 }).on(
			'change',
			(ev) => (mat.ior = ev.value),
		)
		pane.addBinding(params, 'thickness', { min: 0, max: 2 }).on(
			'change',
			(ev) => (mat.thickness = ev.value),
		)
		pane.addBinding(params, 'attenuationColor', colorOpts).on(
			'change',
			(ev) =>
				mat.attenuationColor.setRGB(ev.value.r, ev.value.g, ev.value.b),
		)
		pane.addBinding(params, 'attenuationDistance', { min: 0, max: 10 }).on(
			'change',
			(ev) => (mat.attenuationDistance = ev.value),
		)
		pane.addBinding(params, 'sheen', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.sheen = ev.value),
		)
		pane.addBinding(params, 'sheenColor', colorOpts).on('change', (ev) =>
			mat.sheenColor.setRGB(ev.value.r, ev.value.g, ev.value.b),
		)
		pane.addBinding(params, 'sheenRoughness', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.sheenRoughness = ev.value),
		)
		pane.addBinding(params, 'iridescence', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.iridescence = ev.value),
		)
		pane.addBinding(params, 'iridescenceIOR', {
			min: 1,
			max: 2,
			step: 0.01,
		}).on('change', (ev) => (mat.iridescenceIOR = ev.value))
		pane.addBinding(params, 'iridescenceThicknessMin', {
			min: 0,
			max: 1000,
		}).on('change', (ev) => (mat.iridescenceThicknessRange[0] = ev.value))
		pane.addBinding(params, 'iridescenceThicknessMax', {
			min: 0,
			max: 1000,
		}).on('change', (ev) => (mat.iridescenceThicknessRange[1] = ev.value))
		pane.addBinding(params, 'opacity', { min: 0, max: 1 }).on(
			'change',
			(ev) => {
				mat.opacity = ev.value
				mat.transparent = ev.value < 1
			},
		)
	} else if (mat instanceof THREE.MeshStandardMaterial) {
		params.metalness = mat.metalness
		params.roughness = mat.roughness
		params.emissive = colorToParams(mat.emissive)
		params.emissiveIntensity = mat.emissiveIntensity
		pane.addBinding(params, 'metalness', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.metalness = ev.value),
		)
		pane.addBinding(params, 'roughness', { min: 0, max: 1 }).on(
			'change',
			(ev) => (mat.roughness = ev.value),
		)
		pane.addBinding(params, 'emissive', colorOpts).on('change', (ev) =>
			mat.emissive.setRGB(ev.value.r, ev.value.g, ev.value.b),
		)
		pane.addBinding(params, 'emissiveIntensity', { min: 0, max: 2 }).on(
			'change',
			(ev) => (mat.emissiveIntensity = ev.value),
		)
	}
}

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

	const basicMaterial = new THREE.MeshBasicMaterial({
		color: 0xff0000,
		flatShading: false,
	})
	meshes.basic = new THREE.Mesh(geometry, basicMaterial)

	const standardMaterial = new THREE.MeshStandardMaterial({
		color: 0xb873333,
		metalness: 1.0,
		roughness: 0.35,
		emissive: 0x0a0a0a,
		emissiveIntensity: 0.2,
		flatShading: false,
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
		flatShading: false,
	})
	meshes.lambert = new THREE.Mesh(geometry, lambertMaterial)
	meshes.lambert.position.x = 20

	const physicalMaterial = new THREE.MeshPhysicalMaterial({
		color: 0x66aaff,
		metalness: 0.0,
		roughness: 0.05,
		flatShading: false,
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

	// Nav buttons – shift meshes so current one is centered (camera & lights stay fixed, same lighting)
	const titleEl = document.getElementById('material-title')
	function goToMaterial(index) {
		const prevIndex = currentIndex
		currentIndex = index
		const name = materialOrder[index].charAt(0).toUpperCase() + materialOrder[index].slice(1)
		if (prevIndex !== index) {
			gsap.to(titleEl, { opacity: 0, duration: 0.2, onComplete: () => {
				titleEl.textContent = name
				gsap.to(titleEl, { opacity: 1, duration: 0.35, ease: 'power2.out' })
			}})
		} else {
			titleEl.textContent = name
			gsap.set(titleEl, { opacity: 1 })
		}
		refreshTweakPane()
		const centerX = materialPositions[materialOrder[currentIndex]]
		materialOrder.forEach((name) => {
			const baseX = materialPositions[name]
			const targetX = baseX - centerX
			gsap.to(meshes[name].position, {
				x: targetX,
				duration: 1.2,
				ease: 'power2.inOut',
			})
		})
	}
	document.getElementById('prev-btn').addEventListener('click', () => {
		goToMaterial(
			(currentIndex - 1 + materialOrder.length) % materialOrder.length,
		)
	})
	document.getElementById('next-btn').addEventListener('click', () => {
		goToMaterial((currentIndex + 1) % materialOrder.length)
	})
	goToMaterial(currentIndex)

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
}
