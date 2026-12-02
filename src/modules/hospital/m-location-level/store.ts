import { defineStore } from 'pinia';
import { csrfFetch } from '@/lib/csrf';

export interface MLocationLevel {
    id?: number;
    name: string;
    abbreviation: string;
}

let base_url = import.meta.env.VITE_BACKEND_HOSPITAL_URL + "/m-location-level";

export const useMLocationLevelStore = defineStore('mlocationlevel', {
    state: () => ({
        data: { name: '', abbreviation: '' } as MLocationLevel,
        pagedata: [] as MLocationLevel[],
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
                    abbreviation: this.data.abbreviation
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
