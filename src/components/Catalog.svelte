<script lang="ts">
	import type { CatalogItem } from '../types/catalog';
	import ProductCard from './ProductCard.svelte';

	let { items }: { items: CatalogItem[] } = $props();

	let query = $state('');
	let activeCategory = $state('Все');

	const categories = $derived(['Все', ...new Set(items.map((item) => item.category))]);
	const filtered = $derived(
		items.filter((item) => {
			const matchesCategory = activeCategory === 'Все' || item.category === activeCategory;
			const matchesQuery = item.title
				.toLowerCase()
				.includes(query.trim().toLowerCase());
			return matchesCategory && matchesQuery;
		}),
	);
	const isEmpty = $derived(filtered.length === 0);
</script>

<section class="flex flex-col gap-6">
	<div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
		<div class="relative w-full md:max-w-sm">
			<label for="catalog-search" class="sr-only">Поиск по названию</label>
			<svg
				class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8b93]"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="2"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<circle cx="11" cy="11" r="8" />
				<path d="m21 21-4.3-4.3" />
			</svg>
			<input
				id="catalog-search"
				type="search"
				bind:value={query}
				placeholder="Поиск по названию…"
				class="w-full rounded-xl border border-[#2c2c30] bg-[#202022] py-2.5 pl-10 pr-4 text-sm text-[#f4f4f5] placeholder:text-[#8b8b93] transition-colors duration-200 focus:border-[#ff7a1a] focus:outline-none"
			/>
		</div>

		<div class="flex flex-wrap gap-2" role="group" aria-label="Фильтр по категориям">
			{#each categories as category (category)}
				<button
					type="button"
					aria-pressed={activeCategory === category}
					onclick={() => (activeCategory = category)}
					class="rounded-full border px-4 py-1.5 text-sm font-medium transition-colors duration-200 {activeCategory ===
					category
						? 'border-[#ff7a1a] bg-[#ff7a1a]/15 text-[#ff9a4d]'
						: 'border-[#2c2c30] bg-[#202022] text-[#c7c7cf] hover:border-[#3a3a40] hover:text-[#f4f4f5]'}"
				>
					{category}
				</button>
			{/each}
		</div>
	</div>

	{#if isEmpty}
		<div
			class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-[#2c2c30] bg-[#202022]/60 px-6 py-16 text-center"
		>
			<svg
				class="h-10 w-10 text-[#5a5a63]"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"
				stroke-linecap="round"
				stroke-linejoin="round"
				aria-hidden="true"
			>
				<circle cx="11" cy="11" r="8" />
				<path d="m21 21-4.3-4.3" />
				<path d="M8 11h6" />
			</svg>
			<p class="text-base font-medium text-[#c7c7cf]">Ничего не найдено</p>
			<p class="text-sm text-[#8b8b93]">Попробуйте изменить запрос или выбрать другую категорию.</p>
		</div>
	{:else}
		<div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
			{#each filtered as item (item.sku)}
				<ProductCard {item} />
			{/each}
		</div>
	{/if}
</section>
