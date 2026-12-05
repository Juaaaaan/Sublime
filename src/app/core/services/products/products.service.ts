import { inject, Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';
import {
  Category,
  CollectionWithProducts,
  Product,
  ProductImage,
  StockItem,
} from '../../../shared/models/products/products.model';
import { MAGIC_NUMBERS } from '../../../shared/consts/numbers/numbers.const';

@Injectable({
  providedIn: 'root',
})
export class ProductsService {
  private supabase = inject(SupabaseService).client;

  private readonly PRODUCT_COLUMNS =
    'id, name, slug, description, price, is_customizable, badge';

  private readonly PRODUCT_RELATIONS = `
    collection:collections(name, slug),
    images:product_images(url, is_primary, sort_order)
  `;

  private readonly PRODUCT_QUERY = `
    ${this.PRODUCT_COLUMNS},
    category:categories(name, slug),
    ${this.PRODUCT_RELATIONS}
  `;

  /** Igual que PRODUCT_QUERY, pero con `!inner` para poder filtrar por el slug de la categoria. */
  private readonly PRODUCT_BY_CATEGORY_QUERY = `
    ${this.PRODUCT_COLUMNS},
    category:categories!inner(name, slug),
    ${this.PRODUCT_RELATIONS}
  `;

  /**
   * Las ultimas piezas publicadas, para «Latest Release» de la portada.
   *
   * **Lanza cuando la consulta falla**, en lugar de devolver `[]` (decision D-5 del change
   * `home-redesign`): mientras devolvia la lista vacia, una caida de Supabase se veia
   * exactamente igual que un catalogo sin piezas, y quien compra no podia saber si volver
   * mas tarde o si es que no hay nada. Quien llama decide como contarlo.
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
    return (data as unknown as Product[]).map(this.normalizeProduct);
  }

  /**
   * Todas las piezas activas, de cualquier categoria, de la mas reciente a la mas antigua.
   * Misma consulta y normalizacion que `getProductsByCategory`, sin el filtro de categoria
   * (`category` es un `left join`, asi que una pieza sin categoria tambien aparece).
   * Una tienda sin piezas devuelve `[]`; un fallo de Supabase **lanza**.
   */
  async getAllProducts(): Promise<Product[]> {
    const { data, error } = await this.supabase
      .from('products')
      .select(this.PRODUCT_QUERY)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as Product[]).map(this.normalizeProduct);
  }

  /**
   * Piezas activas de una categoria de joyeria, por slug. Una categoria sin piezas devuelve `[]`;
   * un fallo de Supabase **lanza**. No existe categoria de tote bags (son una constante de la web).
   */
  async getProductsByCategory(slug: string, limit?: number): Promise<Product[]> {
    let query = this.supabase
      .from('products')
      .select(this.PRODUCT_BY_CATEGORY_QUERY)
      .eq('is_active', true)
      .eq('category.slug', slug)
      .order('created_at', { ascending: false });

    if (limit !== undefined) {
      query = query.limit(limit);
    }

    const { data, error } = await query;
    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as Product[]).map(this.normalizeProduct);
  }

  /**
   * Colecciones activas con sus piezas activas, para `/colecciones`. Las colecciones salen por
   * fecha de creacion y, a igualdad, por nombre; sus piezas, de la mas reciente a la mas antigua.
   * Una coleccion sin piezas se descarta; un fallo de Supabase **lanza**.
   */
  async getCollectionsWithProducts(): Promise<CollectionWithProducts[]> {
    const { data, error } = await this.supabase
      .from('collections')
      .select(`id, name, slug, description, products(${this.PRODUCT_QUERY})`)
      .eq('is_active', true)
      .eq('products.is_active', true)
      .order('created_at', { ascending: true })
      .order('name', { ascending: true })
      .order('created_at', { referencedTable: 'products', ascending: false })
      .order('name', { referencedTable: 'products', ascending: true });

    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as CollectionWithProducts[])
      .filter((collection) => collection.products.length > MAGIC_NUMBERS.ZERO)
      .map((collection) => ({
        ...collection,
        description: collection.description ?? '',
        products: collection.products.map(this.normalizeProduct),
      }));
  }

  /** Categorias en su orden de presentacion (`sort_order`), no en el de insercion. */
  async getCategories(): Promise<Category[]> {
    const { data, error } = await this.supabase
      .from('categories')
      .select('name, slug, sort_order')
      .order('sort_order', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  /** Unidades disponibles. **Lanza** ante error: una caida no debe verse como «no hay stock». */
  async getAvailableStock(): Promise<StockItem[]> {
    const { data, error } = await this.supabase
      .from('stock_items')
      .select(`*, product:products(${this.PRODUCT_QUERY})`)
      .eq('status', 'available')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }
    return (data as unknown as StockItem[]).map((item) => ({
      ...item,
      product: this.normalizeProduct(item.product),
    }));
  }

  private normalizeProduct(p: Product): Product {
    return {
      ...p,
      // Columnas que la base deja a `null`.
      description: p.description ?? '',
      is_customizable: p.is_customizable ?? false,
      badge: p.badge ?? null,
      images: [...p.images].sort((a: ProductImage, b: ProductImage) => a.sort_order - b.sort_order),
    };
  }

  /**
   * Direccion de la imagen principal, sin token. Una URL firmada de Storage deja de valer sin el
   * suyo, asi que pasa a la publica equivalente (valido mientras el bucket sea publico).
   */
  getPrimaryImage(product: Product): string {
    const imgProduct =
      product.images.find((i) => i.is_primary)?.url ??
      product.images[MAGIC_NUMBERS.ZERO]?.url ??
      '';

    if (!imgProduct.includes('?token')) {
      return imgProduct;
    }
    const [address] = imgProduct.split('?');
    return address.replace('/storage/v1/object/sign/', '/storage/v1/object/public/');
  }
}
