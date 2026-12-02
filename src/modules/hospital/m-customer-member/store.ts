import { defineStore } from 'pinia';
import { csrfFetch } from '@/lib/csrf';

export interface MCustomerMember {
    id?: number;
    parentBiodataId: number | null;
    customerId: number | null;
    customerRelationId: number | null;
}

let base_url = import.meta.env.VITE_BACKEND_HOSPITAL_URL + "/m-customer-member";

export const useMCustomerMemberStore = defineStore('mcustomermember', {
    state: () => ({
        data: { parentBiodataId: null, customerId: null, customerRelationId: null } as MCustomerMember,
        pagedata: [] as MCustomerMember[],
        loading: false,
        pagination: {
            totalPages: 0,
            totalElements: 0,
            size: 5,
            number: 0
        },
    }),
    actions: {
        async fetchPageData(page = 0, size = 5) {
            this.loading = true;
            try {
                const res = await csrfFetch(`${base_url}?page=${page}&size=${size}`);
                let json = await res.json();
                this.pagedata = json.data.content;
                this.pagination = {
                    totalPages: json.data.totalPages,
                    totalElements: json.data.totalElements,
                    size: json.data.size,
                    number: json.data.number
                };
            } finally {
                this.loading = false;
            }
        },
        async saveData(id: number | null) {
            this.loading = true;
            const method = id ? 'PUT' : 'POST';
            const url = base_url;


            try {
                await csrfFetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        id: id || undefined,
                        parentBiodataId: this.data.parentBiodataId,
                    customerId: this.data.customerId,
                    customerRelationId: this.data.customerRelationId
                    }),
                });
                await this.fetchPageData(this.pagination.number, this.pagination.size);
            } finally {
                this.loading = false;
            }
        },
        async deleteData(id: number) {
            this.loading = true;
            try {
                await csrfFetch(`${base_url}/${id}`, { method: 'DELETE' });
                await this.fetchPageData(this.pagination.number, this.pagination.size);
            } finally {
                this.loading = false;
            }
        }
    }
});
