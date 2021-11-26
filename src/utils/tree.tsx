export function bfs({ list, chilrenName, parentId, selfId, transform }) {
  let n = 1;
  for (const item of list || []) {
    item.position = n;
    item.length = list.length;
    n += 1;
  }
  const queue = list.slice();
  const map = new Map(); //记录树的层级
  while (queue.length > 0) {
    let node = queue.shift();
    Object.entries(transform).forEach((item) => {
      const [key, value] = item as any;
      if (node[value]) {
        if (node[value] !== null) {
          node[key] = node[value];
        }
      }
    });
    const deep = node?.[parentId] != -1 ? map.get(node?.[parentId]) + 1 : 1; //根据父亲的id获取自己的深度
    node.deep = deep;
    //记录自己的深度
    map.set(node?.[selfId], deep);
    if (node[chilrenName]) {
      node.children = node[chilrenName];
      //记录当前每一项的位置排序用
      node.children.forEach((item, index) => {
        item.length = node.children.length; //记录儿子的长度
        item.position = index + 1;
      });
    }
    (node[chilrenName] || []).forEach((item) => {
      queue.push(item);
    });
  }
}

export function trans({ list, chilrenName }) {
  const queue = list.slice();
  const note = [];
  while (queue.length > 0) {
    let node = queue.shift();
    note.push(node as never);
    (node[chilrenName] || []).forEach((item) => {
      queue.push(item);
    });
  }
  return note;
}
