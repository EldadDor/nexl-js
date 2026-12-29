import { platformBrowser } from '@angular/platform-browser';
import { AppModule } from './app/app-module';
import { ThemeService } from './app/main/services/theme.service';

ThemeService.init();

platformBrowser().bootstrapModule(AppModule)
  .catch(err => console.error(err));
