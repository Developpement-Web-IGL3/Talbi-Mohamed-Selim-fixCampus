import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-section-placeholder',
  standalone: true,
  template: '<h1>{{ title }}</h1>'
})
export class SectionPlaceholderComponent {
  readonly title = inject(ActivatedRoute).snapshot.data['title'] as string;
}