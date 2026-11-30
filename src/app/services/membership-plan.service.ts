import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface MembershipFeature { title: string; description: string; }

export interface MembershipPlan {
    price: number;
    duration_months: number;
    hero: { badge: string; title: string; subtitle: string; cta_label: string; assurance_label: string };
    header: { title: string; badge: string; subtitle: string };
    card: { name: string; tagline: string; period_label: string; features: MembershipFeature[] };
    summary: { line_label: string; gst_percent: number; setup_fee_label: string; setup_fee_value: string; pay_button_suffix: string };
}

/** Shown until the API answers (and if it can't be reached): the original Plus plan. */
export const DEFAULT_MEMBERSHIP_PLAN: MembershipPlan = {
    price: 999,
    duration_months: 12,
    hero: {
        badge: 'PLUS MEMBERSHIP',
        title: 'join us to use our services',
        subtitle: 'Subscribe to InfraMart Plus membership to unlock verified contractors, direct booking, and end-to-end project management.',
        cta_label: 'Join Membership',
        assurance_label: 'Verified Solutions'
    },
    header: { title: 'InfraMart Plus', badge: 'MEMBERSHIP', subtitle: 'Unlock direct booking & verified contractors for all services' },
    card: {
        name: 'Annual Plus Pass',
        tagline: 'UNLIMITED ACCESS & PRIORITY BOOKINGS',
        period_label: 'per year',
        features: [
            { title: 'Select & Book Any Verified Vendor', description: 'Access contractors, plumbers, electricians, painters, and site teams.' },
            { title: 'Dedicated Site Supervisor', description: 'Milestone quality inspections & sequence tracking.' },
            { title: 'Zero Platform Convenience Fees', description: 'Free quotations and no surprise service markups.' },
            { title: 'Live Project WhatsApp Group & Project Discussions', description: 'Direct connection with assigned artisans.' }
        ]
    },
    summary: { line_label: 'InfraMart Annual Plus Membership', gst_percent: 18, setup_fee_label: 'Activation & Setup Fee', setup_fee_value: 'FREE (Promo)', pay_button_suffix: '& Activate Plus' }
};

/** Plus Membership plan managed in Admin > Membership Pricing (price, texts, benefits). */
@Injectable({ providedIn: 'root' })
export class MembershipPlanService {
    private plan$ = new BehaviorSubject<MembershipPlan>(DEFAULT_MEMBERSHIP_PLAN);

    constructor(private http: HttpClient) { }

    /** Current plan; emits the defaults first, then the live plan from the API. */
    plan(): Observable<MembershipPlan> {
        this.refresh();
        return this.plan$.asObservable();
    }

    /** Re-read the plan (each time a page opens, so admin changes show without an app restart). */
    refresh() {
        this.http.get<any>(`${environment.apiUrl}/membership/plan`).subscribe({
            next: res => { if (res?.data) this.plan$.next(res.data); },
            error: () => { /* keep the last known plan */ }
        });
    }

    /** GST contained in a GST-inclusive price, e.g. 18% of ₹999 -> ₹152.39. */
    static gstIncluded(price: number, gstPercent: number): number {
        const p = Number(price) || 0, g = Number(gstPercent) || 0;
        return Math.round((p - p / (1 + g / 100)) * 100) / 100;
    }
}
