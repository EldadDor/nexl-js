import {ChangeDetectorRef, Component, ElementRef, HostListener} from '@angular/core';
import {Subscription} from 'rxjs';
import {MESSAGE_TYPE, MessageService} from "../../services/message.service";
import {AuthService} from "../../services/auth.service";
import {GlobalComponentsService} from "../../services/global-components.service";
import {ICONS} from "../../misc/messagebox/messagebox.component";
import {Theme, ThemeService} from "../../services/theme.service";

@Component({standalone: false, 
  selector: '.app-auth-menu',
  templateUrl: './auth-menu.component.html',
  styleUrls: ['./auth-menu.component.css']
})
export class AuthMenuComponent {
  subscription: Subscription;
  isLoggedIn: boolean | null = null; // null until the server answers
  username = '';
  isAdmin = false;
  isMenuOpen = false;
  currentTheme: Theme = ThemeService.get();

  constructor(private messageService: MessageService, private authService: AuthService, private globalComponentsService: GlobalComponentsService,
              private cdr: ChangeDetectorRef, private element: ElementRef<HTMLElement>) {
    this.subscription = this.messageService.getMessage().subscribe(message => {
      if (message.type === MESSAGE_TYPE.AUTH_CHANGED) {
        const status = message.data;
        this.isLoggedIn = !!status.isLoggedIn;
        this.username = status.username;
        this.isAdmin = status.isAdmin;
        this.isMenuOpen = false;
        // the status arrives from an HTTP response, which doesn't refresh the view by itself
        this.cdr.detectChanges();
      }
    });
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget) {
    if (!this.element.nativeElement.contains(target as Node)) {
      this.isMenuOpen = false;
    }
  }

  @HostListener('document:keydown.escape')
  closeMenu() {
    this.isMenuOpen = false;
  }

  logout() {
    this.closeMenu();
    this.globalComponentsService.loader.open();

    this.authService.logout().subscribe(
      _ => {
        this.globalComponentsService.loader.close();
        this.authService.refreshStatus();
      },
      err => {
        this.globalComponentsService.loader.close();
        this.globalComponentsService.messageBox.openSimple(ICONS.ERROR, err.statusText);
        console.log(err);
      }
    );
  }

  openLoginWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_LOGIN_WINDOW);
  }

  openRegisterWindow() {
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_REGISTER_WINDOW);
  }

  openChangePasswordWindow() {
    this.closeMenu();
    this.messageService.sendMessage(MESSAGE_TYPE.OPEN_CHANGE_PASSWORD_WINDOW);
  }

  toggleTheme() {
    this.currentTheme = ThemeService.toggle();
    this.messageService.sendMessage(MESSAGE_TYPE.UPDATE_UI);
  }
}
