/**
 * Build a BOM item's model in metres from its design (designs.ts), scaled to the size the models
 * propose and centred on the origin.
 */

import { Box3, DoubleSide, EdgesGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, Vector3, type Material, type Object3D } from 'three';
import type { ElementModel, ModelParams } from '../../core/models';
import { DESIGNS, type Callout } from './designs';
import { renewMats, type V3 } from './kit';

export const designOf = (bomId: string) => {
	const d = DESIGNS[bomId];
	if (!d) throw new Error(`no design for ${bomId}`);
	return d;
};

/** Bounds of the structure itself: field lines and plumes do not count. */
export function structureBox(obj: Object3D): Box3 {
	const box = new Box3(), one = new Box3();
	obj.updateMatrixWorld(true);
	obj.traverse((o) => {
		const g = (o as Mesh).geometry;
		if (!g || o.userData.aura) return;
		if (!g.boundingBox) g.computeBoundingBox();
		box.union(one.copy(g.boundingBox!).applyMatrix4(o.matrixWorld));
	});
	return box;
}

/** Build an element model in metres. `like` draws it with another item's design. */
export function buildElement(m: ElementModel, params: ModelParams = m.params, like = m.bomId): Group {
	renewMats();
	const d = designOf(like), body = d.build(), k = params.size / d.size, g = new Group();
	const c = structureBox(body).getCenter(new Vector3());
	const inner = new Group();
	inner.add(body);
	inner.position.copy(c).multiplyScalar(-k);
	inner.scale.setScalar(k);
	g.add(inner);
	g.name = m.bomId;
	g.userData.callouts = d.callouts.map(([label, p]): Callout => [label, [(p[0] - c.x) * k, (p[1] - c.y) * k, (p[2] - c.z) * k] as V3]);
	return g;
}

/** Replace every material with a ghost material in one colour (translucent fill + edges). */
export function ghostify(obj: Object3D, color: string): Object3D {
	const fill = new MeshBasicMaterial({ color, transparent: true, opacity: 0.07, depthWrite: false, side: DoubleSide });
	const line = new LineBasicMaterial({ color, transparent: true, opacity: 0.3 });
	const meshes: Mesh[] = [];
	obj.traverse((o) => {
		if (o instanceof LineSegments) o.material = line;
		else if (o instanceof Mesh) meshes.push(o);
	});
	for (const m of meshes) {
		m.material = fill;
		if (!m.userData.aura) m.add(new LineSegments(new EdgesGeometry(m.geometry, 30), line));
	}
	return obj;
}

/** Dispose geometries and materials under an object. */
export function disposeTree(obj: Object3D) {
	const seen = new Set<unknown>();
	obj.traverse((o) => {
		const m = o as Mesh;
		if (m.geometry && !seen.has(m.geometry)) {
			seen.add(m.geometry);
			m.geometry.dispose();
		}
		const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
		for (const mt of mats)
			if (!seen.has(mt)) {
				seen.add(mt);
				(mt as Material).dispose();
			}
	});
}

/** Longest bounding-box dimension of everything drawn (m). */
export function extent(obj: Object3D): number {
	const size = new Box3().setFromObject(obj).getSize(new Vector3());
	return Math.max(size.x, size.y, size.z);
}
