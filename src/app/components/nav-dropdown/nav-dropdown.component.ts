import { Component, OnInit, OnDestroy, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-nav-dropdown',
    standalone: true,
    imports: [CommonModule, IonicModule],
    templateUrl: './nav-dropdown.component.html',
    styleUrls: ['./nav-dropdown.component.scss']
})
export class NavDropdownComponent implements OnInit, OnDestroy {
    isOpen = false;
    currentUrl = '';
    activeSectorName = 'Construction';
    private routerSub?: Subscription;

    constructor(
        private router: Router,
        private elementRef: ElementRef
    ) { }

    ngOnInit() {
        this.currentUrl = this.router.url;
        this.loadActiveSector();

        this.routerSub = this.router.events
            .pipe(filter(e => e instanceof NavigationEnd))
            .subscribe((e: any) => {
                this.currentUrl = e.urlAfterRedirects || e.url;
                this.loadActiveSector();
                this.isOpen = false;
            });
    }

    ngOnDestroy() {
        this.routerSub?.unsubscribe();
    }

    loadActiveSector() {
        this.activeSectorName = localStorage.getItem('selectedSectorName') || 'Construction';
    }

    toggle() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.loadActiveSector();
            this.positionMenu();
        }
    }

    // Menu is anchored to the button's right edge. On narrow screens (or when the button is not at the
    // far right, e.g. next to the cart) shift/shrink it so the whole card stays inside the viewport.
    menuWidth: number | null = null;
    menuRight: number | null = null;
    private static readonly MENU_WIDTH = 320;
    private static readonly EDGE_GAP = 12;

    private positionMenu() {
        const vw = window.innerWidth || document.documentElement.clientWidth;
        const host = this.elementRef.nativeElement.querySelector('.nav-dropdown-host') as HTMLElement | null;
        if (!host || !vw) { this.menuWidth = null; this.menuRight = null; return; }
        const gap = NavDropdownComponent.EDGE_GAP;
        const width = Math.min(NavDropdownComponent.MENU_WIDTH, vw - gap * 2);
        const hostRight = host.getBoundingClientRect().right;
        let right = 0;                                   // offset from the button's right edge
        if (hostRight - width < gap) right = (hostRight - width) - gap;   // too far left: shift right (negative offset)
        if (hostRight - right > vw - gap) right = hostRight - (vw - gap); // never past the right edge
        this.menuWidth = width;
        this.menuRight = right;
    }

    @HostListener('window:resize')
    onResize() {
        if (this.isOpen) this.positionMenu();
    }

    close() {
        this.isOpen = false;
    }

    navigate(url: string) {
        this.isOpen = false;
        this.router.navigateByUrl(url);
    }

    isActive(url: string): boolean {
        return this.currentUrl.startsWith(url);
    }

    @HostListener('document:click', ['$event'])
    onDocumentClick(event: MouseEvent) {
        if (this.isOpen && !this.elementRef.nativeElement.contains(event.target)) {
            this.isOpen = false;
        }
    }

    @HostListener('document:keydown.escape')
    onEscape() {
        this.isOpen = false;
    }
}
