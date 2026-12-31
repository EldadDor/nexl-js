import {Component, signal, ViewChild} from '@angular/core';
import {jqxWindowComponent} from "jqwidgets-scripts/jqwidgets-ts/angular_jqxwindow";
import {jqxButtonComponent} from "jqwidgets-scripts/jqwidgets-ts/angular_jqxbuttons";
import {MESSAGE_TYPE, MessageService} from "../../services/message.service";
import {UtilsService} from "../../services/utils.service";


@Component({standalone: false, 
  selector: 'app-httprequests',
  templateUrl: './httprequests.component.html',
  styleUrls: ['./httprequests.component.css']
})
export class HttpRequestsComponent {
  @ViewChild('window') window: jqxWindowComponent;
  @ViewChild('okButton') okButton: jqxButtonComponent;

  readonly items = signal<{title: string; example: string}[]>([]);

  constructor(private messageService: MessageService) {
    this.messageService.getMessage().subscribe(
      (message) => {
        switch (message.type) {
          case MESSAGE_TYPE.OPEN_HTTP_REQUESTS_WINDOW : {
            this.showHttpRequestsWindows(message.data);
            return;
          }
        }
      }
    );
  }

  showHttpRequestsWindows(value: any) {
    if (value === undefined) {
      return;
    }

    this.items.set(this.makeItems(value));
    this.window.open();
  }

  private makeItems(value: any) {
    let relativePath = value.relativePath;
    let file = relativePath === '/' ? relativePath : UtilsService.resolveFileName(relativePath);
    if (file.length > 30) {
      file = file.substr(0, 30) + '...';
    }
    relativePath = relativePath.replace(/\\/g, '/');
    relativePath = encodeURI(relativePath);
    const hostAndPost = window.location.href.split('/')[2];

    const fileMapping = [
      {
        title: `To get an [X] variable from the [${file}] file`,
        example: `wget 'http://${hostAndPost}${relativePath}?expression=\${X}'`

      },
      {
        title: `To set a value for the [X] variable from the [${file}] file`,
        example: `wget --post-data='relativePath=${relativePath}&varName=X&newValue=42' 'http://${hostAndPost}/nexl/storage/set-var'`
      },
      {
        title: `To get a [${file}] file content`,
        example: `wget --post-data='relativePath=${relativePath}' 'http://${hostAndPost}/nexl/storage/load-file-from-storage'`
      },
      {
        title: `To update the [${file}] file content`,
        example: `wget --post-data='relativePath=${relativePath}&content=// this is a new file content%0AmyVar = 79;' 'http://${hostAndPost}/nexl/storage/save-file-to-storage'`
      }
    ];

    const dirMapping = [
      {
        title: `To list files and dirs in the [${file}] directory`,
        example: `wget --post-data='relative-path=${relativePath}' 'http://${hostAndPost}/nexl/storage/list-files-and-dirs'`
      },
      {
        title: `To list files in the [${file}] directory`,
        example: `wget --post-data='relative-path=${relativePath}' 'http://${hostAndPost}/nexl/storage/list-files'`
      },
      {
        title: `To list dirs in the [${file}] directory`,
        example: `wget --post-data='relative-path=${relativePath}' 'http://${hostAndPost}/nexl/storage/list-dirs'`
      }
    ];

    return value.isDir === true ? dirMapping : fileMapping;
  }

  initContent = () => {
    this.okButton.createComponent();
  };

}
