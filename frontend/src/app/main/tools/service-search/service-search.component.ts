import {ChangeDetectorRef, Component, ElementRef, ViewChild} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {jqxWindowComponent} from "jqwidgets-scripts/jqwidgets-ts/angular_jqxwindow";
import {MESSAGE_TYPE, MessageService} from "../../services/message.service";
import {UtilsService} from "../../services/utils.service";

// The nexl file in storage which provides the directory() function
const CATALOG_PATH = '/jenkins/deployment/k8s/catalog/index.js';

interface Service {
  app: string;
  name: string;
  displayName: string;
  type: string;
  react: boolean;
  deployments: string[]; // "<environment>-<group>"
}

@Component({standalone: false,
  selector: 'app-service-search',
  templateUrl: './service-search.component.html',
  styleUrls: ['./service-search.component.css']
})
export class ServiceSearchComponent {
  @ViewChild('searchWindow') searchWindow: jqxWindowComponent;
  @ViewChild('nameInput') nameInput: ElementRef<HTMLInputElement>;

  services: Service[] = [];
  results: Service[] = [];
  environments: string[] = [];
  groups: string[] = [];
  types: string[] = [];

  name = '';
  selectedEnvironments = new Set<string>();
  selectedGroups = new Set<string>();
  type = '';
  reactOnly = false;

  loading = false;
  error = '';

  constructor(private httpClient: HttpClient, private messageService: MessageService, private cdr: ChangeDetectorRef) {
    this.messageService.getMessage().subscribe(message => {
      if (message.type === MESSAGE_TYPE.OPEN_SERVICE_SEARCH) {
        this.open();
      }
    });
  }

  open() {
    this.name = '';
    this.selectedEnvironments.clear();
    this.selectedGroups.clear();
    this.type = '';
    this.reactOnly = false;
    this.search();
    this.cdr.detectChanges();
    this.searchWindow.open();
    this.load();
  }

  onOpen() {
    // jqxWindow takes the focus for itself after opening, so ours has to come later
    setTimeout(() => this.nameInput.nativeElement.focus(), 100);
  }

  // Reloaded on every opening because the catalog files can change at any time
  load() {
    this.loading = true;
    this.error = '';

    this.httpClient.get<Service[]>(UtilsService.prefixRootlUrl(CATALOG_PATH), {params: {expression: '${directory()}'}}).subscribe({
      next: services => {
        this.services = services;
        const deployments = services.flatMap(service => service.deployments.map(item => item.split('-')));
        this.environments = this.unique(deployments.map(item => item[0]));
        this.groups = this.unique(deployments.map(item => item[1]));
        this.types = this.unique(services.map(service => service.type));
        this.finishLoading();
      },
      error: response => {
        this.services = [];
        this.error = `Failed to load [${CATALOG_PATH}] : ${typeof response.error === 'string' ? response.error : response.message}`;
        this.finishLoading();
      }
    });
  }

  private finishLoading() {
    this.loading = false;
    this.search();
    this.cdr.detectChanges();
  }

  private unique(values: string[]): string[] {
    return Array.from(new Set(values)).sort();
  }

  private normalize(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]/g, '');
  }

  toggle(selection: Set<string>, value: string) {
    if (!selection.delete(value)) {
      selection.add(value);
    }
    this.search();
  }

  search() {
    const name = this.normalize(this.name);

    this.results = this.services.filter(service =>
      (!name || [service.app, service.name, service.displayName].some(item => this.normalize(item).includes(name)))
      && (!this.type || service.type === this.type)
      && (!this.reactOnly || service.react)
      && service.deployments.some(item => this.matchesDeployment(item))
    );
  }

  // Environment and group must match within the same deployment
  matchesDeployment(deployment: string): boolean {
    const [environment, group] = deployment.split('-');
    return (!this.selectedEnvironments.size || this.selectedEnvironments.has(environment))
      && (!this.selectedGroups.size || this.selectedGroups.has(group));
  }
}
