import config, { app } from './app.config';
import { toSass } from './shared/sass-utils';
import { toKebabCase } from './app/libs/common/utils';
import { readdirSync } from 'node:fs';

const modules = [
	'@nuxt/eslint',
	'@pinia/nuxt',
	'@vueuse/nuxt',
	'@nuxtjs/robots',
	'@nuxtjs/sitemap',
	'@nuxt/image',
];

if (app.storyblok.enabled) {
	// @ts-expect-error - Storyblok module is not typed
	modules.push([
		'@storyblok/nuxt',
		{
			// static export: no real token in the public config (it would be written into every
			// exported page). A placeholder keeps the Storyblok API client enabled (it is not
			// created without a token); the real token is set server-side in plugins/storyblok.ts
			accessToken: process.env.STATIC_EXPORT === 'true' ? 'static-export' : process.env.STORYBLOK_KEY,
			apiOptions: app.storyblok.apiOptions,
		},
	]);
}

const FONTS_URL =
	'https://fonts.googleapis.com/css2?family=Pathway+Extreme:ital,opsz,wdth,wght@0,8..144,75..100,100..900;1,8..144,75..100,100..900&family=Zalando+Sans:wght@200..900&family=Zalando+Sans+SemiExpanded:wght@200..900&display=swap';

// STATIC_EXPORT=true (set by scripts/export-static.mjs): plain static site for FTP hosting
const STATIC_EXPORT = process.env.STATIC_EXPORT === 'true';
// static export can include unpublished (draft) Storyblok content: fetched server-side
// with the preview token, which never ends up in the exported files
const EXPORT_DRAFT = STATIC_EXPORT && process.env.STORYBLOK_EXPORT_DRAFT === 'true';

// Every fixed page in app/pages (e.g. /lavora-con-noi): the crawler can't find pages
// that are only linked from the header menu (it's rendered only when opened).
// Pages left out of the static export (/export needs the server API).
const STATIC_EXCLUDED_PAGES = ['/export', '/training'];

const getPageRoutes = (): string[] =>
	readdirSync(new URL('./app/pages', import.meta.url))
		.filter(f => f.endsWith('.vue') && !f.includes('[') && f !== 'index.vue')
		.map(f => `/${f.replace(/\.vue$/, '')}`)
		.filter(route => !STATIC_EXCLUDED_PAGES.includes(route));

// Every published Storyblok story slug (e.g. "chi-siamo", "servizi/seo")
const getStoryblokSlugs = async (): Promise<string[]> => {
	const token = EXPORT_DRAFT ? process.env.STORYBLOK_PREVIEW_KEY || process.env.STORYBLOK_KEY : process.env.STORYBLOK_KEY;
	const version = EXPORT_DRAFT ? 'draft' : 'published';
	if (!token) return [];
	const slugs: string[] = [];
	for (let page = 1; ; page++) {
		const res = await fetch(
			`https://api.storyblok.com/v2/cdn/stories?token=${token}&version=${version}&per_page=100&page=${page}&excluding_fields=body`
		);
		if (!res.ok) throw new Error(`Storyblok fetch failed: ${res.status}`);
		const { stories } = (await res.json()) as { stories: { full_slug: string; is_folder?: boolean }[] };
		stories.filter(s => !s.is_folder).forEach(s => slugs.push(s.full_slug.replace(/\/$/, '')));
		if (stories.length < 100) break;
	}
	return slugs;
};

export const scssFunctions = {
	'get($keys)': (keys: any) => {
		keys = keys.toString().replace(/['"]+/g, '').split('.');
		let result: any = config;
		for (let i = 0; i < keys.length; i++) {
			result = result[keys[i]];
		}
		return toSass(result);
	},
	'getColors()': () => toSass(config.colors),
	'getThemes()': () => toSass(config.themes),
};


export default defineNuxtConfig({
	compatibilityDate: '2025-07-15',

	modules,

	site: {
		url: process.env.SITE_URL || 'https://www.inputidea.it',
	},

	// static export writes its own sitemap.xml (scripts/export-static.mjs)
	sitemap: {
		enabled: !STATIC_EXPORT,
	},

	css: ['@/assets/main.scss'],

	image: {
		storyblok: {
			baseURL: 'https://a.storyblok.com',
		},
		domains: ['a.storyblok.com'],
	},

	$development: {
		devtools: { enabled: true },
		app: {
			rootId: `${toKebabCase(app.title)}-development`,
			head: {
				meta: [
					{
						name: 'theme-color',
						content: '#2F2C2C',
					},
				],
				link: [
					{
						rel: 'preconnect',
						href: 'https://fonts.googleapis.com',
					},
					{
						rel: 'preconnect',
						href: 'https://fonts.gstatic.com',
						crossorigin: '',
					},
					{
						// non render-blocking: swapped to media="all" once loaded
						rel: 'stylesheet',
						href: FONTS_URL,
						media: 'print',
						onload: "this.media='all'",
					},
				],
				noscript: [{ innerHTML: `<link rel="stylesheet" href="${FONTS_URL}">` }],
			},
		},
		sitemap: {
			xsl: false,
			sources: ['/api/__sitemap__/urls'],
		},
	},

	$production: {
		app: {
			rootId: `${toKebabCase(app.title)}`,
			head: {
				meta: [
					{
						name: 'theme-color',
						content: '#2F2C2C',
					},
				],
				link: [
					{
						rel: 'preconnect',
						href: 'https://fonts.googleapis.com',
					},
					{
						rel: 'preconnect',
						href: 'https://fonts.gstatic.com',
						crossorigin: '',
					},
					{
						// non render-blocking: swapped to media="all" once loaded
						rel: 'stylesheet',
						href: FONTS_URL,
						media: 'print',
						onload: "this.media='all'",
					},
				],
				noscript: [{ innerHTML: `<link rel="stylesheet" href="${FONTS_URL}">` }],
			},
		},
		sitemap: {
			xsl: false,
			sources: ['/api/__sitemap__/urls'],
		},
	},

	runtimeConfig: {
		// server-only secrets (never shipped to the client)
		storyblokApiKey: process.env.STORYBLOK_KEY,
		// falls back to STORYBLOK_KEY (a preview token in this project)
		storyblokPreviewKey: process.env.STORYBLOK_PREVIEW_KEY || process.env.STORYBLOK_KEY,
		// content version used outside preview mode ('draft' only for a draft static export)
		storyblokVersion: EXPORT_DRAFT ? 'draft' : 'published',
		staticExport: STATIC_EXPORT,
		sitePassword: process.env.SITE_PASSWORD,
		public: {
			breakpoints: config.breakpoints,
			app: app as any,
			googleMapsId: process.env.GOOGLE_MAPS_ID,
			googleMapsApiKey: process.env.GOOGLE_MAPS_API_KEY,
			showDebug: process.env.SHOW_DEBUG === 'true',

			// gtm
			gtm: {
				id: process.env.NUXT_PUBLIC_GTM_ID,
				enabled: true,
				debug: process.env.SHOW_DEBUG === 'true',
				defer: true,
			},
			// build git info (buildNumber/buildDate set by scripts/build.js on Vercel)
			build: {
				env: process.env.VERCEL_ENV ?? process.env.NODE_ENV,
				branch: process.env.VERCEL_GIT_COMMIT_REF,
				commit: process.env.VERCEL_GIT_COMMIT_SHA,
				version:
					process.env.APP_VERSION ??
					process.env.npm_package_version ??
					'Unknown',
				buildNumber: process.env.NUXT_PUBLIC_BUILD_NUMBER,
				buildDate: process.env.NUXT_PUBLIC_BUILD_DATE,
			},
		},
	},

	vite: {
		build: {
			cssMinify: true,
			terserOptions: {
				format: {
					comments: false,
				},
			},
		},
		esbuild: {
			legalComments: 'none',
			// static export: strip console.* calls and debugger statements from the bundle
			drop: STATIC_EXPORT ? ['console', 'debugger'] : [],
		},
		css: {
			preprocessorOptions: {
				scss: {
					additionalData:
						'@use "@/assets/utils/functions.scss" as *; @use "/assets/utils/typography.scss" as *;',
					functions: scssFunctions,
				},
			},
		},
	},

	eslint: {
		checker: true,
	},

	hooks: {
		async 'nitro:config'(nitroConfig) {
			if (!STATIC_EXPORT) return;
			const slugs = await getStoryblokSlugs();
			// dynamic routes: every published progetti/* and servizi/* story
			const routes = slugs.filter(s => /^(progetti|servizi)\/[^/]+$/.test(s)).map(s => `/${s}`);
			// fixed pages only when their story (same slug as the file name) is published,
			// otherwise they'd fail with "Story not found"
			const allPages = getPageRoutes();
			const pages = allPages.filter(route => !slugs.length || slugs.includes(route.slice(1)));
			const skipped = allPages.filter(route => !pages.includes(route));
			if (skipped.length) console.warn(`[static-export] skipped (no published Storyblok story): ${skipped.join(', ')}`);
			nitroConfig.prerender ??= {};
			nitroConfig.prerender.routes = [
				...(nitroConfig.prerender.routes ?? []),
				'/',
				...pages,
				...routes,
			];
			// also stops the crawler building them if something links to them
			nitroConfig.prerender.ignore = [...(nitroConfig.prerender.ignore ?? []), ...STATIC_EXCLUDED_PAGES, ...skipped, '/api'];
			console.info(`[static-export] prerendering ${pages.length} pages (${pages.join(', ')}) + ${routes.length} Storyblok routes + crawled links`);
		},
	},

	nitro: {
		// crawling/prerendering only for the static export; Vercel builds stay SSR
		prerender: STATIC_EXPORT
			? {
				crawlLinks: true,
				// keep going on broken links; scripts/export-static.mjs prints the missing list
				failOnError: false,
			}
			: {},
		// .br/.gz siblings are useless on plain FTP hosting
		compressPublicAssets: STATIC_EXPORT
			? false
			: {
				brotli: true,
				gzip: true,
			},

	},


});
