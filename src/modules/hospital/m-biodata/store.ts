import { defineStore } from 'pinia';
import { csrfFetch } from '@/lib/csrf';

export interface MBiodata {
    id?: number;
    fullname: string;
    mobilePhone: string;
    image: File | string | null;
    imagePath: string;
}

let base_url = import.meta.env.VITE_BACKEND_HOSPITAL_URL + "/m-biodata";

export const useMBiodataStore = defineStore('mbiodata', {
    state: () => ({
        data: { fullname: '', mobilePhone: '', image: null, imagePath: '' } as MBiodata,
        pagedata: [] as MBiodata[],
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

            // Build multipart form data
            const formData = new FormData();
            if (id) formData.append('id', id.toString());
            if (this.data.fullname) formData.append('fullname', this.data.fullname);
            if (this.data.mobilePhone) formData.append('mobilePhone', this.data.mobilePhone);
            if (this.data.image) formData.append('image', this.data.image);
            if (this.data.imagePath) formData.append('imagePath', this.data.imagePath);
            try {
                await csrfFetch(url, {
                    method: method,
                    body: formData,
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
