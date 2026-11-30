import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Hero } from './components/hero/hero';
import { CategoryTabs } from './components/category-tabs/category-tabs';
import { Manifesto } from './components/manifesto/manifesto';
import { Creations } from './components/creations/creations';

@Component({
  selector: 'app-home',
  imports: [Hero, CategoryTabs, Manifesto, Creations],
  templateUrl: './home.html',
  styleUrl: './home.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
