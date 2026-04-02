import client from "./client"

export const appointmentsApi = {
  list: (params) => client.get("/appointments/", { params }).then((r) => r.data),
  get: (id) => client.get(`/appointments/${id}/`).then((r) => r.data),
  create: (data) => client.post("/appointments/", data).then((r) => r.data),
  update: (id, data) => client.put(`/appointments/${id}/`, data).then((r) => r.data),
  delete: (id) => client.delete(`/appointments/${id}/`).then((r) => r.data),
  availability: (params) => client.get("/availability/", { params }).then((r) => r.data),
}
