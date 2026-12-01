import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Hero } from './components/hero/hero';
import { QuoteBand } from './components/quote-band/quote-band';
import { CategoryTabs } from './components/category-tabs/category-tabs';
import { FeaturedProducts } from './components/featured-products/featured-products';
import { Workshop } from './components/workshop/workshop';
import { CraftRelaxation } from './components/craft-relaxation/craft-relaxation';
import { GuaranteesBand } from './components/guarantees-band/guarantees-band';
// import { Product } from '../../shared/models/products/products.model';

@Component({
  selector: 'app-home',
  imports: [Hero, QuoteBand, CategoryTabs, FeaturedProducts, Workshop, CraftRelaxation, GuaranteesBand],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {
  // onAddToBag(product: Product): void {
  //   // CartService — se implementa en Fase 4
  //   console.warn('Add to bag:', product.name);
  // }
}
