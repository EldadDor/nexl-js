import {Component, DOCUMENT, ElementRef, inject, signal, viewChild} from '@angular/core';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {MatMenuModule, MatMenuTrigger} from '@angular/material/menu';
import {MESSAGE_TYPE, MessageService} from "../../services/message.service";

@Component({
  selector: '.app-main-menu',
  imports: [MatMenuModule],
  templateUrl: './main-menu.component.html',
  styleUrls: ['./main-menu.component.css'],
  host: {
    '(document:click)': 'closeOnOutsideClick($event)'
  }
})
export class MainMenuComponent {
  private readonly document = inject(DOCUMENT);
  private readonly menuBar = viewChild.required<ElementRef<HTMLElement>>('menuBar');
  private activeMenu?: MatMenuTrigger;

  readonly hasOpenTabs = signal(false);
  readonly hasReadPermission = signal(false);
  readonly hasWritePermission = signal(false);
  readonly isAdmin = signal(false);

  constructor(private messageService: MessageService) {
    this.messageService.getMessage().pipe(takeUntilDestroyed()).subscribe(message => {
      switch (message?.type) {
        case MESSAGE_TYPE.AUTH_CHANGED: {
          const status = message.data;
          this.hasReadPermission.set(!!status.hasReadPermission);
          this.hasWritePermission.set(!!status.hasWritePermission);
          this.isAdmin.set(!!status.isAdmin);
          break;
        }
        case MESSAGE_TYPE.TABS_COUNT_CHANGED:
          this.hasOpenTabs.set(message.data > 0);
          break;
      }
    });
  }

  openOnHover(event: PointerEvent, trigger: MatMenuTrigger) {
    if (event.pointerType === 'mouse') {
      trigger.openMenu();
    }
  }

  setActiveMenu(trigger: MatMenuTrigger) {
    if (this.activeMenu?.menuOpen && this.activeMenu !== trigger) {
      this.closeWithoutRestoringFocus(this.activeMenu);
    }
    this.activeMenu = trigger;
  }

  closeOnOutsideClick(event: MouseEvent) {
    // The menus have no backdrop so neighboring triggers still receive pointer events.
    const activeMenu = this.activeMenu;
    const target = event.target;
    if (!activeMenu?.menuOpen || !(target instanceof Node)) {
      return;
    }

    const panel = activeMenu.menu && this.document.getElementById(activeMenu.menu.panelId);
    if (!this.menuBar().nativeElement.contains(target) && !panel?.contains(target)) {
      this.closeWithoutRestoringFocus(activeMenu);
    }
  }

  private closeWithoutRestoringFocus(trigger: MatMenuTrigger) {
    const restoreFocus = trigger.restoreFocus;
    trigger.restoreFocus = false;
    try {
      trigger.closeMenu();
    } finally {
      trigger.restoreFocus = restoreFocus;
    }
  }

  saveFileToStorage() {
    this.messageService.sendMessage(MESSAGE_TYPE.SAVE_FILE_TO_STORAGE);
  }

  closeAllTabs() {
    this.messageService.sendMessage(MESSAGE_TYPE.CLOSE_ALL_TABS);
  }

  createExamplesFile() {
    this.messageService.sendMessage(MESSAGE_TYPE.VIEW_EXAMPLES);
  }

  toggleArgsWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.TOGGLE_ARGS_WINDOW);
  }

  toggleBottomPanel() {
    this.messageService.sendMessage(MESSAGE_TYPE.TOGGLE_BOTTOM_PANEL);
  }

  evaluateNexlExpression() {
    this.messageService.sendMessage(MESSAGE_TYPE.EVAL_NEXL_EXPRESSION);
  }

  openAppearanceWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_APPEARANCE_WINDOW);
  }

  openPermissionsWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_PERMISSIONS_WINDOW);
  }

  openSettingsWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_SETTINGS_WINDOW);
  }

  openAboutWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_ABOUT_WINDOW);
  }

  findFile() {
    this.messageService.sendMessage(MESSAGE_TYPE.FIND_FILE);
  }

  findInFiles() {
    this.messageService.sendMessage(MESSAGE_TYPE.FIND_IN_FILES);
  }

  openSearchResults() {
    this.messageService.sendMessage(MESSAGE_TYPE.SEARCH_RESULTS);
  }

  openUsersWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.USERS_WINDOW);
  }

  prettifyFile() {
    this.messageService.sendMessage(MESSAGE_TYPE.PRETTIFY_FILE);
  }

  openNexlDemo() {
    window.open('http://www.nexl-js.com/demo/3.1.0/demo.php', '_blank');
  }

  openServiceSearch() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_SERVICE_SEARCH);
  }

  openVersionHistory() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_VERSION_HISTORY_ACTIVE);
  }

  webhooks() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_WEBHOOKS_DIALOG);
  }
}
