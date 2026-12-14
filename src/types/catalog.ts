export interface CatalogItem {
	sku: string;
	title: string;
	category: string;
	price: number;
	stock: number;
	image: string;
	wiki_url: string | null;
}

export type Catalog = CatalogItem[];
