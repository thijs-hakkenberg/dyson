import type * as T from 'three';
import type { V3 } from './camera';
export interface Glow { set(at: V3, power: number): void }
export interface Stage {
	/** a group at a world position, in metres, visible from..to */
	group(at: V3, q: T.Quaternion | null, from: number, to: number): T.Group;
	/** a small working light; power 1 lights a surface one metre away about a third as brightly as sunlight */
	light(color: string): Glow;
}
