import client from "./client"

export const patientsApi = {
  list: (params) => client.get("/patients/", { params }).then((r) => r.data),
  get: (id) => client.get(`/patients/${id}/`).then((r) => r.data),
  create: (data) => client.post("/patients/", data).then((r) => r.data),
  update: (id, data) => client.put(`/patients/${id}/`, data).then((r) => r.data),
  delete: (id) => client.delete(`/patients/${id}/`).then((r) => r.data),
}
