import { Line, type Material, Mesh, type Object3D, Sprite, Texture } from "three";

function disposeMaterials(material: Material | Material[]): void {
  const materials = Array.isArray(material) ? material : [material];
  materials.forEach((item) => {
    if ("map" in item && item.map instanceof Texture) item.map.dispose();
    item.dispose();
  });
}

export function disposeObject(root: Object3D): void {
  root.traverse((object) => {
    if (object instanceof Mesh || object instanceof Line || object instanceof Sprite) {
      object.geometry.dispose();
      disposeMaterials(object.material);
    }
  });
}
