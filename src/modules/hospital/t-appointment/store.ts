import { defineStore } from 'pinia';
import { csrfFetch } from '@/lib/csrf';

export interface TAppointment {
    id?: number;
    customerId: number | null;
    doctorOfficeId: number | null;
    doctorOfficeScheduleId: number | null;
    doctorOfficeTreatmentId: number | null;
    appointmentDate: string;
}

let base_url = import.meta.env.VITE_BACKEND_HOSPITAL_URL + "/t-appointment";

export const useTAppointmentStore = defineStore('tappointment', {
    state: () => ({
        data: { customerId: null, doctorOfficeId: null, doctorOfficeScheduleId: null, doctorOfficeTreatmentId: null, appointmentDate: '' } as TAppointment,
        pagedata: [] as TAppointment[],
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
                        customerId: this.data.customerId,
                    doctorOfficeId: this.data.doctorOfficeId,
                    doctorOfficeScheduleId: this.data.doctorOfficeScheduleId,
                    doctorOfficeTreatmentId: this.data.doctorOfficeTreatmentId,
                    appointmentDate: this.data.appointmentDate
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
