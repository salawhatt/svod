import { ChangeDetectionStrategy, Component, input } from '@angular/core';

type IconName =
  | 'building'
  | 'chevron'
  | 'sliders'
  | 'check'
  | 'file'
  | 'download'
  | 'corner-down-right'
  | 'truck';

@Component({
  selector: 'app-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ':host { display: inline-flex; flex: none; }',
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linejoin="round"
      stroke-linecap="round"
      aria-hidden="true"
    >
      <use [attr.href]="'icons.svg#' + name()" />
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly size = input(18);
}
