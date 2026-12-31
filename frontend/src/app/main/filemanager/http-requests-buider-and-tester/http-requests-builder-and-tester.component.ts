import {afterNextRender, AfterViewInit, ChangeDetectorRef, Component, ElementRef, inject, Injector, signal, ViewChild} from '@angular/core';
import {MESSAGE_TYPE, MessageService} from "../../services/message.service";
import {GlobalComponentsService} from "../../services/global-components.service";
import {HttpRequestService} from "../../services/http.requests.service";
import {ArgsComponent} from "./args/args.component";
import {environment} from '../../../../environments/environment';
import {
  ARGS,
  EXPRESSION_SPLITTER_VERTICAL,
  EXPRESSIONS,
  LocalStorageService,
  OPEN_URL_WARNING_MESSAGE,
  PRETTIFY_BUTTON_STATE
} from "../../services/localstorage.service";
import {jqxComboBoxComponent} from "jqwidgets-scripts/jqwidgets-ts/angular_jqxcombobox";
import {AppearanceService} from "../../services/appearance.service";
import {UtilsService} from "../../services/utils.service";
import $ from 'jquery';

interface ExecutionHistoryItem {
  icon: string;
  message: string;
}

@Component({standalone: false, 
  selector: '.app-http-requests-builder-and-tester',
  templateUrl: './http-requests-builder-and-tester.component.html',
  styleUrls: ['./http-requests-builder-and-tester.component.css']

})
export class HttpRequestsBuilderAndTesterComponent implements AfterViewInit {
  @ViewChild('nexlExpression') nexlExpression: jqxComboBoxComponent;
  @ViewChild('argsWindow') argsWindow: ArgsComponent;
  @ViewChild('historyList', {read: ElementRef}) private historyList: ElementRef<HTMLElement>;
  private readonly injector = inject(Injector);
  private readonly changeDetector = inject(ChangeDetectorRef);
  readonly splitterKey = EXPRESSION_SPLITTER_VERTICAL;
  readonly executionHistory = signal<ExecutionHistoryItem[]>([]);
  readonly selectedHistoryItem = signal<ExecutionHistoryItem | undefined>(undefined);

  nexlExpressions: any = {};
  nexlArgs = {};
  REFRESHGING = ['Refreshing... Please wait...'];
  source = [];

  output: string = '';
  originalOutput: string = '';
  isPrettify = LocalStorageService.loadObj(PRETTIFY_BUTTON_STATE, true);

  url: string = '';
  urlEncoded: string = '';
  hasReadPermission = false;
  tabsCount = 0;
  relativePath: string = '';

  tabsInfo: any = {};

  constructor(private messageService: MessageService, private globalComponentsService: GlobalComponentsService, private http: HttpRequestService) {
    this.nexlExpressions = LocalStorageService.loadObj(EXPRESSIONS, {});
    this.nexlArgs = LocalStorageService.loadObj(ARGS, {});

    this.messageService.getMessage().subscribe(msg => {
      this.handleMessages(msg);
    });
  }

  handleMessages(msg: any) {
    switch (msg.type) {
      case MESSAGE_TYPE.AUTH_CHANGED: {
        this.updatePermissions(msg.data);
        return;
      }

      case MESSAGE_TYPE.TABS_COUNT_CHANGED: {
        this.tabsCountChanged(msg.data);
        return;
      }

      case MESSAGE_TYPE.EVAL_NEXL_EXPRESSION: {
        this.eval();
        return;
      }

      case MESSAGE_TYPE.TAB_SELECTED: {
        this.tabSelected(msg.data);
        return;
      }

      case MESSAGE_TYPE.TOGGLE_ARGS_WINDOW: {
        if (!this.isDisabled()) {
          this.argsWindow.toggleOpen();
        }
        return;
      }

      case MESSAGE_TYPE.TAB_CONTENT_CHANGED: {
        this.tabContentChanged(msg.data);
        return;
      }

      case MESSAGE_TYPE.TAB_CLOSED: {
        delete this.tabsInfo[msg.data];
        return;
      }

      case MESSAGE_TYPE.ITEM_MOVED: {
        this.itemMoved(msg.data);
        return;
      }

      case MESSAGE_TYPE.TIMER: {
        this.onTimer(msg.data);
        return;
      }

      case MESSAGE_TYPE.ARGS_CHANGED: {
        this.argsChanged(msg.data);
        return;
      }

      case MESSAGE_TYPE.HORIZONTAL_SLITTER_RESIZED: {
        this.handleHorizontalSplitterResize(msg.data);
        return;
      }
    }
  }

  handleHorizontalSplitterResize(data: any) {
    // after repositioning a combo it can lose a value, storing the value and restoring it after repositioning
    const val = this.getNexlExpression();

    const dropDownHeight = data.height - 90;

    if (dropDownHeight < 50) {
      this.nexlExpression.dropDownVerticalAlignment('top');
      this.nexlExpression.dropDownHeight(200);
    } else {
      this.nexlExpression.dropDownVerticalAlignment('bottom');
      this.nexlExpression.dropDownHeight(dropDownHeight);
    }

    this.setNexlExpression(val);

  }

  onTimer(timerCounter: number) {
    if (timerCounter % 2 === 0) {
      LocalStorageService.storeObj(EXPRESSIONS, this.nexlExpressions);
      LocalStorageService.storeObj(ARGS, this.nexlArgs);
    }
  }

  itemMoved(data: any) {
    // for directories
    if (data.isDir === true) {
      if (UtilsService.pathIndexOf(this.relativePath, data.oldRelativePath) !== 0) {
        return;
      }

      this.relativePath = data.newRelativePath + this.relativePath.substr(data.oldRelativePath.length);
      return;
    }

    // updating expressions
    const expression = this.nexlExpressions[this.relativePath];
    delete this.nexlExpressions[this.relativePath];
    this.relativePath = data.newRelativePath;
    this.nexlExpressions[this.relativePath] = expression;

    // updating tabs
    const item = this.tabsInfo[data.oldRelativePath];
    if (item !== undefined) {
      delete this.tabsInfo[data.oldRelativePath];
      this.tabsInfo[data.newRelativePath] = item;
    }

    this.updateUrl();
  }

  tabContentChanged(tabInfo: any) {
    this.tabsInfo[tabInfo.relativePath] = tabInfo;
  }

  tabSelected(relativePath: string) {
    this.relativePath = relativePath;
    const value = this.nexlExpressions[this.relativePath] || '';
    this.source = value === '' ? this.REFRESHGING : [value];
    this.changeDetector.markForCheck();
    setTimeout(() => {
      this.setNexlExpression(value);
      this.updateUrl();
    }, 100);
    this.messageService.sendMessage(MESSAGE_TYPE.SET_ARGS, this.nexlArgs[this.relativePath] || []);
  }

  updatePermissions(data: any) {
    if (data.hasReadPermission === this.hasReadPermission) {
      return;
    }

    this.hasReadPermission = data.hasReadPermission;
    this.updateComponentsState();
  }

  addExecutionHistoryItem(relativePath: string, httpStatus: number, msg: string) {
    const success = httpStatus >= 200 && httpStatus < 300;
    const icon = success ? 'ok.png' : httpStatus === 555 || httpStatus === 556 ? 'prohibit.png' : 'remove.png';
    let result = msg ?? '';
    if (httpStatus === 555) {
      result = 'Got undefined value';
    } else if (httpStatus === 556) {
      result = 'Got null value';
    } else if (success && result.length >= 30) {
      result = `${result.slice(0, 30)}...`;
    }
    const item: ExecutionHistoryItem = {
      icon,
      message: `| ${COMMON_UTILS.formatDateAndTime()} | [${relativePath}] -> ${result.replace('\n', ' ')}`
    };
    const maxItemsCount = AppearanceService.load()['max-execution-history-items'];
    this.executionHistory.update(items => [...(items.length >= maxItemsCount ? items.slice(1) : items), item]);
    this.selectedHistoryItem.set(item);
    afterNextRender({
      mixedReadWrite: () => {
        const list = this.historyList.nativeElement;
        list.scrollTop = list.scrollHeight;
      }
    }, {injector: this.injector});
  }

  eval() {
    if (this.isDisabled()) {
      return;
    }

    const tabInfo = this.globalComponentsService.storageFilesEditorComponent.getCurrentTabInfo();

    if (tabInfo === undefined) {
      return;
    }

    let data: any = {};

    if (tabInfo.fileContent !== undefined) {
      data[DI_CONSTANTS.FILE_BODY] = tabInfo.fileContent;
    }

    const expr = this.getNexlExpression();
    if (expr !== '') {
      data.expression = expr;
    }

    const currentArgs = this.resolveCurrentArgs();

    // args
    for (let key in currentArgs) {
      data[key] = currentArgs[key];
    }

    data = new URLSearchParams(data).toString();
    this.globalComponentsService.loader.open();

    console.log(data);

    // evaluating nexl expression
    this.http.post2Root(data, tabInfo.relativePath, 'text').subscribe(
      (info: any) => {
        this.originalOutput = info.body;
        this.output = this.prettifyIfNeeded();
        this.addExecutionHistoryItem(tabInfo.relativePath, 200, info.body);
        this.globalComponentsService.loader.close();
      },
      (err) => {
        this.output = '';
        this.addExecutionHistoryItem(tabInfo.relativePath, err.status, err.statusText);
        this.globalComponentsService.loader.close();
        console.log(err);
      }
    );
  }

  prettifyIfNeeded() {
    if (!this.isPrettify) {
      return this.originalOutput;
    }

    try {
      return JSON.stringify(JSON.parse(this.originalOutput), null, 2);
    } catch (e) {
      return this.originalOutput;
    }
  }

  args() {
    if (this.isDisabled()) {
      return;
    }

    this.argsWindow.toggleOpen();
  }

  onKeyPress(event) {
    if (event.keyCode === 13) {
      this.eval();
      return;
    }
  }

  private tabsCountChanged(tabsCount: number) {
    this.tabsCount = tabsCount;
    if (tabsCount < 1) {
      this.messageService.sendMessage(MESSAGE_TYPE.SET_ARGS, []);
    }
    this.updateComponentsState();
  }

  private updateComponentsState() {
    this.nexlExpression.disabled(this.isDisabled());
    this.updateUrl();
  }

  isDisabled() {
    return !this.hasReadPermission || this.tabsCount < 1;
  }

  updateUrl() {
    this.changeDetector.markForCheck();
    if (this.isDisabled()) {
      this.url = '';
      this.urlEncoded = '';
      return;
    }

    const rootUrl = environment.rootUrl;
    const relativePathSlashed = this.relativePath.replace(/^[\\/]/, '/').replace(/\\/g, '/');
    const url = rootUrl + relativePathSlashed;
    const expression = this.getNexlExpression();
    const argsAsArray = this.args2Array();

    if (expression !== '') {
      argsAsArray.unshift({
        key: 'expression',
        value: expression
      });
    }

    const argsAsStr = this.args2Str(argsAsArray, false);
    const argsAsStrEncoded = this.args2Str(argsAsArray, true);

    // updating this.url, this.urlEncoded
    if (argsAsStr === '') {
      this.url = url;
      this.urlEncoded = url;
    } else {
      this.url = url + '?' + argsAsStr;
      this.urlEncoded = url + '?' + argsAsStrEncoded;
    }
  }

  args2Array() {
    const currentArgs = this.resolveCurrentArgs();
    const result = [];
    for (let key in currentArgs) {
      result.push({
        key: key,
        value: currentArgs[key]
      });
    }

    return result;
  }

  args2Str(args: any[], encode: boolean) {
    let result = '';
    args.forEach(
      (item) => {
        result += item.key;
        result += '=';
        result += encode ? encodeURIComponent(item.value) : item.value;
        result += '&';
      });

    // removing last ampersand if present
    return result.replace(/&$/, '');
  }

  ngAfterViewInit() {
    this.getNexlExpressionNativeElement().on('input', () => {
      this.nexlExpressions[this.relativePath] = this.getNexlExpression();
      this.updateUrl();
    });
  }

  onUrlClickWhenNewFile() {
    const opts = {
      title: 'Information',
      label: `The [${this.relativePath}] JavaScript file was newly created and not saved. It doesn't exist on server and not accessible outside. First save this file and after that you can access it by URL`,
      callback: (dontShowAgain: boolean) => {
      }
    };

    this.globalComponentsService.messageBox.open(opts);
  }

  onUrlClickWhenJSChanged() {
    if (LocalStorageService.loadRaw(OPEN_URL_WARNING_MESSAGE) === false.toString()) {
      window.open(this.urlEncoded);
      return false;
    }

    const opts = {
      title: 'Information',
      label: `Please note the [${this.relativePath}] JavaScript file was modified. You can get different results until you save it`,
      checkBoxText: 'Don\'t show this message again',
      callback: (dontShowAgain: boolean) => {
        window.open(this.urlEncoded);
        LocalStorageService.storeRaw(OPEN_URL_WARNING_MESSAGE, !dontShowAgain);
      }
    };

    this.globalComponentsService.messageBox.open(opts);
  }

  onUrlClick() {
    // is new file ?
    if (this.tabsInfo[this.relativePath] !== undefined && this.tabsInfo[this.relativePath].isNewFile === true) {
      this.onUrlClickWhenNewFile();
      return false;
    }

    // is changed ?
    if (this.tabsInfo[this.relativePath] !== undefined && this.tabsInfo[this.relativePath].isChanged === true) {
      this.onUrlClickWhenJSChanged();
      return false;
    }

    // opening URL
    window.open(this.urlEncoded);

    return false;
  }

  onPrettify() {
    this.isPrettify = !this.isPrettify;
    LocalStorageService.storeObj(PRETTIFY_BUTTON_STATE, this.isPrettify);

    this.output = this.prettifyIfNeeded();
  }

  private resolveCurrentArgs() {
    const args = this.nexlArgs[this.relativePath] || [];
    const result = {};

    args.forEach(item => {
      if (item.disabled !== true) {
        result[item.key] = item.value;
      }
    });

    return result;
  }

  private argsChanged(data) {
    if (this.tabsCount > 0) {
      this.nexlArgs[this.relativePath] = data;
    }
    LocalStorageService.storeObj(ARGS, this.nexlArgs);
    this.updateUrl();
  }

  nexlExpreessionOnOpen(event: any) {
    const currentVal = this.getNexlExpression();
    this.source = this.REFRESHGING;

    const tabInfo = this.globalComponentsService.storageFilesEditorComponent.getCurrentTabInfo();
    const requestData = {
      relativePath: this.relativePath
    };
    if (tabInfo !== undefined && tabInfo.fileContent !== undefined) {
      requestData[DI_CONSTANTS.FILE_BODY] = tabInfo.fileContent;
    }

    this.http.post(requestData, REST_URLS.STORAGE.URLS.METADATA, 'json').subscribe(
      (result: any) => {
        this.source = result.body.md;
        if (this.source.length < 1) {
          this.source = [''];
        }
        setTimeout(() => {
          this.nexlExpression.disabled(false);
          this.setNexlExpression(currentVal);
        }, 100);
        this.globalComponentsService.loader.close();
      },
      err => {
        this.globalComponentsService.loader.close();
        console.log('Failed to parse a file');
        console.log(err);
        this.source = [''];
        setTimeout(() => {
          this.nexlExpression.disabled(false);
        }, 100);
      });
  }

  onSelect() {
    this.nexlExpressions[this.relativePath] = this.getNexlExpression();
    this.updateUrl();
  }

  onChange() {
  }

  getNexlExpression() {
    return this.getNexlExpressionNativeElement().val();
  }

  setNexlExpression(val) {
    this.nexlExpression.val(val);
    this.getNexlExpressionNativeElement().val(val);
  }

  getNexlExpressionNativeElement() {
    return $(this.nexlExpression.elementRef.nativeElement).find('input');
  }
}
