import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

/**
 * In-app Plus Membership expiry reminder: shown 1 day before expiry and after expiry.
 * Dismissing hides it for the rest of the day.
 */
@Component({
    selector: 'app-membership-reminder',
    standalone: true,
    imports: [CommonModule, IonicModule],
    templateUrl: './membership-reminder.component.html',
    styleUrls: ['./membership-reminder.component.scss']
})
export class MembershipReminderComponent implements OnInit {
    state: 'expiring' | 'expired' | null = null;
    expiry: Date | null = null;

    private readonly DISMISS_KEY = 'civilworks_membership_reminder_dismissed';

    constructor(private authService: AuthService, private router: Router) { }

    ngOnInit() {
        this.refresh();
        // Re-check after the profile refresh so the latest expiry from the server is used
        this.authService.checkAuth().subscribe(() => this.refresh());
    }

    private refresh() {
        const state = this.authService.getMembershipReminderState();
        this.expiry = this.authService.getMembershipExpiry();
        this.state = state && !this.dismissedToday(state) ? state : null;
    }

    private dismissKey(state: string): string {
        const userId = (this.authService.getUser() as any)?.id || 'guest';
        return `${this.DISMISS_KEY}_${userId}_${state}`;
    }

    private dismissedToday(state: string): boolean {
        try {
            return localStorage.getItem(this.dismissKey(state)) === new Date().toDateString();
        } catch {
            return false;
        }
    }

    dismiss() {
        if (!this.state) return;
        try {
            localStorage.setItem(this.dismissKey(this.state), new Date().toDateString());
        } catch { }
        this.state = null;
    }

    renew() {
        this.router.navigate(['/membership-checkout'], {
            queryParams: { returnUrl: this.router.url }
        });
    }
}
