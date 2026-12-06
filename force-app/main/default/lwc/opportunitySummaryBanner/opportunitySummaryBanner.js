import { LightningElement, api, wire } from 'lwc';
import { getRecord, getFieldValue } from 'lightning/uiRecordApi';
import NAME from '@salesforce/schema/Opportunity.Name';
import STAGE from '@salesforce/schema/Opportunity.StageName';
import AMOUNT from '@salesforce/schema/Opportunity.Amount';
import CLOSE_DATE from '@salesforce/schema/Opportunity.CloseDate';
import PROBABILITY from '@salesforce/schema/Opportunity.Probability';
import OWNER_NAME from '@salesforce/schema/Opportunity.Owner.Name';

const FIELDS = [NAME, STAGE, AMOUNT, CLOSE_DATE, PROBABILITY, OWNER_NAME];
const DAY_MS = 24 * 60 * 60 * 1000;

export default class OpportunitySummaryBanner extends LightningElement {
    @api recordId;

    @wire(getRecord, { recordId: '$recordId', fields: FIELDS })
    opportunity;

    get hasData() {
        return !!(this.opportunity && this.opportunity.data);
    }

    get name() { return getFieldValue(this.opportunity.data, NAME); }
    get stage() { return getFieldValue(this.opportunity.data, STAGE); }
    get amount() { return getFieldValue(this.opportunity.data, AMOUNT); }
    get closeDate() { return getFieldValue(this.opportunity.data, CLOSE_DATE); }
    get probability() { return getFieldValue(this.opportunity.data, PROBABILITY); }
    get owner() { return getFieldValue(this.opportunity.data, OWNER_NAME); }

    get hasAmount() { return this.amount !== null && this.amount !== undefined; }
    get hasProbability() { return this.probability !== null && this.probability !== undefined; }

    get daysToClose() {
        if (!this.closeDate) {
            return null;
        }
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const close = new Date(`${this.closeDate}T00:00:00`);
        return Math.round((close - today) / DAY_MS);
    }

    get isClosed() {
        return this.stage === 'Closed Won' || this.stage === 'Closed Lost';
    }

    get isPastDue() {
        return !this.isClosed && this.daysToClose !== null && this.daysToClose < 0;
    }

    get isDueSoon() {
        return !this.isClosed && this.daysToClose !== null && this.daysToClose >= 0 && this.daysToClose <= 7;
    }

    get dueLabel() {
        if (this.daysToClose === null || this.isClosed) {
            return '';
        }
        if (this.isPastDue) {
            return `Past due by ${Math.abs(this.daysToClose)} day(s)`;
        }
        return `${this.daysToClose} day(s) to close`;
    }

    get bannerClass() {
        const base = 'slds-box slds-m-bottom_small slds-theme_shade';
        if (this.isPastDue) {
            return `${base} slds-theme_error`;
        }
        if (this.isDueSoon) {
            return `${base} slds-theme_warning`;
        }
        return base;
    }
}