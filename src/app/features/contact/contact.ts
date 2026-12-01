import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { TranslocoDirective } from '@jsverse/transloco';
import { environment } from '../../../environments/environment';
import { Callout } from '../../shared/components/ui/callout/callout';

@Component({
  selector: 'app-contact',
  imports: [TranslocoDirective, NgOptimizedImage, Callout],
  templateUrl: './contact.html',
  styleUrl: './contact.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Contact {
  readonly contactInfo = environment.contact;
  readonly whatsappUrl = `https://wa.me/${environment.contact.whatsappNumber}`;
  readonly mailtoUrl = `mailto:${environment.contact.email}`;
}
