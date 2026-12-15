import {Extension} from '@tiptap/react';
import {Editor} from '@tiptap/core';
import {Heading} from '@tiptap/extension-heading';
import {Text} from '@tiptap/extension-text';
import {Underline} from '@tiptap/extension-underline';
import {Bold} from '@tiptap/extension-bold';
import {Italic} from '@tiptap/extension-italic';
import {Strike} from '@tiptap/extension-strike';
import {BulletList, ListItem, OrderedList} from '@tiptap/extension-list';
import {Node} from 'prosemirror-model';
import {Small} from './Small';
import {Link} from '@mantine/tiptap';

/**
 * Converts the editor content to discord markdown, closely matching the backend implementation
 */
function toMarkdown(editor: Editor): string {
	let markdown = '';
	editor.state.doc.content.forEach((element) => {
		if (markdown !== '') {
			markdown += '\n';
		}

		if (element.type.name === Heading.name) {
			markdown += `${'#'.repeat(element.attrs.level as number)} `;
		} else if (element.type.name === Small.name) {
			markdown += '-# ';
		}

		markdown += fragmentToMarkdown(element);
	});
	return markdown;
}

function fragmentToMarkdown(parent: Node): string {
	let fragment = '';
	parent.content.forEach((node) => {
		if (node.type.name === Text.name) {
			let item = node.text;
			if (item === undefined) return;
			item = escape(item);
			for (const mark of node.marks) {
				if (mark.type.name === Underline.name) {
					item = `__${item}__`;
				} else if (mark.type.name === Bold.name) {
					item = `**${item}**`;
				} else if (mark.type.name === Italic.name) {
					item = `*${item}*`;
				} else if (mark.type.name === Strike.name) {
					item = `~~${item}~~`;
				} else if (mark.type.name === Link.name) {
					item = `[${item}](${mark.attrs.href})`;
				}
			}
			fragment += item;
		} else if (node.type.name === ListItem.name) {
			if (parent.type.name === BulletList.name) {
				fragment += '- ';
			} else if (parent.type.name === OrderedList.name) {
				fragment += '1. ';
			}
			node.content.forEach((item) => {
				fragment += fragmentToMarkdown(item) + '\n';
			});
		}
	});
	return fragment;
}

function escape(text: string): string {
	return text
		.replaceAll(/([*_`~\\])/g, String.raw`\$1`)
		.replaceAll(/^((?:#+|-|-#)\s)/g, String.raw`\$1`)
		.replaceAll(/^(\d)(\.\s)/g, String.raw`$1\$2`);
}

type DiscordMarkdownStorage = {
	markdown: () => string;
};

declare module '@tiptap/core' {
	// noinspection JSUnusedGlobalSymbols
	interface Storage {
		markdown: DiscordMarkdownStorage;
	}
}

/**
 * Adds the editor content in discord Markdown format to the storage
 */
export const DiscordMarkdown = Extension.create<Record<string, never>, DiscordMarkdownStorage>({
	name: 'markdown',

	addStorage() {
		return {
			markdown: () => '',
		};
	},

	onBeforeCreate() {
		this.storage.markdown = () => toMarkdown(this.editor);
	},
});
