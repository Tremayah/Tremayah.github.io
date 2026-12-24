/* Ids for the headings in write-ups (switched on in astro.config.mjs). Every
   write-up sits in the same page, and several have a "What I learnt", so an id
   starts with the name of its write-up: keycaps-what-i-learnt. */
import { basename } from 'node:path';

const textOf = (node) => node.value ?? (node.children ?? []).map(textOf).join('');

export default function headingIds() {
  return (tree, file) => {
    for (const node of tree.children) {
      if (!/^h\d$/.test(node.tagName)) continue;
      const words = textOf(node).toLowerCase().match(/[a-z0-9]+/g) ?? [];
      node.properties.id = [basename(file.path, '.md'), ...words].join('-');
    }
  };
}
