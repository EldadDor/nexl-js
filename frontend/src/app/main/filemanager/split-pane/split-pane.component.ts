import {
  afterNextRender, Component, computed, DestroyRef, ElementRef, inject, input, OnInit, output, signal, viewChild
} from '@angular/core';
import {LocalStorageService} from '../../services/localstorage.service';

const GUTTER_SIZE = 8;

interface SavedPane {
  size?: string | number;
  collapsed?: boolean;
}

@Component({
  selector: 'nexl-split-pane',
  templateUrl: './split-pane.component.html',
  styleUrl: './split-pane.component.css',
  host: {
    '[class.stacked]': 'stacked()',
    '[style.grid-template-columns]': 'stacked() ? null : tracks()',
    '[style.grid-template-rows]': 'stacked() ? tracks() : null'
  }
})
export class SplitPaneComponent implements OnInit {
  readonly storageKey = input.required<string>();
  readonly initialSize = input.required<number>();
  readonly paneLabel = input.required<string>();
  readonly stacked = input(false);
  readonly collapseFirst = input(false);
  readonly firstMin = input(0);
  readonly secondMin = input(0);
  readonly paneResize = output<number>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly firstPane = viewChild.required<ElementRef<HTMLElement>>('firstPane');
  private readonly secondPane = viewChild.required<ElementRef<HTMLElement>>('secondPane');
  private readonly extent = signal(0);
  private readonly size = signal(0);
  private drag?: { id: number; start: number; size: number };

  readonly collapsed = signal(false);
  readonly firstId = computed(() => `${this.storageKey()}-first`);
  readonly secondId = computed(() => `${this.storageKey()}-second`);
  readonly lowerLimit = computed(() => this.limit(this.firstMin()));
  readonly upperLimit = computed(() => 100 - this.limit(this.secondMin()));
  readonly firstSize = computed(() => {
    if (this.collapsed()) {
      return this.collapseFirst() ? 0 : 100;
    }
    return this.clamp(this.size());
  });
  readonly tracks = computed(() => {
    const first = this.firstSize();
    return `minmax(0, ${first}fr) ${GUTTER_SIZE}px minmax(0, ${100 - first}fr)`;
  });

  constructor() {
    afterNextRender(() => {
      const first = this.firstPane().nativeElement;
      const second = this.secondPane().nativeElement;
      const observer = new ResizeObserver(() => {
        this.extent.set(Math.max(0, (this.stacked() ? this.host.clientHeight : this.host.clientWidth) - GUTTER_SIZE));
        this.paneResize.emit(second.clientHeight);
      });
      observer.observe(this.host);
      observer.observe(first);
      observer.observe(second);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  ngOnInit() {
    const saved: readonly SavedPane[] = LocalStorageService.loadObj(this.storageKey(), []);
    const first = saved[0]?.size;
    const firstSize = parseFloat(String(first));
    const secondSize = parseFloat(String(saved[1]?.size));
    const percentage = typeof first === 'string' && first.endsWith('%')
      ? firstSize
      : 100 * firstSize / (firstSize + secondSize);
    this.size.set(percentage >= 0 && percentage <= 100 ? percentage : this.initialSize());
    this.collapsed.set(saved[this.collapseFirst() ? 0 : 1]?.collapsed === true);
  }

  toggleCollapsed() {
    this.collapsed.update(value => !value);
    this.save();
  }

  startResize(event: PointerEvent) {
    if (this.collapsed() || event.button !== 0 || this.drag) {
      return;
    }
    const handle = event.currentTarget;
    if (!(handle instanceof HTMLElement)) {
      return;
    }
    this.drag = {id: event.pointerId, start: this.pointerPosition(event), size: this.firstSize()};
    handle.setPointerCapture(event.pointerId);
  }

  resize(event: PointerEvent) {
    if (event.pointerId === this.drag?.id && this.extent() > 0) {
      const delta = this.pointerPosition(event) - this.drag.start;
      this.size.set(this.clamp(this.drag.size + 100 * delta / this.extent()));
    }
  }

  finishResize(event: PointerEvent) {
    if (event.pointerId === this.drag?.id) {
      this.drag = undefined;
      this.save();
    }
  }

  resizeWithKeyboard(event: KeyboardEvent) {
    const decrease = this.stacked() ? 'ArrowUp' : 'ArrowLeft';
    const increase = this.stacked() ? 'ArrowDown' : 'ArrowRight';
    let size: number;
    switch (event.key) {
      case decrease: size = this.firstSize() - 2; break;
      case increase: size = this.firstSize() + 2; break;
      case 'Home': size = this.lowerLimit(); break;
      case 'End': size = this.upperLimit(); break;
      default: return;
    }
    if (!this.collapsed()) {
      event.preventDefault();
      this.size.set(this.clamp(size));
      this.save();
    }
  }

  private pointerPosition(event: PointerEvent) {
    return this.stacked() ? event.clientY : event.clientX;
  }

  private limit(min: number) {
    const extent = this.extent();
    // Share the available space proportionally if both minima cannot fit.
    return extent > 0 ? 100 * min / Math.max(extent, this.firstMin() + this.secondMin()) : 0;
  }

  private clamp(size: number) {
    return Math.max(this.lowerLimit(), Math.min(this.upperLimit(), size));
  }

  private save() {
    const first = this.size();
    LocalStorageService.storeObj(this.storageKey(), [
      {size: `${first}%`, min: this.firstMin(), collapsible: this.collapseFirst(), collapsed: this.collapseFirst() && this.collapsed()},
      {size: `${100 - first}%`, min: this.secondMin(), collapsible: !this.collapseFirst(), collapsed: !this.collapseFirst() && this.collapsed()}
    ]);
  }
}
