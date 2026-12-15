// Checks the `:has()` rules of the compiled CSS against what makes Chrome
// restyle more of the page than the change touched. Run it after
// `npm run build`: it reads `dist/`.
//
// Blink keeps one invalidation set for `:has()`, shared by every rule of the
// page, those of an application included. A `:has()` in a compound that is
// not the subject (`.a:has(.b) .c`) adds to it the feature of the rightmost
// compound (`.c`), and when an element matched as an anchor changes below,
// Blink restyles the elements of its subtree that carry any feature in the
// set. An application that writes such a `:has()` on a high container then
// pays for every feature the library put there: with the fields of 0.1.38 a
// page of 56 fields and 100 checkboxes restyled 671 elements at each change,
// 11 without them. The library keeps that set empty, and this script fails
// on:
// - a `:has()` in a compound that is not the subject, `.a:has(.b) .c`, or
//   `.a:has(.b)::placeholder`, where a pseudo-element reached through the
//   user agent shadow tree is a compound of its own: read the condition on
//   the element the rule styles (`parent-has-child()` in
//   `src/tools/_functions.scss`, the map form of `_states`);
// - a `:has()` whose own compound holds no feature, like `*:has(> .x)`:
//   Chrome evaluates it on every element and marks them all, and a change
//   anywhere then restyles every ancestor up to `<html>`. For the feature of
//   a compound this script approximates the one Blink keeps, an id before a
//   class, a class before an attribute, an attribute before a tag, an `:is()`
//   or a `:where()` adding those of all its arguments (`NarrowTo*` in
//   `rule_invalidation_data_visitor.h`), for the shapes of selector the
//   library emits rather than every shape CSS allows.
// The measurements behind it are in the changelog of 0.1.38 and 0.1.40.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import postcss from 'postcss'

const DIST = 'dist'

// Pseudo-elements Chrome matches on their originating element, see
// `$-light-tree-pseudo-elements` in `src/tools/mixin-modules/_attrs.scss`
const LIGHT_TREE_PSEUDO_ELEMENTS = new Set([
	'before',
	'after',
	'marker',
	'backdrop',
])

// #region selector scanning
// Splits at the separators found outside parentheses, brackets and strings
const splitTop = (text, isSeparator) => {
	const parts = []
	let depth = 0
	let quote = null
	let current = ''
	for (let index = 0; index < text.length; index++) {
		const char = text[index]
		if (quote) {
			current += char
			if (char === '\\') {
				current += text[++index] ?? ''
			} else if (char === quote) {
				quote = null
			}
			continue
		}
		if (char === '"' || char === "'") {
			quote = char
		} else if (char === '(' || char === '[') {
			depth++
		} else if (char === ')' || char === ']') {
			depth--
		} else if (depth === 0 && isSeparator(char)) {
			parts.push(current)
			current = isSeparator.keep ? char : ''
			continue
		}
		current += char
	}
	parts.push(current)
	return parts.map((part) => part.trim()).filter(Boolean)
}
const splitList = (text) => splitTop(text, (char) => char === ',')

// The compounds of a complex selector, combinators dropped
const compoundsOf = (complex) =>
	splitTop(complex, (char) => /[\s>+~]/.test(char)).filter(
		(part) => !/^[>+~]$/.test(part),
	)

// The index just past the string that opens at `start`
const pastString = (text, start) => {
	let index = start + 1
	while (index < text.length && text[index] !== text[start]) {
		index += text[index] === '\\' ? 2 : 1
	}
	return index + 1
}

// The index just past the bracket that closes the one at `open`, `(` or `[`,
// strings skipped
const closing = (text, open) => {
	const [opener, closer] = text[open] === '[' ? ['[', ']'] : ['(', ')']
	let depth = 0
	let index = open
	while (index < text.length) {
		const char = text[index]
		if (char === '"' || char === "'") {
			index = pastString(text, index)
			continue
		}
		if (char === opener) {
			depth++
		} else if (char === closer && --depth === 0) {
			return index + 1
		}
		index++
	}
	return text.length
}

// A whole selector wrapped in `:where(...)` or `:is(...)`, with an optional
// pseudo-element after it, stands for one selector per argument
const expand = (complex) => {
	const match = /^:(?:where|is)\(/.exec(complex)
	if (match) {
		const end = closing(complex, match[0].length - 1)
		const rest = complex.slice(end)
		if (rest === '' || /^::?[a-z-]+$/i.test(rest)) {
			return splitList(complex.slice(match[0].length, end - 1)).flatMap(
				(argument) => expand(argument + rest),
			)
		}
	}
	return [complex]
}

// The simple selectors of a compound: { kind, name, argument }
const simplesOf = (compound) => {
	const simples = []
	let index = 0
	while (index < compound.length) {
		const char = compound[index]
		if (char === '.' || char === '#') {
			const name = /^[\w-]+/.exec(compound.slice(index + 1))?.[0] ?? ''
			simples.push({ kind: char === '.' ? 'class' : 'id', name })
			index += 1 + name.length
		} else if (char === '[') {
			const name = /^[\w-]+/.exec(compound.slice(index + 1))?.[0] ?? ''
			simples.push({ kind: 'attribute', name: name.toLowerCase() })
			index = closing(compound, index)
		} else if (char === ':') {
			const element = compound[index + 1] === ':'
			const start = index + (element ? 2 : 1)
			const name = /^[\w-]+/.exec(compound.slice(start))?.[0] ?? ''
			let end = start + name.length
			let argument = null
			if (compound[end] === '(') {
				const close = closing(compound, end)
				argument = compound.slice(end + 1, close - 1)
				end = close
			}
			simples.push({
				kind: element ? 'pseudo-element' : 'pseudo-class',
				name: name.toLowerCase(),
				argument,
			})
			index = end
		} else if (/[\w*-]/.test(char)) {
			const name = /^[\w*-]+/.exec(compound.slice(index))[0]
			simples.push({ kind: 'tag', name: name.toLowerCase() })
			index += name.length
		} else {
			index++
		}
	}
	return simples
}
// #endregion

// #region features
// The features Blink keeps for a compound, as strings (`#id`, `.class`,
// `[attribute]`, `tag`), or an empty list
const FEATURE_OF_KIND = {
	id: (name) => `#${name}`,
	class: (name) => `.${name}`,
	attribute: (name) => `[${name}]`,
}

const featuresOf = (compound) => {
	const simples = simplesOf(compound)
	for (const kind of ['id', 'class', 'attribute']) {
		const simple = simples.find((item) => item.kind === kind)
		if (simple) {
			return [FEATURE_OF_KIND[kind](simple.name)]
		}
	}
	const tag = simples.find((item) => item.kind === 'tag' && item.name !== '*')
	if (tag) {
		return [tag.name]
	}
	// `:is()` and `:where()` add the features of all their arguments, when
	// every argument has some
	for (const simple of simples) {
		if (
			simple.kind === 'pseudo-class' &&
			/^(is|where)$/.test(simple.name)
		) {
			const argumentFeatures = splitList(simple.argument).map(
				(argument) => featuresOf(compoundsOf(argument).at(-1)),
			)
			if (argumentFeatures.every((features) => features.length)) {
				return [...new Set(argumentFeatures.flat())]
			}
		}
	}
	return []
}

// The compound that holds a `:has()`, with the `:has()` and what sits inside
// `:not()` removed, and the `:where()`/`:is()` that wraps it opened: the
// anchor of `:where(label:has(input))` is `label`
const anchorOf = (compound) => {
	let text = compound
	for (const name of ['has', 'not']) {
		let start
		while ((start = text.indexOf(`:${name}(`)) !== -1) {
			text =
				text.slice(0, start) +
				text.slice(closing(text, start + name.length + 1))
		}
	}
	return text
}

// The selector list a pseudo-class takes, or null: the argument of `:is()`,
// `:where()` and `:not()`, what follows `of` in `:nth-child()` and
// `:nth-last-child()`
const selectorListOf = (simple) => {
	if (simple.kind !== 'pseudo-class' || !simple.argument) {
		return null
	}
	if (/^(is|where|not)$/.test(simple.name)) {
		return simple.argument
	}
	if (/^nth-(last-)?child$/.test(simple.name)) {
		const of = /\sof\s/i.exec(simple.argument)
		return of ? simple.argument.slice(of.index + of[0].length) : null
	}
	return null
}

// The complex selectors inside the selector lists of a selector (`:is()`,
// `:where()`, `:not()`, `:nth-child(... of ...)`), at any depth, that hold more
// than one compound: `.x :is(.a:has(.b) button)` hides a non-subject `:has()`
// in its last compound, and so does `.x:nth-child(1 of .a:has(.b) .c)`. An
// argument of a single compound is part of the compound around it, which the
// anchor check already reads (`.a:not(:has(.b))` is anchored on `.a`).
const nestedComplexesOf = (complex) => {
	const found = []
	for (const compound of compoundsOf(complex)) {
		for (const simple of simplesOf(compound)) {
			const list = selectorListOf(simple)
			if (list) {
				for (const argument of splitList(list)) {
					if (compoundsOf(argument).length > 1) {
						found.push(argument)
					}
					found.push(...nestedComplexesOf(argument))
				}
			}
		}
	}
	return found
}
// #endregion

const failures = []
const files = fs
	.readdirSync(DIST, { recursive: true })
	.filter((file) => file.endsWith('.css'))
	.sort()
let rules = 0

for (const file of files) {
	const css = fs.readFileSync(path.join(DIST, file), 'utf8')
	postcss.parse(css).walkRules((rule) => {
		if (!rule.selector.includes(':has(')) {
			return
		}
		rules++
		const complexes = splitList(rule.selector)
			.flatMap(expand)
			.flatMap((complex) => [complex, ...nestedComplexesOf(complex)])
		for (const complex of complexes) {
			if (!complex.includes(':has(')) {
				continue
			}
			const compounds = compoundsOf(complex)
			const where = `${file}: ${complex.slice(0, 160)}`

			// the anchor of every `:has()` carries a feature
			for (const compound of compounds) {
				if (
					compound.includes(':has(') &&
					!featuresOf(anchorOf(compound)).length
				) {
					failures.push(`a :has() anchored on any element: ${where}`)
				}
			}

			// A pseudo-element of the shadow tree is a compound of its own,
			// after an implicit combinator, so a `:has()` in the compound it
			// follows (`.a:has(.b)::placeholder`) is not the subject either: that
			// compound has no feature and makes the shared set whole subtree.
			const subject = compounds.at(-1)
			const pseudoElement = simplesOf(subject).find(
				(simple) => simple.kind === 'pseudo-element',
			)
			if (
				pseudoElement &&
				!LIGHT_TREE_PSEUDO_ELEMENTS.has(pseudoElement.name) &&
				subject.includes(':has(')
			) {
				failures.push(
					`a :has() before ::${pseudoElement.name}, which turns the shared :has() invalidation set whole subtree: ${where}`,
				)
				continue
			}
			if (
				compounds
					.slice(0, -1)
					.some((compound) => compound.includes(':has('))
			) {
				failures.push(
					`a non-subject :has(), which puts its subject in the :has() invalidation set the whole page shares: ${where}`,
				)
			}
		}
	})
}

if (failures.length) {
	console.error(
		`\n${failures.length} :has() check(s) failed:\n- ${[...new Set(failures)].join('\n- ')}`,
	)
	process.exit(1)
}
console.log(
	`:has() checks passed: ${rules} rules with :has() in ${files.length} files of ${DIST}/, every :has() on the subject of its selector and on a compound that carries a feature.`,
)
