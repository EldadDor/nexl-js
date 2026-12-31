import {Component, viewChild} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MESSAGE_TYPE, MessageService} from '../services/message.service';
import {MAIN_HORIZONTAL, MAIN_VERTICAL} from '../services/localstorage.service';
import {SplitPaneComponent} from './split-pane/split-pane.component';

@Component({
  standalone: false,
  selector: '.app-content',
  templateUrl: './content.component.html',
  styleUrls: ['./content.component.css']
})
export class ContentComponent {
  readonly horizontalKey = MAIN_HORIZONTAL;
  readonly verticalKey = MAIN_VERTICAL;

  private readonly httpSplit = viewChild.required<SplitPaneComponent>('httpSplit');
  private httpHeight: number | undefined;

  constructor(private messageService: MessageService) {
    this.messageService.getMessage().pipe(takeUntilDestroyed()).subscribe(message => {
      if (message?.type === MESSAGE_TYPE.TOGGLE_BOTTOM_PANEL) {
        this.httpSplit().toggleCollapsed();
      }
    });
  }

  editorResized() {
    this.messageService.sendMessage(MESSAGE_TYPE.CONTENT_AREA_RESIZED);
  }

  httpResized(height: number) {
    if (height !== this.httpHeight) {
      this.httpHeight = height;
      this.messageService.sendMessage(MESSAGE_TYPE.HORIZONTAL_SLITTER_RESIZED, {height});
    }
  }
}
