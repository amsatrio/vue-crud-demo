import { defineStore } from 'pinia';
import { csrfFetch } from '@/lib/csrf';

export interface MMedicalFacility {
    id?: number;
    name: string;
    medicalFacilityCategoryId: number | null;
    locationId: number | null;
    fullAddress: string;
    email: string;
    phoneCode: string;
    phone: string;
    fax: string;
}

let base_url = import.meta.env.VITE_BACKEND_HOSPITAL_URL + "/m-medical-facility";

export const useMMedicalFacilityStore = defineStore('mmedicalfacility', {
    state: () => ({
        data: { name: '', medicalFacilityCategoryId: null, locationId: null, fullAddress: '', email: '', phoneCode: '', phone: '', fax: '' } as MMedicalFacility,
        pagedata: [] as MMedicalFacility[],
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
                        name: this.data.name,
                    medicalFacilityCategoryId: this.data.medicalFacilityCategoryId,
                    locationId: this.data.locationId,
                    fullAddress: this.data.fullAddress,
                    email: this.data.email,
                    phoneCode: this.data.phoneCode,
                    phone: this.data.phone,
                    fax: this.data.fax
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
