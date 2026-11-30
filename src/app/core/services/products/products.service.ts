import { inject, Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import { Product, StockItem } from '../../../shared/models/products/products.model';
import { MAGIC_NUMBERS } from '../../../shared/consts/numbers/numbers.const';

/**
 * Consultas de catalogo contra Supabase.
 *
 * `getFeaturedProducts()` se retiro con la tarea 4.2 del change `home-redesign`: su unico
 * consumidor era la rejilla de destacados de la portada, que el frame `3:2905` no tiene
 * (decision D-9 de ese change). Con ella se fue `normalizeProduct()`, que solo ordenaba las
 * imagenes de esa consulta. Si vuelve a hacer falta —la ficha de producto del change 6, por
 * ejemplo—, se escribe entonces con el estado de error que el change 4 decida, en vez de
 * arrastrar un metodo muerto que devuelve `[]` ante un fallo.
 */
@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private supabase = inject(SupabaseService).client;

  private readonly PRODUCT_QUERY = `
    *,
    category:categories(name, slug),
    collection:collections(name, slug),
    images:product_images(url, is_primary, sort_order)
  `;

  async getAvailableStock(): Promise<StockItem[]> {
    const { data, error } = await this.supabase
      .from('stock_items')
      .select(`*, product:products(${this.PRODUCT_QUERY})`)
      .eq('status', 'available')
      .order('created_at', { ascending: false });

    if (error) {
      return [];
    }
    return data;
  }

  getPrimaryImage(product: Product): string {
    const imgProduct =
      product.images.find((i) => i.is_primary)?.url ??
      product.images[MAGIC_NUMBERS.ZERO]?.url ??
      '';

    return imgProduct.includes('?token') ? imgProduct.split('?')[0] : imgProduct;
  }
}
