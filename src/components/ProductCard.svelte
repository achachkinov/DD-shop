<script lang="ts">
	import { untrack } from 'svelte';
	import type { CatalogItem } from '../types/catalog';

	let { item }: { item: CatalogItem } = $props();

	const PLACEHOLDER = '/covers/placeholder.webp';
	const BASE_URL = import.meta.env.BASE_URL ?? '/';

	function resolveImageUrl(path: string): string {
		if (/^https?:\/\//i.test(path)) {
			return path;
		}

		const base = BASE_URL.replace(/\/+$/, '');
		const cleanPath = path.replace(/^\/+/, '');
		return `${base}/${cleanPath}`.replace(/([^:]\/)\/+/g, '$1');
	}

	const PLACEHOLDER_URL = resolveImageUrl(PLACEHOLDER);

	let imageSrc = $state(untrack(() => resolveImageUrl(item.image)));

	const stockLabel = $derived(item.stock > 2 ? 'В наличии' : 'Мало (уточняйте)');
	const isLowStock = $derived(item.stock <= 2);
	const priceLabel = $derived(`${new Intl.NumberFormat('ru-RU').format(item.price)} ₽`);
	const hasWiki = $derived(item.wiki_url !== null);
	const buyMessage = $derived(
		`Здравствуйте! Хочу купить: ${item.title} (арт. ${item.sku}) — ${priceLabel}`,
	);
	const buyHref = $derived(`https://t.me/Achachkin?text=${encodeURIComponent(buyMessage)}`);

	function handleImageError(event: Event) {
		const img = event.currentTarget as HTMLImageElement;
		img.onerror = null;
		if (imageSrc !== PLACEHOLDER_URL) {
			imageSrc = PLACEHOLDER_URL;
		}
	}
</script>

<article
	class="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#2c2c30] bg-[#202022] transition-colors duration-200 hover:border-[#ff7a1a]/60"
>
	<div class="relative aspect-[4/3] w-full overflow-hidden bg-[#1a1a1c]">
		<img
			src={imageSrc}
			alt={item.title}
			loading="lazy"
			class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
			onerror={handleImageError}
		/>
		<span
			class="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset {isLowStock
				? 'bg-[#ff7a1a]/15 text-[#ff9a4d] ring-[#ff7a1a]/30'
				: 'bg-[#35d07f]/15 text-[#5ee0a0] ring-[#35d07f]/30'}"
		>
			{stockLabel}
		</span>
	</div>

	<div class="flex flex-1 flex-col gap-3 p-4">
		<div class="flex flex-col gap-1">
			<span class="text-[11px] font-medium uppercase tracking-wider text-[#35d07f]">
				{item.category}
			</span>
			<h3 class="break-words text-base font-semibold leading-snug text-[#f4f4f5]">
				{item.title}
			</h3>
		</div>

		<div class="mt-auto flex flex-col gap-3">
			<div class="flex items-baseline justify-between gap-3">
				<span class="text-xl font-bold text-[#f4f4f5]">{priceLabel}</span>
				<span class="font-mono text-[11px] text-[#8b8b93]">{item.sku}</span>
			</div>

			<div class="flex gap-2">
				<a
					href={buyHref}
					target="_blank"
					rel="noopener noreferrer"
					class="flex-1 rounded-lg bg-[#ff7a1a] px-4 py-2.5 text-center text-sm font-semibold text-[#161618] transition-colors duration-200 hover:bg-[#ff8f3d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff7a1a]"
				>
					Купить
				</a>
				{#if hasWiki}
					<a
						href={item.wiki_url}
						target="_blank"
						rel="noopener noreferrer"
						class="rounded-lg border border-[#3a3a40] px-4 py-2.5 text-center text-sm font-medium text-[#c7c7cf] transition-colors duration-200 hover:border-[#35d07f] hover:text-[#5ee0a0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#35d07f]"
					>
						Вики
					</a>
				{/if}
			</div>
		</div>
	</div>
</article>
