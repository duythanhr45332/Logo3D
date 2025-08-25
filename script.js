import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/addons/exporters/OBJExporter.js'; // ✅ thêm exporter cho OBJ

// 1. Tạo scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe0f7fa);

// 2. Camera
const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);
camera.position.z = 5;

// 3. Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
const container = document.getElementById('logo-container');
renderer.setSize(container.clientWidth, container.clientHeight);
container.appendChild(renderer.domElement);

// 4. Ánh sáng
const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(5, 10, 7.5);
scene.add(directionalLight);

// 5. OrbitControls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.autoRotate = true;
controls.autoRotateSpeed = 2.0;

// ✅ Cho phép zoom và pan
controls.enableZoom = true;
controls.enablePan = true;

// 6. Tải texture
const textureLoader = new THREE.TextureLoader();
const texture = textureLoader.load('models/logo-texture.png');

// 7. Load OBJ và gán texture
let loadedObject = null; // biến để lưu mô hình đã load

const loader = new OBJLoader();
loader.load(
    'models/base.obj',
    (object) => {
        object.traverse((child) => {
            if (child.isMesh) {
                child.material = new THREE.MeshStandardMaterial({
                    map: texture,
                    metalness: 0.3,
                    roughness: 0.5,
                });
            }
        });

        object.scale.set(2, 2, 2);
        object.position.y = -1;
        scene.add(object);

        loadedObject = object; // lưu lại để export
    },
    (xhr) => {
        console.log((xhr.loaded / xhr.total * 100) + '% đã tải');
    },
    (error) => {
        console.error('Lỗi khi tải .obj:', error);
    }
);

// 8. Resize khi thay đổi kích thước
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
});

// 9. Vòng lặp animation
function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}
animate();

// 🔹 10. Nút tải xuống GLB
const downloadGlbBtn = document.createElement('button');
downloadGlbBtn.innerText = "Download 3D (.glb)";
styleButton(downloadGlbBtn, "20px");
document.body.appendChild(downloadGlbBtn);

downloadGlbBtn.addEventListener("click", () => {
    if (!loadedObject) {
        alert("Chưa có mô hình để tải!");
        return;
    }

    const exporter = new GLTFExporter();
    exporter.parse(
        loadedObject,
        (result) => {
            const blob = new Blob([result], { type: "model/gltf-binary" });
            const link = document.createElement("a");
            link.href = URL.createObjectURL(blob);
            link.download = "logo3d.glb";
            link.click();
        },
        { binary: true }
    );
});

// 🔹 11. Nút tải xuống OBJ
const downloadObjBtn = document.createElement('button');
downloadObjBtn.innerText = "Download 3D (.obj)";
styleButton(downloadObjBtn, "60px");
document.body.appendChild(downloadObjBtn);

downloadObjBtn.addEventListener("click", () => {
    if (!loadedObject) {
        alert("Chưa có mô hình để tải!");
        return;
    }

    const exporter = new OBJExporter();
    const result = exporter.parse(loadedObject);

    const blob = new Blob([result], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "logo3d.obj";
    link.click();
});

// 🔹 Hàm style chung cho nút
function styleButton(btn, top) {
    btn.style.position = "absolute";
    btn.style.top = top;
    btn.style.right = "20px";
    btn.style.padding = "10px 20px";
    btn.style.background = "#00796b";
    btn.style.color = "white";
    btn.style.border = "none";
    btn.style.borderRadius = "8px";
    btn.style.cursor = "pointer";
    btn.style.fontSize = "14px";
}
