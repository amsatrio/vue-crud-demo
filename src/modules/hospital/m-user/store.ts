import { defineStore } from 'pinia';
import { csrfFetch } from '@/lib/csrf';

export interface MUser {
    id?: number;
    biodataId: number | null;
    roleId: number | null;
    email: string;
    password: string;
    loginAttempt: number | null;
    isLocked: boolean;
    lastLogin: string;
}

let base_url = import.meta.env.VITE_BACKEND_HOSPITAL_URL + "/m-user";

export const useMUserStore = defineStore('muser', {
    state: () => ({
        data: { biodataId: null, roleId: null, email: '', password: '', loginAttempt: null, isLocked: false, lastLogin: '' } as MUser,
        pagedata: [] as MUser[],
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
                        biodataId: this.data.biodataId,
                    roleId: this.data.roleId,
                    email: this.data.email,
                    password: this.data.password,
                    loginAttempt: this.data.loginAttempt,
                    isLocked: this.data.isLocked,
                    lastLogin: this.data.lastLogin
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
