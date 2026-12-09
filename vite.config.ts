import path from 'node:path'
import { defineConfig } from 'vite'
import Vue from '@vitejs/plugin-vue'
import CSSExports from 'vite-plugin-css-export'
import ESLint from '@nabla/vite-plugin-eslint'
import { plugin as Markdown, Mode } from 'vite-plugin-markdown'
import Stylelint from 'vite-plugin-stylelint'
import MarkdownIt from 'markdown-it'
import MarkdownItPrism from 'markdown-it-prism'
import MarkdownItAnchor from 'markdown-it-anchor'
import AutoImport from 'unplugin-auto-import/vite'
import Layouts from 'vite-plugin-vue-layouts'
import Pages from 'vite-plugin-pages'
import Components from 'unplugin-vue-components/vite'
import generateSitemap from 'vite-ssg-sitemap'
import packageJson from './package.json' with { type: 'json' }
import { fileURLToPath } from 'node:url'
import { generateLlms } from './scripts/generateLlms.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const hostname = 'https://volverjs.github.io/style'

const markdownIt = MarkdownIt({ html: true, linkify: true })
	.use(MarkdownItPrism)
	.use(MarkdownItAnchor, {
		permalink: MarkdownItAnchor.permalink.ariaHidden({
			placement: 'before',
			renderAttrs: () => ({ tabindex: -1 }),
		}),
	})

// `markdown-it-prism` 4 no longer copies the language class onto the `<pre>`:
// `markdown-it` writes `language-*` on the `<code>` alone. The styleguide reads
// it on the `<pre>` (the card around a snippet in `App.vue`, the Prism themes),
// so a fenced block lost its container and inherited the `text-center` of the
// section it sits in. Put the class back, the way version 3 did.
const renderFence = markdownIt.renderer.rules.fence
markdownIt.renderer.rules.fence = (tokens, index, options, env, self) => {
	const rendered = renderFence
		? renderFence(tokens, index, options, env, self)
		: self.renderToken(tokens, index, options)
	const [language] = tokens[index].info.trim().split(/\s+/)
	if (!language) {
		return rendered
	}
	return rendered.replace(
		/^<pre(?![^>]*\sclass=)/,
		`<pre class="${options.langPrefix}${language}"`,
	)
}

export default defineConfig(({ mode }) => ({
	plugins: [
		Vue(),
		// https://github.com/nabla/vite-plugin-eslint
		ESLint(),
		// https://github.com/ModyQyW/vite-plugin-stylelint
		Stylelint(),
		// https://github.com/shixuanhong/vite-plugin-css-export/
		CSSExports(),
		// https://github.com/hmsk/vite-plugin-markdown
		Markdown({
			mode: [Mode.HTML, Mode.VUE, Mode.TOC],
			markdownIt,
		}),
		// https://github.com/antfu/unplugin-auto-import
		AutoImport({
			// `useHead` from the Unhead of vite-ssg, which creates the head
			// the pages write to. The plugin has no preset for it.
			imports: [
				'vue',
				'vue-router',
				{ '@unhead/vue': ['useHead', 'useSeoMeta'] },
				'@vueuse/core',
			],
			dirs: ['docs/settings', 'docs/utils'],
			vueTemplate: true,
			dts: 'auto-imports.d.ts',
			eslintrc: {
				enabled: true,
			},
		}),
		// https://github.com/JohnCampionJr/vite-plugin-vue-layouts
		Layouts({ layoutsDirs: ['docs/layouts'] }),
		// https://github.com/hannoeru/vite-plugin-pages
		Pages({
			dirs: ['docs/pages'],
			routeBlockLang: 'yaml',
		}),
		// https://github.com/antfu/unplugin-vue-components
		Components({
			dirs: ['docs/components'],
		}),
	],
	base: mode === 'development' ? './' : '/style/',
	build: {
		outDir: 'styleguide',
		rolldownOptions: {
			checks: {
				pluginTimings: false,
			},
		},
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
			'@docs': path.resolve(__dirname, './docs'),
		},
	},
	// https://github.com/antfu/vite-ssg
	ssgOptions: {
		script: 'async',
		formatting: 'minify',
		onFinished() {
			// The routes are absolute, so without `basePath` the URL of every
			// page lost the `/style` of the hostname
			generateSitemap({
				hostname,
				basePath: 'style',
				outDir: 'styleguide',
			})
			generateLlms({ hostname, outDir: 'styleguide' })
		},
	},
	define: {
		__APP_VERSION__: JSON.stringify(packageJson.version),
	},
	optimizeDeps: {
		include: ['vue', 'vue-router', '@vueuse/core', '@unhead/vue'],
	},
}))
