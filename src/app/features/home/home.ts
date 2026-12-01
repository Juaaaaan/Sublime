import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Hero } from './components/hero/hero';
import { QuoteBand } from './components/quote-band/quote-band';
import { CategoryTabs } from './components/category-tabs/category-tabs';
import { FeaturedProducts } from './components/featured-products/featured-products';
import { Workshop } from './components/workshop/workshop';
import { CraftRelaxation } from './components/craft-relaxation/craft-relaxation';
import { GuaranteesBand } from './components/guarantees-band/guarantees-band';

@Component({
  selector: 'app-home',
  imports: [
    Hero,
    QuoteBand,
    CategoryTabs,
    FeaturedProducts,
    Workshop,
    CraftRelaxation,
    GuaranteesBand,
  ],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
