export const MAX_DEPTH = 3;

export interface FlatGroup {
  id: string;
  name: string;
  parentId: string | null;
}

export interface GroupTreeNode<C> {
  id: string;
  name: string;
  parentId: string | null;
  children: GroupTreeNode<C>[];
  collections: C[];
}

// Assemble a flat group list + collections into a nested tree.
export function buildGroupTree<C extends { groupId: string | null }>(
  groups: FlatGroup[],
  collections: C[]
): { tree: GroupTreeNode<C>[]; ungrouped: C[] } {
  const collByGroup = new Map<string, C[]>();
  const ungrouped: C[] = [];
  for (const c of collections) {
    if (c.groupId == null) {
      ungrouped.push(c);
    } else {
      const arr = collByGroup.get(c.groupId) ?? [];
      arr.push(c);
      collByGroup.set(c.groupId, arr);
    }
  }

  const nodeById = new Map<string, GroupTreeNode<C>>();
  for (const g of groups) {
    nodeById.set(g.id, {
      id: g.id,
      name: g.name,
      parentId: g.parentId,
      children: [],
      collections: collByGroup.get(g.id) ?? [],
    });
  }

  const roots: GroupTreeNode<C>[] = [];
  for (const g of groups) {
    const node = nodeById.get(g.id)!;
    if (g.parentId && nodeById.has(g.parentId)) {
      nodeById.get(g.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  return { tree: roots, ungrouped };
}

// --- Validation helpers (operate on the flat list) ---

// Depth of a group; a top-level group is depth 1.
export function depthOf(
  groupId: string,
  parentById: Map<string, string | null>
): number {
  let depth = 1;
  let current = parentById.get(groupId) ?? null;
  let guard = 0;
  while (current && guard++ < 50) {
    depth++;
    current = parentById.get(current) ?? null;
  }
  return depth;
}

// Height of the subtree rooted at groupId; a leaf group is height 1.
export function heightOf(
  groupId: string,
  childrenByParent: Map<string, string[]>
): number {
  const kids = childrenByParent.get(groupId) ?? [];
  if (kids.length === 0) return 1;
  return 1 + Math.max(...kids.map((k) => heightOf(k, childrenByParent)));
}

// All descendant ids of a group (for cycle prevention).
export function descendantIds(
  groupId: string,
  childrenByParent: Map<string, string[]>
): Set<string> {
  const result = new Set<string>();
  const stack = [...(childrenByParent.get(groupId) ?? [])];
  while (stack.length) {
    const id = stack.pop()!;
    if (result.has(id)) continue;
    result.add(id);
    for (const k of childrenByParent.get(id) ?? []) stack.push(k);
  }
  return result;
}