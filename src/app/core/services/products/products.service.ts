import { inject, Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import { Product, ProductImage, StockItem } from '../../../shared/models/products/products.model';
import { MAGIC_NUMBERS } from '../../../shared/consts/numbers/numbers.const';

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

  /**
   * Las ultimas piezas publicadas, para «Latest Release» de la portada.
   *
   * **Lanza cuando la consulta falla**, en lugar de devolver `[]` (decision D-5 del change
   * `home-redesign`): mientras devolvia la lista vacia, una caida de Supabase se veia
   * exactamente igual que un catalogo sin piezas, y quien compra no podia saber si volver
   * mas tarde o si es que no hay nada. Quien llama decide como contarlo.
   *
   * `getAvailableStock()` sigue devolviendo `[]` ante error a proposito: ese es el mismo
   * defecto en `/stock` y pertenece a la capacidad de stock, no a este change.
   */
  async getFeaturedProducts(limit = MAGIC_NUMBERS.THREE): Promise<Product[]> {
    const { data, error } = await this.supabase
      .from('products')
      .select(this.PRODUCT_QUERY)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(error.message);
    }
    return data.map(this.normalizeProduct);
  }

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

  private normalizeProduct(p: Product): Product {
    return {
      ...p,
      images: p.images.sort((a: ProductImage, b: ProductImage) => a.sort_order - b.sort_order),
    };
  }

  getPrimaryImage(product: Product): string {
    const imgProduct =
      product.images.find((i) => i.is_primary)?.url ??
      product.images[MAGIC_NUMBERS.ZERO]?.url ??
      '';

    return imgProduct.includes('?token') ? imgProduct.split('?')[0] : imgProduct;
  }
}
